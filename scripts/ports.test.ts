import { createServer } from 'node:net';
import { describe, expect, it } from 'vitest';
import { findFreePort } from './ports.ts';

describe('findFreePort', () => {
  it('쓰는 중인 포트는 건너뛴다', async () => {
    const server = createServer();
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    const address = server.address();
    const busy = typeof address === 'object' && address ? address.port : 0;

    const free = await findFreePort(busy);

    expect(free).toBeGreaterThan(busy);
    await new Promise((done) => server.close(done));
    expect(await findFreePort(busy)).toBe(busy);
  });
});
