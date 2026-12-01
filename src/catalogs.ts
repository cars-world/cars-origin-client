// @license
// Copyright (c) 2026 Rljson
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

import type { Fetch } from './cars-origin-client.ts';

/** A catalog as the master lists it */
export interface CatalogItem {
  id: string;
  manufacturer: string;
  modelYear: string;
  cars: number;
}

/** A car of a catalog with its brand and price */
export interface CarItem {
  id: string;
  brand: string;
  model: string;
  bodyType: string;
  fuel: string;
  powerKw: number;
  amount: number;
  currency: string;
  validFrom: string;
  discountPercent: number;
  taxIncluded: boolean;
}

/** The line shown when the master answers no catalogs */
export const noCatalogs = '(no catalogs from the master yet)';

/**
 * Reads JSON from the master; undefined when it does not answer
 * @param fetchFn - The fetch function to use
 * @param url - The URL, relative to the page
 * @returns The body
 */
async function getJson(fetchFn: Fetch, url: string): Promise<unknown> {
  try {
    const res = await fetchFn(url);
    return res.ok ? await res.json() : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Loads the catalogs of the example world from the master
 * @param fetchFn - The fetch function to use
 * @returns The catalogs; undefined when the master answers none
 */
export async function loadCatalogs(
  fetchFn: Fetch,
): Promise<CatalogItem[] | undefined> {
  const body = (await getJson(fetchFn, 'api/preview/catalogs')) as
    { catalogs?: CatalogItem[] } | undefined;
  return Array.isArray(body?.catalogs) ? body.catalogs : undefined;
}

/**
 * Loads the cars of a catalog from the master
 * @param fetchFn - The fetch function to use
 * @param catalogId - The ID of the catalog
 * @returns The cars; undefined when the master answers none
 */
export async function loadCars(
  fetchFn: Fetch,
  catalogId: string,
): Promise<CarItem[] | undefined> {
  const body = (await getJson(
    fetchFn,
    `api/preview/catalogs/${encodeURIComponent(catalogId)}/cars`,
  )) as { cars?: CarItem[] } | undefined;
  return Array.isArray(body?.cars) ? body.cars : undefined;
}

/**
 * Formats a price, e.g. `18,600 EUR`
 * @param car - The car
 * @returns The price as text
 */
export const priceOf = (car: CarItem): string =>
  `${car.amount.toLocaleString('en')} ${car.currency}`;

/**
 * Builds a table
 * @param doc - The document
 * @param head - The column titles
 * @param rows - The cells of every row
 * @returns The table and its body rows
 */
function table(
  doc: Document,
  head: string[],
  rows: string[][],
): { table: HTMLTableElement; rows: HTMLTableRowElement[] } {
  const t = doc.createElement('table');
  const tr = t.createTHead().insertRow();
  for (const title of head) {
    const th = doc.createElement('th');
    th.textContent = title;
    tr.appendChild(th);
  }
  const body = t.createTBody();
  const trs = rows.map((cells) => {
    const row = body.insertRow();
    for (const cell of cells) row.insertCell().textContent = cell;
    return row;
  });
  return { table: t, rows: trs };
}

/**
 * Shows the cars of a catalog in an element
 * @param element - The element to fill
 * @param fetchFn - The fetch function to use
 * @param catalogId - The ID of the catalog
 */
export async function showCars(
  element: HTMLElement,
  fetchFn: Fetch,
  catalogId: string,
): Promise<void> {
  const doc = element.ownerDocument;
  const cars = await loadCars(fetchFn, catalogId);
  const title = doc.createElement('h2');
  title.textContent = `Cars of ${catalogId}`;
  if (!cars) {
    const p = doc.createElement('p');
    p.textContent = noCatalogs;
    element.replaceChildren(title, p);
    return;
  }
  const { table: t } = table(
    doc,
    ['Car', 'Brand', 'Model', 'Body', 'Fuel', 'kW', 'Price'],
    cars.map((c) => [
      c.id,
      c.brand,
      c.model,
      c.bodyType,
      c.fuel,
      String(c.powerKw),
      priceOf(c),
    ]),
  );
  element.replaceChildren(title, t);
}

/**
 * Shows the catalogs in an element; a click on a catalog shows its cars
 * in a second element
 * @param element - The element for the catalogs
 * @param carsElement - The element for the cars of the chosen catalog
 * @param fetchFn - The fetch function to use
 * @returns Resolves when the catalogs are shown; the click handlers
 * return the promise of {@link showCars}
 */
export async function showCatalogs(
  element: HTMLElement,
  carsElement: HTMLElement,
  fetchFn: Fetch,
): Promise<Array<() => Promise<void>>> {
  const doc = element.ownerDocument;
  const catalogs = await loadCatalogs(fetchFn);
  const title = doc.createElement('h2');
  title.textContent = 'Catalogs';
  if (!catalogs) {
    const p = doc.createElement('p');
    p.textContent = noCatalogs;
    element.replaceChildren(title, p);
    return [];
  }
  const { table: t, rows } = table(
    doc,
    ['Manufacturer', 'Catalog', 'Model year', 'Cars'],
    catalogs.map((c) => [c.manufacturer, c.id, c.modelYear, String(c.cars)]),
  );
  const open = catalogs.map((c, i) => {
    const show = () => showCars(carsElement, fetchFn, c.id);
    rows[i].tabIndex = 0;
    rows[i].addEventListener('click', () => void show());
    return show;
  });
  element.replaceChildren(title, t);
  return open;
}
