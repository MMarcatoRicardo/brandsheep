# BrandSheep

**A arte da igreja pronta no celular, com a marca certa.** Certificados, avisos, posts, aniversariantes e slides de
louvor com a identidade da igreja (e de cada ministério), feitos em um minuto e enviados pelo WhatsApp.

![BrandSheep: certificado de batismo com a marca da igreja](app/public/og.png)

**Demonstração:** [brandsheep.com.br](https://brandsheep.com.br) → "Testar a demonstração" (igreja fictícia, sem cadastro).

## Para quem

Igrejas pequenas e médias que **não têm ninguém** para fazer arte. O pastor ou um voluntário escolhe o que precisa,
preenche o essencial e toca em **Enviar**. A marca, as cores aprovadas, o contraste e a margem de impressão já vêm prontos.

## O que já funciona (Fase 1, modo demonstração)

- **20 tipos de arte**: certificado (batismo, EBD, apresentação, casamento, participação, membresia), aviso, culto e
  pregação, culto ao vivo, frase da pregação, versículo, oração, aniversariantes, agenda, escala, evento, convite,
  boas-vindas, agradecimento, datas especiais, dízimos e ofertas, boletim, convocação, nota de pesar e slides de música.
- **Tamanhos**: post 4:5, post quadrado, story e status, telão 16:9, capa do YouTube, A4 e **tamanho livre** (px ou cm, ex.: faixa de 3 m).
- **12 estilos**, entre eles foto de fundo, foto redonda, foto de revelação, bloco de cor e de 1 a 4 fotos.
- **Jornada guiada** para configurar a igreja (nome, logo, cores sugeridas a partir da logo, ministérios).
- **Serviços da agência** com página própria (`/servicos/...`) e chamadas dentro do portal.
- **Lápis (edição livre)**: toque num texto, na logo ou numa foto, arraste, aumente ou diminua, esconda, desfaça e refaça.
- **Marca da igreja e de cada ministério**: logo, paleta e combinações de cores com contraste conferido.
- **Enviar pelo WhatsApp** com o menu de compartilhar do celular, já com legenda pronta. Também PNG e PDF para impressão (300 dpi).
- **Certificados em lote**: cole a lista de nomes e saia com um PDF com todos ou com um ZIP de imagens.
- **Slides de música**: cole a letra; saem slides de até 4 linhas, em ZIP de imagens ou PPTX com texto editável.
- **Revisão de português** (LanguageTool) e ajustes automáticos (horário "19:00" vira "19h").
- **Papéis**: o admin cuida da marca e vê todas as artes; o voluntário vê só as próprias.
- **Datas chegando**: a tela inicial sugere a arte do próximo Natal, Páscoa e outras datas.
- Landing com demonstrações interativas e **404 com jogo** (corrida: a ovelha foge do pastor pulando troncos, cercas e lobos).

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
docs/ESTADO_ATUAL.md     onde estamos: o que está no ar, pendências, como rodar
docs/ACESSO_E_CONTAS.md  próxima versão: login, pagamento e convites
prototipo/               protótipo HTML original (v0.2)
```

## Próximos passos

Contas de verdade (Supabase), convites por e-mail, planos com Pix e cartão, fluxo de aprovação e rede de congregações.
Detalhes em [docs/PLANO.md](docs/PLANO.md).

## Créditos

Ideia e protótipo original: [@lucasnobreluz-git](https://github.com/lucasnobreluz-git). Desenvolvimento: Ricardo Medeiros.
Fotos de exemplo do Wikimedia Commons, fontes e serviços em [CREDITOS.md](CREDITOS.md).
