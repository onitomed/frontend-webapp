# frontend-webapp

ONITO frontend for webapp (updated 2026).

Core dependencies are Angular 20.3.9 and Node 22.13. Other dependencies are listed in `package.json`.

## Development server

Run `npm install`, then `ng serve`, and open `http://localhost:4200/`. The API address is set in `src/environments/environment.ts`.

## Build

Run `ng build`. The site is written to `dist/frontend/browser/`.

## Deploying on Render

Create a Static Site from this repository with:

- Build command: `npm ci && npx ng build --configuration production`
- Publish directory: `dist/frontend/browser`
- Environment variable: `NODE_VERSION=22`

The production API address is set in `src/environments/environment.prod.ts`.
