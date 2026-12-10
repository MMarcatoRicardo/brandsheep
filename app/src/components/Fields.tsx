import type { ReactNode } from 'react';
import type { Field } from '../lib/types';

export function FieldInput({ f, value, onChange, uid, autoFocus }: { f: Field; value: string; onChange: (v: string) => void; uid: string; autoFocus?: boolean }) {
  const id = `${uid}-${f.k}`;
  const n = value.length;
  const common = {
    id, value, maxLength: f.max, required: f.req, autoFocus, spellCheck: true, lang: 'pt-BR',
    placeholder: f.placeholder, autoCapitalize: 'sentences' as const,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  return (
    <div className="field">
      <label htmlFor={id}>
        <span>{f.label}{f.req ? '' : <span className="muted"> (opcional)</span>}</span>
        <span className={`count${n >= f.max * 0.9 ? ' near' : ''}`} aria-live="polite">{n}/{f.max}</span>
      </label>
      {f.area ? <textarea {...common} className={f.tall ? 'tall' : undefined} rows={f.tall ? 10 : 3} /> : <input {...common} />}
      {f.hint && <span className="fhint">{f.hint}</span>}
    </div>
  );
}

export function FieldList({ fields, values, onChange, uid }: { fields: Field[]; values: Record<string, string>; onChange: (k: string, v: string) => void; uid: string }) {
  const out: ReactNode[] = [];
  let pend: Field[] = [];
  const flush = () => {
    if (pend.length === 2) out.push(<div className="grid2" key={pend[0].k}>{pend.map(x => <FieldInput key={x.k} f={x} uid={uid} value={values[x.k] || ''} onChange={v => onChange(x.k, v)} />)}</div>);
    else if (pend.length === 1) {
      const one = pend[0];
      out.push(<FieldInput key={one.k} f={one} uid={uid} value={values[one.k] || ''} onChange={v => onChange(one.k, v)} />);
    }
    pend = [];
  };
  for (const f of fields) {
    if (f.half) { pend.push(f); if (pend.length === 2) flush(); }
    else { flush(); out.push(<FieldInput key={f.k} f={f} uid={uid} value={values[f.k] || ''} onChange={v => onChange(f.k, v)} />); }
  }
  flush();
  return <>{out}</>;
}
