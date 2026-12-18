//Imports
import * as catalog from "./catalog.mjs"

//Setup
export default async function({login, data, rest, imports, q, account}, {enabled = false, extras = false, ...defaults} = {}) {
  //Plugin execution
  try {
    //Check if plugin is enabled and requirements are met
    if ((!q.ai) || (!imports.metadata.plugins.ai.enabled(enabled, {extras})))
      return null

    //Load inputs
    let {repositories: limit, commits: depth, contributed, sections, limit: shown, skipped = []} = imports.metadata.plugins.ai.inputs({data, account, q}, defaults)
    skipped.push(...data.shared["repositories.skipped"])
    const authoring = [...new Set([login, ...(data.shared["commits.authoring"] ?? [])].map(value => `${value}`.toLocaleLowerCase()))]

    //Pick the most recently updated repositories (owned ones first, then contributed ones)
    const owned = (data.user.repositories?.nodes ?? []).map(repository => ({...repository, owned: !repository.isFork}))
    const others = contributed ? (data.user.repositoriesContributedTo?.nodes ?? []).map(repository => ({...repository, owned: false})) : []
    const candidates = [...owned, ...others]
      .filter(({name, owner}) => (name) && (owner?.login))
      .filter(({name, owner}) => imports.filters.repo(`${owner.login}/${name}`, skipped))
      .filter(({name, owner}, i, list) => list.findIndex(other => (other.name === name) && (other.owner.login === owner.login)) === i)
      .sort((a, b) => new Date(b.updatedAt ?? 0) - new Date(a.updatedAt ?? 0))
      .slice(0, limit)
    console.debug(`metrics/compute/${login}/plugins > ai > scanning ${candidates.length} repositories`)

    //Scan repositories (a few at a time to stay gentle with the API)
    const results = await pool(candidates, 4, repository => scan({login, rest, repository, depth, authoring, sections}))

    //Aggregate results
    const commits = {total: 0, assisted: 0, percentage: 0}
    const counters = {agents: {}, models: {}, setup: {}, sdks: {}, ci: {}}
    let scanned = 0
    for (const result of results) {
      if (!result)
        continue
      scanned++
      commits.total += result.total
      commits.assisted += result.assisted
      for (const key of ["agents", "models"]) {
        for (const [name, value] of Object.entries(result[key]))
          counters[key][name] = (counters[key][name] ?? 0) + value
      }
      for (const key of ["setup", "sdks", "ci"]) {
        for (const name of result[key])
          counters[key][name] = (counters[key][name] ?? 0) + 1
      }
    }
    commits.percentage = commits.total ? commits.assisted / commits.total : 0
    console.debug(`metrics/compute/${login}/plugins > ai > ${commits.assisted} AI-assisted commits out of ${commits.total}`)

    //Format lists
    const sort = object => Object.entries(object).map(([name, value]) => ({name, value})).sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
    const agents = sort(counters.agents)
    if (agents.length > shown) {
      const rest = agents.splice(shown - 1)
      agents.push({name: "Other", value: rest.reduce((sum, {value}) => sum + value, 0), other: true})
    }
    const share = agents.reduce((sum, {value}) => sum + value, 0)
    let x = 0
    for (const agent of agents) {
      agent.color = agent.other ? catalog.color : (catalog.agents[agent.name]?.color ?? catalog.color)
      //Bar segments are relative to all commits, split between agents proportionally to their counts (a commit may involve more than one agent)
      agent.share = share ? (agent.value / share) * commits.percentage : 0
      agent.x = x
      x += agent.share
    }

    //Results
    return {
      sections,
      repositories: scanned,
      commits,
      agents: sections.includes("agents") ? agents : [],
      models: sections.includes("models") ? sort(counters.models).slice(0, shown) : [],
      setup: sections.includes("setup") ? sort(counters.setup).slice(0, shown) : [],
      sdks: sections.includes("sdks") ? sort(counters.sdks).slice(0, shown) : [],
      ci: sections.includes("ci") ? sort(counters.ci).slice(0, shown) : [],
    }
  }
  //Handle errors
  catch (error) {
    throw imports.format.error(error)
  }
}

/**Scan a single repository */
async function scan({login, rest, repository, depth, authoring, sections}) {
  const owner = repository.owner.login, repo = repository.name
  const result = {total: 0, assisted: 0, agents: {}, models: {}, setup: new Set(), sdks: new Set(), ci: new Set()}
  try {
    //Commits
    const list = []
    for (let page = 1; list.length < depth; page++) {
      const per_page = Math.min(100, depth - list.length)
      const {data: commits} = await rest.repos.listCommits({owner, repo, per_page, page, ...(repository.owned ? {} : {author: login})})
      list.push(...commits)
      if (commits.length < per_page)
        break
    }
    for (const commit of list) {
      //Skip merge commits
      if ((commit.parents?.length ?? 0) > 1)
        continue
      const detected = detect(commit)
      const mine = authored(commit, authoring)
      //Count the user's own commits, and commits that an AI agent authored on its own in the user's repositories
      if ((!mine) && (!(repository.owned && detected.bot)))
        continue
      result.total++
      if (!detected.agents.size)
        continue
      result.assisted++
      for (const agent of detected.agents)
        result.agents[agent] = (result.agents[agent] ?? 0) + 1
      for (const model of detected.models)
        result.models[model] = (result.models[model] ?? 0) + 1
    }
  }
  catch (error) {
    //Empty repositories answer 409, inaccessible ones 403 or 404
    console.debug(`metrics/compute/${login}/plugins > ai > could not load commits of ${owner}/${repo} (${error.status ?? error.message})`)
    if (![409].includes(error.status))
      return null
  }

  //Repository files (only for repositories owned by the user, as the files of forks and other repositories are not theirs)
  if ((repository.owned) && (["setup", "sdks", "ci"].some(section => sections.includes(section)))) {
    try {
      const {data: {tree = []}} = await rest.git.getTree({owner, repo, tree_sha: "HEAD", recursive: "1"})
      const paths = tree.filter(({path}) => !catalog.ignored.test(path))

      //Configuration files
      for (const {path} of paths) {
        for (const [name, patterns] of Object.entries(catalog.setups)) {
          if (patterns.some(pattern => pattern.test(path)))
            result.setup.add(name)
        }
      }

      //Dependencies manifests (root and one level deep, to catch monorepos without reading the whole tree)
      if (sections.includes("sdks")) {
        const manifests = []
        for (const {path, type, sha, size} of paths) {
          if ((type !== "blob") || (size > 512 * 1024) || (path.split("/").length > 3))
            continue
          const ecosystem = Object.entries(catalog.manifests).find(([_, pattern]) => pattern.test(path))?.[0]
          if (ecosystem)
            manifests.push({path, sha, ecosystem})
        }
        manifests.sort((a, b) => a.path.split("/").length - b.path.split("/").length)
        for (const {sha, ecosystem} of manifests.slice(0, 8)) {
          const names = catalog.dependencies(ecosystem, await blob({rest, owner, repo, sha}))
          for (const [label, packages] of Object.entries(catalog.sdks)) {
            if ((packages[ecosystem] ?? []).some(pattern => names.some(name => catalog.matches(name, pattern))))
              result.sdks.add(label)
          }
        }
      }

      //Workflows
      if (sections.includes("ci")) {
        const workflows = paths.filter(({path, type, size}) => (type === "blob") && (size <= 256 * 1024) && (/^\.github\/workflows\/[^/]+\.ya?ml$/.test(path))).slice(0, 10)
        for (const {sha} of workflows) {
          const content = await blob({rest, owner, repo, sha})
          for (const [name, patterns] of Object.entries(catalog.ci)) {
            if (patterns.some(pattern => pattern.test(content)))
              result.ci.add(name)
          }
        }
      }
    }
    catch (error) {
      console.debug(`metrics/compute/${login}/plugins > ai > could not load files of ${owner}/${repo} (${error.status ?? error.message})`)
    }
  }
  return result
}

/**Check if a commit belongs to the user (as author or named co-author) */
function authored(commit, authoring) {
  const values = [commit.author?.login, commit.commit?.author?.email, commit.commit?.author?.name].filter(value => value).map(value => `${value}`.toLocaleLowerCase())
  if (values.some(value => authoring.includes(value)))
    return true
  for (const {name, email} of trailers(commit.commit?.message ?? "").filter(({key}) => key === "co-authored-by")) {
    if ([name, email].filter(value => value).some(value => authoring.includes(value.toLocaleLowerCase())))
      return true
  }
  return false
}

/**Detect AI agents and models involved in a commit */
export function detect(commit) {
  const message = commit.commit?.message ?? ""
  const agents = new Set(), models = new Set()
  let bot = false

  //Commits authored by an agent account (e.g. coding agents opening pull requests on their own)
  const logins = [commit.author?.login, commit.committer?.login].filter(value => value).map(value => value.toLocaleLowerCase())
  for (const [name, agent] of Object.entries(catalog.agents)) {
    if (agent.logins.some(value => logins[0] === value.toLocaleLowerCase())) {
      agents.add(name)
      bot = true
    }
  }

  //Commits authored through an agent that renames the author (e.g. "Jane Doe (aider)")
  if (/\(aider\)\s*$/i.test(commit.commit?.author?.name ?? ""))
    agents.add("Aider")

  //Trailers (e.g. "Co-authored-by: Claude <noreply@anthropic.com>", "Assisted-by: GPT-5")
  for (const {key, name, email, value} of trailers(message)) {
    const agent = classify({name, email, strict: key === "co-authored-by"})
    const found = catalog.model(name ?? value)
    if (agent)
      agents.add(agent)
    if ((found) && ((agent) || (key !== "co-authored-by")))
      models.add(found)
    if ((!agent) && (found) && (key !== "co-authored-by"))
      agents.add(guess(found))
  }

  //Markers (e.g. "Generated with [Claude Code](https://claude.com/claude-code)")
  for (const [name, agent] of Object.entries(catalog.agents)) {
    if (agent.markers.some(pattern => pattern.test(message)))
      agents.add(name)
  }

  return {agents, models, bot}
}

/**Classify a trailer identity as a known agent */
function classify({name = "", email = "", strict = false}) {
  //GitHub's private addresses of agents accounts (e.g. 198982749+Copilot@users.noreply.github.com)
  const account = email?.match(/^\d+\+(.+)@users\.noreply\.github\.com$/i)?.[1]?.toLocaleLowerCase()
  for (const [label, agent] of Object.entries(catalog.agents)) {
    if ((account) && (agent.logins.some(login => login.toLocaleLowerCase() === account)))
      return label
    if ((email) && (agent.emails.some(pattern => pattern.test(email))))
      return label
  }
  //A name alone may be a person (e.g. a human co-author named Claude), so it needs an automated looking email (or none, outside of Co-authored-by)
  //GitHub's private addresses (e.g. 123+name@users.noreply.github.com) belong to people unless they belong to a bot account
  const automated = email ? (/(?:\[bot\]|bot@|agent)/i.test(email)) || ((/(?:noreply|no-reply)/i.test(email)) && (!/@users\.noreply\.github\.com$/i.test(email))) : !strict
  if (!automated)
    return null
  for (const [label, agent] of Object.entries(catalog.agents)) {
    if (agent.names.some(pattern => pattern.test(name)))
      return label
  }
  return null
}

/**Guess an agent from a model name when a trailer only names the model */
function guess(model) {
  if (/^Claude/.test(model))
    return "Claude Code"
  if (/^(?:GPT|o\d|codex)/.test(model))
    return "Codex"
  if (/^Gemini/.test(model))
    return "Gemini CLI"
  return "Other"
}

/**Parse commit trailers */
export function trailers(message = "") {
  const list = []
  for (const [, key, value] of `${message}`.matchAll(/^[ \t]*(co-authored-by|assisted-by|generated-by|ai-assisted-by|ai-model|written-by|made-with)[ \t]*:[ \t]*(.+?)[ \t]*$/gim)) {
    const match = value.match(/^(.*?)\s*<([^>]*)>\s*$/)
    list.push({key: key.toLocaleLowerCase(), value, name: (match ? match[1] : value).trim() || null, email: match ? match[2].trim() : null})
  }
  return list
}

/**Load a blob content */
async function blob({rest, owner, repo, sha}) {
  try {
    const {data: {content = "", encoding}} = await rest.git.getBlob({owner, repo, file_sha: sha})
    return encoding === "base64" ? Buffer.from(content, "base64").toString("utf8") : content
  }
  catch {
    return ""
  }
}

/**Run tasks with a limited concurrency */
async function pool(items, size, task) {
  const results = new Array(items.length)
  let next = 0
  await Promise.all(Array.from({length: Math.min(size, items.length)}, async () => {
    while (next < items.length) {
      const i = next++
      results[i] = await task(items[i])
    }
  }))
  return results
}
