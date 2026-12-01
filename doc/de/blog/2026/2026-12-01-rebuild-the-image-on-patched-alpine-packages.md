<!--
@license
Copyright (c) rljson

Use of this source code is governed by terms that can be
found in the LICENSE file in the root of this package.
-->

# Das Image auf gepatchten Alpine-Paketen neu bauen

## Motivation

- Das Image `cars-origin-client:0.1.2` enthält `libxml2` 2.13.9-r2 aus Alpine 3.24
- Sieben hohe Befunde in `libxml2` wurden nach dem Bau des Images
  veröffentlicht; Trivy meldet sie mit Behebung, daher darf das Image
  nicht nach `test` und `prod`
- Alpine 3.24 liefert die Behebung in `libxml2` 2.13.9-r5

## Strategie

- Plan:
  [patch_cars_client_base](https://github.com/cars-world/cars-pm/blob/main/doc/de/2026-Q4/tickets/2026-12-01-patch_cars_client_base-rebuild-the-cars-clients-on-a-patched-base-image.md)
- Das `Dockerfile` bleibt, wie es ist: es baut schon auf
  `nginx-unprivileged:1.30-alpine` und führt `apk upgrade --no-cache` aus
- Ein neuer Bau genügt, um das behobene Paket zu holen

## Release 0.1.3

- Die Version steigt auf 0.1.3, damit das neue Image einen eigenen Tag
  bekommt
- Ein Neubau unter dem alten Tag legte ein anderes Image unter denselben
  Namen; eine Stufe, die diesen Tag schon nutzt, behielte das alte Image
- Der Push nach `main` baut `cars-origin-client:0.1.3-<commit>` und rollt es
  nach `dev` aus

## Offene Punkte

- Befunde, die nach einem Bau veröffentlicht werden, tauchen später
  wieder auf; ein regelmäßiger Neubau, etwa wöchentlich, holte
  Alpine-Behebungen ohne Release
