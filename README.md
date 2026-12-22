# DnyaneshMarne.github.io

Personal site. A room with a window: the view outside shows the live weather in the city of each job, and changes as you scroll through the experience list.

Built with React, Vite and the open-source [Cloudscape Design System](https://cloudscape.design) (Apache 2.0). Weather from [Open-Meteo](https://open-meteo.com) (no API key).

## Editing content

Everything on the page comes from `src/data.js`: jobs, places (with coordinates and which skyline to draw), education, projects, skills.

## Run locally

```sh
npm install
npm run dev
```

Preview any weather with URL parameters, e.g. `/?sky=snow&time=night` (`sky`: clear, partly, cloudy, fog, drizzle, rain, snow, thunder; `time`: day, night, golden; `motion=0|1`). Link to a job with `#job-<id>`.

## Deploy

Pushing to `main` builds and deploys through `.github/workflows/deploy.yml`. In the repo settings, Pages → Source must be set to **GitHub Actions**.

The previous hand-written site is kept in `legacy/`.
