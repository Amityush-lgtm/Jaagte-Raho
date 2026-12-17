# Setup

## Prerequisites
- Node **≥ 22.18** (developed on 24.13)
- npm 11+
- Omega: `npm i -g @future-agi/omega` (or `npx @future-agi/omega@1.5.0`)
- Tirion: see https://tirioncode.com/docs/quickstart/ (T0, not yet done)

## Target app
```bash
cd target
npm install
npm test            # < 1 s, 26 weak tests
npm run coverage    # ~91% line coverage
npm run baseline    # Stryker → ../reports/mutation-before.json (~41.5%)
```

## SonarQube Cloud (T2)
1. Sign in at https://sonarcloud.io with GitHub and import the public repo.
2. Choose **"With GitHub Actions"** as the analysis method; **turn off Automatic Analysis** (it conflicts with CI analysis).
3. Put the organization key and project key in `sonar-project.properties` (replace `CHANGE_ME_*`).
4. Add the repo secret `SONAR_TOKEN` (GitHub → Settings → Secrets and variables → Actions).
5. Push to `main`; the `Tests & SonarQube Cloud` workflow runs the tests with coverage and scans.

Record here once done:
- Organization: `amityush-lgtm`
- Project key: `Amityush-lgtm_Jaagte-Raho`
- Project URL: https://sonarcloud.io/project/overview?id=Amityush-lgtm_Jaagte-Raho
