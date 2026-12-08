# Deploy to Cloudflare

## Choose a product

Use [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) to serve this Vite app's built files without a Worker script. Cloudflare's [Pages direct-upload guide](https://developers.cloudflare.com/pages/get-started/direct-upload/) recommends Workers Static Assets for new static sites deployed with the CLI.

## Build the app

Use Node.js 20 or newer for this project. For Wrangler, use a Node.js release in Current, Active LTS, or Maintenance LTS status; see [Wrangler installation requirements](https://developers.cloudflare.com/workers/wrangler/install-and-update/).

From the repository root, install dependencies and build:

```sh
npm ci
npm run build
```

The build produces `dist/`; Cloudflare's [static assets configuration](https://developers.cloudflare.com/workers/static-assets/) uses this directory as the source of the deployed files.

## Configure the Worker

Create `wrangler.jsonc` locally in the repository root with the following content. Replace `copilot-sandbox` with your desired Worker name. This guide does not add or commit the configuration file to the repository.

```jsonc
{
  "name": "copilot-sandbox",
  "compatibility_date": "2025-01-01",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application"
  }
}
```

There is no `main` field because this deployment has no Worker script. See the [Wrangler configuration reference](https://developers.cloudflare.com/workers/wrangler/configuration/) and [single-page application routing guide](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/).

## Log in and deploy

From the repository root, authenticate with Cloudflare and deploy the built files:

```sh
npx wrangler login
npx wrangler deploy
```

Follow the login prompts. Wrangler deploys the site to a `*.workers.dev` address. See [Wrangler login](https://developers.cloudflare.com/workers/wrangler/commands/general/#login) and the [static assets getting-started guide](https://developers.cloudflare.com/workers/static-assets/get-started/). After changing the app, run `npm run build` again before redeploying.

Wrangler is not a project dependency. When it is not installed, `npx wrangler` may download and run the latest version; see [installing and updating Wrangler](https://developers.cloudflare.com/workers/wrangler/install-and-update/).

## Unmatched paths

Without a Worker script, unmatched paths return 404 by default. The configuration above enables [single-page application routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/), which returns `index.html` for unmatched paths. This app does not currently use client-side routes; the setting allows for them if they are added later.
