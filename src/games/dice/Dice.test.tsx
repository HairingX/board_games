import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { far } from '../../../tests/family';
import { saves } from '../../lib/saves';
import { about } from './about';
import Dice from './Dice';
import { GroupSetup, SetSetup } from './DiceSetup';
import {
  addGroup,
  chosenSet,
  editGroup,
  group,
  newPlayer,
  newSet,
  shippedSet,
  withSet,
  type DiceSet,
  type Player,
} from './table';

const click = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

/** A player with only this set. */
const only = (set: DiceSet): Player => ({ sets: [set], chosen: set.id, history: [] });

function Holder({
  start,
  children,
}: {
  start: Player;
  children: (player: Player, onChange: (player: Player) => void) => React.ReactNode;
}) {
  const [player, setPlayer] = useState(start);
  return <>{children(player, setPlayer)}</>;
}

function openSet(start: Player) {
  const onDone = vi.fn<() => void>();
  const onGroup = vi.fn<(index: number) => void>();
  const changes = vi.fn<(player: Player) => void>();
  render(
    <Holder start={start}>
      {(player, onChange) => (
        <SetSetup
          about={about}
          player={player}
          onChange={(next) => {
            onChange(next);
            changes(next);
          }}
          onDone={onDone}
          onGroup={onGroup}
        />
      )}
    </Holder>,
  );
  const last = () => changes.mock.lastCall?.[0] as Player;
  return { onDone, onGroup, last };
}

function openGroup(start: Player, index = 0) {
  const onDone = vi.fn<() => void>();
  const changes = vi.fn<(player: Player) => void>();
  const view = render(
    <Holder start={start}>
      {(player, onChange) => (
        <GroupSetup
          about={about}
          player={player}
          onChange={(next) => {
            onChange(next);
            changes(next);
          }}
          onDone={onDone}
          index={index}
        />
      )}
    </Holder>,
  );
  const group0 = () => chosenSet(changes.mock.lastCall?.[0] as Player).groups[index];
  return { ...view, onDone, group0 };
}

describe('Dice', () => {
  it('opens on the table as it lay, kept on the phone, dice from before sets kept', async () => {
    await saves.write('terninger/far', { dice: [{ value: 5, kept: true }], rolls: 2 });
    const go = vi.fn<(place: readonly string[]) => void>();
    const { unmount } = render(<Dice players={[far]} saveKey="terninger" place={[]} go={go} />);
    expect(await screen.findByRole('radio', { name: /Dine terninger/ })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(
      screen.getByRole('button', { name: 'Terninger, sekssidet terning, 5' }),
    ).toBeInTheDocument();
    click('Ret sættet Dine terninger');
    expect(go).toHaveBeenLastCalledWith(['saet']);
    unmount();
    const set = render(<Dice players={[far]} saveKey="terninger" place={['saet']} go={go} />);
    expect(await screen.findByRole('heading', { name: 'Ret sæt' })).toBeInTheDocument();
    click('Terninger, 1d6');
    expect(go).toHaveBeenLastCalledWith(['saet', '0']);
    click('Færdig');
    expect(go).toHaveBeenLastCalledWith([]);
    set.unmount();
    render(<Dice players={[far]} saveKey="terninger" place={['saet', '0']} go={go} />);
    expect(await screen.findByRole('heading', { name: 'Ret bunke' })).toBeInTheDocument();
    click('Færdig');
    expect(go).toHaveBeenLastCalledWith([]);
    await saves.remove('terninger/far');
  });

  it('opens a group from its lane on the table', async () => {
    const go = vi.fn<(place: readonly string[]) => void>();
    const player = withSet(newPlayer(), { ...chosenSet(newPlayer()) });
    await saves.write('terninger/far', { ...player, chosen: player.sets[3]?.id });
    render(<Dice players={[far]} saveKey="terninger" place={[]} go={go} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Ret Ild, 2d6' }));
    expect(go).toHaveBeenLastCalledWith(['saet', '2']);
    await saves.remove('terninger/far');
  });
});

describe('setting a set up', () => {
  it('renames the set, adds a group, sets the rolls of a round', () => {
    const { last, onGroup } = openSet(newPlayer());
    const name = screen.getByLabelText('Navn');
    fireEvent.change(name, { target: { value: 'Vores Meyer' } });
    expect(chosenSet(last()).name).toEqual({ own: 'Vores Meyer' });
    click('Tilføj bunke');
    expect(chosenSet(last()).groups).toHaveLength(2);
    fireEvent.click(screen.getAllByRole('button', { name: 'Terninger, 2d6' })[0] as HTMLElement);
    expect(onGroup).toHaveBeenCalledWith(0);
    expect(screen.getByText('Frit')).toBeInTheDocument();
    click('Flere');
    expect(chosenSet(last()).rollsPerRound).toBe(1);
    click('Færre');
    expect(chosenSet(last()).rollsPerRound).toBeNull();
    for (let more = 0; more < 5; more++) click('Flere');
    expect(screen.getByRole('button', { name: 'Flere' })).toBeDisabled();
    click('Færre');
    expect(chosenSet(last()).rollsPerRound).toBe(4);
  });

  it('takes the set out only after asking, and only while another is left', () => {
    const { last, onDone } = openSet(newPlayer());
    click('Fjern sættet');
    expect(screen.getByText('Vil du fjerne sættet Meyer?')).toBeInTheDocument();
    click('Behold');
    expect(screen.queryByText('Vil du fjerne sættet Meyer?')).not.toBeInTheDocument();
    click('Fjern sættet');
    click('Fjern');
    expect(last().sets).toHaveLength(3);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('offers no group more when full, nor taking out the last set', () => {
    let full = newSet({ own: 'Fuld' }, [group({ count: 3 })]);
    for (let added = 0; added < 3; added++) full = addGroup(full);
    openSet(only(full));
    expect(screen.queryByRole('button', { name: 'Tilføj bunke' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Fjern sættet' })).not.toBeInTheDocument();
  });
});

describe('setting a group up', () => {
  it('changes how many and the plus or minus, within their limits', () => {
    const { group0 } = openGroup(only(newSet({ key: 'dice' }, [group({ count: 1 })])));
    expect(screen.getAllByRole('button', { name: 'Færre' })[0]).toBeDisabled();
    fireEvent.click(screen.getAllByRole('button', { name: 'Flere' })[0] as HTMLElement);
    expect(group0()?.count).toBe(2);
    fireEvent.click(screen.getAllByRole('button', { name: 'Færre' })[0] as HTMLElement);
    expect(group0()?.count).toBe(1);
    fireEvent.click(screen.getAllByRole('button', { name: 'Flere' })[1] as HTMLElement);
    expect(group0()?.modifier).toBe(1);
    expect(screen.getByText('+1')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Færre' })[1] as HTMLElement);
    fireEvent.click(screen.getAllByRole('button', { name: 'Færre' })[1] as HTMLElement);
    expect(group0()?.modifier).toBe(-1);
    expect(screen.getByText('−1')).toBeInTheDocument();
  });

  it('stops the plus or minus at its ends, and how many at the room left', () => {
    const at = (modifier: number, count = 12) =>
      only(newSet({ key: 'dice' }, [group({ count, modifier })]));
    const { unmount } = openGroup(at(20));
    expect(screen.getAllByRole('button', { name: 'Flere' })[1]).toBeDisabled();
    expect(screen.getAllByRole('button', { name: 'Flere' })[0]).toBeDisabled();
    unmount();
    openGroup(at(-20, 2));
    expect(screen.getAllByRole('button', { name: 'Færre' })[1]).toBeDisabled();
  });

  it('chooses the kind of die, and a two-sided die its sides', () => {
    const { group0 } = openGroup(only(newSet({ key: 'dice' }, [group()])));
    fireEvent.click(screen.getByRole('radio', { name: 'tosidet terning' }));
    expect(group0()?.kind).toBe('d2');
    // A coin has no plus or minus and no rule.
    expect(screen.queryByText('Plus/minus')).not.toBeInTheDocument();
    expect(screen.queryByRole('radiogroup', { name: 'Regel' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'Ja/Nej' }));
    expect(group0()?.faces).toBe('janej');
  });

  it('names a group from the names offered, or with an own word and picture', () => {
    const { group0 } = openGroup(only(newSet({ key: 'dice' }, [group()])));
    fireEvent.click(screen.getByRole('radio', { name: /Forsvar/ }));
    expect(group0()).toMatchObject({ name: { key: 'defence' }, icon: 'shield' });
    fireEvent.click(screen.getByRole('radio', { name: /Eget ord/ }));
    const word = screen.getByLabelText('Eget ord');
    fireEvent.change(word, { target: { value: '   ' } });
    expect(group0()?.name).toEqual({ key: 'defence' });
    fireEvent.change(word, { target: { value: 'Held' } });
    expect(group0()?.name).toEqual({ own: 'Held' });
    fireEvent.click(screen.getByRole('radio', { name: 'Hjerte' }));
    expect(group0()?.icon).toBe('heart');
  });

  it('opens with the own word when the group has one', () => {
    openGroup(only(newSet({ key: 'dice' }, [group({ name: { own: 'Held' } })])));
    expect(screen.getByLabelText('Eget ord')).toHaveValue('Held');
  });

  it('chooses the colour and the look', () => {
    const { group0 } = openGroup(only(newSet({ key: 'dice' }, [group()])));
    fireEvent.click(screen.getByRole('radio', { name: 'Koral' }));
    expect(group0()?.color).toBe('coral');
    fireEvent.click(screen.getByRole('radio', { name: 'Rav' }));
    expect(group0()?.look).toBe('amber');
  });

  it('keeps the best few, or no sum', () => {
    const { group0 } = openGroup(only(newSet({ key: 'dice' }, [group({ count: 4 })])));
    fireEvent.click(screen.getByRole('radio', { name: 'Bedste' }));
    expect(group0()?.rule).toBe('best');
    const keep = within(screen.getByText('Behold').parentElement as HTMLElement);
    expect(keep.getByRole('button', { name: 'Færre' })).toBeDisabled();
    fireEvent.click(keep.getByRole('button', { name: 'Flere' }));
    fireEvent.click(keep.getByRole('button', { name: 'Flere' }));
    expect(group0()?.keep).toBe(3);
    expect(keep.getByRole('button', { name: 'Flere' })).toBeDisabled();
    fireEvent.click(keep.getByRole('button', { name: 'Færre' }));
    expect(group0()?.keep).toBe(2);
    fireEvent.click(screen.getByRole('radio', { name: 'Ingen' }));
    expect(screen.queryByText('Behold')).not.toBeInTheDocument();
  });

  it('offers advantage for one d20, the total and taking out where there are more groups', () => {
    const d20 = shippedSet('dnd');
    const { group0, onDone } = openGroup(only(d20));
    const edge = screen.getByRole('switch', { name: 'Fordel og ulempe' });
    expect(edge).toBeChecked();
    // With advantage there are always two d20s: how many is not changed.
    expect(screen.getAllByRole('button', { name: 'Flere' })[0]).toBeDisabled();
    fireEvent.click(edge);
    expect(group0()?.advantage).toBe(false);
    fireEvent.click(screen.getByRole('switch', { name: 'Med i I alt' }));
    expect(group0()?.inTotal).toBe(true);
    click('Fjern bunken');
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('shows nothing for a group that is not there', () => {
    const { container } = openGroup(newPlayer(), 7);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the group as it will lie', () => {
    const set = editGroup(newSet({ key: 'dice' }, [group()]), 0, { kind: 'd100', count: 1 });
    openGroup(only(set));
    expect(document.querySelectorAll('.dice-preview-die')).toHaveLength(1);
  });
});
