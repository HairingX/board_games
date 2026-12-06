import type { IconName } from '../../ui/Icon';
import type { Topic } from './questions';

export type { Topic } from './questions';

/** The research's ten topics, in the setup's order, each with its icon. */
export const topics: readonly Topic[] = [
  'dyr',
  'natur',
  'kroppen',
  'rummet',
  'danmark',
  'verden',
  'teknik',
  'mad',
  'sprog',
  'sport',
];

export const topicIcons: Readonly<Record<Topic, IconName>> = {
  dyr: 'paw',
  natur: 'leaf',
  kroppen: 'body',
  rummet: 'planet',
  danmark: 'flag',
  verden: 'globe',
  teknik: 'wrench',
  mad: 'apple',
  sprog: 'letters',
  sport: 'ball',
};
