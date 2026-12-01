<!--
@license
Copyright (c) rljson

Use of this source code is governed by terms that can be
found in the LICENSE file in the root of this package.
-->

# Das Deployment GitHub Packages lesen lassen

## Motivation

- Das Release 0.1.3 erreichte `dev` nicht: GitHub startete den Workflow
  `deploy.yaml` nicht, mit `startup_failure`
- `deploy.yaml` ruft den Workflow `build` von `cars-deployment` auf,
  der jetzt `packages: read` verlangt
- Ein aufgerufener Workflow bekommt nicht mehr Rechte, als sein Aufrufer
  gewährt; der Aufrufer gewährte nur `id-token: write` und
  `contents: read`

## Strategie

- Plan:
  [fix_cars_client_deploy_permissions](https://github.com/cars-world/cars-pm/blob/main/doc/de/2026-Q4/progress.md)
- Das fehlende Recht in `deploy.yaml` gewähren, sonst nichts

## Umsetzung

- `deploy.yaml` gewährt `packages: read` neben `id-token: write` und
  `contents: read`
- Das Release 0.1.4 baut das Image auf den aktuellen Alpine-Paketen, mit
  `libxml2` 2.13.9-r5, und rollt es nach `dev` aus

## Offene Punkte

- Eine Änderung der Rechte von `build` bricht jeden Aufrufer, der sie
  nicht gewährt; die Aufrufer werden vor einer solchen Änderung nicht
  geprüft
