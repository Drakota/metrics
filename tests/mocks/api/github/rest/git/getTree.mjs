/**Mocked data */
export default async function({faker}, target, that, [{owner, repo, tree_sha}]) {
  console.debug("metrics/compute/mocks > mocking rest api result > rest.git.getTree")
  return ({
    status: 200,
    url: `https://api.github.com/repos/${owner}/${repo}/git/trees/${tree_sha}?recursive=1`,
    headers: {
      server: "GitHub.com",
      status: "200 OK",
      "x-oauth-scopes": "repo",
    },
    data: {
      sha: "MOCKED_SHA",
      truncated: false,
      tree: [
        {path: "README.md", type: "blob", sha: "MOCKED_SHA_README", size: faker.number.int(4096)},
        {path: "CLAUDE.md", type: "blob", sha: "MOCKED_SHA_CLAUDE", size: faker.number.int(4096)},
        {path: "AGENTS.md", type: "blob", sha: "MOCKED_SHA_AGENTS", size: faker.number.int(4096)},
        {path: "package.json", type: "blob", sha: "MOCKED_SHA_PACKAGE", size: faker.number.int(4096)},
        {path: ".github/workflows/claude.yml", type: "blob", sha: "MOCKED_SHA_WORKFLOW", size: faker.number.int(4096)},
      ],
    },
  })
}
