import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLater } from './useLater';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('something done a moment later', () => {
  it('is done after its moment, by one function that stays the same', () => {
    const { result, rerender } = renderHook(() => useLater());
    const first = result.current;
    const then = vi.fn();
    first(300, then);
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(then).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(then).toHaveBeenCalledTimes(1);
    rerender();
    expect(result.current).toBe(first);
  });

  it('is let go if the screen closes first', () => {
    const { result, unmount } = renderHook(() => useLater());
    const then = vi.fn();
    result.current(300, then);
    unmount();
    vi.advanceTimersByTime(1000);
    expect(then).not.toHaveBeenCalled();
  });
});
