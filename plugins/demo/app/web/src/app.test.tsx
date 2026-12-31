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
      const answered = {
        ...question(id, ''),
        answer: { result: body.result, note: body.note ?? '' },
      };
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

  it('메모와 함께 결과를 남긴다', async () => {
    stubApi([question('q1', '첫째'), question('q2', '둘째')]);
    render(<App />);
    const row = within((await screen.findByText('첫째')).closest('li') as HTMLElement);

    fireEvent.click(row.getByRole('button', { name: '틀림' }));
    const note = row.getByLabelText('알게 된 것 (선택)');
    expect(document.activeElement).toBe(note);
    fireEvent.change(note, { target: { value: '평균 1.4초' } });
    fireEvent.click(row.getByRole('button', { name: '틀림으로 남기기' }));

    expect(await screen.findByText('1개 남음')).toBeTruthy();
    expect(row.queryByRole('button')).toBeNull();
    expect(row.getByText('틀림')).toBeTruthy();
    expect(row.getByText('평균 1.4초')).toBeTruthy();
  });

  it('잘못 골랐으면 남기기 전에 취소할 수 있다', async () => {
    stubApi([question('q1', '첫째')]);
    render(<App />);

    fireEvent.click(await screen.findByRole('button', { name: '맞음' }));
    fireEvent.click(screen.getByRole('button', { name: '취소' }));

    expect(screen.getByRole('button', { name: '틀림' })).toBeTruthy();
    expect(screen.getByText('1개 남음')).toBeTruthy();
  });

  it('옮겨 적을 수 있게 결과를 복사한다', async () => {
    const writeText = vi.fn<Clipboard['writeText']>(async () => {});
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    stubApi([question('q1', '첫째', { result: 'confirmed', note: '' })]);
    render(<App />);

    fireEvent.click(await screen.findByRole('button', { name: '결과 복사' }));

    expect(await screen.findByRole('button', { name: '복사했어요' })).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('첫째'));
  });

  it('복사하지 못하면 알려 준다', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: () => Promise.reject(new Error()) } });
    stubApi([question('q1', '첫째')]);
    render(<App />);

    fireEvent.click(await screen.findByRole('button', { name: '결과 복사' }));

    expect((await screen.findByRole('alert')).textContent).toBe('복사하지 못했어요');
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
