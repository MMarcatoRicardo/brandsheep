import { Link } from 'react-router-dom';
import { Icon, Sheep } from './ui';

const HINTS = {
  paleta: { title: 'Difícil escolher as cores da igreja?', text: 'Nossa equipe cria a identidade completa (logo, paleta e manual) e já deixa tudo configurado aqui.', slug: 'identidade', cta: 'Conhecer a identidade visual' },
  logo: { title: 'Ainda não tem uma logo?', text: 'Sem problema: dá para começar sem logo. Quando quiser, criamos a da sua igreja.', slug: 'identidade', cta: 'Ver como funciona' },
  ministerio: { title: 'Ministérios sem marca própria?', text: 'Criamos a sub-marca de cada ministério, conversando com a marca da igreja.', slug: 'identidade', cta: 'Ver identidade visual' },
  evento: { title: 'Vem aí um retiro ou conferência?', text: 'Criamos a identidade do evento e liberamos os modelos dele no portal.', slug: 'eventos', cta: 'Ver identidade de eventos' },
};

export function ServiceHint({ kind }: { kind: keyof typeof HINTS }) {
  const h = HINTS[kind];
  return (
    <aside className="svc-hint">
      <Sheep className="svc-hint-sheep" />
      <div>
        <b>{h.title}</b>
        <p>{h.text}</p>
        <Link to={`/servicos/${h.slug}`}>{h.cta} <Icon name="back" size={14} /></Link>
      </div>
    </aside>
  );
}
