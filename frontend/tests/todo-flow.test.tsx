/** @vitest-environment jsdom */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import userEvent from '@testing-library/user-event';
import App from '../src/App';

type Todo = { id: number; text: string; completed: boolean };

function mockFetchSequence(handlers: Array<(input: RequestInfo | URL, init?: RequestInit) => Response | Promise<Response>>) {
  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const handler = handlers.shift();
    if (!handler) throw new Error(`Unexpected fetch call: ${String(input)}`);
    return handler(input, init);
  });
  vi.stubGlobal('fetch', fetchMock as typeof fetch);
  return fetchMock;
}

function jsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), {
    status: init?.status ?? 200,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
}

beforeEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('todo flow integration', () => {
  test('initial load renders todos from a bare array response', async () => {
    mockFetchSequence([
      () => jsonResponse([
        { id: 1, text: 'Read brief', completed: false },
        { id: 2, text: 'Ship tests', completed: true },
      ]),
    ]);

    render(<App />);

    expect(await screen.findByText('Read brief')).toBeInTheDocument();
    expect(screen.getByText('Ship tests')).toBeInTheDocument();
    expect(screen.getByText('ID #1')).toBeInTheDocument();
  });

  test('create flow posts text and adds the returned todo to the list', async () => {
    const user = userEvent.setup();
    mockFetchSequence([
      () => jsonResponse([]),
      (_, init) => {
        expect(init?.method).toBe('POST');
        expect(init?.body).toBe(JSON.stringify({ text: 'Write integration tests' }));
        return jsonResponse({ id: 3, text: 'Write integration tests', completed: false }, { status: 201 });
      },
    ]);

    render(<App />);

    await user.type(screen.getByLabelText('New todo'), 'Write integration tests');
    await user.click(screen.getByRole('button', { name: 'Add todo' }));

    expect(await screen.findByText('Write integration tests')).toBeInTheDocument();
  });

  test('toggle flow patches completed state and reflects the updated response', async () => {
    const user = userEvent.setup();
    mockFetchSequence([
      () => jsonResponse([{ id: 1, text: 'Toggle me', completed: false }]),
      (_, init) => {
        expect(init?.method).toBe('PATCH');
        expect(init?.body).toBe(JSON.stringify({ completed: true }));
        return jsonResponse({ id: 1, text: 'Toggle me', completed: true });
      },
    ]);

    render(<App />);

    const toggleButton = await screen.findByRole('button', { name: 'Mark todo as complete' });
    await user.click(toggleButton);

    expect(await screen.findByRole('button', { name: 'Mark todo as incomplete' })).toBeInTheDocument();
    expect(screen.getByText('Toggle me')).toHaveClass('line-through');
  });

  test('delete flow removes the todo after a successful delete response', async () => {
    const user = userEvent.setup();
    mockFetchSequence([
      () => jsonResponse([{ id: 1, text: 'Delete me', completed: false }]),
      (_, init) => {
        expect(init?.method).toBe('DELETE');
        return new Response(null, { status: 204 });
      },
    ]);

    render(<App />);

    await user.click(await screen.findByRole('button', { name: 'Delete todo Delete me' }));
    await waitFor(() => expect(screen.queryByText('Delete me')).toBeNull());
  });
});
