import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './app.tsx';

const answer = (body: unknown, status = 200) =>
  vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('API에 연결되면 알려 준다', async () => {
    vi.stubGlobal('fetch', answer({ status: 'ok' }));
    render(<App />);

    expect(screen.getByText('API를 확인하고 있어요')).toBeTruthy();
    expect(await screen.findByText('API에 연결됐어요')).toBeTruthy();
  });

  it('연결하지 못하면 다시 시도할 수 있다', async () => {
    vi.stubGlobal('fetch', answer({}, 500));
    render(<App />);
    const retry = await screen.findByRole('button', { name: '다시 시도' });

    vi.stubGlobal('fetch', answer({ status: 'ok' }));
    fireEvent.click(retry);

    expect(await screen.findByText('API에 연결됐어요')).toBeTruthy();
  });

  it('계약과 다른 응답은 실패로 본다', async () => {
    vi.stubGlobal('fetch', answer({ status: 'unknown' }));
    render(<App />);

    expect(await screen.findByRole('button', { name: '다시 시도' })).toBeTruthy();
  });
});
