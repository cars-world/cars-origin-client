<!--
@license
Copyright (c) rljson

Use of this source code is governed by terms that can be
found in the LICENSE file in the root of this package.
-->

# Die Kataloge und Autos des Masters zeigen

## Motivation

- Die Seite zeigte nur Hello-Zeilen
- Der Master ihrer Seite beantwortet jetzt seine Kataloge und ihre Autos
  unter `/api/preview/catalogs`; die Seite macht sie sichtbar

## Strategie

- Plan: [cars_master_seed_world](https://github.com/cars-world/cars-pm/blob/main/doc/de/2026-Q4/tickets/2026-12-01-cars_master_seed_world-seed-a-demo-car-world-and-show-it.md)
- Einfache Tabellen, kein Framework; die URLs bleiben relativ zur Seite

## Umsetzung

- `loadCatalogs` und `loadCars` lesen `api/preview/catalogs` und
  `api/preview/catalogs/<id>/cars`; undefined, wenn der Master keine
  liefert
- `showCatalogs` zeigt Hersteller, Katalog, Modelljahr und Anzahl der
  Autos; ein Klick auf eine Zeile zeigt ihre Autos mit `showCars`
- `showCars` zeigt Auto, Marke, Modell, Karosserie, Kraftstoff, kW und
  Preis
- `index.html` bekommt die Abschnitte `catalogs` und `cars` und etwas Stil

## Offene Punkte

- Die Katalogseite mit Routen, Breadcrumbs und Laden beim Scrollen ersetzt
  diese Tabellen später
