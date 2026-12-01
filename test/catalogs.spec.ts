// @license
// Copyright (c) 2026 Rljson
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

// @vitest-environment jsdom

import { describe, expect, it } from 'vitest';

import {
  type CarItem,
  loadCars,
  loadCatalogs,
  noCatalogs,
  priceOf,
  showCars,
  showCatalogs,
} from '../src/catalogs';
import type { Fetch } from '../src/cars-origin-client';

const car: CarItem = {
  id: 'velora-cars-000001',
  brand: 'Velora',
  model: 'Amita',
  bodyType: 'hatchback',
  fuel: 'petrol',
  powerKw: 85,
  amount: 18600,
  currency: 'EUR',
  validFrom: '2026-01-01',
  discountPercent: 0,
  taxIncluded: true,
};

const catalog = {
  id: 'velora-cars-2026',
  manufacturer: 'Velora AG',
  modelYear: '2026',
  cars: 1,
};

/** A master that answers by URL */
const master =
  (answers: Record<string, unknown>, urls: string[] = []): Fetch =>
  async (url) => {
    urls.push(url);
    return {
      ok: url in answers,
      json: async () => answers[url],
    };
  };

const answers = {
  'api/preview/catalogs': { catalogs: [catalog] },
  'api/preview/catalogs/velora-cars-2026/cars': { catalog, cars: [car] },
};

const cells = (el: HTMLElement) =>
  Array.from(el.querySelectorAll('tbody tr')).map((tr) =>
    Array.from(tr.querySelectorAll('td')).map((td) => td.textContent),
  );

describe('loadCatalogs()', () => {
  it('asks the master relative to the page', async () => {
    const urls: string[] = [];
    expect(await loadCatalogs(master(answers, urls))).toEqual([catalog]);
    expect(urls).toEqual(['api/preview/catalogs']);
  });

  it('answers undefined for an error, a wrong body or no master', async () => {
    expect(await loadCatalogs(master({}))).toBeUndefined();
    expect(
      await loadCatalogs(master({ 'api/preview/catalogs': {} })),
    ).toBeUndefined();
    const offline: Fetch = async () => {
      throw new Error('offline');
    };
    expect(await loadCatalogs(offline)).toBeUndefined();
  });
});

describe('loadCars()', () => {
  it('loads the cars of a catalog with its ID encoded', async () => {
    const urls: string[] = [];
    expect(await loadCars(master(answers, urls), 'velora-cars-2026')).toEqual([
      car,
    ]);
    await loadCars(master({}, urls), 'a/b');
    expect(urls.at(-1)).toBe('api/preview/catalogs/a%2Fb/cars');
  });

  it('answers undefined without cars', async () => {
    expect(await loadCars(master({}), 'x')).toBeUndefined();
  });
});

describe('priceOf()', () => {
  it('writes the amount with its currency', () => {
    expect(priceOf(car)).toBe('18,600 EUR');
  });
});

describe('showCars()', () => {
  it('shows a row per car', async () => {
    const el = document.createElement('section');
    await showCars(el, master(answers), 'velora-cars-2026');
    expect(el.querySelector('h2')!.textContent).toBe(
      'Cars of velora-cars-2026',
    );
    expect(cells(el)).toEqual([
      [
        'velora-cars-000001',
        'Velora',
        'Amita',
        'hatchback',
        'petrol',
        '85',
        '18,600 EUR',
      ],
    ]);
  });

  it('says so when the master answers no cars', async () => {
    const el = document.createElement('section');
    await showCars(el, master({}), 'x');
    expect(el.querySelector('p')!.textContent).toBe(noCatalogs);
  });
});

describe('showCatalogs()', () => {
  it('shows a row per catalog and its cars on a click', async () => {
    const el = document.createElement('section');
    const carsEl = document.createElement('section');
    const open = await showCatalogs(el, carsEl, master(answers));
    expect(cells(el)).toEqual([['Velora AG', 'velora-cars-2026', '2026', '1']]);

    await open[0]();
    expect(cells(carsEl)).toHaveLength(1);

    carsEl.replaceChildren();
    (el.querySelector('tbody tr') as HTMLElement).click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(cells(carsEl)).toHaveLength(1);
  });

  it('says so when the master answers no catalogs', async () => {
    const el = document.createElement('section');
    const open = await showCatalogs(
      el,
      document.createElement('section'),
      master({}),
    );
    expect(open).toEqual([]);
    expect(el.querySelector('p')!.textContent).toBe(noCatalogs);
  });
});
