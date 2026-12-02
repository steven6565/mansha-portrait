# Deploy (Vercel)

The repo is ready as a static site. Vercel needs its own login — a GitHub token
only creates/pushes the repo, it cannot authenticate Vercel.

## Fastest: one-click import

Open this URL while logged into Vercel:

https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsteven6565%2Fmansha-portrait&project-name=mansha-portrait&repository-name=mansha-portrait

Keep **Build Command** empty and **Output Directory** as the repo root, then
press **Deploy**. The project name will be `mansha-portrait`.

## Or deploy from the CLI

```bash
npm i -g vercel
cd <this folder>
vercel login
vercel --prod
```

If you have a Vercel access token instead:

```bash
vercel --prod --token <VERCEL_TOKEN>
```

## Note on autoplay

Browsers block audible autoplay on a fresh domain. The page tries normal
autoplay first; if blocked it starts the track muted and unmutes it on the
first tap/click anywhere. There is no separate "play" button.
