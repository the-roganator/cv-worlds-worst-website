import { describe, expect, it } from 'vitest';
import { createCatalogue } from '../src/catalogue.ts';
import { useDatabase } from './support/shop.ts';

const held = useDatabase();
const catalogue = () => createCatalogue(held.db);

describe('departments', () => {
  it('are listed in the order the catalogue gives them', () => {
    expect(
      catalogue()
        .departments()
        .map((d) => d.slug),
    ).toEqual(['kitchen', 'garden', 'shed']);
  });

  it('are found by slug', () => {
    expect(catalogue().department('garden')?.name).toBe('Garden');
    expect(catalogue().department('attic')).toBeUndefined();
  });
});

describe('a page of products', () => {
  it('does not exist before the first or after the last', () => {
    for (const page of [0, -1, 4, 1.5, Number.NaN]) expect(catalogue().page(page)).toBeUndefined();
  });

  it('can be limited to one department', () => {
    const page = catalogue().page(1, 'garden');
    expect(page?.total).toBe(10);
    expect(page?.products.every((p) => p.department === 'garden')).toBe(true);
  });

  it('lists every product of a small department, lowest item number first', () => {
    const ids = catalogue()
      .page(1, 'garden')
      ?.products.map((p) => p.id);
    expect(ids).toHaveLength(10);
    expect(ids).toEqual([...(ids ?? [])].sort((x, y) => x - y));
  });

  it('starts page 2 with the 13th product, directly after the 12 on page 1', () => {
    const first = catalogue().page(1);
    const second = catalogue().page(2);
    expect(first?.products).toHaveLength(12);
    const all = [...(first?.products ?? []), ...(second?.products ?? [])].map((p) => p.id);
    expect(second?.products[0]?.id).toBe(13);
    expect(all).toEqual([...all].sort((x, y) => x - y));
    expect(new Set(all).size).toBe(all.length);
  });

  it('is a single empty page for a department with nothing in it', () => {
    expect(catalogue().page(1, 'attic')).toMatchObject({ products: [], pages: 1, total: 0 });
  });
});

describe('a product', () => {
  it('is found by slug, with its department, price and notes', () => {
    expect(catalogue().product('thing-5')).toMatchObject({
      id: 5,
      name: 'Thing, number 5',
      department: 'garden',
      departmentName: 'Garden',
      pricePence: 225,
      notes: 'Notes on thing 5.',
      drawing: 'thing-5.svg',
    });
    expect(catalogue().product('thing-99')).toBeUndefined();
  });

  it('has the stock the ledger adds up to', () => {
    for (const id of [1, 2, 3, 4, 30]) expect(catalogue().product(`thing-${id}`)?.stock, `thing ${id}`).toBe(id % 4);
  });

  it('was last dusted on the ledger’s last Tuesday', () => {
    expect(catalogue().product('thing-1')?.lastDusted).toBe('2026-09-29');
  });
});

describe('featured', () => {
  it('lists the four featured products', () => {
    expect(
      catalogue()
        .featured()
        .map((p) => p.id),
    ).toEqual([1, 2, 3, 4]);
  });
});

describe('also considered', () => {
  it('is three other products from the same department', () => {
    const product = catalogue().product('thing-5');
    if (!product) throw new Error('thing-5 is missing');
    const others = catalogue().alsoConsidered(product);
    expect(others).toHaveLength(3);
    expect(others.some((p) => p.id === product.id)).toBe(false);
    expect(others.every((p) => p.department === product.department)).toBe(true);
  });
});
