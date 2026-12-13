import { Fragment, type ReactNode } from 'react';
import { formatNumber } from '../../i18n/format';
import { useLocale } from '../../i18n/I18n';
import { faces, weaponPictures } from './art';
import { heroFaces } from './heroes';
import { clearingSheets } from './clearing';
import { monsters } from './monsters';
import { PixelIcon } from './PixelIcon';
import type { Art, Drawn } from './rules';
import { tunnelSheets } from './tunnel';
import './regnespil.css';

/*
 * The pictures of the rule book's cards and tabs, and of what a screen's "Lige nu" card shows:
 * an image, a part of a sheet, a pixel sign, or one the game draws.
 */

/** A picture the game draws itself, in the book. */
function DrawnArt({ drawn }: { drawn: Drawn }) {
  const locale = useLocale();
  const coin = (
    <span className="rs-purse-coin" style={{ backgroundImage: `url("${clearingSheets.coin}")` }} />
  );
  /** Three answers, as the panel shows them, each in its colour if it has one. */
  const answers = (verdicts: readonly (string | undefined)[], picked?: number) => (
    <span className="rs-art-answers">
      {[11, 12, 13].map((value, index) => (
        <span
          key={value}
          className="rs-art-answer"
          data-verdict={verdicts[index]}
          data-picked={index === picked}
        >
          {formatNumber(locale, value)}
        </span>
      ))}
    </span>
  );
  /** A road's white dots on the map's grass, to the gold marker over what waits at its end. */
  const road = (end?: ReactNode) => (
    <>
      <span className="rs-art-dots">
        <span />
        <span />
        <span />
      </span>
      <span className="rs-art-end">
        <span className="rs-art-arrow" />
        {end}
      </span>
    </>
  );
  switch (drawn) {
    case 'solve':
      // The right one of three picked, and the monster losing a life for it.
      return (
        <span className="rs-art-row">
          {answers([undefined, 'right', undefined], 1)}
          <PixelIcon icon="to" />
          <img src={faces.slime} alt="" className="rs-art-face" />
          <span className="rs-art-lost">−{formatNumber(locale, 1)}</span>
        </span>
      );
    case 'verdicts':
      return answers(['right', 'close', 'far']);
    case 'road':
      // A piece of the map: the leader's pin, the road the heroes can take, the marker over the
      // monster waiting at its end.
      return (
        <span className="rs-art-map">
          <span className="rs-art-pin">
            <img src={heroFaces.Knight} alt="" />
          </span>
          {road(<img src={faces.slime} alt="" className="rs-art-face" />)}
        </span>
      );
    case 'marker':
      return <span className="rs-art-map rs-art-map-tab">{road()}</span>;
    case 'coins':
      // What a monster beaten leaves, as a little table, large: a monster one coin, and a
      // chapter's last boss a bag of them, never more coins than the words say.
      return (
        <span className="rs-art-table">
          <span className="rs-art-row">
            <img src={faces.slime} alt="" className="rs-art-face" />
            <PixelIcon icon="to" />
            <span className="rs-art-coins">{coin}</span>
          </span>
          <span className="rs-art-row">
            <img src={monsters.giantSlime.face.calm} alt="" className="rs-art-face rs-art-boss" />
            <PixelIcon icon="to" />
            <img src={clearingSheets.bag} alt="" className="rs-art-bag" />
          </span>
        </span>
      );
    case 'turns':
      // The players numbered in turn, as the setup numbers them: the first now, then the next.
      return (
        <span className="rs-art-row">
          {[heroFaces.Knight, heroFaces.NinjaBlue2].map((face, index) => (
            <Fragment key={face}>
              {index > 0 && <PixelIcon icon="to" />}
              <span className="rs-art-turn" data-now={index === 0}>
                <span className="rs-art-tag">{formatNumber(locale, index + 1)}</span>
                <img src={face} alt="" className="rs-art-face" />
              </span>
            </Fragment>
          ))}
        </span>
      );
    case 'pips':
      return (
        <span className="rs-art-pips">
          <span className="rs-progress-pip" data-done="true" />
          <span className="rs-progress-pip" data-done="true" />
          <span className="rs-progress-pip" />
          <img src={faces.slime} alt="" className="rs-progress-boss" />
        </span>
      );
    case 'combo':
      return (
        <span className="rs-art-combo">
          {[true, true, false].map((lit, index) => (
            <img
              key={index}
              src={weaponPictures.kølle}
              alt=""
              className="rs-combo-pip"
              data-lit={lit}
            />
          ))}
        </span>
      );
    case 'savings':
      // Coins piling up, one, then two, then three, as a purse fills fight by fight.
      return (
        <span className="rs-art-savings">
          {[1, 2, 3].map((count) => (
            <span key={count} className="rs-art-pile">
              {Array.from({ length: count }, (_, index) => (
                <span key={index}>{coin}</span>
              ))}
            </span>
          ))}
        </span>
      );
    case 'buy':
      return (
        <span className="rs-art-buy">
          {coin}
          {formatNumber(locale, 20)}
        </span>
      );
    case 'fuse':
      // The cord burning from its flame towards the rocket at its end, as in the tunnel.
      return (
        <span className="rs-art-row rs-art-fuse">
          <span
            className="rs-art-flame"
            style={{ backgroundImage: `url("${tunnelSheets.flame}")` }}
          />
          <span className="rs-art-cord" />
          <img src={tunnelSheets.rocket} alt="" className="rs-art-rocket" />
        </span>
      );
    case 'easier':
      return <span className="rs-art-easier">−{formatNumber(locale, 1)}</span>;
    case 'emptyBelt':
      return (
        <span className="rs-art-belt">
          <span />
          <span />
          <span />
        </span>
      );
    case 'spark':
      return (
        <span
          className="rs-spark-star"
          style={{ backgroundImage: `url("${tunnelSheets.sparkle}")` }}
        />
      );
  }
}

/** A picture on a card or a tab, at its whole scale. */
export function ArtView({ art }: { art: Art }) {
  const scale = art.scale ?? 1;
  if ('image' in art) {
    return (
      <img
        src={art.image}
        alt=""
        className="rs-art"
        data-plate={art.plate}
        style={{ zoom: scale }}
      />
    );
  }
  if ('sheet' in art) {
    const { sheet, size, cut } = art;
    return (
      <span
        className="rs-art rs-art-cut"
        style={{
          width: cut.width * scale,
          height: cut.height * scale,
          backgroundImage: `url("${sheet}")`,
          backgroundPosition: `${String(-cut.x * scale)}px ${String(-cut.y * scale)}px`,
          backgroundSize: `${String(size.width * scale)}px ${String(size.height * scale)}px`,
        }}
      />
    );
  }
  if ('sign' in art) return <PixelIcon icon={art.sign} />;
  return <DrawnArt drawn={art.drawn} />;
}
