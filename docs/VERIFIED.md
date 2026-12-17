# Verified facts (PLAN.md §3)

Append one entry per resolved `⚠ VERIFY` item: what was checked, the proof (command output or doc link), date, who.

| ID | Status | Result | Proof | Date / by |
|---|---|---|---|---|
| V1 | open | Tirion headless mode? | | |
| V2 | open | Tirion pre-granted permissions? | | |
| V3 | open | Tirion model provider config | | |
| V4 | open | Tirion ↔ SonarQube integration | | |
| V5 | open | Omega API signatures (agent, defineCrew, Durable*) | | |
| V6 | open | Omega agent calling an external CLI as a tool | | |
| V7 | open | SonarQube Cloud gate status endpoint | | |
| V8 | **resolved (with caveat)** | Stryker 10.1.1 + Vitest 5.1.2 run on Node 24.13. **TypeScript 7 breaks Stryker** (`ts.parseConfigFileTextToJson is not a function` — TS 7 native compiler has no JS API). Pinned `typescript@^6` (6.0.3). | `cd target && npm run baseline` → 41.5%, done in ~23 s | 2026-12-18 / Claude |

## Partial notes

### Omega CLI (towards T0 / V5)
- `npm view @future-agi/omega` → version **1.5.0**, `engines.node >=22.18.0`, bin `omega`.
- `npx @future-agi/omega@1.5.0 --version` → `1.5.0`.
- `omega chat --backend echo "hello there"` works offline.
- **Important for unattended runs:** in an untrusted directory Omega runs in *REDUCED (directory trust)* mode: "commands and network tools ask before they run, and nobody here can answer, so the run stops at the first one." Fix: `omega permissions trust-directory trusted` in the project dir. The orchestrator setup must do this (relates to the §9 "no prompts" guardrail).

### SonarQube scan action
- Latest `SonarSource/sonarqube-scan-action` release: **v9.0.0** (2026-12-16), used in `.github/workflows/sonar.yml`.
