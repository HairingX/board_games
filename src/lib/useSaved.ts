import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { keepSavesSafe } from './persistence';
import { saves as defaultSaves, type Saves } from './saves';

/**
 * State that is saved on the device every time it changes, and read back when the game opens.
 * Undefined until the save has been read. `revive` makes the state from what was saved, which
 * is undefined when nothing was, or anything an earlier version saved. Pass a `revive` that
 * stays the same between renders, such as a module function, or the save is read again.
 * After each save it asks the browser to keep the saves, as changes come from a tap. A change
 * made before the save has been read wins over what is read. With `keep`, what is revived is
 * saved at once, as a game begun anew in the order its players were just chosen, so a reload
 * finds it so.
 */
export function useSaved<T>(
  key: string,
  revive: (saved: unknown) => T,
  saves: Saves = defaultSaves,
  keep = false,
): [T | undefined, (next: T) => void] {
  const [state, setState] = useState<T>();
  /** Whether the state was changed since this key was read, so the read must not undo it. */
  const changed = useRef(false);

  useEffect(() => {
    let current = true;
    changed.current = false;
    void saves
      .read(key)
      .catch(() => undefined)
      .then((saved) => {
        if (!current || changed.current) return;
        const revived = revive(saved);
        setState(revived);
        if (keep) void saves.write(key, revived).catch(() => undefined);
      });
    return () => {
      current = false;
    };
  }, [key, revive, saves, keep]);

  const save = useCallback(
    (next: T) => {
      changed.current = true;
      setState(next);
      void saves
        .write(key, next)
        .then(() => keepSavesSafe(undefined, saves))
        .catch(() => undefined);
    },
    [key, saves],
  );

  return [state, save];
}

/**
 * Like `useSaved`, for several keys at once, such as each player's own progress in a game:
 * undefined until every one has been read. `revive` makes each from what was saved under its
 * key, given its place in `keys`; it may change between renders. The same keys in another
 * order, as players moved round the table, are the same values in that order, never read
 * again. A change made to one before they have been read wins over what is read for it.
 * Besides setting one, a change can be made from the newest value it has (the third of what
 * it gives), so two changes to the same one in the same moment, such as coins won and a lesson
 * learned at one tap, both hold.
 */
export function useSavedEach<T>(
  keys: readonly string[],
  revive: (saved: unknown, index: number) => T,
  saves: Saves = defaultSaves,
): [
  readonly T[] | undefined,
  (index: number, next: T) => void,
  (index: number, change: (newest: T) => T) => void,
] {
  /** The keys as one value, in their order, so the same keys read once however often the list is made. */
  const joined = keys.join('\n');
  /** The keys whatever their order, which is what is read. */
  const known = [...keys].sort().join('\n');
  const [state, setState] = useState<{ keys: string; values: ReadonlyMap<string, T> }>();
  /** The values changed since these keys were read, by their key, so the read keeps them. */
  const changed = useRef(new Map<string, T>());
  /** The values as last read, for a change made from the newest value. */
  const read = useRef<ReadonlyMap<string, T>>(new Map());
  const onRead = useEffectEvent(
    (order: readonly string[], saved: readonly unknown[]) =>
      new Map(
        order.map((key, at) => [
          key,
          changed.current.has(key)
            ? (changed.current.get(key) as T)
            : revive(saved[at], keys.indexOf(key)),
        ]),
      ),
  );

  useEffect(() => {
    let current = true;
    changed.current = new Map();
    const order = known.split('\n');
    void Promise.all(order.map((key) => saves.read(key).catch(() => undefined))).then((saved) => {
      if (!current) return;
      const values = onRead(order, saved);
      read.current = values;
      setState({ keys: known, values });
    });
    return () => {
      current = false;
    };
  }, [known, saves]);

  const save = useCallback(
    (index: number, next: T) => {
      const key = joined.split('\n')[index] as string;
      changed.current.set(key, next);
      setState((before) =>
        before?.keys === known
          ? { keys: known, values: new Map(before.values).set(key, next) }
          : before,
      );
      void saves
        .write(key, next)
        .then(() => keepSavesSafe(undefined, saves))
        .catch(() => undefined);
    },
    [joined, known, saves],
  );

  const update = useCallback(
    (index: number, change: (newest: T) => T) => {
      const key = joined.split('\n')[index] as string;
      const newest = changed.current.has(key) ? changed.current.get(key) : read.current.get(key);
      save(index, change(newest as T));
    },
    [joined, save],
  );

  const values = useMemo(
    () =>
      state?.keys === known
        ? joined.split('\n').map((key) => state.values.get(key) as T)
        : undefined,
    [state, known, joined],
  );

  return [values, save, update];
}
