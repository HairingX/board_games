import { Fragment } from 'react';
import { formatNumber } from '../../i18n/format';
import { useLocale } from '../../i18n/I18n';
import { faces, weaponPictures } from './art';
import { rewards } from './battle';
import { heroFaces, heroSheets } from './heroes';
import { clearingSheets } from './clearing';
import { PixelIcon } from './PixelIcon';
import type { Art, Drawn } from './rules';
import { fuseAshPicture, fusePicture, tunnelSheets } from './tunnel';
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
  /**
   * Three answers, as the panel shows them, each in its colour if it has one: the same three on
   * every card, 12 right, 11 close and 19 far off, as the game judges them; under their sum, on
   * a little panel of the fight's own, so the whole reads as a picture of the fight's screen,
   * never as answers lying loose on the page to be tapped.
   */
  const answers = (verdicts: readonly (string | undefined)[], picked?: number) => (
    <span className="rs-art-answers">
      <span className="rs-art-sum">
        {formatNumber(locale, 11)} + {formatNumber(locale, 1)} = ?
      </span>
      <span className="rs-art-tiles">
        {[11, 12, 19].map((value, index) => (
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
    </span>
  );
  /** A figure standing, as the stage draws it: the first frame of its sheet, facing us. */
  const figure = (sheet: string, size: number) => (
    <span
      className="rs-art-figure"
      style={{ backgroundImage: `url("${sheet}")`, backgroundSize: `${String(size)}px auto` }}
    />
  );
  /** The gold marker over the monster waiting at a road's end, as the map points at it. */
  const waiting = (
    <span className="rs-art-end">
      <span className="rs-art-arrow" />
      {figure(clearingSheets.slime, 64)}
    </span>
  );
  /** The heroes' leader standing under the pin with their face, as the map shows where they are. */
  const leader = (
    <span className="rs-art-leader">
      <span className="rs-art-pin">
        <img src={heroFaces.Knight} alt="" />
      </span>
      {figure(heroSheets.Knight, 64)}
    </span>
  );
  switch (drawn) {
    case 'solve':
      // The right one of three picked, and the monster losing a life for it: the three in their
      // colours, as the next card shows them, never the others in a button's orange.
      return (
        <span className="rs-art-row">
          {answers(['close', 'right', 'far'], 1)}
          <PixelIcon icon="to" />
          <img src={faces.slime} alt="" className="rs-art-face" />
          <span className="rs-art-lost">−{formatNumber(locale, 1)}</span>
        </span>
      );
    case 'verdicts':
      return answers(['close', 'right', 'far']);
    case 'road':
      // A piece of the map as the map draws it: the heroes' leader standing under the pin with
      // their face, the road the heroes can take in white dots, and the gold marker over the
      // monster waiting at its end.
      return (
        <span className="rs-art-map">
          {leader}
          <span className="rs-art-dots">
            <span />
            <span />
            <span />
          </span>
          {waiting}
        </span>
      );
    case 'coins':
      // What a monster beaten leaves, as a little table, large: a monster one coin, and a
      // chapter's last boss, a monster twice as big and cross, a bag of them (the giant slime,
      // with its one great eye, read as an eye or a flying saucer), never more coins than the
      // words say, each with its count, as the shop writes a price beside its coin.
      return (
        <span className="rs-art-table">
          <span className="rs-art-row">
            <img src={faces.slime} alt="" className="rs-art-face" />
            <PixelIcon icon="to" />
            <span className="rs-art-coins">{coin}</span>
            <span className="rs-art-count">{formatNumber(locale, rewards.monster)}</span>
          </span>
          <span className="rs-art-row">
            <img src={faces.slimeRage} alt="" className="rs-art-boss" />
            <PixelIcon icon="to" />
            <img src={clearingSheets.bag} alt="" className="rs-art-bag" />
            <span className="rs-art-count">{formatNumber(locale, rewards.last)}</span>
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
      // Coins for a ware: the price paid, and the spear it buys.
      return (
        <span className="rs-art-buy">
          {coin}
          {formatNumber(locale, 20)}
          <PixelIcon icon="to" />
          <img src={weaponPictures.spyd} alt="" className="rs-art-ware" />
        </span>
      );
    case 'fuse':
      // The cord burning towards the rocket at its end, as in the tunnel: its ash where it has
      // burnt, the flame on its burning end, and the twisted rope still to burn.
      return (
        <span className="rs-art-row rs-art-fuse">
          <span className="rs-art-ash" style={{ backgroundImage: `url("${fuseAshPicture}")` }} />
          <span
            className="rs-art-flame"
            style={{ backgroundImage: `url("${tunnelSheets.flame}")` }}
          />
          <span className="rs-art-cord" style={{ backgroundImage: `url("${fusePicture}")` }} />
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
          style={{ backgroundImage: `url("${tunnelSheets.star}")` }}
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
