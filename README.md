# Jaagte Raho

> *Aap so jao, hum jaagte rahenge.* (You sleep, we stay awake.)
>
> Overnight, an adversarial agent crew hardens your test suite, and only keeps tests it can prove.

Built by **Team Fukrey** for the **Night Shift Hackathon** (WeMakeDevs × Sonar × Future AGI, Dec 17–23, 2026).

**Status: work in progress (Phase A, foundations).** This README describes only what is built so far. See [`PLAN.md`](PLAN.md) for the full design and [`AGENTS.md`](AGENTS.md) for how AI tools work in this repo.

## The chore
Test suites look healthy but don't catch bugs. Our demo target has **~91% line coverage**, yet its **mutation score is ~41%**. Most small bugs (`>=` → `>`, a removed guard) slip past it.

## The idea (planned, not yet built)
Like the old night watchman calling *"jaagte raho!"*: while the team sleeps, a **chor** sneaks bugs in, a **chowkidar** catches them, and a judge makes sure every catch is real.

- **Saboteur, the chor** (Omega agent): plants one realistic bug in a sandbox copy.
- **Guardian, the chowkidar** (Omega agent driving **Tirion**): writes a test under `target/tests/chowkidar/` that catches it.
- **Judge** (deterministic code, no LLM verdict): accepts a test only if it passes on the real code, fails on the bug, and isn't flaky or tautological.
- **Reporter**: morning report with the mutation score before and after.

## What exists now
| Part | State |
|---|---|
| `target/`: cart & pricing engine (money, validation, pricing, coupons, loyalty, tax, shipping, cart) with deliberately weak tests | ✅ |
| Mutation baseline (Stryker): `reports/mutation-before.json` | ✅ 41.5% |
| GitHub Actions: tests + coverage + SonarQube Cloud scan | ✅ workflow written, Sonar project not yet connected |
| Omega crew, Tirion driver, Judge, Reporter, CLI, dashboard | ⏳ planned |

## Quickstart (target only, for now)
```bash
cd target
npm install
npm test          # weak suite passes
npm run coverage  # high line coverage
npm run baseline  # low mutation score → ../reports/mutation-before.json
```
More detail: [`docs/SETUP.md`](docs/SETUP.md).

## Repo layout
```
target/      app being protected (agents may only add files under target/tests/chowkidar/)
crew/        Omega project: orchestrator, agents, state store, Tirion driver (planned)
cli/         `jaagte-raho` CLI (planned)
dashboard/   live scoreboard (planned)
docs/        VERIFIED.md (checked facts), DECISIONS.md, SETUP.md
reports/     mutation reports, morning report
scripts/     plug-test, trial run (planned)
```

## AI tools used
- **Tirion** (Sonar): planned, the Guardian's coding agent and the hackathon build tool
- **Omega** (Future AGI): planned, agent orchestration and durability
- **Claude Code** (Anthropic, Claude Opus 5.5): repo scaffolding, target app, and weak test suite (Phase A)

## Links
- SonarQube Cloud project: https://sonarcloud.io/project/overview?id=Amityush-lgtm_Jaagte-Raho
- Demo video: _TBD_
