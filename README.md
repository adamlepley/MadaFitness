# Mada Fitness

[Open the POC](https://adamlepley.github.io/MadaFitness/)

A local-first fitness planner and workout log built with React, TypeScript and Vite. The first visit requires profile setup. Enter a name, choose a goal and experience level, select training days and review the gym. Measurements and gender are optional. The suggested plans are for adults.

## Using it

- **Today** shows the session, a weekly training target and the next workouts. On a rest day, pick a quick workout or edit the day. The pencil changes a single date. Edit your profile to change the repeating schedule.
- **Schedule** lets you browse weeks, move a session by changing its date, set a rest day and revert exceptions. Times use the device’s local clock. There are no notifications or external calendar writes.
- **Start workout** begins an elapsed timer. Check the sets you actually complete. Use the timer icon for a timed segment. Each checked strength set can start a rest countdown. Pausing freezes both clocks. Timestamps survive backgrounding and reopening. Return to Today to resume. The app shows the countdown while open and does not issue background alerts.
- **Log workout** records today or any past date. Use the suggested session when available or enter a name and duration with optional exercises, sets and notes.
- **Progress** shows completed work, distinct training days this week, milestones and a weekly streak. A streak counts consecutive weeks with at least one workout, allowing the current week to be in progress.
- **Profile** supports multiple people, profile edits, JSON export and removal. Anyone with this browser profile can switch between them. No passwords, syncing or cloud backups. Export is for safekeeping or migration. There is no import UI yet.
- **Install** from the browser’s install menu or Safari’s Share → Add to Home Screen. Load online once and allow the service worker to finish installing before going offline. Close all app tabs to let a downloaded update take over.

## How plans work

The app uses deterministic templates. Goal and day selection choose session types. Experience, session length and available equipment shape exercise selection and set targets. Age, gender, height and body weight are kept as profile information and never used to infer safe loads. Durations are planning estimates. The app prescribes no starting weight. These adjustable examples are general fitness ideas, not clinical guidance. They do not guarantee any particular weekly activity level. See [CDC adult activity overview](https://www.cdc.gov/physical-activity-basics/guidelines/adults.html) and [strength and cardio examples](https://www.cdc.gov/physical-activity-basics/adding-adults/what-counts.html).

Equipment categories organize the inventory. Each item maps to one or more capabilities in `src/model.ts`. A capability unlocks exercises, so one cable machine can support multiple movements. Named items can be added, edited, toggled or removed. Other supports manual exercise logging. Bodyweight is always available. Review inferred multi-gym stations before use. An uncertain seated device starts disabled. The public build uses an original generated training image. Gym reference photos are excluded.

## Local development

Use Node 22 and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run e2e
npm run preview
```

Open the URL with the /MadaFitness/ suffix. The service worker is generated for production only. Browser tests use local Chrome by default. For the CI browser, run `npx playwright install chromium` then `CI=true npm run e2e`. The workflow checks pull requests, builds and tests main and publishes only the built dist directory via GitHub Actions. A manual main-branch dispatch can redeploy. Keep Settings → Pages → Source set to GitHub Actions. Update Vite's base and the browser test URL if renaming the repo.

## Storage and next phase

The versioned `mada.fitness.v1` localStorage document contains accounts with stable profile IDs, schedule exceptions, history snapshots and an optional active session. No personal records ship in the build. Local storage is unencrypted, origin-wide, and may be cleared by the browser. GitHub Pages projects on the same hostname share that origin. Use test data on shared devices. Avoid simultaneous edits. Last writer wins.

For Supabase, keep the planner pure. Use the repository boundary in `src/storage.ts` to hydrate a local cache asynchronously, queue idempotent writes by record ID and handle offline conflicts. Authenticate before migrating, ask which local profile to claim, and keep a backup until server reads verify the transfer. Map profiles, equipment, recurring preferences, date exceptions, workouts and sets to user-owned records. Apply owner-scoped row-level security on all tables and test two-user isolation. Derive ownership from authenticated identity. Never embed service-role credentials. No Supabase project, credentials or auth are required for this POC.
