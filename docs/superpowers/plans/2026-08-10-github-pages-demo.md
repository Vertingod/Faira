# Faira GitHub Pages 静态试用页实施计划

> **For agentic workers:** Execute this plan task-by-task and verify each checkpoint before moving on.

**Goal:** Build a self-contained Faira browser demo and publish the `docs/` directory through GitHub Pages without touching the Next.js/Supabase application.

**Architecture:** Keep the demo as one dependency-free HTML file with inline CSS and JavaScript. Store demo state in `localStorage`, calculate balances in integer cents, and use the official GitHub Pages Actions workflow to deploy the static `docs/` directory.

**Tech Stack:** HTML5, CSS3, browser JavaScript, `localStorage`, GitHub Pages Actions.

---

### Task 1: Add the static interactive demo

**Files:**
- Create: `docs/demo.html`

- [ ] Create the mobile-first layout with overview, members, expense form, expense list, and settlement panels.
- [ ] Add browser-only state management, sample data, member creation, expense creation/deletion, reset, and clear actions.
- [ ] Calculate paid, owed, net balance, and greedy settlement transfers using integer cents.
- [ ] Keep all assets inline and show a clear no-backend data notice.

### Task 2: Add the Pages entry document and workflow

**Files:**
- Create: `docs/index.html`
- Create: `.github/workflows/deploy-pages.yml`

- [ ] Redirect the Pages root to `demo.html` while retaining an accessible fallback link.
- [ ] Configure Pages permissions, artifact upload, deployment, manual trigger, and `main` push trigger.

### Task 3: Update public repository guidance

**Files:**
- Modify: `README.md`

- [ ] Add the static demo entry and explain that it is browser-local rather than Supabase-backed.
- [ ] Document the GitHub Pages activation path and the expected repository Pages URL pattern without claiming that an unverified deployment is live.

### Task 4: Verify the deliverable

**Files:**
- Verify: `docs/demo.html`, `docs/index.html`, `.github/workflows/deploy-pages.yml`, `README.md`

- [ ] Run `git diff --check`.
- [ ] Run the existing `npm run verify` suite to confirm the application remains unaffected.
- [ ] Run a local static-server smoke check and assert the demo page contains its key controls and workflow file has the required Pages permissions.
- [ ] Review `git status` and report that no staging, commit, push, or online GitHub setting changes were performed.
