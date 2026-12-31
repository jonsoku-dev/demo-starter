import type { Question } from '@demo/contract';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './app.tsx';

const question = (id: string, text: string, answer: Question['answer'] = null): Question => ({
  id,
  text,
  createdAt: '2027-01-04T00:00:00.000Z',
  answer,
});

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

/** 약속한 모양대로 답하는 가짜 API. */
function stubApi(initial: Question[]) {
  let questions = initial;
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async (url, init) => {
      const [, id] = String(url).match(/questions\/(.+)\/answer$/) ?? [];
      if (init?.method !== 'POST') return reply(questions);
      const body = JSON.parse(String(init.body));
      if (!id) {
        const added = question(`q${questions.length + 1}`, body.text);
        questions = [...questions, added];
        return reply(added, 201);
      }
      const answered = { ...question(id, ''), answer: { result: body.result, note: '' } };
      questions = questions.map((item) =>
        item.id === id ? { ...answered, text: item.text } : item,
      );
      return reply(answered);
    }),
  );
}

const stubFailure = (message?: string) =>
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async () => reply({ message }, 400)),
  );

const add = (text: string) => {
  fireEvent.change(screen.getByLabelText('확인할 것'), { target: { value: text } });
  fireEvent.click(screen.getByRole('button', { name: '더하기' }));
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('확인할 것 목록', () => {
  it('불러온 뒤 비어 있으면 무엇을 적을지 알려 준다', async () => {
    stubApi([]);
    render(<App />);

    expect(screen.getByText('불러오고 있어요')).toBeTruthy();
    expect(await screen.findByText(/아직 적은 것이 없어요/)).toBeTruthy();
  });

  it('적으면 목록에 나오고 입력란이 비워진다', async () => {
    stubApi([]);
    render(<App />);
    await screen.findByText(/아직 적은 것이 없어요/);

    add('검색이 1초 안에 끝나나?');

    expect(await screen.findByText('검색이 1초 안에 끝나나?')).toBeTruthy();
    expect(screen.getByLabelText<HTMLInputElement>('확인할 것').value).toBe('');
  });

  it('결과를 남기면 고르는 단추가 사라진다', async () => {
    stubApi([question('q1', '첫째'), question('q2', '둘째')]);
    render(<App />);
    const row = within((await screen.findByText('첫째')).closest('li') as HTMLElement);

    fireEvent.click(row.getByRole('button', { name: '틀림' }));

    expect(await screen.findByText('1개 남음')).toBeTruthy();
    expect(row.queryByRole('button')).toBeNull();
    expect(row.getByText('틀림')).toBeTruthy();
  });

  it('불러오지 못하면 다시 시도할 수 있다', async () => {
    stubFailure();
    render(<App />);
    const retry = await screen.findByRole('button', { name: '다시 시도' });

    stubApi([question('q1', '첫째')]);
    fireEvent.click(retry);

    expect(await screen.findByText('첫째')).toBeTruthy();
  });

  it('적지 못하면 이유를 알려 주고 쓰던 글을 지킨다', async () => {
    stubApi([]);
    render(<App />);
    await screen.findByText(/아직 적은 것이 없어요/);
    stubFailure('너무 길어요');

    add('긴 글');

    expect((await screen.findByRole('alert')).textContent).toBe('너무 길어요');
    expect(screen.getByLabelText<HTMLInputElement>('확인할 것').value).toBe('긴 글');
  });
});
