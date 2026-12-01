<!--
@license
Copyright (c) rljson

Use of this source code is governed by terms that can be
found in the LICENSE file in the root of this package.
-->

# Rebuild the image on patched Alpine packages

## Motivation

- The image `cars-origin-client:0.1.2` contains `libxml2` 2.13.9-r2 from Alpine 3.24
- Seven high findings in `libxml2` were published after the image was
  built; Trivy reports them with a fix, so the image may not move on to
  `test` and `prod`
- Alpine 3.24 ships the fix in `libxml2` 2.13.9-r5

## Strategy

- Plan:
  [patch_cars_client_base](https://github.com/cars-world/cars-pm/blob/main/doc/2026-Q4/tickets/2026-12-01-patch_cars_client_base-rebuild-the-cars-clients-on-a-patched-base-image.md)
- The `Dockerfile` stays as it is: it already builds on
  `nginx-unprivileged:1.30-alpine` and runs `apk upgrade --no-cache`
- A new build is enough to pick up the fixed package

## Release 0.1.3

- The version goes up to 0.1.3, so the new image gets a tag of its own
- A rebuild under the old tag would put another image behind the same
  name; a stage that already runs that tag would keep the old image
- The push to `main` builds `cars-origin-client:0.1.3-<commit>` and deploys it
  to `dev`

## Open Points

- Findings published after a build show up again later; a regular
  rebuild, e.g. weekly, would pick up Alpine fixes without a release
