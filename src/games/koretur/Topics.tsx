import { motion } from 'motion/react';
import { useState } from 'react';
import { useMessages } from '../../i18n/I18n';
import { Fold } from '../../ui/Fold';
import { Icon } from '../../ui/Icon';
import { motionTokens } from '../../ui/motion';
import { text } from './text';
import { topicIcons, topics, type Topic } from './topics';

interface Props {
  on: readonly Topic[];
  onChange: (topic: Topic, on: boolean) => void;
  onAll: () => void;
}

/**
 * The topics, folded to one line that says how many are on, as the owner found them taking far
 * too much room for something rarely changed; opened, they are Parkort's category chips: pills that wrap, each with its icon and name, and at
 * its end a tick in a disc when on, an empty ring when off, so shape tells them apart. All are
 * on by default; "Vælg alle" stands over them while any is off. The last one on
 * cannot be turned off: its tap gives the chip a small shake and says why.
 */
export function Topics({ on, onChange, onAll }: Props) {
  const t = useMessages(text);
  /** The chip that shook as the last one on, and how many times, so it shakes each tap. */
  const [shook, setShook] = useState<{ topic: Topic; times: number } | null>(null);
  const shake = motionTokens.quiz.nudge;

  return (
    <Fold
      icon="globe"
      title={t.topicsTitle}
      summary={on.length === topics.length ? t.everyTopic : t.someTopics(on.length, topics.length)}
    >
      {on.length < topics.length && (
        <button type="button" className="quiz-all-topics" onClick={onAll}>
          {t.allTopics}
        </button>
      )}
      <ul className="quiz-topics">
        {topics.map((topic) => {
          const chosen = on.includes(topic);
          return (
            <li key={topic}>
              <motion.button
                key={shook?.topic === topic ? shook.times : 0}
                type="button"
                role="checkbox"
                aria-checked={chosen}
                className="quiz-topic"
                initial={{ x: 0 }}
                animate={
                  shook?.topic === topic ? { x: [0, -shake.by, shake.by, -shake.by, 0] } : { x: 0 }
                }
                transition={{ duration: shake.seconds }}
                onClick={() => {
                  if (chosen && on.length === 1) {
                    setShook({ topic, times: (shook?.times ?? 0) + 1 });
                    return;
                  }
                  setShook(null);
                  onChange(topic, !chosen);
                }}
              >
                <Icon name={topicIcons[topic]} />
                {t.topics[topic]}
                <span className="quiz-topic-tick" aria-hidden="true">
                  {chosen && <Icon name="check" />}
                </span>
              </motion.button>
            </li>
          );
        })}
      </ul>
      <p className="visually-hidden" aria-live="polite">
        {shook === null ? '' : t.atLeastOne}
      </p>
    </Fold>
  );
}
