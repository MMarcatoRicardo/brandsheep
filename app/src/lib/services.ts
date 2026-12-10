/** Serviços da agência BrandSheep (feitos pela equipe, fora do portal). */
export interface Service {
  slug: string;
  name: string;
  short: string;
  title: string;
  lead: string;
  items: string[];
  steps: [string, string][];
  price: string;
  photo: string;
  photoAlt: string;
}

export const SERVICES: Service[] = [
  {
    slug: 'identidade', name: 'Identidade visual', short: 'Logo, paleta e manual da marca',
    title: 'Uma marca que a igreja reconhece em cada peça',
    lead: 'Criamos ou renovamos a logo, escolhemos a paleta e as fontes e entregamos tudo já configurado no portal, para que cada aviso saia no padrão.',
    items: ['Logo da igreja (e versões para fundo claro e escuro)', 'Paleta de cores e combinações aprovadas', 'Manual da marca com tom de voz', 'Sub-marcas para os ministérios', 'Kit configurado no Portal de Criativos'],
    steps: [['Escuta', 'Conversa de 30 minutos com a liderança sobre a história e o jeito da igreja.'], ['Proposta', 'Duas direções de logo e paleta para escolher.'], ['Ajustes', 'Duas rodadas de ajustes até ficar do jeito certo.'], ['Entrega', 'Arquivos finais, manual e o portal já com a marca.']],
    price: 'A partir de R$ 2.900', photo: 'templo.webp', photoAlt: 'Templo com cruz de luz na parede',
  },
  {
    slug: 'presenca', name: 'Presença digital', short: 'Site, Google e redes prontos',
    title: 'Quem procura a igreja encontra a informação certa',
    lead: 'Horários, endereço e contato certos no Google, num site simples e nas redes. Quem chega pela primeira vez sabe para onde ir.',
    items: ['Site de uma página com horários, mapa e contato', 'Domínio no nome da igreja', 'Perfil no Google e no Maps revisado', 'Instagram e Facebook organizados', 'Link para doações e cadastro de visitantes'],
    steps: [['Diagnóstico', 'Vemos como a igreja aparece hoje para quem procura.'], ['Conteúdo', 'Reunimos textos, fotos e horários com a secretaria.'], ['Publicação', 'Site no ar e perfis revisados.'], ['Acompanhamento', 'Um mês de ajustes depois da entrega.']],
    price: 'A partir de R$ 2.900', photo: 'louvor.webp', photoAlt: 'Igreja reunida durante o culto',
  },
  {
    slug: 'eventos', name: 'Identidade de eventos', short: 'Retiros, conferências e congressos',
    title: 'O retiro com cara de evento grande',
    lead: 'Conceito, identidade visual e um kit de peças para redes, telão, impressos e brindes, todos no mesmo padrão.',
    items: ['Conceito e identidade do evento', 'Kit com 20 peças (redes, telão, impressos)', 'Crachás, camisetas e brindes com parceiros', 'Modelos do evento liberados no portal'],
    steps: [['Tema', 'Partimos do tema ou versículo do evento.'], ['Identidade', 'Logo, cores e chamada do evento.'], ['Kit', 'As peças prontas para divulgar e imprimir.'], ['No portal', 'A equipe cria novas peças no mesmo padrão.']],
    price: 'A partir de R$ 1.900', photo: 'campo.webp', photoAlt: 'Campo ao amanhecer',
  },
  {
    slug: 'social-media', name: 'Social media', short: 'Conteúdo mensal feito pela equipe',
    title: 'As redes da igreja em dia, sem sobrecarregar ninguém',
    lead: 'Planejamos o mês com a liderança e entregamos os posts prontos, com legenda, seguindo a marca da igreja.',
    items: ['Calendário mensal de conteúdo', 'Posts e stories com legenda', 'Cobertura de datas especiais', 'Relatório simples do mês'],
    steps: [['Planejamento', 'Reunião mensal com a liderança.'], ['Produção', 'Posts e stories no padrão da igreja.'], ['Aprovação', 'Tudo revisado antes de publicar.'], ['Publicação', 'Agendamos e acompanhamos.']],
    price: 'Planos a partir de R$ 690 por mês', photo: 'biblia.webp', photoAlt: 'Bíblia aberta',
  },
  {
    slug: 'formacao', name: 'Formação de voluntários', short: 'Curso de comunicação na igreja',
    title: 'Voluntários que comunicam com segurança',
    lead: 'Dois encontros práticos para a equipe de mídia e comunicação: fotografia, redes, uso de imagem e o portal.',
    items: ['Curso em 2 encontros', 'Fotografia com o celular', 'Redes sociais e uso de imagem (LGPD)', 'Como usar o Portal de Criativos', 'Certificado para cada participante'],
    steps: [['Agenda', 'Combinamos datas com a igreja.'], ['Encontro 1', 'Comunicação, fotografia e redes.'], ['Encontro 2', 'Prática no portal e revisão das artes.'], ['Certificado', 'Feito no próprio portal, claro.']],
    price: 'A partir de R$ 1.500 por turma', photo: 'pregador.webp', photoAlt: 'Pregador no púlpito',
  },
];
export const SERVICE = Object.fromEntries(SERVICES.map(s => [s.slug, s])) as Record<string, Service>;
