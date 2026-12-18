/**Mocked data */
export default async function({faker}, target, that, [{owner, repo, file_sha}]) {
  console.debug("metrics/compute/mocks > mocking rest api result > rest.git.getBlob")
  const content = {
    MOCKED_SHA_PACKAGE: JSON.stringify({name: repo, dependencies: {"@anthropic-ai/sdk": "^1.0.0", "@modelcontextprotocol/sdk": "^1.0.0"}}),
    MOCKED_SHA_WORKFLOW: "on: issue_comment\njobs:\n  claude:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: anthropics/claude-code-action@v1\n",
  }[file_sha] ?? faker.lorem.paragraph()
  return ({
    status: 200,
    url: `https://api.github.com/repos/${owner}/${repo}/git/blobs/${file_sha}`,
    headers: {
      server: "GitHub.com",
      status: "200 OK",
      "x-oauth-scopes": "repo",
    },
    data: {sha: file_sha, encoding: "base64", content: Buffer.from(content).toString("base64")},
  })
}
