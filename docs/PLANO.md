# BrandSheep: plano do produto

> Documento vivo. Atualize a seção **Registro** ao fim de cada etapa.
> Protótipo de origem: [`prototipo/brandsheep-prototipo-v0.2.html`](../prototipo/brandsheep-prototipo-v0.2.html).

## 1. O produto em uma frase

**O pastor de uma igreja pequena, sem ninguém para fazer arte, abre o celular, escolhe "Certificado de batismo",
digita o nome e manda no WhatsApp, com a marca da igreja aplicada sem erro.**

Tudo neste plano serve a essa frase. Na dúvida entre "mais recurso" e "mais simples", ganha o mais simples.

### Princípios de UX

1. **Celular primeiro.** Todo fluxo é desenhado para o polegar; o computador é a versão ampliada.
2. **Três toques até a arte.** O que fazer → preencher → enviar. O resto é opcional.
3. **Nunca uma tela em branco.** Toda arte nasce de um modelo já bonito com a marca da igreja.
4. **Guardrails, não bloqueios.** A marca, o contraste e a margem segura vêm prontos; a edição livre existe, mas não deixa
   a arte "quebrar" sem avisar (nota de qualidade).
5. **WhatsApp é o destino.** O botão principal é **Enviar** (compartilhar do celular), não "Baixar".
6. **Linguagem da igreja**, não de designer: "Aviso", "Escala", "Santa Ceia", nunca "artboard" ou "layer".

## 2. Decisões tomadas (09/12/2026)

| Tema | Decisão |
|---|---|
| Repositório | **`MMarcatoRicardo/brandsheep` (público)**. O repo do Lucas (privado) fica só como origem do protótipo |
| Fluxo de trabalho | Branch `feat/`/`fix/` + PR; os próprios sócios aprovam |
| Brand kit | **A própria igreja configura** (nome, logo, paleta, combinações) numa área de Ajustes |
| Ministérios | Cada ministério tem **seu kit** (logo + paleta), ex.: Jovens, Adolescentes, Mulheres, Homens. A arte é sempre "da igreja" ou "de um ministério" |
| Templates | Só o programador cria (código). Sem editor de templates para designer |
| Edição | Duas camadas: **formulário guiado** (padrão) + **modo edição** (lápis): tocar no texto, editar, aumentar/diminuir, arrastar, trocar foto. Fonte trocável só entre as do kit (se der) |
| Exportação | PNG, **PDF** (impressão), slides de música em **ZIP** de PNGs e **PPTX** |
| Lote | **Certificados em lote**: uma lista de nomes → um PDF com todas as páginas ou um ZIP |
| Fotos | Foto de fundo (ex.: pastor pregando), foto no layout e **layouts com 2 ou 3 fotos** |
| Login | E-mail e senha + **modo demonstração** (sem cadastro) |
| Papéis | **Admin** configura kits e vê todas as artes; **Voluntário** cria e vê só as dele |
| Planos | Os do protótipo valem por enquanto. Recursos novos são alocados por nós e discutidos depois |
| Pagamento | Ainda sem CNPJ. Começar com **Pix** (e cartão se o gateway der de graça junto) |
| Custo | Começar no **plano grátis** de tudo |
| Revisão de texto | **Sem IA paga**: corretor ortográfico gratuito (LanguageTool). IA (Gemini grátis) só se faltar |
| Dados | Pode guardar os textos das artes (nomes de membros inclusos) → Política de Privacidade precisa dizer isso |
| Domínio | **`brandsheep.com.br` registrado** pelo Ricardo (09/12/2026). Falta apontar o DNS para o GitHub Pages |

## 3. Stack

| Camada | Escolha | Por quê |
|---|---|---|
| Front | **React + TypeScript + Vite** (SPA) | Editor interativo pede componente e estado; build estático hospeda de graça |
| Estilo | CSS próprio com tokens (as cores e fontes do protótipo) | Identidade própria, nada de "cara de template" |
| Rotas | React Router | `/`, `/entrar`, `/app/...`, 404 |
| Backend | **Supabase** (Postgres + Auth + Storage + RLS) | Dados relacionais (igreja → ministérios → usuários → artes), login pronto, regras por linha |
| Hospedagem | **GitHub Pages** na Fase 1 (demo) → **Cloudflare Pages** ou Vercel na Fase 2 | Repo público publica de graça no Pages; com domínio e backend, Cloudflare dá cabeçalhos e redirecionamentos melhores |
| Exportar | `html-to-image` (PNG) + `jsPDF` (PDF) + `pptxgenjs` (PPTX) + `JSZip`, **tudo no navegador** | Custo zero de servidor; o celular gera e compartilha |
| Compartilhar | **Web Share API** com arquivo (`navigator.share({files})`) → abre o WhatsApp | É o "Enviar" do celular. Fallback: baixar |
| Ortografia | **LanguageTool** (API pública grátis, pt-BR, gramática) só ao tocar em "Revisar" + corretor do teclado nos campos | Limite de 20 pedidos/min por aparelho, exige link para languagetool.org e proíbe uso automático. Se crescer: servidor próprio (é open source) |
| Pagamento | **Asaas** ou **Mercado Pago** (Pix e cartão, assinatura recorrente) | Igreja paga em Pix; ambos aceitam CPF no começo, CNPJ depois |
| E-mail | Supabase Auth (grátis, limitado) → **Resend** (3.000/mês grátis) quando abrir ao público | Confirmação de conta e recuperação de senha |

### Por que não Firebase
Dá conta, mas o modelo é relacional (igreja, ministérios, membros com papel, artes, plano, rede de congregações).
No Firestore isso vira dados duplicados + regras complexas. No Supabase é SQL + RLS ("voluntário só vê as artes dele;
admin vê todas da igreja") numa política de 3 linhas.

### Quanto custa por mês

| Item | Começo (piloto) | Com ~50 igrejas pagando |
|---|---|---|
| Supabase | R$ 0 (Free: 500 MB banco, 1 GB arquivos, 50 mil usuários/mês; **pausa após 7 dias sem uso**) | ~R$ 140 (Pro, US$ 25) |
| Hospedagem (Cloudflare/Vercel) | R$ 0 | R$ 0 |
| Domínio .com.br | ~R$ 40 **por ano** | idem |
| E-mail (Resend) | R$ 0 | R$ 0 até 3 mil e-mails/mês |
| Ortografia (LanguageTool) | R$ 0 | R$ 0 (ou ~R$ 30 num servidor próprio) |
| Gateway de pagamento | só taxa por cobrança (Pix ~R$ 1–2 ou ~1%) | idem |
| **Total fixo** | **~R$ 0** | **~R$ 150/mês** (≈ 3 igrejas no plano Essencial pagam a infra) |

## 4. Edição livre: quão difícil é (0 a 10)

| Nível | O que é | Dificuldade |
|---|---|---|
| A | Formulário guiado + layouts + cores do kit (o protótipo) | 3 |
| B | **Lápis**: tocar no texto, editar ali mesmo, aumentar/diminuir, arrastar, alinhar, desfazer | **5–6** |
| C | B + girar, camadas (frente/trás), duplicar, inserir texto/forma/foto nova, guias de alinhamento (snap) | 7 |
| D | Canva de verdade: várias páginas, agrupar, efeitos, biblioteca de elementos, colaboração em tempo real | 9–10 |

**Plano: entregar B na v1, chegar em C na fase 4.** O segredo é o modelo de dados: toda arte é uma lista de
**elementos** (texto, imagem, forma) com posição. O formulário gera os elementos a partir do layout; o lápis grava
**ajustes por elemento** por cima. Assim o formulário e a edição livre convivem: mudar o texto no formulário não perde
o tamanho que a pessoa ajustou.

Bibliotecas: `react-moveable` (arrastar/redimensionar com toque, MIT) sobre HTML. Polotno e IMG.LY são editores tipo Canva
prontos, mas pagos para uso comercial; ficam como plano B.

## 5. Catálogo

### Formatos (tamanho de saída)

| Formato | Pixels / tamanho | Uso |
|---|---|---|
| Feed quadrado | 1080 × 1080 | Instagram, Facebook |
| Feed retrato | 1080 × 1350 (4:5) | Instagram (ocupa mais tela) |
| Story / Status | 1080 × 1920 (9:16) | Instagram Stories, **Status do WhatsApp** |
| Telão | 1920 × 1080 (16:9) | Projeção, slides de música, avisos no culto |
| A4 retrato / paisagem | 210 × 297 mm (300 dpi no PDF) | Certificados, convocações, boletins, cartazes |
| A5 | 148 × 210 mm | Folheto, convite |

### Tipos de arte (o que a pessoa quer fazer)

- **Documentos:** certificado (batismo, EBD, apresentação de criança, participação, casamento, consagração, membresia),
  convocação de assembleia, carta de recomendação/transferência.
- **Avisos e agenda:** aviso, boletim semanal, agenda da semana, escala de ministério, aniversariantes.
- **Redes:** versículo do dia, boas-vindas, evento (retiro, conferência, congresso), culto especial (Santa Ceia,
  batismo, culto de jovens), pregação/série (foto do pastor + tema), agradecimento, luto/condolências, campanha de oração.
- **Culto:** slides de música (letra → slides), aviso de telão, contagem/abertura do culto.
- **Datas:** Páscoa, Dia das Mães, Dia dos Pais, Natal, Ano Novo, Reforma Protestante (31/10), aniversário da igreja.

### Layouts por tipo

Cada tipo oferece vários layouts, e cada layout funciona em todos os formatos dele:
**Clássico** (moldura e serifa), **Moderno** (faixa de cor), **Essencial** (respiro), **Foto de fundo** (foto com
véu de cor da marca para o texto ler), **Foto em destaque** (foto grande + texto abaixo), **Duas fotos**, **Três fotos**
(mosaico), **Tipográfico** (só texto grande, para versículo).

### O que a pesquisa (Canva e concorrentes) mudou no plano

- **Criação em lote do Canva é paga e não existe no celular.** Certificados em lote pelo celular é diferencial nosso.
- **No Canva, um kit por ministério exige plano pago** (Free: 1 kit). Kits de ministério são diferencial.
- **Não há "aniversariantes do mês" de igreja no Canva**, e no Brasil não achamos SaaS de artes para igreja por assinatura
  (só packs de template no Hotmart). Espaço livre.
- Ideias para fases seguintes: **legenda pronta** junto com a arte (Sunday Social), **pacote de série de pregação**
  (capa + story + telão no mesmo visual, Ministry Pass), slides de letra que entram no **Holyrics** (padrão no Brasil).
- Padrões de UX copiados: começar sempre do modelo, ações de um toque, barra de ferramentas embaixo no celular,
  botão grande "Enviar no WhatsApp" no fim.
- Editor tipo Canva pronto (Polotno) custa ~US$ 200/mês; ficamos com HTML próprio + arrastar/redimensionar por toque.

## 6. Modelo de dados (Supabase)

```
organizations      id, nome, cidade, plano, criado_em
brand_kits         id, org_id, ministry_id (null = kit da igreja), nome, logo_url, paleta[], combos[], fontes
ministries         id, org_id, nome ("Jovens"), apelido ("Legacy")
members            org_id, user_id, papel ('admin'|'voluntario'), ministry_ids[]
arts               id, org_id, autor_id, kit_id, tipo, formato, layout, campos(json), ajustes(json), fotos[], status, atualizado_em
art_exports        id, art_id, tipo (png|pdf|zip|pptx), url, criado_em            (opcional: histórico)
batches            id, art_id, nomes[], criado_em                                    (certificados em lote)
subscriptions      org_id, plano, ciclo, status, gateway_id, renova_em
usage              org_id, mes, artes_criadas                                        (limite do plano Semente)
```

**RLS:** membro só lê a própria `organization`; voluntário lê `arts` onde `autor_id = auth.uid()`; admin lê todas as
`arts` da org; só admin escreve `brand_kits`, `ministries` e `members`.

## 7. Planos (proposta de alocação; discutir depois)

| Recurso | Semente (grátis) | Essencial | Ministério | Rede |
|---|---|---|---|---|
| Artes por mês | 3 | ilimitadas | ilimitadas | ilimitadas |
| Usuários | 1 | 2 | 6 | por congregação |
| Kit da igreja | ✓ | ✓ | ✓ | ✓ |
| Kits de ministério | — | 1 | até 8 | por congregação |
| Layouts | básicos | todos | todos | + oficiais da sede |
| Formatos | todos | todos | todos | todos |
| PNG / compartilhar | ✓ (com selo discreto) | ✓ | ✓ | ✓ |
| PDF para impressão | — | ✓ | ✓ | ✓ |
| Certificados em lote | — | até 30 por vez | ilimitado | ilimitado |
| Slides de música PPTX/ZIP | ZIP | ✓ | ✓ | ✓ |
| Revisão ortográfica | ✓ | ✓ | ✓ | ✓ |
| Edição livre (lápis) | ✓ | ✓ | ✓ | ✓ |
| Fluxo de aprovação | — | — | ✓ | ✓ |
| Painel por congregação | — | — | — | ✓ |

## 8. Fases

### Fase 1: Portal v1 em modo demonstração (agora)
Tudo roda no navegador, dados no próprio aparelho (localStorage), sem servidor. Serve para testar a experiência no
celular **antes** de pagar ou configurar qualquer coisa.
- Landing page (site da BrandSheep, enxuto) + 404 com jogo
- Entrar: "Ver demonstração" (igreja fictícia) e tela de e-mail/senha já desenhada
- Início do app: "O que vamos criar hoje?" (atalhos grandes) + últimas artes
- Criar: tipo → formato → layout → campos → **Enviar** (WhatsApp) / Baixar PNG / PDF
- Lápis: editar texto na arte, tamanho, arrastar, desfazer
- Fotos: fundo, destaque, 2 e 3 fotos
- Minhas artes: salvar, reabrir, duplicar, apagar; admin vê todas, voluntário só as dele (troca de papel na demo)
- Ajustes: igreja (nome, logo, paleta, combinações) e **ministérios com kit próprio**
- Certificados em lote (lista de nomes → PDF único ou ZIP)
- Slides de música → ZIP de PNGs e PPTX
- Revisão ortográfica (LanguageTool)

### Fase 2: Contas de verdade
Supabase: login e-mail/senha, recuperar senha, convite de voluntário por link, artes e kits no banco, fotos no Storage,
RLS e testes de acesso (admin × voluntário × outra igreja). Os três caminhos de entrada (cliente novo que começa grátis
no Semente, pessoa liberada pelo pastor, quem já tem conta) estão desenhados em [ACESSO_E_CONTAS.md](ACESSO_E_CONTAS.md).
O site continua no GitHub Pages (front estático); domínio brandsheep.com.br quando o DNS estiver apontado.

### Fase 3: Dinheiro
Planos e limites, Pix/cartão (Asaas ou Mercado Pago), carência de 3 dias na mensalidade atrasada, página de assinatura, Termos e Privacidade.

### Fase 4: Poder
Edição nível C (girar, camadas, inserir elementos, snap), fluxo de aprovação (voluntário envia, admin aprova),
remover fundo de foto, "mudar tamanho mágico" (mesma arte em feed + story + telão), calendário de datas da igreja.

### Fase 5: Rede
Sede com congregações, templates oficiais da sede travados, painel por unidade.

### Contínuo: site institucional completo
Portfólio, conteúdo/blog, depoimentos. Depende de fotos e cases reais da igreja piloto.

## 9. Perguntas em aberto

1. O site institucional (agência: marca, presença, eventos) e o portal ficam no mesmo domínio? Sugestão:
   `brandsheep.com.br` (site) e `app.brandsheep.com.br` (portal).
2. ~~Dono das contas~~ **a conta Google pessoal do Ricardo** é dona do domínio, Supabase e o resto (10/12/2026; o endereço fica fora do repo).
3. ~~Selo no plano grátis~~ **sim** (09/12/2026).
4. ~~Fontes~~ **só fontes livres** (09/12/2026).
5. Versões da Bíblia: o versículo pode vir de uma busca automática (ARC/Almeida domínio público) ou a pessoa digita sempre?
6. ~~Igreja piloto~~ não há; o Ricardo testa (09/12/2026).
7. Contato real da agência (e-mail e WhatsApp): o site usa `contato@brandsheep.com.br`, que ainda precisa existir.

## 10. Registro

| Data | O quê |
|---|---|
| 09/12/2026 | Repo público próprio criado (`MMarcatoRicardo/brandsheep`) a pedido do Ricardo, para não depender do repo do Lucas. Pesquisa de Canva e concorrentes incorporada |
| 09/12/2026 | Repo clonado, protótipo v0.2 lido e movido para `prototipo/`. Perguntas respondidas. Plano criado. Início da Fase 1 |
| 09/12/2026 | **Fase 1 entregue em modo demonstração** (`app/`): landing, entrar, 404 com jogo, portal (início, criar, editor com lápis, artes, ajustes), 13 tipos, 6 formatos, 8 estilos, kits de ministério, lote de certificados, slides ZIP/PPTX, PDF 300 dpi, revisão LanguageTool, papéis admin × voluntário. Testado no Edge em 390 px e 1366 px: sem erros de JavaScript, PNG 1080×1350 e PDF de lote conferidos |
| 09/12/2026 | **Rodada 2 (17 pedidos do Ricardo):** editor com barra de ícones à esquerda (estilo Canva) no computador; tamanho livre (px ou cm) e capa do YouTube; 20 tipos (+ oração, culto ao vivo, frase da pregação, convite, dízimos e ofertas, agradecimento, nota de pesar) e 12 estilos (+ bloco de cor, foto redonda, foto de revelação, quatro fotos); logo da igreja sempre no cantinho das artes de ministério; aviso claro quando o estilo precisa de foto; jornada guiada `/comecar` (nome, logo, cores sugeridas, ministérios); página de marca inteira com paletas prontas e cores tiradas da logo; páginas de serviço `/servicos/*` e chamadas de serviço dentro do portal; landing refeita com fotos e o tema das ovelhas (pasto na capa, ovelha negra do feed, antes e depois automático, rebanho entrando no aprisco); tela de entrar nova; volta ao site a partir do portal. Decisões: selo no plano grátis fica; só fontes livres; sem igreja piloto (o Ricardo testa) |
| 10/12/2026 | **Publicado no GitHub Pages** em `mmarcatoricardo.github.io/brandsheep/` (PR #2: build usa o caminho informado pelo Pages; vira `/` quando o domínio entrar). Domínio registrado no registro.br, zona em modo avançado; faltam as entradas A e CNAME. Fluxos de acesso da Fase 2 desenhados em [ACESSO_E_CONTAS.md](ACESSO_E_CONTAS.md) a pedido do Ricardo (cliente novo só entra pagando, de preferência com aprovação automática; pessoa liberada pelo pastor em Ajustes; quem já tem conta entra direto na igreja). Passagem de bastão em [ESTADO_ATUAL.md](ESTADO_ATUAL.md) |
| 10/12/2026 | **Decisões da Fase 2:** o plano grátis (Semente) continua e o cliente novo começa sem pagar; pagamento fica para depois; a conta Google pessoal do Ricardo é dona do domínio e das contas; 3 dias de carência na mensalidade atrasada. **404 nova:** corrida infinita (a ovelha foge do pastor pulando troncos, cercas e lobos; ao bater, o pastor a pega no colo), no lugar do jogo de tocar nas ovelhas. **Prévia do WhatsApp:** `og:image`, `og:url` e `canonical` passam a usar o endereço informado pelo Pages no build (antes apontavam para o domínio, que ainda não respondia). O CSS da 404 antiga vazava no pasto da landing (`.hill` e `@keyframes hop` sem escopo) e saiu |
