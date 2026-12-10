/** Fotos livres (Wikimedia Commons) para a demonstração. Créditos em CREDITOS.md e na landing. */
export const SAMPLE_PHOTOS: { file: string; alt: string }[] = [
  { file: 'pregador.webp', alt: 'Pregador no púlpito' },
  { file: 'louvor.webp', alt: 'Igreja em louvor' },
  { file: 'templo.webp', alt: 'Templo por dentro' },
  { file: 'biblia.webp', alt: 'Bíblia aberta' },
  { file: 'campo.webp', alt: 'Campo ao amanhecer' },
  { file: 'ovelhas.webp', alt: 'Ovelhas no pasto' },
  { file: 'coral.webp', alt: 'Coral cantando' },
  { file: 'jovens.webp', alt: 'Jovens no culto' },
  { file: 'palco.webp', alt: 'Coral gospel no palco' },
];
export const samplePath = (file: string) => `${import.meta.env.BASE_URL}amostras/${file}`;
