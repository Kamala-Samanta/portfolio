# Coding activity snapshot

The portfolio reads `public/coding-activity.json`. There is deliberately no sample snapshot. The first successful workflow run generates it; until then, the website shows an unpublished state. The snapshot includes the last 12 months of completed UTC days, source coverage, `updatedAt` (last snapshot with any data), and `lastCompleteAt` (last snapshot with both sources complete). Unknown counts are `null`, not zero.

## GitHub setup

1. Put this project on the default branch of a GitHub repository and enable Actions. For no additional cost, standard GitHub-hosted runners are free for public repositories. If the source is private, first check your plan's included Actions minutes and disable paid overages. No Payload, database, or paid service is required.
2. Create an expiring personal access token that can read GitHub's GraphQL contribution calendar for `Kamala-Samanta`. Start with minimal permissions; don't grant repository write access to the personal token. In the repository, open **Settings → Secrets and variables → Actions → New repository secret** and name it `ACTIVITY_GITHUB_TOKEN`. Do not place it in source, a `VITE_*` variable, or a public file. The workflow uses GitHub's separate built-in `GITHUB_TOKEN` to commit the generated JSON.
3. In **Actions → Refresh coding activity**, select **Run workflow** on the default branch. The job runs tests, fetches both profiles, and commits the snapshot. It then runs daily at 06:23 UTC (GitHub scheduling may delay runs). The workflow must be allowed to write to the default branch; branch protection or organization policy can block the commit. Don't weaken a protected branch just for this job: use an approved publication branch and adjust the workflow and public feed URL accordingly.
4. Check the first run's source-coverage summary and compare some dates with each platform's profile. In particular, confirm the LeetCode calendar matches the profile's **submission** counts rather than solved-problem totals. No LeetCode account credentials are used. Its unofficial endpoint can return incomplete data or reject CI traffic. Failed or invalid years remain unavailable; when both sources fail, the previous snapshot stays intact and the run fails visibly.

## Deploying the updated data

- For the default same-site setup, run `pnpm build` from a commit containing `public/coding-activity.json`. Vite copies it into `dist`; deploy that build and verify `coding-activity.json` is served as JSON. A host that rebuilds automatically on those commits keeps the site updated. A previously deployed build is not updated by merely committing the file.
- If the current host doesn't auto-publish, either republish after refreshes or set **public build variable** `VITE_CODING_ACTIVITY_URL` to a CORS-enabled URL serving only the generated JSON. For a public repository, use `https://raw.githubusercontent.com/OWNER/REPOSITORY/DEFAULT_BRANCH/public/coding-activity.json`. Rebuild once to set the URL; the existing app will then read subsequent snapshots from that branch without a site rebuild. Do not use a private GitHub URL that requires visitor credentials.
- A workflow commit made with `GITHUB_TOKEN` does not trigger a second GitHub Actions workflow from its `push` event. If Actions also deploys the site, put the deploy step in the same workflow or explicitly chain it with `workflow_run`. This repo does not change any existing deployment configuration.

## Local checks

Run `node --test scripts/coding-activity.test.mjs` and `pnpm exec tsc --noEmit && pnpm build`. To generate a real local snapshot, use `node scripts/update-coding-activity.mjs` with `ACTIVITY_GITHUB_TOKEN` supplied through your local environment. The script never writes the token to the snapshot. The LeetCode upstream is best-effort; no substitute or fabricated activity is used.
