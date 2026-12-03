# Changelog

## Unreleased

- The image is based on the official `nginx:1.30-alpine` (nginx 1.30.8)
  instead of `nginx-unprivileged`, which has no build with the fixes of
  nginx 1.30.7 yet; nginx still runs as uid 1000 on port 8080
- nginx sends `Cache-Control: no-cache` for the page and its script, so a
  browser loads a new version right after a rollout

- Show the catalogs of the master and, on a click, the cars of one:
  `showCatalogs`, `showCars`, `loadCatalogs`, `loadCars` over
  `api/preview/catalogs`
- `deploy.yaml` grants `packages: read`, which the workflow `build` of
  `cars-deployment` asks for; without it GitHub does not start the run
- Rebuild the image on the current Alpine packages: `libxml2`
  2.13.9-r5 fixes seven high findings of 2.13.9-r2
- The image is based on `nginx-unprivileged:1.30-alpine`, the stable
  series, and upgrades its Alpine packages while building: no high or
  critical findings with a fix
- `deploy.yaml` can be started by hand with Run workflow, to deploy
  `main` again
- A push to `main` builds the image and deploys it to `dev`: the
  workflow `deploy.yaml` calls the workflow `build` of `cars-deployment`
- Move the repository to the GitHub organization `cars-world` and
  rename the package to `@cars-world/cars-origin-client`
- Ask `api/hello` relative to the page, so the page works under any
  path, e.g. behind a proxy that strips a prefix
- Build the image into the registry `crcars`, tagged with the version
- Name the stages `dev`, `test` and `prod` in the README
- Add the hello world after the setup of `cars-client`: the static page, its `showHello()` and the nginx container that forwards `/api` to `MASTER_URL` and answers `GET /health`
