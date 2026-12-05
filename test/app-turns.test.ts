import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.ts';
import { HTML } from '../src/http.ts';
import { failed, notFound } from '../src/pages/index.ts';

const handled: number[] = [];
const server = createServer(
  createApp({
    commit: 'test',
    assets: new Map(),
    notFound,
    failed,
    routes: [
      {
        method: 'GET',
        path: '/turn',
        handle: () => {
          handled.push(performance.now());
          return { status: 200, type: HTML, body: 'ok' };
        },
      },
    ],
  }),
);
let base = '';
beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

describe("a route's requests", () => {
  it('are handled one at a time, each in its own turn', async () => {
    const replies = await Promise.all([1, 2, 3].map(() => fetch(`${base}/turn`)));
    expect(replies.map((r) => r.status)).toEqual([200, 200, 200]);
    expect(handled).toHaveLength(3);
    const gaps = handled.slice(1).map((at, i) => at - (handled[i] ?? at));
    for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(35);
  });
});
