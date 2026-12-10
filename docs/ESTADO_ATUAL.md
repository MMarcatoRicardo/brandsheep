# Onde estamos (passagem de bastão)

Atualizado em **10/12/2026**. Leia isto primeiro ao retomar o projeto; depois [PLANO.md](PLANO.md) (o produto e o
Registro) e [ACESSO_E_CONTAS.md](ACESSO_E_CONTAS.md) (a próxima versão).

## No ar

- **https://mmarcatoricardo.github.io/brandsheep/** (GitHub Pages, publicado pelo GitHub Actions a cada push na `main`).
- Conferido em 10/12/2026 no Edge (1440 px e 390 px): CSS e imagens carregam, sem erro de JavaScript.
- É a **Fase 1 em modo demonstração**: tudo roda no navegador, dados no IndexedDB do aparelho, sem servidor.

## O que existe e o que não existe

| Existe | Não existe ainda |
|---|---|
| Landing com fotos e o tema das ovelhas, páginas de serviço `/servicos/*`, 404 com jogo de corrida (a ovelha foge do pastor) | Login de verdade (o formulário de e-mail e senha só avisa que vem na próxima versão) |
| Demonstração com a igreja fictícia **Igreja Batista Monte Sião** (João admin, Ana e Marcos voluntários; troca de papel no menu da pessoa) | Contas do Ricardo e do Lucas: **não estão em lugar nenhum** |
| Jornada guiada `/comecar` (cria uma igreja só no navegador de quem fez) | Banco (Supabase), pagamento, convites por e-mail |
| Portal: início, criar (20 tipos, 12 estilos, 8 formatos + tamanho livre), editor com lápis, artes, ajustes, página de marca, ministérios | E-mail `contato@brandsheep.com.br` (aparece no site, mas ainda não existe) |
| Exporta PNG, PDF 300 dpi, lote de certificados (PDF ou ZIP), slides de música (ZIP e PPTX), envio pelo WhatsApp (Web Share, só com HTTPS) | Domínio próprio apontado (veja abaixo) |

## Prévia no WhatsApp

O `index.html` usa `%SITE_URL%` em `og:image`, `og:url`, `canonical` e `twitter:image`; o `vite.config.ts` troca pelo
endereço que o workflow informa (`SITE_URL` = `base_url` do `actions/configure-pages`, sempre em https). Sem a variável,
vale `https://brandsheep.com.br`. O WhatsApp guarda a prévia de cada link por um tempo: para testar uma mudança, mande o
link com um `?v=2` no fim.

## Domínio brandsheep.com.br (pendente)

- Registrado em 09/12/2026 no CPF do Ricardo, no registro.br, usando o DNS do próprio registro.br.
- Em 10/12/2026 o Ricardo ligou o **modo avançado** da zona e criou as entradas abaixo. Às ~13h elas já respondiam nos
  servidores do modo avançado (`a.sec.dns.br`), mas a delegação ainda apontava para `a.auto.dns.br` (transição de até ~2 h).
- Nesse meio tempo o Pages já tinha o domínio ligado, e `mmarcatoricardo.github.io/brandsheep` redirecionava para um
  domínio que ainda não resolvia (site e prévia fora do ar até o DNS propagar).
- Entradas da zona (nome vazio = o próprio domínio):

  | Tipo | Nome | Dados |
  |---|---|---|
  | A | (vazio) | 185.199.108.153 |
  | A | (vazio) | 185.199.109.153 |
  | A | (vazio) | 185.199.110.153 |
  | A | (vazio) | 185.199.111.153 |
  | CNAME | www | mmarcatoricardo.github.io |

- **Depois** (com o OK dele): conferir com `nslookup brandsheep.com.br 8.8.8.8`, ligar o domínio no Pages
  (`gh api -X PUT repos/MMarcatoRicardo/brandsheep/pages -f cname=brandsheep.com.br`) e, quando o certificado sair,
  `https_enforced=true`. Não precisa mexer em código: o workflow passa o `base_path` do `actions/configure-pages` para o
  build (`BASE_PATH` em `app/vite.config.ts`), que vira `/` com domínio e `/brandsheep/` sem.
- Depois do domínio, revisar `og:url`, `canonical`, `sitemap.xml` e `robots.txt` (já apontam para brandsheep.com.br).

## Repositório e fluxo

- Repo: **MMarcatoRicardo/brandsheep** (público). Clone local em `Pessoal/PORTFOLIO_GITHUB/brandsheep`.
  O remoto `lucas` (repo original do Lucas) tem o push desativado de propósito.
- Fluxo: branch `feat/` `fix/` `docs/` a partir da `main` → PR → **o Ricardo (ou o Lucas) aprova e mescla**.
- PRs mesclados: #1 (plano + portal v1 + rodada 2) e #2 (Pages sem domínio).
- Commits convencionais em português, um por passo lógico, sem nenhuma menção a IA.

## Como rodar e testar

```bash
cd app
npm ci
npm run dev                 # desenvolvimento
npm run build               # tsc + vite; gera dist/ e dist/404.html (rotas do SPA no Pages)
npx vite preview --host     # celular na mesma rede: http://<ip-do-pc>:4173 (sem HTTPS o "Enviar" vira download)
```

Armadilhas já encontradas:
- No Git Bash, `BASE_PATH=/brandsheep` vira caminho do Windows; use `MSYS2_ENV_CONV_EXCL=BASE_PATH BASE_PATH=/brandsheep npm run build`.
- O `vite preview` recusa um segundo servidor no mesmo projeto; use `--bypass-lock` ou pare o outro.
- Nos testes com Playwright no Edge, o `navigator.share` existe de verdade e trava o download; o teste apaga
  `Navigator.prototype.share` e `canShare` num init script.
- O autofit do texto mede só a soma de `offsetHeight` dos blocos (não a largura), senão o lápis encolhe o texto.

## Onde fica cada coisa no código (`app/src`)

- `lib/catalog.ts`: formatos, estilos (layouts) e os 20 tipos de arte (campos, padrões, `compose`).
- `components/ArtView.tsx` + `styles/art.css`: o motor que desenha a arte (blocos, autofit, lápis, logo no canto).
- `app/Editor.tsx`: editor (barra de ícones, painéis, desfazer, lote, slides, revisão).
- `app/Brand.tsx`, `components/PalettePicker.tsx`, `lib/palette.ts`: marca da igreja e paletas sugeridas.
- `lib/store.tsx`: estado e IndexedDB (**é aqui que entra o Supabase na Fase 2**).
- `lib/export.ts`: PNG, PDF, ZIP, PPTX e compartilhar.
- `site/`: landing, login, jornada guiada, serviços, 404. `lib/services.ts`: textos e preços dos serviços.

## Pendências abertas (para o Ricardo e o Lucas)

1. **Próxima versão: contas de verdade**, com os três caminhos desenhados em [ACESSO_E_CONTAS.md](ACESSO_E_CONTAS.md)
   (cliente novo que começa grátis no Semente; pessoa liberada pelo pastor; quem já tem conta). Decidido em 10/12: Semente
   continua, pagamento depois, dono das contas = Google pessoal do Ricardo, carência de 3 dias. Admins da plataforma: Ricardo e Lucas (e-mails só no banco).
2. Esperar o DNS propagar, ligar o domínio e o https no Pages (acima).
3. Criar o e-mail de contato de verdade e um WhatsApp da agência; trocar no site (`Landing.tsx`, `Service.tsx`).
4. Confirmar os preços dos serviços em `lib/services.ts` (vieram do protótipo; o de social media, R$ 690/mês, foi inventado).
5. Perguntas antigas ainda abertas em [PLANO.md §9](PLANO.md) (site e portal no mesmo domínio, dono das contas, versão da Bíblia).
