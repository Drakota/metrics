/**
 * Known AI coding agents, models, configuration files, SDKs and CI integrations
 * Everything here is matched against data that is already public on GitHub (commit messages, commit authors and repository files)
 */

/**Agents (display name, color and how to recognize them) */
export const agents = {
  "Claude Code": {
    color: "#D97757",
    names: [/\bclaude\b/i],
    emails: [/^noreply@anthropic\.com$/i],
    logins: ["claude[bot]", "claude"],
    markers: [/generated (?:with|by) \[?claude(?: code)?\]?/i, /^claude-session:\s*https:\/\/claude\.ai\//im],
  },
  "GitHub Copilot": {
    color: "#8957E5",
    names: [/\bcopilot\b/i],
    emails: [/^copilot@github\.com$/i],
    logins: ["copilot", "copilot-swe-agent[bot]", "copilot-swe-agent"],
    markers: [/generated (?:with|by) \[?(?:github )?copilot\]?/i],
  },
  Cursor: {
    color: "#6E7681",
    names: [/\bcursor(?: ?agent)?\b/i],
    emails: [/@cursor\.(?:com|sh)$/i],
    logins: ["cursor[bot]", "cursoragent", "cursor-agent"],
    markers: [/generated (?:with|by) \[?cursor\]?/i],
  },
  Codex: {
    color: "#10A37F",
    names: [/\bcodex\b/i, /\bchatgpt\b/i],
    emails: [/@openai\.com$/i],
    logins: ["chatgpt-codex-connector[bot]", "codex[bot]"],
    markers: [/generated (?:with|by) \[?(?:openai )?codex\]?/i],
  },
  "Gemini CLI": {
    color: "#4285F4",
    names: [/\bgemini\b/i],
    emails: [/^gemini-(?:cli|code-assist)(?:\[bot\])?@/i],
    logins: ["gemini-cli[bot]", "gemini-code-assist[bot]"],
    markers: [/generated (?:with|by) \[?gemini(?: cli)?\]?/i],
  },
  Jules: {
    color: "#7B61FF",
    names: [/\bjules\b/i],
    emails: [/^jules@google\.com$/i],
    logins: ["google-labs-jules[bot]", "google-labs-jules"],
    markers: [],
  },
  Devin: {
    color: "#3EBD93",
    names: [/\bdevin\b/i],
    emails: [/@(?:cognition\.ai|devin\.ai)$/i],
    logins: ["devin-ai-integration[bot]", "devin-ai-integration"],
    markers: [],
  },
  Aider: {
    color: "#14B014",
    names: [/\baider\b/i],
    emails: [/@aider\.chat$/i],
    logins: [],
    markers: [],
  },
  Windsurf: {
    color: "#09B6A2",
    names: [/\b(?:windsurf|codeium|cascade)\b/i],
    emails: [/@(?:codeium|windsurf)\.com$/i],
    logins: [],
    markers: [/generated (?:with|by) \[?windsurf\]?/i],
  },
  Amp: {
    color: "#F34E3F",
    names: [/^amp$/i],
    emails: [/@ampcode\.com$/i],
    logins: [],
    markers: [/generated (?:with|by) \[?amp\]?/i],
  },
  OpenHands: {
    color: "#C9B974",
    names: [/\bopenhands\b/i],
    emails: [/@all-hands\.dev$/i],
    logins: ["openhands-agent", "openhands-ai[bot]"],
    markers: [],
  },
  Junie: {
    color: "#47E054",
    names: [/\bjunie\b/i],
    emails: [/^junie@jetbrains\.com$/i],
    logins: [],
    markers: [],
  },
  Cline: {
    color: "#5E5CE6",
    names: [/\bcline\b/i],
    emails: [/@cline\.bot$/i],
    logins: [],
    markers: [],
  },
  Kiro: {
    color: "#9046FF",
    names: [/\bkiro\b/i],
    emails: [/@kiro\.dev$/i],
    logins: [],
    markers: [],
  },
  "Amazon Q": {
    color: "#FF9900",
    names: [/\bamazon q\b/i],
    emails: [],
    logins: ["amazon-q-developer[bot]"],
    markers: [],
  },
  OpenCode: {
    color: "#211E1E",
    names: [/\bopencode\b/i],
    emails: [/@opencode\.ai$/i],
    logins: [],
    markers: [/generated (?:with|by) \[?opencode\]?/i],
  },
  Sweep: {
    color: "#5A4FCF",
    names: [/\bsweep\b/i],
    emails: [],
    logins: ["sweep-ai[bot]"],
    markers: [],
  },
  Factory: {
    color: "#E8622C",
    names: [/\bfactory droid\b/i, /\bdroid\b/i],
    emails: [/@factory\.ai$/i],
    logins: ["factory-droid[bot]"],
    markers: [],
  },
}

/**Fallback color */
export const color = "#959DA5"

/**Model families (display name builders) */
const families = [
  //Claude (new naming, e.g. claude-opus-4-5-20251101, Claude Sonnet 4.5)
  {regex: /\bclaude[-\s]+(opus|sonnet|haiku|fable)(?:[-\s]+(\d+)(?:[-.\s](\d{1,2}))?)?(?![\d])/i, name: ([family, major, minor]) => ["Claude", cap(family), [major, minor].filter(x => x).join(".")].filter(x => x).join(" ")},
  //Claude (legacy naming, e.g. claude-3-5-sonnet, Claude 3.7 Sonnet)
  {regex: /\bclaude[-\s]+(\d+)(?:[-.](\d))?[-\s]+(opus|sonnet|haiku|instant)\b/i, name: ([major, minor, family]) => `Claude ${[major, minor].filter(x => x).join(".")} ${cap(family)}`},
  //GPT and o-series
  {regex: /\bgpt[-\s]?(\d+(?:\.\d+)?o?)((?:-(?:mini|nano|turbo|pro|codex|max|high|low))*)\b/i, name: ([version, suffix]) => `GPT-${version.toLocaleLowerCase()}${suffix.toLocaleLowerCase()}`},
  {regex: /\b(o[134])(-mini|-pro)?\b/, name: ([model, suffix = ""]) => `${model}${suffix}`},
  {regex: /\bcodex[-\s]mini\b/i, name: () => "codex-mini"},
  //Gemini
  {regex: /\bgemini[-\s]+(\d+(?:\.\d+)?)(?:[-\s]+(pro|flash-lite|flash|ultra))?\b/i, name: ([version, tier]) => ["Gemini", version, tier ? cap(tier) : null].filter(x => x).join(" ")},
  //Others
  {regex: /\b(deepseek)[-\s]?(v\d+(?:\.\d+)?|r\d|coder|chat)?\b/i, name: ([_, version]) => ["DeepSeek", version?.toLocaleUpperCase()].filter(x => x).join(" ")},
  {regex: /\b(qwen\d*(?:\.\d+)?)(?:[-\s](coder|max|plus))?\b/i, name: ([model, variant]) => [cap(model), variant ? cap(variant) : null].filter(x => x).join(" ")},
  {regex: /\bgrok[-\s]?(\d+(?:\.\d+)?)?(?:[-\s](code|fast|mini))?\b/i, name: ([version, variant]) => ["Grok", version, variant ? cap(variant) : null].filter(x => x).join(" ")},
  {regex: /\b(kimi)[-\s]?(k\d(?:\.\d)?)?\b/i, name: ([_, version]) => ["Kimi", version?.toLocaleUpperCase()].filter(x => x).join(" ")},
  {regex: /\b(codestral|devstral|mistral)(?:[-\s](large|medium|small))?\b/i, name: ([model, size]) => [cap(model), size ? cap(size) : null].filter(x => x).join(" ")},
  {regex: /\b(glm)[-\s]?(\d+(?:\.\d+)?)\b/i, name: ([_, version]) => `GLM ${version}`},
  {regex: /\b(llama)[-\s]?(\d+(?:\.\d+)?)?\b/i, name: ([_, version]) => ["Llama", version].filter(x => x).join(" ")},
]

/**Extract a model display name from a text (e.g. a trailer author name) */
export function model(text = "") {
  for (const {regex, name} of families) {
    const match = `${text}`.match(regex)
    if (match)
      return name(match.slice(1))
  }
  return null
}

/**Capitalize */
function cap(text = "") {
  return text.split("-").map(word => word.charAt(0).toLocaleUpperCase() + word.substring(1).toLocaleLowerCase()).join("-")
}

/**Configuration files (matched against repository file paths, relative to repository root) */
export const setups = {
  "Claude Code": [/(?:^|\/)CLAUDE(?:\.local)?\.md$/, /^\.claude\//],
  "AGENTS.md": [/(?:^|\/)AGENTS\.md$/],
  "GitHub Copilot": [/^\.github\/copilot-instructions\.md$/, /^\.github\/instructions\/.+\.instructions\.md$/, /^\.github\/prompts\/.+\.prompt\.md$/, /^\.github\/chatmodes\//, /^\.github\/agents\/.+\.md$/, /^\.github\/workflows\/copilot-setup-steps\.ya?ml$/],
  Cursor: [/(?:^|\/)\.cursorrules$/, /^\.cursor\/(?:rules\/|mcp\.json|environment\.json)/],
  "Gemini CLI": [/(?:^|\/)GEMINI\.md$/, /^\.gemini\//],
  Codex: [/^\.codex\//],
  Windsurf: [/(?:^|\/)\.windsurfrules$/, /^\.windsurf\//],
  Cline: [/(?:^|\/)\.clinerules(?:$|\/)/],
  "Roo Code": [/^\.roo\//, /^\.roomodes$/, /^\.roorules/],
  Aider: [/^\.aider\.conf\.ya?ml$/, /^\.aiderignore$/],
  Kiro: [/^\.kiro\//],
  Junie: [/^\.junie\//],
  "Amazon Q": [/^\.amazonq\//],
  Continue: [/^\.continue\//],
  OpenHands: [/^\.openhands\//],
  CodeRabbit: [/^\.coderabbit\.ya?ml$/],
  MCP: [/(?:^|\/)\.mcp\.json$/, /^\.vscode\/mcp\.json$/, /^\.cursor\/mcp\.json$/],
}

/**Paths that should never be scanned for configuration files */
export const ignored = /(?:^|\/)(?:node_modules|vendor|third_party|\.venv|venv|dist|build)\//

/**Dependency manifests (matched against repository file paths) */
export const manifests = {
  npm: /(?:^|\/)package\.json$/,
  pypi: /(?:^|\/)(?:requirements[\w.-]*\.txt|pyproject\.toml|Pipfile|setup\.py|setup\.cfg)$/,
  go: /(?:^|\/)go\.mod$/,
  cargo: /(?:^|\/)Cargo\.toml$/,
  maven: /(?:^|\/)(?:pom\.xml|build\.gradle(?:\.kts)?|gradle\/libs\.versions\.toml)$/,
  ruby: /(?:^|\/)Gemfile$/,
  composer: /(?:^|\/)composer\.json$/,
}

/**SDKs (packages names per ecosystem, a trailing * matches a scope or prefix) */
export const sdks = {
  "Anthropic SDK": {npm: ["@anthropic-ai/sdk", "@anthropic-ai/bedrock-sdk", "@anthropic-ai/vertex-sdk", "@ai-sdk/anthropic"], pypi: ["anthropic"], go: ["github.com/anthropics/anthropic-sdk-go"], maven: ["com.anthropic"], ruby: ["anthropic"], cargo: ["anthropic", "anthropic-sdk"]},
  "Claude Agent SDK": {npm: ["@anthropic-ai/claude-agent-sdk", "@anthropic-ai/claude-code"], pypi: ["claude-agent-sdk", "claude-code-sdk"]},
  "OpenAI SDK": {npm: ["openai", "@ai-sdk/openai"], pypi: ["openai"], go: ["github.com/openai/openai-go", "github.com/sashabaranov/go-openai"], maven: ["com.openai"], ruby: ["ruby-openai", "openai"], cargo: ["async-openai"], composer: ["openai-php/client"]},
  "OpenAI Agents SDK": {npm: ["@openai/agents"], pypi: ["openai-agents"]},
  "Google Gen AI": {npm: ["@google/genai", "@google/generative-ai", "@ai-sdk/google"], pypi: ["google-genai", "google-generativeai"], go: ["google.golang.org/genai", "github.com/google/generative-ai-go"]},
  "Vercel AI SDK": {npm: ["ai", "@ai-sdk/*"]},
  LangChain: {npm: ["langchain", "@langchain/*"], pypi: ["langchain", "langchain-*", "langgraph"], maven: ["dev.langchain4j"]},
  LlamaIndex: {npm: ["llamaindex"], pypi: ["llama-index", "llama-index-*"]},
  "MCP SDK": {npm: ["@modelcontextprotocol/sdk"], pypi: ["mcp", "fastmcp"], go: ["github.com/mark3labs/mcp-go", "github.com/modelcontextprotocol/go-sdk"], cargo: ["rmcp"], maven: ["io.modelcontextprotocol"]},
  "Cloudflare Agents": {npm: ["agents", "workers-ai-provider"]},
  "Spring AI": {maven: ["org.springframework.ai"]},
  "Hugging Face": {npm: ["@huggingface/inference", "@huggingface/transformers"], pypi: ["transformers", "huggingface-hub"]},
  Ollama: {npm: ["ollama", "ollama-ai-provider"], pypi: ["ollama"]},
  Mistral: {npm: ["@mistralai/mistralai", "@ai-sdk/mistral"], pypi: ["mistralai"]},
  Groq: {npm: ["groq-sdk", "@ai-sdk/groq"], pypi: ["groq"]},
  Cohere: {npm: ["cohere-ai"], pypi: ["cohere"]},
  "AWS Bedrock": {npm: ["@aws-sdk/client-bedrock-runtime", "@ai-sdk/amazon-bedrock"]},
  LiteLLM: {pypi: ["litellm"]},
  "Pydantic AI": {pypi: ["pydantic-ai", "pydantic-ai-slim"]},
  CrewAI: {pypi: ["crewai"]},
  DSPy: {pypi: ["dspy", "dspy-ai"]},
  Mastra: {npm: ["@mastra/core"]},
}

/**CI integrations (matched against workflows content) */
export const ci = {
  "Claude Code": [/anthropics\/claude-code(?:-base)?-action/i, /@anthropic-ai\/claude-code/i],
  Codex: [/openai\/codex-action/i, /@openai\/codex\b/i],
  "Gemini CLI": [/google-github-actions\/run-gemini-cli/i, /@google\/gemini-cli/i],
  "GitHub Copilot": [/copilot-setup-steps/i],
  "GitHub Models": [/actions\/ai-inference/i, /\bgh models\b/i],
  Cursor: [/\bcursor-agent\b/i],
  Aider: [/\baider-chat\b/i],
  OpenHands: [/all-hands-ai\/openhands/i],
  CodeRabbit: [/coderabbitai\//i],
}

/**Check if a package name matches a pattern (a trailing * matches a scope or prefix) */
export function matches(name, pattern) {
  name = name.toLocaleLowerCase().replace(/_/g, "-")
  if (pattern.endsWith("*"))
    return name.startsWith(pattern.slice(0, -1))
  return name === pattern
}

/**Extract dependencies names from a manifest */
export function dependencies(ecosystem, text = "") {
  const names = new Set()
  try {
    switch (ecosystem) {
      case "npm": {
        const json = JSON.parse(text)
        for (const key of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"])
          Object.keys(json?.[key] ?? {}).forEach(name => names.add(name))
        break
      }
      case "composer": {
        const json = JSON.parse(text)
        for (const key of ["require", "require-dev"])
          Object.keys(json?.[key] ?? {}).forEach(name => names.add(name))
        break
      }
      case "pypi": {
        //Requirements-like lines, quoted names (pyproject.toml, setup.py) and table keys (Pipfile, poetry)
        for (const [, name] of text.matchAll(/^\s*([A-Za-z0-9][A-Za-z0-9._-]*)\s*(?:\[[^\]]*\])?\s*(?:[<>=~!;@]|$)/gm))
          names.add(name)
        for (const [, name] of text.matchAll(/["']([A-Za-z0-9][A-Za-z0-9._-]*)\s*(?:\[[^\]]*\])?\s*(?:[<>=~!;][^"']*)?["']/g))
          names.add(name)
        for (const [, name] of text.matchAll(/^\s*([A-Za-z0-9][A-Za-z0-9._-]*)\s*=/gm))
          names.add(name)
        break
      }
      case "go": {
        for (const [, name] of text.matchAll(/^\s*(?:require\s+)?([a-z0-9.-]+\.[a-z]+\/[^\s]+)\s+v/gm))
          names.add(name)
        break
      }
      case "cargo": {
        for (const [, name] of text.matchAll(/^\s*([A-Za-z0-9_-]+)\s*=/gm))
          names.add(name)
        break
      }
      case "maven": {
        for (const [, name] of text.matchAll(/<groupId>\s*([^<\s]+)\s*<\/groupId>/g))
          names.add(name)
        for (const [, name] of text.matchAll(/["']([a-z0-9][\w.-]*\.[\w.-]+):[\w.-]+/g))
          names.add(name)
        for (const [, name] of text.matchAll(/(?:group|module)\s*=\s*["']([a-z0-9][\w.-]*)/g))
          names.add(name)
        break
      }
      case "ruby": {
        for (const [, name] of text.matchAll(/^\s*gem\s+["']([^"']+)["']/gm))
          names.add(name)
        break
      }
    }
  }
  catch {
    //Ignore malformed manifests
  }
  return [...names]
}
