<!--
@license
Copyright (c) rljson

Use of this source code is governed by terms that can be
found in the LICENSE file in the root of this package.
-->

# Build the image on the official nginx image

## Motivation

- The image of `cars-origin-client` 0.2.0 runs nginx 1.30.6 of
  `nginxinc/nginx-unprivileged:1.30-alpine`
- Six high findings in nginx 1.30.6 are fixed in nginx 1.30.7, but
  `nginx-unprivileged` has no build newer than 1.30.6 (2026-10-19)
- The official `nginx:1.30-alpine` ships nginx 1.30.8 since 2026-11-25
- After a new version, a browser could keep the old page and script:
  nginx sent no `Cache-Control`

## Strategy

- Plan:
  [switch_clients_to_official_nginx](https://github.com/cars-world/cars-pm/blob/main/doc/2026-Q4/tickets/2026-12-02-switch_clients_to_official_nginx-build-the-clients-on-the-official-nginx-image.md)
- Build on the official `nginx:1.30-alpine` and keep everything the
  container promises: uid 1000, port 8080, `GET /health`, no
  capabilities
- Let nginx ask the browser to revalidate the page and its script

## The official base image

- The official image starts nginx as root and switches to the user
  `nginx`; as uid 1000 it needs three changes, made in one `RUN` step:
  - the `user` directive of `nginx.conf` is removed
  - the pid file moves to `/tmp/nginx.pid`
  - the default site on port 80 is removed; the site of
    `docker/default.conf.template` is the only one
- `apk upgrade --no-cache` stays: it picks up Alpine fixes published
  after the base image
- `/etc/nginx/conf.d`, `/var/cache/nginx` and the page belong to uid
  1000, as before
- Without the default site, the entrypoint skips its IPv6 step and writes
  only the site of the template

## Cache-Control

- `location /` adds `Cache-Control: no-cache` to the page and its
  script
- The browser keeps both, but asks nginx with the `ETag` on every load;
  an unchanged file costs a `304`, a new version arrives at once
- `/health` and `/api/` stay without the header

## Result

- Locally, the runtime stage as uid 1000 without capabilities: nginx
  1.30.8, `/health` answers 200, the page and the script carry
  `Cache-Control: no-cache`
- Trivy finds none of the six nginx findings in `nginx:1.30.8-alpine`;
  its other high findings are Alpine packages that `apk upgrade`
  updates
- `vite` 8.4.1

## Open Points

- The image itself is built by the workflow on `main`; its scan shows
  whether the Alpine packages of that day are clean
- A regular rebuild would pick up Alpine fixes without a release
