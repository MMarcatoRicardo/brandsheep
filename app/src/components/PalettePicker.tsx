import { useEffect, useState } from 'react';
import { ArtFrame } from './ArtView';
import { TYPE } from '../lib/catalog';
import { autoCombos } from '../lib/color';
import { PRESETS, colorsFromLogo, paletteFromColors } from '../lib/palette';
import type { Kit, Swatch } from '../lib/types';
import { Icon } from './ui';

const same = (a: Swatch[], b: Swatch[]) => a.length === b.length && a.every((s, i) => s.h.toLowerCase() === b[i].h.toLowerCase());

/** Sugestões de paleta: as cores da logo e as paletas prontas, cada uma com prévia de verdade. */
export default function PalettePicker({ kit, onPick, sampleType = 'aviso' }: { kit: Kit; onPick: (p: Swatch[]) => void; sampleType?: string }) {
  const [fromLogo, setFromLogo] = useState<Swatch[] | null>(null);
  useEffect(() => {
    let alive = true;
    if (!kit.logo) { setFromLogo(null); return; }
    colorsFromLogo(kit.logo).then(c => { if (alive) setFromLogo(c.length >= 2 ? paletteFromColors(c) : null); });
    return () => { alive = false; };
  }, [kit.logo]);

  const options = [
    ...(fromLogo ? [{ id: 'logo', name: 'Cores da sua logo', mood: 'Tiradas da logo que você enviou', palette: fromLogo }] : []),
    ...PRESETS,
  ];
  const fields = { ...TYPE[sampleType].defaults };

  return (
    <div className="pal-grid">
      {options.map(o => {
        const combos = autoCombos(o.palette);
        const on = same(o.palette, kit.palette);
        const preview = { ...kit, palette: o.palette, combos };
        return (
          <button key={o.id} type="button" className={`pal-opt${on ? ' on' : ''}${o.id === 'logo' ? ' from-logo' : ''}`} aria-pressed={on} onClick={() => onPick(o.palette)}>
            <span className="pal-arts">
              {combos.slice(0, 2).map((c, i) => (
                <ArtFrame key={i} spec={{ type: sampleType, format: 'feed', layout: i ? 'essencial' : 'moderno', combo: c, kit: preview, fields, photos: [], adjust: {} }} maxW={92} maxH={92} />
              ))}
            </span>
            <span className="pal-sw">{o.palette.map(s => <i key={s.h + s.n} style={{ background: s.h }} title={s.n} />)}</span>
            <b>{o.name}</b>
            <small>{o.mood}</small>
            {on && <span className="pal-check"><Icon name="check" size={16} /></span>}
          </button>
        );
      })}
    </div>
  );
}
