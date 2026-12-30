# Shane Tully portfolio

Next.js (App Router), React, TypeScript and Tailwind CSS.

## Run it

Use Node 22 (see `.nvmrc`).

```sh
npm install
npm run dev
```

Then open http://localhost:3000. `npm run build` and `npm run lint` work the same way.

## Edit content

- Text, projects, skills, leadership, education and links: `lib/content.ts`
- Resume: replace `public/Shane_Tully_Resume.pdf`, and keep `lib/content.ts` in step with it
- Colors: the tokens in `app/globals.css` (the social preview image, `app/opengraph-image.tsx`, has its own copy)
- GitHub username: `lib/github.ts` and `site.github` in `lib/content.ts`

## GitHub section

Profile and repositories come from GitHub's public REST API. The contribution heatmap needs the GraphQL API, which requires a token. All requests happen on the server and are cached for an hour.

If the profile or repository request fails briefly (outage or rate limit) on a running production site, the site keeps serving the last good page and tries again later. If only the contributions request fails, the rest of the page still updates and the heatmap is hidden until the next refresh.

A build made during an outage still succeeds and shows the fallback. The fallback can last up to an hour after GitHub returns; redeploying fixes it immediately.

### Create the token

1. GitHub **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**.
2. Set repository access to **Public repositories (read-only)**.
3. Add no extra permissions.
4. Note the expiry date. After it passes, the heatmap disappears until you replace the token.

### Where to put it

**Locally:** create `.env.local` in the project root (it is git-ignored), then restart the dev server:

```sh
GITHUB_TOKEN=your_token_here
```

**Vercel:** project **> Settings > Environment Variables**, add `GITHUB_TOKEN` (Production, and Preview if you want it there), then **redeploy**.

Never give the variable a `NEXT_PUBLIC_` prefix: that would ship it to the browser.

### Verify it

**Without a token:** remove or comment out `GITHUB_TOKEN` in `.env.local` and restart. You should see your profile and repositories, and no heatmap or yearly total. Without a token GitHub allows only 60 requests per hour per IP, so the fallback link can appear if you hit that limit.

**With a token:** add it back and restart. The heatmap and the yearly total should appear. Compare the total with your GitHub profile; it can differ slightly because of caching and your private contribution settings. If the heatmap stays hidden, look in the server terminal for a line starting with `GitHub contributions`.

**Failure fallback:** temporarily change `GITHUB_USERNAME` in `lib/github.ts` to a name that does not exist. The section should show a link to your profile and the rest of the page should work. Change it back afterwards.

Because responses are cached for an hour, delete the `.next` folder before restarting if you want to force fresh requests.

## Internship cards

The fan shows pictures of the cards so that they move smoothly in Firefox. After changing an internship card's title, stat or drawing (`lib/content.ts`, `components/experience/`), regenerate them and commit `public/cards`:

```sh
npm run dev      # in one terminal
npm run cards    # in another; needs Chrome installed
```
