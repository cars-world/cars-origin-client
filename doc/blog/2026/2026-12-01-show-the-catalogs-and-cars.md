<!--
@license
Copyright (c) rljson

Use of this source code is governed by terms that can be
found in the LICENSE file in the root of this package.
-->

# Show the catalogs and cars of the master

## Motivation

- The page showed hello lines only
- The master of its side now answers its catalogs and their cars under
  `/api/preview/catalogs`; the page makes them visible

## Strategy

- Plan: [cars_master_seed_world](https://github.com/cars-world/cars-pm/blob/main/doc/2026-Q4/tickets/2026-12-01-cars_master_seed_world-seed-a-demo-car-world-and-show-it.md)
- Plain tables, no framework; the URLs stay relative to the page

## Implementation

- `loadCatalogs` and `loadCars` read `api/preview/catalogs` and
  `api/preview/catalogs/<id>/cars`; undefined when the master answers
  none
- `showCatalogs` shows manufacturer, catalog, model year and number of
  cars; a click on a row shows its cars with `showCars`
- `showCars` shows car, brand, model, body, fuel, kW and price
- `index.html` gets the sections `catalogs` and `cars` and a little style

## Open Points

- The catalog page with routes, breadcrumbs and loading while scrolling
  replaces these tables later
