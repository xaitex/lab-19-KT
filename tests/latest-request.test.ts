import { expect, it } from 'vitest';
import { createLatestRequest, withTimeout } from '../src/latest-request.js';

it('новий сигнал скасовує попередній', () => {
  const nextSignal = createLatestRequest();
  const first = nextSignal();
  expect(first.aborted).toBe(false);
  const second = nextSignal();
  expect(first.aborted).toBe(true);
  expect(second.aborted).toBe(false);
});

it('withTimeout зберігає скасування ззовні', () => {
  const controller = new AbortController();
  const signal = withTimeout(controller.signal, 60_000);
  controller.abort();
  expect(signal.reason).toMatchObject({ name: 'AbortError' });
});
