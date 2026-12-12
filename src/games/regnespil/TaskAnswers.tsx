import type { ReactNode } from 'react';
import { useLocale, useMessages } from '../../i18n/I18n';
import { Hand } from './Hand';
import { SumView } from './SumView';
import type { Counting } from './levels';
import { judge, sumKey, type Task } from './tasks';
import { text } from './text';
import { formatValue, ValueView } from './ValueView';
import { same, valueKey, type Value } from './values';
import './regnespil.css';

interface Props {
  task: Task;
  /** The answer chosen, once one is; then the answers show how it went. */
  chosen: Value | undefined;
  /**
   * Whether how it went shows yet: until it does, the answer chosen only shows as chosen, so
   * there is a moment of hope while the hero runs at the monster.
   */
  revealed: boolean;
  onChoose: (choice: Value) => void;
  /**
   * How the sum's numbers are shown as dots to count too, if they are; after a wrong answer,
   * the right one's dots may be counted up under the "?".
   */
  counted?: Counting | undefined;
  /** The answer sniffed away, by its place among the choices: greyed, not to be chosen. */
  gone?: number | undefined;
  /** The face of the dog that sniffed it away, shown over it. */
  goneBy?: string | undefined;
  /**
   * Whether a hand points the way to the answers, the first time: it comes after a few seconds
   * without a tap, so a child who knows what to do is never interrupted.
   */
  hand?: boolean;
  /**
   * What stands over the sum while it waits, as a fight's stakes: how it went takes its place
   * once it shows, so nothing is kept empty under the answers for it. Without it, how it went
   * shows under the answers.
   */
  head?: ReactNode;
}

/**
 * A sum and its three answers. Once one is chosen and revealed, it shows how it went: the
 * right answer green, a wrong one yellow if close and red if far off, the others faded, and in
 * words how it went. One answer may have been sniffed away, greyed; and the first time, a hand
 * points the way, going to and fro under all three, so it never rests on one of them alone.
 */
export function TaskAnswers({
  task,
  chosen,
  revealed,
  onChoose,
  counted,
  gone,
  goneBy,
  hand = false,
  head,
}: Props) {
  const t = useMessages(text);
  const locale = useLocale();
  const verdict =
    chosen === undefined || !revealed ? undefined : judge(chosen, task.answer, task.near);
  const answer = formatValue(locale, task.answer);

  /** How it went, in words, for those who read and to screen readers, as it shows. */
  const said = (
    <p className="task-verdict" role="status">
      {verdict === 'right'
        ? t.right
        : verdict === 'close'
          ? t.close(answer)
          : verdict === 'far'
            ? t.far(answer)
            : ''}
    </p>
  );

  return (
    <div className="task" data-head={head !== undefined}>
      {head !== undefined && (
        <div className="task-head">
          {verdict === undefined && head}
          {said}
        </div>
      )}
      <SumView
        sum={task.sum}
        counted={
          counted === undefined
            ? undefined
            : {
                ...counted,
                answer:
                  verdict !== undefined && verdict !== 'right' && typeof task.answer === 'number'
                    ? task.answer
                    : undefined,
              }
        }
      />
      <div className="task-choices">
        {task.choices.map((choice, index) => (
          <button
            // Keyed by the sum, so a new sum's answers are new buttons and none fades in from
            // the colour an answer of the same value had on the sum before.
            key={`${sumKey(task.sum)}/${valueKey(choice)}`}
            type="button"
            className="task-choice"
            {...(index === gone
              ? { 'aria-label': t.sniffedAway(formatValue(locale, choice)) }
              : {})}
            data-state={
              index === gone
                ? 'gone'
                : chosen === undefined
                  ? undefined
                  : !revealed
                    ? same(choice, chosen)
                      ? 'chosen'
                      : undefined
                    : same(choice, task.answer)
                      ? 'right'
                      : same(choice, chosen)
                        ? verdict
                        : 'other'
            }
            disabled={chosen !== undefined || index === gone}
            onClick={() => {
              onChoose(choice);
            }}
          >
            <ValueView value={choice} />
            {index === gone && goneBy !== undefined && (
              <img src={goneBy} alt="" className="task-gone-by" />
            )}
          </button>
        ))}
        {hand && chosen === undefined && <Hand key={sumKey(task.sum)} className="task-hand" />}
      </div>
      {head === undefined && said}
    </div>
  );
}
