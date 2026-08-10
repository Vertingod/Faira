# Faira Implementation Plan

> **Document status: historical implementation plan.** This file records the original phased build plan and is not a claim that every planned task is complete. See [`README.md`](../README.md) and [`docs/roadmap.md`](./roadmap.md) for current status.

> **For agentic workers:** REQUIRED SUB-SKILL: Use systematic debugging for unexpected failures and test-driven development for settlement/money logic. Implement task-by-task and verify after each phase.

**Goal:** Build Faira, a from-scratch mobile-first AA ledger app for travel, parties, roommates, and couples.

**Architecture:** The app is a Next.js App Router project with TypeScript, Tailwind CSS, shadcn/ui, Supabase, and isolated business logic in `src/lib`. UI components render data only; settlement and money logic are independently tested.

**Tech Stack:** Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Supabase SDK, react-hook-form, zod, motion/react, html-to-image, Vitest or Jest, Vercel.

---

## Important Workspace Rule

Faira is maintained as an independent codebase. Do not rebrand, copy, or directly modify an external project to produce Faira.

Create and implement Faira in:

```powershell
<repository-root>
```

---

## Phase 1: Initialize independent Faira app

### Task 1.1: Create Next.js project

**Directory:** `<repository-root>`

- [ ] Run this from the parent directory:

```powershell
Set-Location <workspace-root>
npx create-next-app@latest Faira --ts --tailwind --eslint --app --src-dir --import-alias '@/*'
```

Expected result:

- `<repository-root>\package.json` exists.
- `src\app\page.tsx` exists.
- `src\app\layout.tsx` exists.

If `Faira` already exists and create-next-app refuses to run, create the app in `Faira-app-temp`, then move generated files into `Faira` while preserving `docs`.

### Task 1.2: Install app dependencies

**File:** `<repository-root>\package.json`

- [ ] Inspect current package first:

```powershell
Set-Location '<repository-root>'
Get-Content package.json
```

- [ ] Install runtime dependencies:

```powershell
npm install @supabase/supabase-js @supabase/ssr zod react-hook-form @hookform/resolvers motion html-to-image lucide-react sonner clsx tailwind-merge class-variance-authority
```

- [ ] Install dev dependencies:

```powershell
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

### Task 1.3: Initialize shadcn/ui

- [ ] Run:

```powershell
npx shadcn@latest init
```

Recommended choices:

```text
Style: New York
Base color: Slate
CSS variables: yes
```

- [ ] Add components:

```powershell
npx shadcn@latest add button card badge input textarea select checkbox dialog sheet avatar tabs separator skeleton sonner
```

Expected result:

- `src\components\ui\button.tsx` exists.
- `src\components\ui\card.tsx` exists.
- `components.json` exists.

### Task 1.4: Add scripts

**File:** `<repository-root>\package.json`

- [ ] Ensure scripts include:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

If the generated Next.js version uses ESLint CLI instead of `next lint`, keep the generated lint command and still add `typecheck`, `test`, and `test:watch`.

### Task 1.5: Configure theme tokens

**Files:**

- `src\app\globals.css`
- `tailwind.config.ts` or `tailwind.config.js`

- [ ] Add Faira default theme CSS variables in `globals.css`:

```css
:root {
  --faira-background: #f7f8ff;
  --faira-primary: #4f46e5;
  --faira-secondary: #7c3aed;
  --faira-accent: #06b6d4;
  --faira-ink: #111827;
  --faira-muted: #6b7280;
  --faira-card: rgba(255, 255, 255, 0.78);
}

body {
  min-height: 100dvh;
  background: var(--faira-background);
  color: var(--faira-ink);
}
```

Do not use `h-screen` for mobile full-height layouts. Use `min-h-[100dvh]`.

### Task 1.6: Build Landing Page static UI

**Files:**

- Create: `src\components\marketing\hero-section.tsx`
- Create: `src\components\marketing\scenario-cards.tsx`
- Create: `src\components\marketing\feature-grid.tsx`
- Create: `src\components\marketing\phone-preview.tsx`
- Modify: `src\app\page.tsx`

Landing Page must include:

- Brand: Faira
- Tagline: 旅行聚会，分得清。
- CTA: 创建第一个账本
- Scenario cards: 旅行、聚餐、合租、情侣
- Feature grid: 快速记支出、自动算清、漂亮海报、移动端优先
- Phone preview card showing fake ledger dashboard

Verification:

```powershell
npm run lint
npm run typecheck
npm run dev
```

Open `http://localhost:3000` and check mobile viewport.

---

## Phase 2: Supabase schema and basic groups

### Task 2.1: Add environment example

**File:** `.env.example`

Add:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

### Task 2.2: Create Supabase clients

**Files:**

- Create: `src\lib\supabase\client.ts`
- Create: `src\lib\supabase\server.ts`

Client file exports browser client. Server file exports cookie-aware server client for App Router.

### Task 2.3: Add database SQL migration document

**File:** `supabase\schema.sql`

Create tables:

- profiles
- groups
- members
- expenses
- expense_participants

Use `amount_cents` and `share_amount_cents` integer fields.

### Task 2.4: Implement create group flow

**Files:**

- Create: `src\features\groups\schemas.ts`
- Create: `src\features\groups\actions.ts`
- Create: `src\features\groups\queries.ts`
- Create: `src\app\groups\new\page.tsx`
- Create: `src\app\groups\page.tsx`

Validation:

- Group name required.
- At least 2 members required.
- Scenario type required.
- Currency defaults to CNY.

Verification:

- Create a group.
- Confirm rows in `groups` and `members`.
- Dashboard list shows the group.

---

## Phase 3: Expense entry

### Task 3.1: Implement money utilities with tests first

**Files:**

- Create: `src\lib\money.ts`
- Create: `src\lib\money.test.ts`

Required functions:

```ts
export function parseCurrencyToCents(input: string): number
export function formatCents(cents: number, currency?: string): string
```

Tests:

- `123.45` converts to `12345`.
- `100` converts to `10000`.
- invalid input throws helpful error.
- `12345` formats as `¥123.45` for CNY.

### Task 3.2: Implement split utilities with tests first

**Files:**

- Create: `src\lib\split.ts`
- Create: `src\lib\split.test.ts`

Required function:

```ts
export function splitEvenly(amountCents: number, memberIds: string[]): Record<string, number>
```

Tests:

- `10000` split by 3 gives `3334, 3333, 3333`.
- shares sum to amount.
- empty participant list throws error.

### Task 3.3: Implement add expense page

**Files:**

- Create: `src\features\expenses\schemas.ts`
- Create: `src\features\expenses\actions.ts`
- Create: `src\features\expenses\queries.ts`
- Create: `src\app\groups\[groupId]\expenses\new\page.tsx`

Fields:

- amount
- title
- category
- paidByMemberId
- participantIds
- splitMode: all_equal or selected_equal
- date
- note

Verification:

- Add one expense.
- Confirm one row in `expenses`.
- Confirm N rows in `expense_participants`.
- Sum of participant shares equals expense amount.

---

## Phase 4: Dashboard and settlement

### Task 4.1: Implement settlement utilities with tests first

**Files:**

- Create: `src\lib\settlement.ts`
- Create: `src\lib\settlement.test.ts`

Required exports:

```ts
export type MemberBalance = {
  memberId: string
  name: string
  paidCents: number
  owedCents: number
  balanceCents: number
}

export type Transfer = {
  fromMemberId: string
  toMemberId: string
  amountCents: number
}

export function calculateBalances(input: ...): MemberBalance[]
export function simplifyTransfers(balances: MemberBalance[]): Transfer[]
```

Test cases:

1. Three people split 300 CNY, A paid all.
2. Two expenses cancel partially.
3. 100 CNY split by 3 with 1-cent remainder.
4. Selected members only.
5. Empty expenses.

### Task 4.2: Build Group Detail Dashboard

**Files:**

- Create: `src\components\groups\group-summary-card.tsx`
- Create: `src\components\groups\member-balance-card.tsx`
- Create: `src\components\expenses\expense-list.tsx`
- Modify: `src\app\groups\[groupId]\page.tsx`

Dashboard metrics:

- totalSpendCents
- averageSpendCents
- pendingSettlementCents
- memberCount
- latestExpense
- biggestExpense
- mostCommonCategory
- topPayer

### Task 4.3: Build Settlement page

**Files:**

- Create: `src\components\settlement\balance-list.tsx`
- Create: `src\components\settlement\transfer-list.tsx`
- Modify: `src\app\groups\[groupId]\settlement\page.tsx`

Verification:

- Settlement path matches tests.
- UI clearly says who pays whom.

---

## Phase 5: Poster generation

### Task 5.1: Build Poster component

**Files:**

- Create: `src\components\poster\settlement-poster.tsx`
- Create: `src\components\poster\poster-actions.tsx`

Poster requirements:

- Aspect ratio 9:16.
- Includes Faira brand.
- Includes group name.
- Includes scenario type.
- Includes total spend and average spend.
- Includes member net balances.
- Includes simplified transfer path.
- Includes date.

### Task 5.2: Generate PNG with html-to-image

Use `html-to-image` on the poster DOM node.

Verification:

- Click Generate.
- Loading state appears.
- PNG downloads.
- Downloaded image is readable and visually polished.

---

## Phase 6: PWA, polish, deployment

### Task 6.1: Add PWA manifest

**Files:**

- Create or modify: `public\manifest.webmanifest`
- Modify: `src\app\layout.tsx`

Manifest:

```json
{
  "name": "Faira",
  "short_name": "Faira",
  "description": "旅行聚会，分得清。",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#F7F8FF",
  "theme_color": "#4F46E5"
}
```

### Task 6.2: Add empty/loading/error states

Required states:

- No groups.
- No expenses.
- No settlement needed.
- Supabase request failed.
- Poster generation failed.

### Task 6.3: Final verification

Run:

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

Manual path:

1. Open app on mobile viewport.
2. Create group.
3. Add 3 members.
4. Add 2 expenses.
5. Open dashboard.
6. Open settlement.
7. Generate poster.
8. Download PNG.

---

## Definition of Done

Faira MVP is done when:

1. A user can create a group with members.
2. A user can add expenses with selected participants.
3. The app calculates balances correctly with tests.
4. The app outputs a clear minimal settlement path.
5. The app generates a polished 9:16 settlement poster.
6. Mobile experience looks like a consumer app, not an admin dashboard.
The project is an independent Faira codebase with its own product positioning, visual language, and implementation.
