<!--
@license
Copyright (c) rljson

Use of this source code is governed by terms that can be
found in the LICENSE file in the root of this package.
-->

# Let the deploy read GitHub Packages

## Motivation

- The release 0.1.3 did not reach `dev`: GitHub refused to start the
  workflow `deploy.yaml` with `startup_failure`
- `deploy.yaml` calls the workflow `build` of `cars-deployment`, which
  now asks for `packages: read`
- A called workflow gets no more rights than its caller grants; the
  caller granted `id-token: write` and `contents: read` only

## Strategy

- Plan:
  [fix_cars_client_deploy_permissions](https://github.com/cars-world/cars-pm/blob/main/doc/2026-Q4/progress.md)
- Grant the missing right in `deploy.yaml`, nothing else

## Implementation

- `deploy.yaml` grants `packages: read` next to `id-token: write` and
  `contents: read`
- The release 0.1.4 builds the image on the current Alpine packages,
  with `libxml2` 2.13.9-r5, and deploys it to `dev`

## Open Points

- A change of the rights of `build` breaks every caller that does not
  grant them; the callers are not checked before such a change
