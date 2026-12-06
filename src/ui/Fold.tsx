import { useId, useState, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import './Fold.css';

interface Props {
  icon: IconName;
  title: string;
  /** What is set, in a few words: "Alle emner", "8 af 10 emner", "Det eller derover". */
  summary: string;
  children: ReactNode;
}

/**
 * A setting changed now and then, as the quiz's topics or a game's house rules, folded to one
 * line with its icon, name and what is set, as the owner asked, so it takes no room until it
 * is wanted: tapped, it opens to change it. Whether it is open is never saved: it opens folded.
 */
export function Fold({ icon, title, summary, children }: Props) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="fold" data-open={open}>
      <button
        type="button"
        className="fold-head"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen(!open);
        }}
      >
        <Icon name={icon} />
        <span className="fold-text">
          <b>{title}</b>
          <small>{summary}</small>
        </span>
        <span className="fold-chevron" aria-hidden="true">
          <Icon name="chevron" />
        </span>
      </button>
      <div id={id} className="fold-body" hidden={!open}>
        {open && children}
      </div>
    </div>
  );
}
