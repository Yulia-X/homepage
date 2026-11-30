# Zhiying Xiang · Homepage

Personal homepage, live at **https://yulia-x.github.io/homepage/**.

Built with React, Vite and Tailwind CSS v4. Everything on the page lives in
[`src/app/App.tsx`](src/app/App.tsx); colors, fonts and dark mode are in
[`src/styles/theme.css`](src/styles/theme.css).

## Editing content

Work experience and education are plain arrays at the top of `App.tsx`. Add,
remove or reorder entries there; mark the current role with `current: true`.
The profile photo is `public/avatar.jpg` (a square image around 640px works best).

## Running locally

```sh
npm install
npm run dev      # http://localhost:5173/homepage/
```

## Deploying

Pushing to `main` builds the site and publishes it to the `gh-pages` branch via
GitHub Actions (`.github/workflows/deploy.yml`). `npm run deploy` still works
for a manual deploy from your machine.
