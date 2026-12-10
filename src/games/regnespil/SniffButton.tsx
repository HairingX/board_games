import { useMessages } from '../../i18n/I18n';
import { Hand } from './Hand';
import { text } from './text';
import './regnespil.css';

interface Props {
  /** The face of the dog that sniffs. */
  face: string;
  onSniff: () => void;
  /** Whether a hand points at it, the first time, after a few seconds without a tap. */
  hand?: boolean;
}

/**
 * The button that lets the friend dog sniff a wrong answer away, whatever gives the sniff: the
 * dog's face alone, as a dog's face means the sniff, at the right of the panel's tab, only
 * while a sniff is left and a sum to attack waits; its word is for screen readers. It neither
 * moves nor glows, so it does not pull the eyes from the sum.
 */
export function SniffButton({ face, onSniff, hand = false }: Props) {
  const t = useMessages(text);
  return (
    <button type="button" className="rs-sniff" aria-label={t.sniff} onClick={onSniff}>
      <img src={face} alt="" className="rs-sniff-face" />
      {hand && <Hand className="rs-sniff-hand" />}
    </button>
  );
}
