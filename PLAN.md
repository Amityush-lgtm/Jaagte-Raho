# JAAGTE RAHO — Implementation Plan

> **Audience:** humans and AI coding agents (Claude, Tirion, Codex, etc.) picking this project up cold.
> **Read order:** §0 → §1 → §3 → §13 (work breakdown). Everything else is reference.
> **Last updated:** Thu 2026-12-17, 23:55 IST. **Hard deadline: Wed 2026-12-23, 23:59 IST** (target submit by 20:00 IST).

---

## 0. How to use this document (rules for AI agents)

1. **Do tasks in the order of §13.** Each task has an ID (`T0`, `T1`...), dependencies, and *acceptance criteria*. A task is done only when its acceptance criteria pass.
2. **Never invent APIs.** Anything marked `⚠ VERIFY` in §3 is unconfirmed. Confirm it from the source (docs/CLI help) and record the result in `docs/VERIFIED.md` before building on it.
3. **Do not weaken the guardrails in §9** (Guardian may only add test files; Judge decides alone; budget cap; kill switch).
4. **Do not touch `target/src/**`** except through the Saboteur's sandbox copy. The real source is the thing we are protecting.
5. **Persist before acting.** Every state transition is written to disk (atomic write) *before* the next side effect. This is what makes the pull-the-plug test pass.
6. **Keep the README honest.** List every AI tool used (hackathon rule). Do not claim features that are not built.
7. When unsure, prefer the simpler option that still satisfies the hackathon requirements in §1, and log the decision in `docs/DECISIONS.md`.

---

## 1. Hackathon contract (source of truth)

Event: **Night Shift Hackathon** (WeMakeDevs × Sonar × Future AGI). Online, **Dec 17–23, 2026**. Submissions close **Dec 23, 11:59 PM IST**.
Page: https://www.wemakedevs.org/hackathons/nightshift

**Challenge:** pick a boring recurring dev chore; build **2+ agents** that do it **unattended**; output must be **checked and trustworthy by morning**. Build with **Tirion** (Sonar's coding agent), run on **Omega** (Future AGI's open-source agent framework, Apache-2.0).

### Hard requirements (miss any → cannot win)
| # | Requirement |
|---|---|
| R1 | **Both** Tirion and Omega used meaningfully. Using only one cannot win. |
| R2 | Public GitHub repo **started during the hackathon**, README explaining what agents do and how to run them. |
| R3 | **SonarQube Cloud** project link, **quality gate passing on `main`**. |
| R4 | **Run log showing ≥ 6 hours of unattended operation.** Answering an agent prompt counts as touching it. |
| R5 | **Demo video ≤ 3 min** showing: Tirion building, agents working, and the **pull-the-plug test**. |
| R6 | **Pull-the-plug test:** stop the process mid-job, restart, confirm it resumes from the last saved step **without redoing finished work**. Finalist judges re-run this themselves. |
| R7 | Feedback form on Tirion and Omega. |
| R8 | Personal time/equipment only; no employer code, data, or secrets. Real repo we're allowed to use (sample app OK). |
| R9 | Any other AI tools used must be **listed in the README**. |
| R10 | Every team member registers individually. |

### Scoring (100 pts)
25 Tirion + SonarQube use (Sonar) · 25 Omega use (Future AGI) · **20 how well the two work together** (tiebreaker) · 20 "would a real team leave it running?" (WeMakeDevs) · 10 demo video.

### Bonuses (cheap to chase)
- **Best Morning Report** (AirPods 5 each) → invest in the report (§11.1).
- **Best social post** (keyboard) → post on X + LinkedIn before close; include links in submission.
- **Star `future-agi/omega` on GitHub** before close (random draw).

Resources: Tirion `tirioncode.com/docs/quickstart/`, `github.com/tirioncode/tirion` · Omega `github.com/future-agi/omega` (docs in `docs/public-docs`, cookbook `examples/cookbook`, recipes 39/41/52 referenced by the hackathon) · Sonar signup `sonarsource.com` (free for public projects) · Help: WeMakeDevs Discord, Tirion GitHub Discussions, community.sonarsource.com, Omega GitHub issues.

---

## 2. Problem statement & product

**Chore:** *Test suites that look healthy but don't catch bugs.* Line coverage says 90%, yet changing `>=` to `>` in pricing code breaks nothing. Nobody has time to harden tests by hand.

**Product — "Jaagte Raho"** (by Team Fukrey): overnight, an adversarial agent crew hardens a codebase's tests.
A **Saboteur** plants realistic bugs (in a sandbox copy). A **Guardian** (driving **Tirion**) writes tests that catch them. A **Judge** accepts only tests that provably pass on the real code and fail on the bug. A **Reporter** produces a **morning report** with the mutation score before vs. after.

**Why a real team would leave it running (20-pt criterion):** it can only *add* tests (never edits source), every accepted test is machine-verified, everything unprovable goes to a "needs a human" list, there's a spend cap and a kill switch, and it resumes cleanly after a crash.

**Demo target:** a small TypeScript **cart & pricing engine** (money logic: discounts, coupons, tax, shipping, loyalty) with deliberately weak tests.

**Success metric:** mutation score on the target rises (e.g. ~50% → 80%+) over one unattended 6h+ run, with the SonarQube gate green.

---

## 3. Fact register (verified vs. unverified)

### ✅ Verified from public pages (as of 2026-12-15)
- **Omega**: open-source TypeScript framework, Apache-2.0, for long-running agents/crews. Needs **Node ≥ 22.18.0**. Install `npm i -g @future-agi/omega` (also `npx @future-agi/omega`, Homebrew `future-agi/tap/omega`, Docker `ghcr.io/future-agi/omega-server`). Libraries: `@future-agi/omega-core`. Python client: `omega-client`.
- Omega quickstart: `omega chat --backend echo "hello there"` → `Echo: hello there` (offline smoke test). `omega init app` → `npm install` → `omega dev` (Studio). Real model: export `OPENAI_API_KEY`, `omega chat --model openai:<model>`; 33 providers listed.
- Omega concepts: `agent({...})` + `runAgent`; `defineCrew` links specialist agents via tasks, output passed with `context`; durability via `DurableRunController` (submit goal), `FileDurableRunStore` (saves state each step), `DurableRunWorker` (resumes queued runs after crash/restart); Postgres/SQLite suggested for clusters; triggers from webhooks/schedules.
- Omega tool approval follows a policy/risk threshold (default high); handlers can approve, edit args, or refuse. **Unattended runs must configure this so nothing blocks on a prompt.**
- **Tirion**: proprietary (SonarSource), free Preview. Install on macOS/Linux: `curl -fsSL https://raw.githubusercontent.com/tirioncode/tirion/main/install.sh | sh`. Uses **your own model provider** (or a local model). Terminal commands: `/ask`, `/build` (default), `/diff`, `/review` (separate reviewer agent), `/cost`; `esc esc` stops a turn; permission cards need approval (`y` = allow once).

### ⚠ VERIFY (unknown — resolve in task T0 before depending on them)
| ID | Unknown | Why it matters | Fallback if negative |
|---|---|---|---|
| V1 | **Does Tirion have a headless / non-interactive mode** (e.g. `tirion exec`, `--print`, stdin prompt, API)? Run `tirion help` and `tirion help <topic>`. Docs list none. | Guardian must call Tirion without a human. **Biggest technical risk.** | Drive Tirion's TUI through a pseudo-terminal (`node-pty`), send `/build <prompt>`, auto-approve permission cards by sending `y`, detect completion by prompt-ready marker. |
| V2 | How to **pre-grant permissions / access level** in Tirion settings so cards don't block. | Unattended = no prompts allowed (R4). | Auto-send `y` via PTY; restrict Tirion's cwd to the sandbox dir. |
| V3 | Which model providers/keys Tirion accepts and how to configure. | Needed for setup. | Use a provider Tirion supports; or a local model. |
| V4 | How Tirion integrates with **SonarQube** ("SonarQube checks" page) — and whether it can read quality-gate results. | 25 pts + 20 "work together" pts. | Call SonarQube Cloud REST API ourselves from the Judge (§8.3). |
| V5 | Exact Omega signatures: `agent`, `defineCrew`, tools, `DurableRunController`, `FileDurableRunStore`, `DurableRunWorker`, schedules. Read `docs/public-docs`, `examples/cookbook` (recipes 39, 41, 52), and `packages/core/src`. | All orchestration depends on them. | Copy a cookbook recipe and adapt. |
| V6 | How an Omega agent should **call an external CLI as a tool** (Tirion, vitest, git). | Guardian/Judge need shell tools. | Wrap in a custom tool function that spawns a child process. |
| V7 | SonarQube Cloud endpoint for gate status. Believed: `GET https://sonarcloud.io/api/qualitygates/project_status?projectKey=<key>` with token. | Judge/Reporter gate polling. | Read from the PR decoration / GitHub check instead. |
| V8 | Stryker + Vitest versions install and run cleanly on Node ≥ 22. | Mutation score is the headline metric. | Pin versions; or fall back to a small custom mutation scorer built on the Saboteur's own patches. |

**Rule:** when a V-item is resolved, append the result (command output / doc link) to `docs/VERIFIED.md` and update this table.

---

## 4. Architecture

```
                      ┌──────────────────────────── Omega runtime (durable) ───────────────────────────┐
                      │                                                                                │
  jaagte-raho start ─▶ Orchestrator (defineCrew) ──▶ loop: pick next Round                             │
                      │                                                                                │
                      │   ┌───────────┐ mutant.patch ┌────────────┐ test file  ┌───────────┐            │
                      │   │ SABOTEUR  │────────────▶│  GUARDIAN  │───────────▶│   JUDGE   │──accept──▶ commit test
                      │   │ (LLM)     │  (sandbox)   │ (Omega ag. │ (Tirion    │ (code,    │──reject──▶ retry ≤2 → NEEDS_HUMAN
                      │   └───────────┘              │  → Tirion) │  /build)   │  not LLM) │            │
                      │        ▲                      └────────────┘            └───────────┘            │
                      │        │ difficulty ramp                                    │ events.ndjson      │
                      │        └────────────────────────────────────────────────────┘                    │
                      │                                                                                │
                      └─▶ REPORTER (LLM + templates) ─▶ reports/morning-report.html + .md              │
                                                                                                       │
   state/ (atomic JSON per round)  ·  events.ndjson (append-only)  ·  dashboard (SSE) reads both ──────┘
```

### Components
| Component | Type | Responsibility |
|---|---|---|
| **Orchestrator** | Omega crew + `DurableRunController/Worker` | Runs rounds; owns resume; enforces budget/kill-switch/difficulty ramp. |
| **Saboteur** | Omega agent (LLM) | Given a source file, proposes **one** realistic bug as a patch applied to a **sandbox copy**. Must confirm the mutant *survives* the existing suite (otherwise nothing to fix). |
| **Guardian** | Omega agent that **invokes Tirion** | Given the surviving mutant, produces a new test file under `tests/chowkidar/`. |
| **Judge** | **Deterministic code** (no LLM verdict) | Accept/reject by hard checks (§8). LLM may *explain* a rejection; it never decides. |
| **Reporter** | Omega agent + HTML template | Builds the morning report from state + events. |
| **Dashboard** | Tiny Node server + static page | Live scoreboard via SSE. Optional but valuable for the demo. |
| **CLI** | `jaagte-raho` (Node) | `start`, `status`, `stop`, `plug-test`, `report`. |

**Division of labour (judged "work together", 20 pts):** Omega owns orchestration, durability, scheduling, tool-approval policy. Tirion owns writing/reviewing code (Guardian's hands; optionally `/review` as a second opinion on a drafted test). SonarQube owns the quality gate and issue feedback; **a gate failure or new Sonar issue on a test PR is fed back to Guardian as a retry reason**.

### Tech stack
Node ≥ 22.18, TypeScript, Vitest (target tests), Stryker (`@stryker-mutator/core` + `vitest-runner`) for scoring, `node-pty` only if V1 is negative, GitHub Actions for Sonar scan on push/PR.

---

## 5. Repository layout (target end state)

```
jaagte-raho/
├─ PLAN.md                      # this file
├─ README.md                    # judges read this first (see §14)
├─ AGENTS.md                    # 10-line pointer to PLAN.md for AI tools
├─ docs/{VERIFIED.md,DECISIONS.md,SETUP.md}
├─ target/                      # the app being protected (cart-engine)
│  ├─ src/{money,pricing,coupons,tax,shipping,loyalty,validation,cart}.ts
│  ├─ tests/*.test.ts           # deliberately weak, human-owned, never modified by agents
│  ├─ tests/chowkidar/              # ONLY place Guardian may write (agent-owned)
│  ├─ stryker.config.json
│  └─ package.json
├─ crew/                        # the Omega project
│  ├─ src/{orchestrator,saboteur,guardian,judge,reporter,tools,config}.ts
│  ├─ src/state/{store,schema}.ts
│  ├─ src/tirion/{driver.ts}    # headless wrapper or PTY driver (V1)
│  └─ package.json
├─ dashboard/{server.ts,public/index.html}
├─ cli/jaagte-raho.ts
├─ state/                       # gitignored runtime: rounds/*.json, run.json, events.ndjson
├─ reports/                     # morning-report.{html,md}, mutation-before/after.json
├─ logs/                        # run log for submission (committed at the end)
├─ scripts/{plug-test.sh,trial-run.sh}
├─ sonar-project.properties
└─ .github/workflows/sonar.yml
```

---

## 6. Target app spec (`target/`)

**Current status (2026-12-18):** ✅ all eight modules, weak tests, install and baseline done. Line coverage ~91%, mutation baseline **41.5%** (95 survived, 19 no-coverage), landmine verified to survive.

All money is **integer cents**. Percentages are integers 0–100 unless stated. Rates in **basis points** (bps).

| Module | Exports | Rules |
|---|---|---|
| `money.ts` ✅ | `roundCents`, `percentOf`, `clampNonNegative`, `formatCents` | Half-away-from-zero rounding; `percentOf` throws `RangeError` outside 0–100. |
| `validation.ts` | `validateQuantity`, `validateSku` | Quantity: integer **1..99** inclusive. SKU matches `/^[A-Z]{3}-\d{4}$/`. Throw descriptive errors. |
| `pricing.ts` | `lineTotal(unit, qty)`, `bulkDiscountPercent(qty)` | Bulk: qty **≥ 10 → 5%**, **≥ 50 → 10%**, else 0. Line total = unit × qty minus bulk. |
| `coupons.ts` | `applyCoupon(subtotal, coupon, now)` | Types: `percent`, `fixed`, `freeShipping`. `minSpend` is **inclusive** (`>=`). Expired when `now >= expiresAt`. Optional `maxDiscount` cap. `stackable` flag. Result never exceeds subtotal. |
| `loyalty.ts` | `tierForPoints`, `loyaltyDiscountPercent` | Tiers: bronze 0+, silver **1000+ (3%)**, gold **5000+ (5%)**, platinum **10000+ (8%)**. |
| `tax.ts` | `taxFor(amount, region, category)` | Region rates in bps (e.g. `US-CA`: 725, `US-NY`: 400, `EU-DE`: 1900, default 0). Exempt categories: `grocery`, `book`. Tax is on the **discounted** amount. |
| `shipping.ts` | `shippingCost(subtotalAfterDiscount, weightGrams, freeShippingCoupon)` | Free if after-discount subtotal **≥ 5000** or free-shipping coupon. Else weight tiers: **≤ 500g → 499**, **≤ 2000g → 899**, else **1499**. |
| `cart.ts` | `Cart` (`addItem` merges same SKU, `removeItem`), `computeTotals(cart, ctx)` | Pipeline: subtotal → bulk → coupons → loyalty → **`clampNonNegative`** → tax → shipping → total. Returns itemized breakdown. |

**The planted landmine:** a stackable coupon + loyalty discount can push the pre-tax amount negative. The `clampNonNegative` call in `cart.ts` prevents it. The weak tests never exercise stacking, so a mutant that removes the clamp **survives** until Guardian writes the right test. Reporter should call this out ("Landmine found: iteration N") — good demo moment.

### Weak-test design rule (important for Sonar gate)
Weak tests must **execute most lines (≥ 80% line coverage) but assert little** (happy paths, `toBeDefined`, single mid-range values; no boundary values, no error paths, no combos). Reason: Sonar's default gate checks coverage on new code, so we need high *coverage* with low *mutation score* (target baseline **40–60%**). Coverage ≠ test quality — that contrast is the story.

Planted gaps (≥ 12, spread across modules): quantity boundaries 1/99/0/100; bulk tiers at 9/10/49/50; coupon `minSpend` equality; coupon expiry equality; `maxDiscount` cap; fixed coupon larger than subtotal; loyalty tier edges 999/1000/4999/5000; exempt category tax; tax rounding at .5; shipping thresholds 4999/5000 and weights 500/501/2000/2001; free-shipping coupon; the stacking landmine; `removeItem` of missing SKU; merge of duplicate SKU.

---

## 7. Data contracts (JSON; validate with schema on read/write)

```jsonc
// state/run.json — one per run
{ "runId": "2026-12-22T18:00Z", "startedAt": "...", "status": "running|paused|done|killed",
  "config": { "roundIntervalSec": 180, "maxRounds": 200, "budgetUsd": 15, "difficulty": 1 },
  "baseline": { "mutationScore": 0.52, "measuredAt": "..." },
  "counters": { "rounds": 0, "accepted": 0, "rejected": 0, "needsHuman": 0, "spentUsd": 0 },
  "lastCompletedRound": 0 }

// state/rounds/0007.json — one per round, rewritten atomically at every transition
{ "round": 7, "phase": "PLANNED|MUTANT_READY|MUTANT_SURVIVES|TEST_DRAFTED|JUDGED|COMMITTED|NEEDS_HUMAN|DONE",
  "attempt": 1,
  "file": "src/coupons.ts",
  "mutant": { "id": "m7", "description": "minSpend check changed >= to >", "patchPath": "state/mutants/m7.patch", "survivesExistingSuite": true },
  "test": { "path": "tests/chowkidar/coupons.minSpend.test.ts", "sha256": "..." },
  "judge": { "accepted": true, "checks": { "passesOnOriginal": true, "failsOnMutant": true, "deterministic5x": true, "hasRealAssertions": true, "onlyAllowedPaths": true, "tscOk": true }, "reason": null },
  "commit": "abc123", "costUsd": 0.12, "startedAt": "...", "updatedAt": "..." }

// state/events.ndjson — append-only; one JSON per line (dashboard + run log + report source)
{ "ts": "...", "round": 7, "agent": "saboteur|guardian|judge|reporter|orchestrator", "type": "mutant_planted|test_drafted|accepted|rejected|resumed|budget_stop|...", "msg": "human-readable", "data": {} }
```

**Atomic write:** write `file.tmp` → `fsync` → `rename`. Never write partial state in place.

---

## 8. Judge — acceptance rules (deterministic)

A drafted test is **accepted only if ALL pass**; any failure → rejected with a machine-readable reason (fed back to Guardian, max **2 retries**, then `NEEDS_HUMAN`):

1. `onlyAllowedPaths` — the diff touches **only** `target/tests/chowkidar/**` (new files). Any change to `src/**` or existing tests → reject + log security event.
2. `tscOk` — type-check passes.
3. `passesOnOriginal` — the new test passes on the real code.
4. `failsOnMutant` — the new test **fails** on the sandbox mutant (i.e. the mutant is *killed*).
5. `deterministic5x` — passes 5 consecutive runs on original (no flakiness).
6. `hasRealAssertions` — AST check: ≥ 1 `expect(...)` with a matcher that depends on the code under test; reject tautologies (`expect(true).toBe(true)`), snapshot-only tests, empty tests, `.skip`/`.todo`, `try/catch` swallowing, mocks that stub the function under test.
7. `noDuplicate` — test content hash not already present; doesn't kill the same mutant as an existing chowkidar test only trivially (optional).
8. **Sonar feedback (batched):** every *N* accepted tests (default 5) push a branch/PR; poll SonarQube Cloud for **gate status and new issues** (V7). Failure → Guardian gets the issue list as a retry reason; if still failing → revert that batch's last commit and mark `NEEDS_HUMAN`.

The LLM may write the *explanation* of a rejection for the report; it **never** decides acceptance.

---

## 9. Guardrails (must stay in place)

- **Write scope:** Guardian/Tirion work in a **sandbox git worktree**; only `tests/chowkidar/**` can be merged back.
- **Saboteur** operates on a *copy*; the real `src/` is never mutated in the main working tree.
- **Budget cap** (`budgetUsd`) and **max rounds**; on breach → orchestrator checkpoints and sets `status=paused` with a `budget_stop` event.
- **Kill switch:** `jaagte-raho stop` (or a `STOP` file in `state/`) → finish/abandon the current round safely, then exit.
- **No prompts:** Omega tool-approval policy configured to auto-approve the allow-listed tools and **refuse** everything else (no human in the loop during the run).
- **Secrets:** API keys via `.env` (gitignored); never log them; never commit them.
- **Retry cap** per round (2) so one stubborn mutant can't burn the night.
- **Idempotency:** each round has a deterministic id; replays check `phase` and skip completed phases (§10).

---

## 10. Durability & the pull-the-plug test (R6) — design

**Principle:** the system is a *state machine persisted on disk*. The process may die at any instruction; on restart it reads state and continues.

- **Omega layer:** submit the run as a goal through `DurableRunController`; use `FileDurableRunStore`; `DurableRunWorker` resumes queued runs after restart. *(Verify exact API — V5.)*
- **Domain layer (ours):** `state/rounds/NNNN.json` `phase` field; every phase transition is persisted **before** its side effect is considered done; each phase handler is **idempotent** (re-running it on partial work is safe — e.g. re-applying a patch checks if already applied; re-writing a test file compares sha256).
- **Resume algorithm:** on start → load `run.json` → find first round with `phase != DONE|NEEDS_HUMAN` → continue from that phase. Completed rounds are **never re-executed**. Emit `resumed` event with `fromRound/fromPhase`.
- **`scripts/plug-test.sh` (judges can run it):**
  1. start `jaagte-raho start` in the background, wait until round ≥ 3 is mid-phase;
  2. `kill -9` the process;
  3. snapshot completed-round hashes;
  4. `jaagte-raho start` again;
  5. assert: a `resumed` event exists, the interrupted round continues from its saved phase, **no completed round's artifacts changed**, round counter continues (no restart at 1), total LLM calls for finished rounds unchanged. Exit non-zero if any assertion fails.
- Also show it live in the demo video, with the dashboard's "RESUMED from round N, phase X" marker.

---

## 11. Outputs

### 11.1 Morning report (Best-Morning-Report bonus)
`reports/morning-report.html` (self-contained, opens at 8 AM) + `.md`. Sections, in order:
1. **Headline:** "Mutation score 52% → 86% · 31 tests added · 4 need a human · run 7h 12m · $9.80".
2. **Landmine call-out** (if found).
3. **Scoreboard:** Saboteur vs Guardian tally, difficulty reached.
4. **Chart:** mutation score over time (per-module bars before/after).
5. **Tests added** — each with the bug it catches, in plain English ("Free shipping started at $49.99 instead of $50 → test pins the boundary").
6. **Needs a human** — mutants nobody could catch, with reason and suggested next step.
7. **Rejected attempts** — what the Judge refused and why (shows trustworthiness).
8. **Sonar status:** gate result, link, new-issue count.
9. **Run health:** crashes/resumes, cost, tokens, uptime.
10. **How to undo:** one command to revert all agent tests.
Use the `dataviz` guidance for charts; keep it readable on a phone.

### 11.2 Dashboard (demo centrepiece; optional if time-boxed)
Single page, SSE from `events.ndjson`: live Saboteur-vs-Guardian score, mutation-score line, event feed, "RESUMED" banner, budget meter, big STOP button (writes `STOP` file).

### 11.3 CLI
`jaagte-raho start [--rounds N] [--interval S] [--budget USD]` · `jaagte-raho status` · `jaagte-raho stop` · `jaagte-raho plug-test` · `jaagte-raho report` · `jaagte-raho baseline` (runs Stryker, writes `reports/mutation-before.json`).

---

## 12. Cadence for the 6-hour run

Goal: ≥ 6h *unattended* with steady progress and bounded cost.
- Round interval default **3 min** (sleep between rounds) → ~120 rounds in 6h; cap `maxRounds` ≈ 150. Tune after the trial run so the run **cannot finish early** (a run that ends at 3h fails R4). If rounds finish faster than the interval allows, add a re-scan/idle loop ("night watch" mode: poll for changes every N min) instead of exiting.
- Difficulty ramp: level 1 = single operator flips; 2 = boundary/off-by-one; 3 = removed guard/clamp; 4 = semantic (logic reordering, stacking).
- Keep a **heartbeat event every 5 min** so the log proves continuous operation.

---

## 13. Work breakdown (do in order)

Legend: `[ ]` todo · `[~]` partly done · `[x]` done. "AC" = acceptance criteria.

### Phase A — Foundations (Thu night – Fri)
- **T0 `[~]` Environment & unknowns spike** (deps: none) — Omega 1.5.0 smoke test done (see VERIFIED). Remaining: registration, Tirion install, V1–V7.
  - Register on WeMakeDevs; join Discord; star `future-agi/omega`.
  - Install Node ≥ 22.18, Omega (`omega --version`, `omega chat --backend echo "hello there"`), Tirion (installer), configure a model provider.
  - Run `tirion help` + topics; **resolve V1–V3** (headless? permissions? model config). Skim Omega cookbook recipes 39, 41, 52 and `docs/public-docs` for **V5–V6**.
  - **AC:** `docs/VERIFIED.md` has a command/doc proof for V1–V6, with the chosen Tirion integration path (headless vs PTY) and a 10-line proof-of-concept where an Omega agent invokes Tirion to create a file in a temp dir and prints the result.
- **T1 `[x]` Target app** (deps: none; can parallel T0)
  - Done 2026-12-18: all modules, 26 weak tests (<1 s), coverage ~91% lines, baseline 41.5% with 95 survivors incl. the landmine. TypeScript pinned to 6.x (TS 7 breaks Stryker; see VERIFIED V8).
  - **AC:** `npm test` passes in **< 5 s**; line coverage ≥ 80%; `npm run mutate` baseline between **40–60%** with ≥ 30 surviving mutants incl. the landmine; baseline JSON saved to `reports/mutation-before.json`.
- **T2 `[x]` Public repo + Sonar** (deps: T1) — done 2026-12-18: https://github.com/Amityush-lgtm/Jaagte-Raho · SonarQube Cloud `Amityush-lgtm_Jaagte-Raho`, gate **OK** on `main` (coverage 86.6%, 0 bugs/smells/vulns). CI analysis via GitHub Actions; Automatic Analysis off.
  - Create public GitHub repo (**commit history must start Dec 17+**), push; create SonarQube Cloud project; `sonar-project.properties`; GitHub Action scan on push/PR; configure exclusions (state/, reports/, dashboard static if needed).
  - **AC:** gate **passes on `main`** (coverage-on-new-code, duplication, reliability/security ratings). Project key recorded in `docs/SETUP.md`.

### Phase B — Core engine (Fri – Sun)
- **T3 `[ ]` State store** (deps: T0) — `state/store.ts` + schemas (§7), atomic writes, event log, unit tests. **AC:** kill-in-the-middle-of-write test never yields corrupt JSON; schema validation rejects bad data.
- **T4 `[ ]` Tirion driver** (deps: T0) — `tirion/driver.ts`: `runTirion(prompt, cwd, timeout) → {ok, filesChanged, transcript, costInfo}`; handles permission cards, timeouts, and hangs. **AC:** 10 consecutive calls on a toy prompt succeed with no human input; timeouts kill the child cleanly.
- **T5 `[ ]` Judge** (deps: T1, T3) — implement all §8 checks (1–7) as code with unit tests including adversarial fake tests. **AC:** accepts a known-good test; rejects each bad-test fixture (tautology, skip, src edit, flaky, passes-on-mutant, wrong path).
- **T6 `[ ]` Saboteur** (deps: T1, T3) — Omega agent producing a patch on a sandbox copy; verifies the mutant compiles and **survives** the existing suite; difficulty-aware prompts. **AC:** produces ≥ 5 distinct surviving mutants across ≥ 4 modules; invalid/dead patches are discarded and logged.
- **T7 `[ ]` Guardian** (deps: T4, T5) — Omega agent that builds a Tirion prompt (mutant diff + module + existing test style + "only add a file under tests/chowkidar/ with real assertions"); uses Tirion `/review` optionally; handles Judge feedback on retry. **AC:** kills ≥ 70% of a hand-picked set of 10 mutants within 2 attempts.
- **T8 `[ ]` Orchestrator** (deps: T3, T6, T7) — `defineCrew` + durable run (V5), round loop, ramp, budget, STOP file, heartbeat, cadence (§12). **AC:** 10-round smoke run completes; state files and events correct; budget stop works.
- **T9 `[ ]` Sonar feedback loop** (deps: T2, T8, V4/V7) — batched push/PR, gate/issue polling, feed issues back to Guardian, revert on failure. **AC:** an intentionally bad test (e.g. unused variable/duplication) triggers a Sonar issue that Guardian then fixes (capture this for the demo).

### Phase C — Durability & outputs (Sat – Sun)
- **T10 `[ ]` Pull-the-plug** (deps: T8) — idempotent phase handlers; `scripts/plug-test.sh`; `jaagte-raho plug-test`. **AC:** script passes 10/10 times with kills at **random** points (including mid-Tirion-call and mid-write).
- **T11 `[ ]` Reporter + morning report** (deps: T8) — §11.1. **AC:** report renders from a finished smoke run; all 10 sections populated; readable on mobile width.
- **T12 `[ ]` CLI** (deps: T8) — §11.3. **AC:** `jaagte-raho start/status/stop/report/baseline/plug-test` work from a clean clone.
- **T13 `[ ]` Dashboard** (deps: T3; stretch) — §11.2. **AC:** live updates during a smoke run; shows RESUMED banner after a kill.

### Phase D — Hardening & the real run (Sun – Tue)
- **T14 `[ ]` Hardening** (deps: T8–T12) — failure injection (Tirion hang, model API error/429, disk full, Sonar down) → backoff/skip, never crash-loop. **AC:** each injected failure logs an event and the run continues.
- **T15 `[ ]` Trial run, Mon Dec 21 night** (deps: T14) — overnight run, 6–8h. **AC:** completes without intervention; fix every issue found; re-measure mutation score.
- **T16 `[ ]` OFFICIAL run, Tue Dec 22 evening** (deps: T15) — start by **≈ 18:00 IST** (must be done before Wed). **Do not touch it** (even answering a prompt counts). Include one plug-test **before** the run begins (for the video), not during. **AC:** `logs/run-YYYY-MM-DD.log` shows ≥ 6h continuous heartbeat; final gate green; morning report generated.

### Phase E — Submission (Wed Dec 23)
- **T17 `[ ]` Demo video ≤ 3:00** — storyboard in §14. Record Tirion building (screen recordings captured during Phase B), crew running (dashboard), plug-test, morning report reveal.
- **T18 `[ ]` README + docs** — §14 checklist; list all AI tools used.
- **T19 `[ ]` Social posts** on X + LinkedIn (link repo, tag sponsors); save URLs.
- **T20 `[ ]` Feedback form** for Tirion and Omega; **T21 `[ ]` Final submission** by **20:00 IST**, then verify every link works logged-out.

### Suggested timeline (IST)
| Day | Goal |
|---|---|
| Thu 17 (tonight) | T0 start, T1 continue. Register, install, star Omega. |
| Fri 18 | T0 done, T1, T2, T3, T4. |
| Sat 19 | T5, T6, T7; start T8. |
| Sun 20 | T8, T9, T10, T11, T12. Hardening starts. |
| Mon 21 | T14; **T15 trial run overnight**. T13 dashboard in spare time. |
| Tue 22 | Fix trial issues; **T16 official run from ~18:00**. Prepare video assets. |
| Wed 23 | T17–T21; **submit by 20:00** (buffer for problems). |

**Scope cut order if behind:** dashboard (T13) → Sonar feedback loop depth (keep batched polling) → difficulty levels 3–4 → CLI extras. **Never cut:** Judge, durability/plug-test, 6h run, morning report, Sonar gate, README, video.

---

## 14. Submission checklist & demo storyboard

### README must contain
Problem & pitch · architecture diagram · what each agent does · **how Tirion and Omega are used (and how they work together)** · how SonarQube is used · quickstart (`git clone` → `npm i` → env vars → `jaagte-raho baseline` → `jaagte-raho start`) · how to run the plug-test · results (before/after mutation score, link to the official run log and morning report) · cost of the run · **AI tools used** (R9) · limitations · links (SonarQube Cloud project, demo video, posts).

### Checklist
- [ ] Repo public; first commit dated ≥ Dec 17 2026
- [ ] SonarQube Cloud link; gate **passing on `main`** at submission time
- [ ] Run log ≥ 6h unattended committed/linked
- [ ] Demo video ≤ 3:00 uploaded and public
- [ ] Plug-test script works from a fresh clone
- [ ] Feedback form submitted (Tirion + Omega)
- [ ] X + LinkedIn post links (optional, before close)
- [ ] All team members registered
- [ ] No secrets in git history (`git log -p | grep -i key`)

### Demo storyboard (180 s)
0:00–0:15 Problem: "90% coverage, still ships bugs." Show a weak test passing while a planted bug slips by.
0:15–0:45 **Tirion building** — time-lapse of Tirion writing a Guardian module / a test, `/review`.
0:45–1:30 Crew running — dashboard: Saboteur plants bug → Guardian test → Judge accepts; Sonar gate green.
1:30–2:15 **Pull-the-plug** — `kill -9`, restart, "RESUMED round 14 phase TEST_DRAFTED", finished rounds untouched.
2:15–2:45 **Morning report** reveal: 52% → 86%, landmine found, needs-a-human list.
2:45–3:00 Why a team would leave it running + CTA.

---

## 15. Risks & mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| **Tirion has no headless mode (V1)** | Medium-High | PTY driver (`node-pty`); decide on **Fri morning**; ask on Discord/Discussions early. |
| 6h run fails/ends early late in the week | Medium | Trial run Mon; start official run by Tue 18:00; "night watch" idle loop; auto-restart supervisor (counts as resume, still unattended). |
| Judge too strict/loose → nothing accepted / junk accepted | Medium | Fixture suite in T5; tune on hand-picked mutants. |
| LLM cost overruns | Medium | Budget cap, cheap model for Saboteur/Reporter, retry cap. |
| Stryker/Vitest incompatibility (V8) | Low-Med | Pin versions Friday; fallback custom scorer. |
| Sonar gate fails on `main` (coverage on new code, duplication) | Medium | Weak-but-covering tests (§6); exclusions; run scan from day 1; keep crew code tested. |
| Omega API differs from assumptions (V5) | Medium | Start from cookbook recipe; keep domain logic framework-agnostic so only a thin adapter changes. |
| Tirion preview instability | Low-Med | Timeouts, kill/restart child, retry cap, log and continue. |
| Flaky tests produced by Guardian | Medium | Judge 5× determinism check. |
| Scope creep | High | Follow §13 cut order. |

---

## 16. Open questions for the human owner
1. Team size and members (all must register) and who owns which tasks?
2. Preferred LLM provider(s)/keys available, and budget for the 6h run (suggest ≥ $15–25 incl. trial run)?
3. Machine for the 6h run: laptop that won't sleep, or a cloud VM/VPS? (Recommended: a VM, so a closed lid can't end the run. Use personal resources only — R8.)
4. Comfortable in TypeScript? (Plan assumes yes.)
5. Is a stretch goal desirable: run the crew against a real open-source fork after the official run (extra demo footage)?

---

## 17. Quick command reference

```bash
# Omega
npm i -g @future-agi/omega && omega --version
omega chat --backend echo "hello there"          # offline smoke test → "Echo: hello there"
omega init app && cd app && npm install && omega dev
# Tirion (macOS/Linux)
curl -fsSL https://raw.githubusercontent.com/tirioncode/tirion/main/install.sh | sh
tirion help            # then: tirion help <topic>   (look for non-interactive mode — V1)
# Inside Tirion: /ask  /build  /diff  /review  /cost   (esc esc = stop turn; y = allow once)
# Target app
cd target && npm install && npm test && npm run mutate
```
