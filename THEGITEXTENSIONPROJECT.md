# THEGITEXTENSIONPROJECT.md

> **State file for AI agents continuing work on this project.**
> Last updated: 2026-08-09
> Project: **AutoPush & README Generator** — VS Code Extension
> **STATUS: ALL 11 PHASES COMPLETE + SYNC-BEFORE-PUSH & ERROR SURFACING ADDED + ALL TESTS GREEN (15 smoke checks).**

---

## 1. Project Location (on this device)

```
C:\Users\adity\OneDrive\Desktop\Project for claude\github extension\
├── autopush/                       <-- THE VS CODE EXTENSION PROJECT (work root)
│   ├── src/                       <-- TypeScript source
│   ├── out/                       <-- compiled JavaScript (tsc output)
│   ├── test/                      <-- standalone test suites + vscode stub
│   ├── package.json / lock / tsconfig.json / eslint.config.mjs
│   ├── .vscode/ (launch.json, tasks.json, extensions.json)
│   ├── .vscodeignore / .gitignore / LICENSE
│   └── autopush-0.1.0.vsix        <-- packaged extension (vsce output)
├── .opencode/plans/AUTOPUSH_README_GENERATOR_PLAN.md   <-- authoritative plan
└── THEGITEXTENSIONPROJECT.md      <-- this file (parent of autopush/)
```

**Working directory:** `C:\Users\adity\OneDrive\Desktop\Project for claude\github extension\autopush`
**Git repo:** `autopush/.git`

**Environment:** Node v24.18.0 · npm 11.16.0 · git 2.54.0.windows.1 · VS Code 1.130.0 (x64) · Windows PowerShell 5.1 shell

---

## 2. What This Extension Is

- **Auto-commit** staged changes with AI-generated **Conventional Commits** (type/scope/description + auto-`BREAKING CHANGE` footer)
- **Auto-push** to `origin/<branch>`; optional **PR prompt** after push (VS Code GitHub auth, fetch-based GitHub REST client)
- **Auto-generate READMEs** for the repo root **and** each monorepo package: badges (version/license/CI), standard sections, AI extras toggle; preview webview with Edit/Preview tabs + Accept/Reject
- **Multi-provider AI**: Copilot (`vscode.lm`) → OpenAI → Anthropic → Gemini → Ollama → llama.cpp, chosen by `autopush.ai.provider`; rule-based fallback for commit messages when the provider is unavailable
- **Offline fallback**: workspace analysis is cached (`CacheManager` under `globalStorageUri`); when the provider is down it regenerates from cache and shows a "Using cached analysis …" banner (24h TTL)
- **Security-first**: secrets in `SecretStorage` only, telemetry off by default, sanitized logs, least-privilege `activationEvents`, zero runtime dependencies
- **UX polish**: status-bar item (provider + busy spinner, click → Commit & Push), progress notifications, config webview

---

## 3. Built & Verified — All 11 Phases ✅

### Phase 1 — Scaffold & Security Core ✅
`SecretStorage` (`autopush.`-prefixed keys), `AuthGuard` (GitHub session via `vscode.authentication`, `repo` scope), `Logger` (sanitized OutputChannel `AutoPush`), `getSettings()`, shared types, strict `tsconfig`, flat ESLint, F5 launch config, full settings schema in `package.json`.

### Phase 2 — Git Core ✅
`GitService` (staged diff, commit, push, pull, fetch, branches, stage, stash, merge, rebase, conflict ops; typed results + `GitError`), `BranchManager`, `ConflictHandler` (detect → prompt rebase/merge/abort or `forceAutoRebase`). Added later: **`getDefaultBranch()`**. **New (2026-08-09):** `GitService.run()` logs git `stderr` at INFO level on failure for diagnostics.

### Phase 3 — Commit Queue ✅
Sequential `CommitQueue` (concurrency 1) + `DebouncedTrigger` (3s README trigger after commit). Wired into `extension.ts`.

### Phase 4 — Commit Message Generator ✅
`ai/commitMessageGenerator.ts` + `ai/prompts/commitPrompt.ts`: type/scope inference, breaking-change detection, `format=`/`parseCommitMessage` per Conventional Commits. `RuleBasedProvider` fallback.

### Phase 5 — AI Providers ✅
`ai/providers/*` for Copilot (streams `vscode.lm`), OpenAI, Anthropic, Gemini, Ollama, llama.cpp + `httpClient.ts` + `modelResolver.ts` (per-provider default models) + `providerFactory.ts` (reads BYOK keys from SecretStorage). Provider ABIs: `isAvailable()`, `complete()`, `stream?`.

### Phase 6 — Code Analysis ✅
`monorepoDetector.ts` (priority npm>pip>cargo>go>maven, glob workspaces, `readManifest`), `codeAnalyzer.ts` (analyzeWorkspace, `repoSlugFromUrl`, `extractOriginUrl`, `deriveRepoName`), `cacheManager.ts` (`CacheManager`, `FileCacheStore`, sha256 keys, TTL).

### Phase 7 — README Engine ✅
`rootReadmePrompt`/`packageReadmePrompt` (badges, install/run, package table, predicted CONTRIBUTING/LICENSE), `readmeGenerator` (AI → template fallback), `readmePreview` webview (Edit/Preview, Accept/Reject, `ReadmePreviewFn`), `generateReadme` command.

### Phase 8 — PR & Offline ✅
`github/octokitClient.ts` (fetch-based; `createPullRequest`, `GitHubError`, `parseRepoFromRemoteUrl`, `prTitleFor`), `ui/prPrompt.ts` (Create PR / Skip), `commands/openPullRequest.ts` (remote→owner/repo, prompt when `git.promptForPr`, GitHub auth via `AuthGuard`, open URL), offline = cached analysis + `ui/offlineBanner.ts` (`formatCacheAge`, refresh).

### Phase 9 — Settings & Key Mgmt ✅
`ui/apiKeyInput.ts` (picker, password input, set/remove), `commands/configureApiKeys.ts` (SecretKeys store/delete + per-provider validation `sk-`/`sk-ant-`/`AIza`), `ui/configWebview.ts` (CSP-nonce'd form: provider/model/URLs, README/commit/git/monorepo/offline toggles, sections, package priority), `commands/configureSettings.ts` (`settingsToForm`/`formToPatches`/`persistSettingsForm` + panel). Both commands now real (replaced the old stubs).

### Phase 10 — Polish & Hardening ✅
`ui/progress.ts` (`withProgress`), `ui/statusBar.ts` (provider + `sync~spin` busy, config-change refresh), success notifications (push + README writes), sanitization audit (redacts `sk-`, `sk-ant-`, `Bearer`, `ghp_`/`gho_`/`ghu_`/`ghs_`/`github_pat_`, `AIza`, `?key=` params, JSON `api_key`), `npm audit` clean.

### Phase 11 — Test & Package ✅
`test/runAll.js` runner + `npm test`; `test/extensionIntegration.test.js` (real `activate()` boot); committed `package-lock.json`; `LICENSE` (MIT); `.vscodeignore` excludes `src/**`/`test/**`; `npm run package` → **`autopush-0.1.0.vsix`** (50 files, ~71 KB).

### Phase 12 — Sync-Before-Push & Real Error Surfacing ✅ (2026-08-09)
`src/git/gitService.ts`: `run()` now logs `stderr` at INFO on failure, so the AutoPush output channel always shows the real git error (e.g., non-fast-forward, auth failure).
`src/commands/commitAndPush.ts`: new `syncBeforePush()` runs `git fetch`, checks `status.behind` before pushing; if local is behind remote, prompts **rebase / merge / cancel** (respects `autopush.git.forceAutoRebase`); on push failure, surfaces sanitized git `stderr` in the notification (`AutoPush: git push origin main failed: ! [rejected] main -> main (non-fast-forward)`). Smoke test extended with behind-remote scenario (15 checks).

---

## 4. File Tree (current, complete)

```
autopush/
├── .vscode/           launch.json · tasks.json · extensions.json (F5 dev host)
├── .gitignore · .vscodeignore · eslint.config.mjs · LICENSE       (MIT)
├── package.json / package-lock.json / tsconfig.json · README.md   (user-facing, ships in vsix)
├── autopush-0.1.0.vsix             (fresh build; excludes src/ and test/)
├── src/
│   ├── extension.ts                # activate/deactivate + 4 commands + status bar/progress wiring
│   ├── security/   secretStorage.ts · authGuard.ts · dataSanitizer.ts
│   ├── git/        gitService.ts (incl. getDefaultBranch) · branchManager.ts · conflictHandler.ts
│   ├── github/     octokitClient.ts
│   ├── queue/      commitQueue.ts · debouncedReadme.ts
│   ├── commands/   commitAndPush.ts · generateReadme.ts · openPullRequest.ts
│   │               configureApiKeys.ts · configureSettings.ts
│   ├── ai/         commitMessageGenerator.ts · readmeGenerator.ts · providerFactory.ts
│   │   ├── providers/ aiProvider.ts · copilotProvider · openaiProvider · anthropicProvider
│   │   │             geminiProvider · ollamaProvider · llamaCppProvider · httpClient.ts
│   │   │             modelResolver.ts · ruleBasedProvider.ts
│   │   └── prompts/  commitPrompt.ts · rootReadmePrompt.ts · packageReadmePrompt.ts
│   ├── ui/         commitMessageInput.ts · branchPicker.ts · readmePreview.ts · prPrompt.ts
│   │                offlineBanner.ts · apiKeyInput.ts · configWebview.ts · progress.ts · statusBar.ts
│   ├── utils/      codeAnalyzer.ts · monorepoDetector.ts · cacheManager.ts · config.ts · logger.ts
│   └── types/      index.ts
└── out/                           (compiled JS + .map, gitignored)
```

Tests (`test/`): `commitMessage` · `commitQueue` · `aiProviders` · `codeAnalysis` · `readmeGenerator` · `prAndOffline` · `settingsAndKeys` · `polish` · `smoke` (e2e, real git, added 2026-08-09) · `extensionIntegration` + `runAll.js` + `stubs/vscode.js`.

---

## 5. Settings Schema (as contributed in package.json)

Quick reference (defaults):

| Key | Default |
|-----|---------|
| `autopush.ai.provider` | `copilot` |
| `autopush.ai.model` | `gpt-4o` (note: per-provider default is substituted at runtime) |
| `autopush.ai.ollamaUrl` / `ai.llamaCppUrl` | `http://localhost:11434` / `http://localhost:8080` |
| `autopush.readme.mode` | `ai` (`manual` clears touch) |
| `autopush.readme.autoGenerate` / `verifyBeforePost` / `generateRoot` / `generatePackages` | `true` |
| `autopush.readme.badges.{version,license,ciStatus}` | `true` |
| `autopush.readme.standardSections` | `[installation, usage, api, contributing, license]` |
| `autopush.readme.allowAiExtras` | `false` |
| `autopush.commit.askBranch` / `detectBreakingChanges` | `true` |
| `autopush.git.forceAutoRebase` / `debounceMs` / `promptForPr` | `false` / `3000` / `true` |
| `autopush.monorepo.packagePriority` | `[npm, pip, cargo, go, maven]` |
| `autopush.monorepo.detectWorkspaces` | `true` |
| `autopush.offline.enabled` / `cacheTtlHours` / `showCacheIndicator` | `true` / `24` / `true` |
| `autopush.security.telemetry` | `false` |

Secret keys (in SecretStorage, not settings): `openai.apiKey` · `anthropic.apiKey` · `gemini.apiKey`. GitHub auth uses `vscode.authentication` `repo` scope (no stored PAT needed).

---

## 6. How to Build / Test (all verified working)

Run from `…\autopush`:

```bash
npm install            # one-time (node_modules present, lockfile committed)
npm run compile        # tsc -> out/
npm run watch          # tsc in watch mode (background for F5)
npm run lint           # eslint . (flat config; test/** ignored)
npm test               # node test/runAll.js → runs all 9 suites
npm run package        # vsce package → autopush-0.1.0.vsix
npm audit              # 0 vulnerabilities
```

### F5 / extension host
`.` is not required — first F5 prompts to pick "Run Extension" and VS Code auto-creates the launch config. Then:
- `F5` → Extension Development Host window opens with AutoPush loaded (status bar shows `$(git-commit) AutoPush: <provider>`).
- Commands (Ctrl/Cmd+Shift+P):
  - `AutoPush: Commit & Push`
  - `AutoPush: Generate README`
  - `AutoPush: Configure API Keys`
  - `AutoPush: Configure Settings`
- **Never** run workflows on this repo itself (instruction: never `git commit` on the dev repo). Use a scratch repo.

### Test suite counts (last full run — all green)
commitMessage 19 · commitQueue (all) · aiProviders 31 · codeAnalysis 41 · readmeGenerator 44 · prAndOffline 31 · settingsAndKeys 36 · polish 19 · smoke **15** · extensionIntegration 10.

---

## 7. Verification Status (last run, 2026-08-09)

| Check | Command | Result |
|-------|---------|--------|
| Build | `npm run compile` | ✅ 0 errors (strict TS) |
| Lint | `npm run lint` | ✅ 0 errors |
| Tests | `npm test` | ✅ ALL SUITES PASSED (10 suites incl. e2e smoke) |
| Audit | `npm audit` | ✅ 0 vulnerabilities |
| Package | `npm run package` | ✅ `autopush-0.1.0.vsix` (51 files, 73.43 KB, ships `readme.md`) |
| Headless install | `code --extensions-dir <tmp> --install-extension <vsix>` | ✅ installed as `placeholder.autopush` in isolated dir |
| e2e smoke | `test/smoke.test.js` (release `out/` + real git + bare remote) | ✅ 9 checks: conventional commit → real commit → real push → remote HEAD == local → queue drained |

---

## 8. Decisions Already Made (do NOT re-litigate)

Per the plan, all final:
- **Commit style:** Conventional Commits + auto `BREAKING CHANGE`
- **AI provider order:** Copilot → OpenAI → Anthropic → Gemini → Ollama → llama.cpp
- **README mode:** manual (never touch) vs AI (generate → preview → accept/replace)
- **README scope:** root + per-package; detection priority npm > pip > cargo > go > maven (configurable)
- **Badges:** version/license/CI (shields.io), each toggleable
- **Conflicts:** prompt (rebase/merge/abort); `forceAutoRebase` opt-in
- **PR:** optional prompt after push (uses VS Code GitHub sign-in, no uploaded PAT)
- **Offline:** cached analysis + banner, 24h TTL
- **Concurrency:** sequential queue + 3s debounce
- **Security:** SecretStorage only, telemetry off, sanitized logs, least-privilege activation
- **GitHub REST:** fetch-based `OctokitClient` (no `@octokit/rest` dependency); runtime deps: none
- **Packaging:** `vsce` pinned to `@vscode/vsce@^3.x` (keeps `npm audit` clean)

---

## 9. What Remains / Suggested Next Steps

All 11 phases + packaging done; remaining items are the ones that need external input or an interactive host:

| Item | Status / Note |
|------|---------------|
| `repository` field in `package.json` | **Voluntarily skipped** (2026-08-09). No GitHub repo exists yet. `vsce package` still prints the missing-repository WARNING (use `--allow-missing-repository` to silence). Add the URL when a repo is created; also update `publisher` from `placeholder`. |
| Extension `README.md` | ✅ **Done** — `autopush/README.md` written and now ships inside the vsix. |
| Real-world smoke test | ✅ **Done (headless)** — `test/smoke.test.js` (in `npm test`) drives compiled `out/` with real git against a scratch repo + bare remote (commit, push, remote-ref parity, no lock). Also verified the `.vsix` installs via `code --install-extension`. Optional remaining: manual F5 run to eyeball the webviews/status bar. |
| Binary published to Marketplace | 🔒 Blocked — needs a real `publisher` id (currently `placeholder`) + Azure DevOps PAT. |
| Deeper AI e2e with a live key | 🔒 Blocked — BYOK keys validated + providers unit-tested against inline mocks; a live-key smoke test needs a real key. |

**Recommended next action for a continuing agent:** `npm install && npm test` to confirm this baseline (now 10 suites), then either create a GitHub repo to unblock `repository` + `publisher`, or do a manual F5 walkthrough.

---

## 10. Quick Start for the Next AI Agent

1. Read this file end-to-end. ✅
2. Baseline check: `cd autopush && npm install && npm run compile && npm run lint && npm test`
3. Project lives at `C:\Users\adity\OneDrive\Desktop\Project\github extension\autopush`.
4. All 11 plan phases are complete — extend (or improve) rather than build.

### Style / architecture rules (unchanged)
- **No `git commit` on the dev repo** (user instruction).
- All git ops via `GitService.run()`; all secrets via `SecretStorage` (`autopush.` prefix); all logs via `Logger` (pre-sanitized output channel).
- `commitQueue` singleton serializes commits; queue tasks stay short.
- Settings are read once at activation via `getSettings()`.
- TypeScript strict, `noUnusedLocals`/`noUnusedParameters`, no code comments unless asked, no emojis in code, source maps on.
- Test pattern: standalone `test/*.test.js`, `Module._resolveFilename` intercepts `vscode` → `test/stubs/vscode.js` (mock output channel writes `[vscode-channel]` to stderr), `stubs/` also mocks `authentication`, `createStatusBarItem`, `StatusBarAlignment`, config change listeners.
- CRLF line endings; git auto-CRLF warnings are harmless.

---

## 11. Original Design Reference

- `C:\Users\adity\OneDrive\Desktop\Project for claude\github extension\.opencode\plans\AUTOPUSH_README_GENERATOR_PLAN.md` — authoritative plan (all phases/deliverables/decisions).
- `C:\Users\adity\OneDrive\Desktop\Project for claude\github extension\.opencode\plans\Gitext summary.txt` — condensed/older export of the same plan.

---

*End of state file.*