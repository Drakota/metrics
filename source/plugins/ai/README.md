<!--header-->
<table>
  <tr><td colspan="2"><a href="/README.md#-plugins">← Back to plugins index</a></td></tr>
  <tr><th colspan="2"><h3>✨ AI-assisted development</h3></th></tr>
  <tr><td colspan="2" align="center"><p>This plugin displays how AI coding agents take part in your work, with no setup needed.</p>
<p>Everything is inferred from what is already on GitHub:</p>
<ul>
<li>commit trailers and markers (e.g. <code>Co-authored-by: Claude &lt;noreply@anthropic.com&gt;</code>, <code>Generated with Claude Code</code>, commits authored by coding agents accounts)</li>
<li>models named in those trailers (e.g. <code>Co-authored-by: Claude Opus 4.5 &lt;noreply@anthropic.com&gt;</code>)</li>
<li>agents configuration files in your repositories (e.g. <code>CLAUDE.md</code>, <code>AGENTS.md</code>, <code>.github/copilot-instructions.md</code>, <code>.cursor/rules</code>)</li>
<li>AI SDKs in dependencies manifests (e.g. <code>package.json</code>, <code>requirements.txt</code>, <code>go.mod</code>, <code>pom.xml</code>)</li>
<li>AI agents in workflows (e.g. <code>anthropics/claude-code-action</code>)</li>
</ul>
<p>Only aggregated counts are displayed, so names of private repositories are never shown.</p>
</td></tr>
  <tr><th>⚠️ Disclaimer</th><td><p>This plugin is not affiliated, associated, authorized, endorsed by, or in any way officially connected with <a href="https://github.com">GitHub</a>.
All product and company names are trademarks™ or registered® trademarks of their respective holders.</p>
</td></tr>
  <tr>
    <th rowspan="3">Supported features<br><sub><a href="metadata.yml">→ Full specification</a></sub></th>
    <td><a href="/source/templates/classic/README.md"><code>📗 Classic template</code></a></td>
  </tr>
  <tr>
    <td><code>👤 Users</code></td>
  </tr>
  <tr>
    <td><code>🔑 (scopeless)</code> <code>read:org (optional)</code> <code>read:user (optional)</code> <code>read:packages (optional)</code> <code>repo (optional)</code></td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="https://github.com/Drakota/metrics/blob/examples/metrics.plugin.ai.svg" alt=""></img>
      <img width="900" height="1" alt="">
    </td>
  </tr>
</table>
<!--/header-->

## ➡️ Available options

<!--options-->
<table>
  <tr>
    <td align="center" nowrap="nowrap">Option</i></td><td align="center" nowrap="nowrap">Description</td>
  </tr>
  <tr>
    <td nowrap="nowrap"><h4><code>plugin_ai</code></h4></td>
    <td rowspan="2"><p>Enable ai plugin</p>
<img width="900" height="1" alt=""></td>
  </tr>
  <tr>
    <td nowrap="nowrap">✨ On <code>master</code>/<code>main</code><br>
<b>type:</b> <code>boolean</code>
<br>
<b>default:</b> no<br></td>
  </tr>
  <tr>
    <td nowrap="nowrap"><h4><code>plugin_ai_repositories</code></h4></td>
    <td rowspan="2"><p>Repositories to scan</p>
<p>The most recently updated repositories are scanned first (repositories contributed to are included when <code>plugin_ai_contributed</code> is enabled).
Each repository uses a few API requests.</p>
<img width="900" height="1" alt=""></td>
  </tr>
  <tr>
    <td nowrap="nowrap">✨ On <code>master</code>/<code>main</code><br>
<b>type:</b> <code>number</code>
<i>(1 ≤
𝑥
≤ 100)</i>
<br>
<b>default:</b> 30<br></td>
  </tr>
  <tr>
    <td nowrap="nowrap"><h4><code>plugin_ai_commits</code></h4></td>
    <td rowspan="2"><p>Commits to scan per repository</p>
<p>In repositories owned by someone else, only commits authored by you are loaded.</p>
<img width="900" height="1" alt=""></td>
  </tr>
  <tr>
    <td nowrap="nowrap">✨ On <code>master</code>/<code>main</code><br>
<b>type:</b> <code>number</code>
<i>(1 ≤
𝑥
≤ 500)</i>
<br>
<b>default:</b> 100<br></td>
  </tr>
  <tr>
    <td nowrap="nowrap"><h4><code>plugin_ai_contributed</code></h4></td>
    <td rowspan="2"><p>Include repositories contributed to</p>
<p>Only your own commits are counted in these, and their files are not scanned.</p>
<img width="900" height="1" alt=""></td>
  </tr>
  <tr>
    <td nowrap="nowrap">✨ On <code>master</code>/<code>main</code><br>
<b>type:</b> <code>boolean</code>
<br>
<b>default:</b> yes<br></td>
  </tr>
  <tr>
    <td nowrap="nowrap"><h4><code>plugin_ai_skipped</code></h4></td>
    <td rowspan="2"><p>Skipped repositories</p>
<img width="900" height="1" alt=""></td>
  </tr>
  <tr>
    <td nowrap="nowrap">⏩ Inherits <code>repositories_skipped</code><br>
✨ On <code>master</code>/<code>main</code><br>
<b>type:</b> <code>array</code>
<i>(newline-separated)</i>
<br></td>
  </tr>
  <tr>
    <td nowrap="nowrap"><h4><code>plugin_ai_sections</code></h4></td>
    <td rowspan="2"><p>Displayed sections</p>
<ul>
<li><code>agents</code>: share of commits co-authored by each AI agent</li>
<li><code>models</code>: models named in commit trailers</li>
<li><code>setup</code>: agents configuration files found in your repositories</li>
<li><code>sdks</code>: AI SDKs found in your dependencies manifests</li>
<li><code>ci</code>: AI agents found in your workflows</li>
</ul>
<p>Empty sections are hidden.</p>
<img width="900" height="1" alt=""></td>
  </tr>
  <tr>
    <td nowrap="nowrap">✨ On <code>master</code>/<code>main</code><br>
<b>type:</b> <code>array</code>
<i>(comma-separated)</i>
<br>
<b>default:</b> agents, models, setup, sdks, ci<br>
<b>allowed values:</b><ul><li>agents</li><li>models</li><li>setup</li><li>sdks</li><li>ci</li></ul></td>
  </tr>
  <tr>
    <td nowrap="nowrap"><h4><code>plugin_ai_limit</code></h4></td>
    <td rowspan="2"><p>Display limit (per section)</p>
<img width="900" height="1" alt=""></td>
  </tr>
  <tr>
    <td nowrap="nowrap">✨ On <code>master</code>/<code>main</code><br>
<b>type:</b> <code>number</code>
<i>(1 ≤
𝑥
≤ 12)</i>
<br>
<b>default:</b> 6<br></td>
  </tr>
</table>
<!--/options-->

## 🔎 What is detected

Nothing needs to be configured: everything is inferred from data that is already on GitHub.

**Commits** (in your recently updated repositories, and your own commits in repositories you contributed to):
- `Co-authored-by` trailers naming an AI agent, such as `Co-authored-by: Claude <noreply@anthropic.com>` or `Co-authored-by: Copilot <...@users.noreply.github.com>`
- `Assisted-by`, `Generated-by` and similar trailers, such as `Assisted-by: GPT-5`
- markers left by agents, such as `🤖 Generated with [Claude Code](https://claude.com/claude-code)`
- commits authored by coding agents accounts in your repositories (GitHub Copilot coding agent, Jules, Devin, ...)
- authors renamed by agents, such as `Jane Doe (aider)`

Models are read from the trailers themselves, for instance `Co-authored-by: Claude Opus 4.5 <noreply@anthropic.com>` counts towards *Claude Opus 4.5*.
Merge commits and commits by other people are not counted.

**Files** (in repositories you own, excluding forks):
- agents configuration files, such as `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.cursor/rules/`, `.mcp.json`
- AI SDKs in dependencies manifests (`package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`, `build.gradle`, `Gemfile`, `composer.json`)
- AI agents used in workflows, such as `anthropics/claude-code-action` or `openai/codex-action`

The full list of recognized agents, models, files and packages is in [`catalog.mjs`](catalog.mjs).

> 🔐 Only aggregated counts are displayed, names of repositories are never shown.
> Private repositories are scanned only if your token can read them.

> ℹ️ Each scanned repository costs one request for its commits (more when `plugin_ai_commits` is above 100), plus a few to read its files tree, manifests and workflows.
> Use `plugin_ai_repositories` to scan more or fewer repositories.

## ℹ️ Examples workflows

<!--examples-->
```yaml
name: AI-assisted development
uses: Drakota/metrics@master
with:
  filename: metrics.plugin.ai.svg
  token: ${{ secrets.METRICS_TOKEN }}
  base: ""
  plugin_ai: yes

```
<!--/examples-->
