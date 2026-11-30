import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { fakeSoundBrowser } from '../../../tests/audio';
import { saves } from '../saves';
import { SoundEngine } from './engine';
import { reviveBeta } from '../beta';
import { reviveSoundSettings, soundSaveKey, useSoundLevels } from './settings';

describe('reviveSoundSettings', () => {
  it('keeps the levels saved, and has music and effects as mixed when nothing was', () => {
    expect(reviveSoundSettings({ music: 0.25, effects: 0 })).toEqual({ music: 0.25, effects: 0 });
    expect(reviveSoundSettings(undefined)).toEqual({ music: 1, effects: 1 });
    expect(reviveSoundSettings({ music: 'no', effects: 2 })).toEqual({ music: 1, effects: 1 });
  });

  it('turns what an earlier version kept on or off into a level', () => {
    expect(reviveSoundSettings({ music: false, effects: true })).toEqual({ music: 0, effects: 1 });
  });
});

describe('reviveBeta', () => {
  it('is on only when it was turned on', () => {
    expect(reviveBeta(true)).toBe(true);
    expect(reviveBeta(undefined)).toBe(false);
    expect(reviveBeta('true')).toBe(false);
  });
});

describe('useSoundLevels', () => {
  it('plays the sound at the levels saved, and at new ones as they are set', async () => {
    await saves.write(soundSaveKey, { music: 0.5, effects: 0.3 });
    const engine = new SoundEngine(fakeSoundBrowser().browser);
    const set = vi.spyOn(engine, 'setSettings');
    const { result } = renderHook(() => useSoundLevels(engine));
    await waitFor(() => {
      expect(set).toHaveBeenCalledWith({ music: 0.5, effects: 0.3 });
    });
    act(() => {
      result.current[1]({ music: 0, effects: 1 });
    });
    expect(set).toHaveBeenLastCalledWith({ music: 0, effects: 1 });
    await saves.remove(soundSaveKey);
  });
});
