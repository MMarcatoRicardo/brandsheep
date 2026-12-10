# BrandSheep

**A arte da igreja pronta no celular, com a marca certa.** Certificados, avisos, posts, aniversariantes e slides de
louvor com a identidade da igreja (e de cada ministério), feitos em um minuto e enviados pelo WhatsApp.

![BrandSheep: certificado de batismo com a marca da igreja](app/public/og.png)

**Demonstração:** [brandsheep.com.br](https://brandsheep.com.br) → "Testar a demonstração" (igreja fictícia, sem cadastro).

## Para quem

Igrejas pequenas e médias que **não têm ninguém** para fazer arte. O pastor ou um voluntário escolhe o que precisa,
preenche o essencial e toca em **Enviar**. A marca, as cores aprovadas, o contraste e a margem de impressão já vêm prontos.

## O que já funciona (Fase 1, modo demonstração)

- **13 tipos de arte**: certificado (batismo, EBD, apresentação, casamento, participação, membresia), aviso, culto e
  pregação, versículo, aniversariantes, agenda, escala, evento, boas-vindas, datas especiais (Natal, Páscoa, Dia das Mães…),
  boletim, convocação de assembleia e slides de música.
- **6 formatos**: post 4:5, post quadrado, story e status do WhatsApp, telão 16:9, A4 em pé e A4 deitado.
- **8 estilos**: Moderno, Clássico, Essencial, Letra grande, Foto de fundo, Foto em destaque, Duas fotos e Três fotos.
- **Lápis (edição livre)**: toque num texto, na logo ou numa foto, arraste, aumente ou diminua, esconda, desfaça e refaça.
- **Marca da igreja e de cada ministério**: logo, paleta e combinações de cores com contraste conferido.
- **Enviar pelo WhatsApp** com o menu de compartilhar do celular, já com legenda pronta. Também PNG e PDF para impressão (300 dpi).
- **Certificados em lote**: cole a lista de nomes e saia com um PDF com todos ou com um ZIP de imagens.
- **Slides de música**: cole a letra; saem slides de até 4 linhas, em ZIP de imagens ou PPTX com texto editável.
- **Revisão de português** (LanguageTool) e ajustes automáticos (horário "19:00" vira "19h").
- **Papéis**: o admin cuida da marca e vê todas as artes; o voluntário vê só as próprias.
- **Datas chegando**: a tela inicial sugere a arte do próximo Natal, Páscoa e outras datas.
- Landing com demonstrações interativas e **404 com jogo** (leve as ovelhas de volta ao aprisco).

## Stack

React 19 + TypeScript + Vite · CSS próprio · `html-to-image`, `jsPDF`, `pptxgenjs` e `JSZip` (tudo gerado no navegador) ·
IndexedDB (`idb-keyval`) na demonstração · GitHub Pages. A próxima fase usa Supabase (login, banco e arquivos).
O porquê de cada escolha e os custos estão no [plano](docs/PLANO.md).

## Rodar localmente

```bash
cd app
npm install
npm run dev        # http://localhost:5173
npm run build      # gera app/dist (com 404.html para as rotas)
```

## Estrutura

```
app/
  src/lib/catalog.ts     tipos de arte, campos, formatos e estilos
  src/components/ArtView.tsx   o desenho da arte (prévia, lápis, miniaturas e exportação usam o mesmo)
  src/lib/export.ts      PNG, PDF, ZIP, PPTX e compartilhar
  src/app/               portal (início, criar, editor, artes, ajustes)
  src/site/              landing, entrar e 404
docs/PLANO.md            produto, decisões, custos, planos e fases
prototipo/               protótipo HTML original (v0.2)
```

## Próximos passos

Contas de verdade (Supabase), convites por e-mail, planos com Pix e cartão, fluxo de aprovação e rede de congregações.
Detalhes em [docs/PLANO.md](docs/PLANO.md).

## Créditos

Ideia e protótipo original: [@lucasnobreluz-git](https://github.com/lucasnobreluz-git). Desenvolvimento: Ricardo Medeiros.
Fotos de exemplo do Wikimedia Commons, fontes e serviços em [CREDITOS.md](CREDITOS.md).
