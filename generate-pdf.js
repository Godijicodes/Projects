const PDFDocument = require('pdfkit');
const fs = require('fs');

const doc = new PDFDocument({ margin: 50, size: 'A4' });
doc.pipe(fs.createWriteStream('AutoPush_Interview_QA.pdf'));

// Title
doc.fontSize(24).font('Helvetica-Bold').text('AutoPush & README Generator', { align: 'center' });
doc.moveDown(0.5);
doc.fontSize(16).font('Helvetica').text('Technical Interview Q&A', { align: 'center' });
doc.moveDown(0.3);
doc.fontSize(10).font('Helvetica-Oblique').text('VS Code Extension — 30 Questions & Answers', { align: 'center' });
doc.moveDown(1);

const questions = [
  {
    q: "What is AutoPush and what are its three core features?",
    a: "AutoPush is a VS Code extension with three core features: (1) Auto-commit staged changes with AI-generated Conventional Commits, (2) Auto-push to origin/branch with optional PR prompt, (3) Auto-generate READMEs for repo root and monorepo packages with badges and preview webview."
  },
  {
    q: "Which AI providers does AutoPush support and in what priority order?",
    a: "Copilot (vscode.lm) → OpenAI → Anthropic → Gemini → Ollama → llama.cpp. The provider is chosen via `autopush.ai.provider` setting. Falls back to rule-based commit message generation when all providers are unavailable."
  },
  {
    q: "How does AutoPush handle offline scenarios?",
    a: "Workspace analysis is cached via CacheManager (SHA-256 keys, 24h TTL in globalStorageUri). When AI provider is down, it regenerates from cache and shows a 'Using cached analysis…' banner. Controlled by `autopush.offline.enabled` and `cacheTtlHours`."
  },
  {
    q: "Explain the security model for API keys and GitHub authentication.",
    a: "API keys stored in VS Code SecretStorage with `autopush.` prefix only. GitHub auth uses `vscode.authentication` with `repo` scope — no PAT stored. Telemetry off by default. Logs sanitized (redacts sk-, sk-ant-, Bearer, ghp_, AIza, etc.). Zero runtime dependencies."
  },
  {
    q: "What is the commit message format and how are breaking changes detected?",
    a: "Conventional Commits: `type(scope): description` with auto `BREAKING CHANGE` footer. Breaking change detection via `detectBreakingChanges` setting — analyzes diff for breaking patterns (e.g., removed exports, signature changes). RuleBasedProvider fallback formats without AI."
  },
  {
    q: "How does the commit queue work and why is it sequential?",
    a: "CommitQueue processes commits sequentially (concurrency=1) to avoid race conditions. DebouncedTrigger adds 3s delay after commit before triggering README generation. Wired in extension.ts activation."
  },
  {
    q: "Describe the README generation pipeline for monorepos.",
    a: "monorepoDetector finds workspaces (priority: npm > pip > cargo > go > maven, configurable). codeAnalyzer extracts repo slug, origin URL, package manifests. readmeGenerator uses AI (rootReadmePrompt/packageReadmePrompt) with template fallback. Preview webview shows Edit/Preview tabs with Accept/Reject."
  },
  {
    q: "How does AutoPush create pull requests?",
    a: "octokitClient.ts uses fetch-based GitHub REST (no @octokit/rest). After push, if `git.promptForPr=true`, prPrompt shows Create PR/Skip. Gets owner/repo from remote URL, uses GitHub auth via AuthGuard, creates PR via OctokitClient.createPullRequest, opens PR URL in browser."
  },
  {
    q: "What is the sync-before-push feature added in Phase 12?",
    a: "Before push, runs `git fetch`, checks `status.behind`. If local is behind remote, prompts rebase/merge/cancel (respects `forceAutoRebase`). On push failure, surfaces sanitized git stderr in notification (e.g., non-fast-forward rejection)."
  },
  {
    q: "How are merge conflicts handled?",
    a: "ConflictHandler detects conflicts, prompts user: rebase / merge / abort. Respects `autopush.git.forceAutoRebase` for automatic rebase. BranchManager handles branch operations."
  },
  {
    q: "What settings control README generation behavior?",
    a: "`readme.mode` (ai/manual), `autoGenerate`, `verifyBeforePost`, `generateRoot`, `generatePackages`, `badges.{version,license,ciStatus}`, `standardSections` array, `allowAiExtras`. All in package.json settings schema."
  },
  {
    q: "How does the config webview work and what does it configure?",
    a: "configWebview.ts creates CSP-nonce'd webview form. Configures: provider/model/URLs, README/commit/git/monorepo/offline toggles, sections, package priority. Uses settingsToForm/formToPatches/persistSettingsForm to read/write VS Code settings."
  },
  {
    q: "What is the test structure and how many tests pass?",
    a: "10 test suites: commitMessage (19), commitQueue, aiProviders (31), codeAnalysis (41), readmeGenerator (44), prAndOffline (31), settingsAndKeys (36), polish (19), smoke (15 e2e), extensionIntegration (10). All green. Run via `npm test` (test/runAll.js)."
  },
  {
    q: "How is the extension packaged and what is the output?",
    a: "`npm run package` uses vsce to create `autopush-0.1.0.vsix` (51 files, ~73 KB). .vscodeignore excludes src/ and test/. README.md ships in vsix. Headless install verified via `code --install-extension`."
  },
  {
    q: "What git operations does GitService support?",
    a: "staged diff, commit, push, pull, fetch, branches, stage, stash, merge, rebase, conflict ops, getDefaultBranch. All return typed results + GitError. run() logs stderr at INFO on failure for diagnostics."
  },
  {
    q: "Explain the AI provider abstraction and factory pattern.",
    a: "aiProvider.ts defines ABI: isAvailable(), complete(), stream?. providerFactory.ts reads BYOK keys from SecretStorage, instantiates provider based on `autopush.ai.provider`. modelResolver.ts provides per-provider default models (e.g., gpt-4o for OpenAI)."
  },
  {
    q: "How does the rule-based commit message fallback work?",
    a: "ruleBasedProvider.ts generates Conventional Commit messages without AI. Infers type (feat/fix/chore/docs/refactor/test/style/perf) from file paths and diff patterns. Adds scope from directory structure. No external dependency."
  },
  {
    q: "What is the CacheManager and FileCacheStore?",
    a: "CacheManager with FileCacheStore persists analysis to globalStorageUri. Keys are SHA-256 of workspace content. 24h TTL (configurable). Used for offline README generation and commit message context."
  },
  {
    q: "How does the status bar item work?",
    a: "statusBar.ts shows provider name + sync~spin busy indicator. Click triggers 'Commit & Push' command. Refreshes on config change. Shows `AutoPush: <provider>` format."
  },
  {
    q: "What progress notifications are shown to users?",
    a: "ui/progress.ts wraps VS Code withProgress for long operations: commit, push, README generation, PR creation. Shows success notifications with details (push result, README files written)."
  },
  {
    q: "How are API keys validated per provider?",
    a: "configureApiKeys.ts validates: OpenAI (sk-), Anthropic (sk-ant-), Gemini (AIza). Keys stored in SecretStorage. Picker UI for set/remove per provider."
  },
  {
    q: "What is the monorepo detection priority and how is it configurable?",
    a: "Default priority: npm > pip > cargo > go > maven. Configurable via `autopush.monorepo.packagePriority`. detectWorkspaces toggle enables/disables glob-based workspace detection."
  },
  {
    q: "How does the extension activate and what commands are registered?",
    a: "extension.ts activates on *, registers 4 commands: commitAndPush, generateReadme, configureApiKeys, configureSettings. Wires status bar, progress, commit queue, debounced README trigger."
  },
  {
    q: "What linting and type-checking standards are enforced?",
    a: "Strict TypeScript (noUnusedLocals, noUnusedParameters, strict). Flat ESLint config. `npm run lint` passes with 0 errors. Source maps enabled. No code comments unless asked."
  },
  {
    q: "How does the README preview webview handle Accept/Reject?",
    a: "readmePreview.ts creates webview with Edit/Preview tabs. Accept writes README to disk. Reject discards. Uses ReadmePreviewFn callback. CSP-nonce'd for security."
  },
  {
    q: "What is the debounced README trigger timing and purpose?",
    a: "3s debounce (autopush.git.debounceMs) after commit before generating README. Prevents excessive regeneration during rapid commits. DebouncedTrigger in queue/."
  },
  {
    q: "How are git errors surfaced to the user?",
    a: "GitService.run() logs stderr at INFO on failure. commitAndPush.ts catches push failures, shows notification with sanitized git stderr (e.g., '! [rejected] main -> main (non-fast-forward)')."
  },
  {
    q: "What badge types are supported in generated READMEs?",
    a: "Version, License, CI Status badges via shields.io. Each toggleable via `readme.badges.{version,license,ciStatus}`. Package table included for monorepos."
  },
  {
    q: "How does the extension handle multiple git remotes?",
    a: "extractOriginUrl gets origin remote. parseRepoFromRemoteUrl parses owner/repo from various URL formats (HTTPS, SSH, GitHub CLI). Used for PR creation."
  },
  {
    q: "What is the difference between manual and AI README modes?",
    a: "`readme.mode=manual` never touches README files. `readme.mode=ai` generates → shows preview webview → user Accepts/Rejects. `autoGenerate` toggle enables/disables automatic generation on commit."
  },
  {
    q: "How are settings migrated from webview form to VS Code settings?",
    a: "configureSettings.ts: settingsToForm() reads current settings → formToPatches() diffs form vs settings → persistSettingsForm() applies via workspace configuration API. Supports all setting categories."
  },
  {
    q: "What is the smoke test and what does it verify?",
    a: "test/smoke.test.js (15 checks) drives compiled out/ with real git against scratch repo + bare remote. Verifies: conventional commit → real commit → real push → remote HEAD == local → queue drained. Runs in npm test."
  },
  {
    q: "What remains to be done before marketplace publication?",
    a: "(1) Add repository field to package.json (currently skipped — no GitHub repo exists). (2) Change publisher from 'placeholder' to real Azure DevOps publisher ID. (3) Optional: manual F5 walkthrough for webviews/status bar. (4) Live-key AI e2e test needs real BYOK key."
  },
  {
    q: "How would you extend AutoPush to support a new AI provider?",
    a: "1. Add provider in ai/providers/ implementing aiProvider.ts ABI (isAvailable, complete, stream?). 2. Add default model in modelResolver.ts. 3. Register in providerFactory.ts. 4. Add API key validation in configureApiKeys.ts. 5. Add provider to settings enum in package.json."
  },
  {
    q: "Explain the data flow for 'Commit & Push' command.",
    a: "User clicks status bar / runs command → commitAndPush.ts → GitService.getStagedDiff() → CommitQueue.enqueue() → commitMessageGenerator.generate() (AI or rule-based) → GitService.commit() → syncBeforePush() (fetch, check behind, rebase/merge) → GitService.push() → if promptForPr: prPrompt → octokitClient.createPullRequest() → DebouncedTrigger.scheduleReadme() → README generation after 3s."
  }
];

// Add questions
questions.forEach((item, i) => {
  if (i > 0 && i % 5 === 0) {
    doc.addPage();
  }
  
  doc.fontSize(12).font('Helvetica-Bold').text(`Q${i + 1}. ${item.q}`);
  doc.moveDown(0.3);
  doc.fontSize(10).font('Helvetica').text(item.a, { align: 'left' });
  doc.moveDown(0.8);
});

// Add "What Remains" section
doc.addPage();
doc.fontSize(18).font('Helvetica-Bold').text('What Remains to Build / Next Steps', { underline: true });
doc.moveDown(0.5);

const remaining = [
  {
    item: "Repository field in package.json",
    status: "Voluntarily skipped — no GitHub repo exists yet. vsce package prints missing-repository WARNING. Add URL when repo created; update publisher from 'placeholder'."
  },
  {
    item: "Extension README.md",
    status: "✅ Done — autopush/README.md written and ships inside vsix."
  },
  {
    item: "Real-world smoke test",
    status: "✅ Done (headless) — test/smoke.test.js drives compiled out/ with real git against scratch repo + bare remote. Also verified .vsix installs via code --install-extension. Optional: manual F5 run to eyeball webviews/status bar."
  },
  {
    item: "Binary published to Marketplace",
    status: "🔒 Blocked — needs real publisher ID (currently 'placeholder') + Azure DevOps PAT."
  },
  {
    item: "Deeper AI e2e with live key",
    status: "🔒 Blocked — BYOK keys validated + providers unit-tested against inline mocks; live-key smoke test needs real key."
  }
];

remaining.forEach((item, i) => {
  doc.fontSize(11).font('Helvetica-Bold').text(`${i + 1}. ${item.item}`);
  doc.moveDown(0.2);
  doc.fontSize(10).font('Helvetica').text(item.status);
  doc.moveDown(0.5);
});

doc.moveDown(1);
doc.fontSize(10).font('Helvetica-Oblique').text('Generated from THEGITEXTENSIONPROJECT.md — AutoPush & README Generator v0.1.0', { align: 'center' });

doc.end();

console.log('PDF generated: AutoPush_Interview_QA.pdf');