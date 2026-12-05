import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { settleMs } from './motion';
import { useSettle } from './useSettle';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useSettle', () => {
  it('does a tap, then lets a second tap do nothing until the table has settled', () => {
    const { result, unmount } = renderHook(() => useSettle());
    const first = vi.fn();
    const second = vi.fn();
    act(() => {
      result.current(first);
      result.current(second);
    });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(settleMs - 1);
      result.current(second);
    });
    expect(second).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
      result.current(second);
    });
    expect(second).toHaveBeenCalledTimes(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('lets a tap that settles nothing wait on the table, without making it wait', () => {
    const { result } = renderHook(() => useSettle());
    const mark = vi.fn();
    act(() => {
      result.current(() => undefined);
      result.current(mark, false);
    });
    expect(mark).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(settleMs);
      result.current(mark, false);
      result.current(mark, false);
    });
    expect(mark).toHaveBeenCalledTimes(2);
  });
});
