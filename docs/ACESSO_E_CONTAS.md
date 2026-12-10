# Acesso e contas (Fase 2)

Como uma pessoa chega ao portal com conta de verdade. Pedido do Ricardo em 10/12/2026, para a próxima versão; decisões do mesmo dia no fim do arquivo.
Hoje (Fase 1) **não existe login de verdade**: só a demonstração, com dados no navegador (veja [ESTADO_ATUAL.md](ESTADO_ATUAL.md)).

São três caminhos:

| # | Quem | Como entra |
|---|---|---|
| A | **Cliente novo**, que vai ser o admin da igreja | Cria a conta, configura a igreja e **começa grátis no plano Semente**; paga só quando quiser mais (upgrade) |
| B | **Pessoa nova de uma igreja que já é cliente** | O pastor (admin) libera o e-mail dela em Ajustes → Pessoas; ela cria a senha e entra direto na igreja |
| C | **Quem já tem conta** | E-mail e senha, e cai no portal da própria igreja |

---

## Peças comuns

- **Supabase Auth** com e-mail e senha, e confirmação de e-mail obrigatória (o e-mail confirmado é o que casa com os convites).
- **"Esqueci a senha"** pelo e-mail do Supabase.
- **Toda regra de acesso fica no banco (RLS)**, nunca só na tela: igreja não paga, e-mail não liberado ou pessoa de outra
  igreja não leem nem gravam nada, mesmo chamando a API na mão.
- **Admin da plataforma** (Ricardo e Lucas): tabela `platform_admins`; tela `/plataforma` trancada no servidor.
- O ponto de entrada é sempre `brandsheep.com.br/entrar`. "Entrar no meu domínio" = cair no espaço da **própria igreja**
  depois do login. Subdomínio por igreja (`montesiao.brandsheep.com.br`) fica como ideia para depois: dá trabalho
  (DNS curinga, certificado) e não muda nada para quem usa.

### Tabelas novas ou alteradas (somam ao modelo de [PLANO.md §6](PLANO.md))

```
organizations   + plano ('semente' | 'essencial' | 'ministerio' | 'rede'), status ('ativa' | 'atrasada' | 'cancelada'),
                  atrasada_desde, dono_id, slug
subscriptions   org_id, plano, ciclo, status, gateway ('asaas'|'mercadopago'|'manual'), gateway_id,
                pago_ate, aprovado_por (null = automático), criado_em
invites         id, org_id, email (minúsculo), papel ('admin'|'voluntario'), ministry_ids[], criado_por,
                criado_em, aceito_em, revogado_em
members         org_id, user_id, papel, ministry_ids[], ativo
platform_admins user_id
payment_events  id, gateway, payload(json), recebido_em, processado   (log do webhook, para auditoria)
```

### Regras de acesso (RLS) resumidas

- Pessoa só enxerga `organizations` onde é `members.ativo`.
- **Criar ou editar arte só com `organizations.status = 'ativa'`** ou `'atrasada'` dentro da **carência de 3 dias**.
  Os limites valem pelo plano (`organizations.plano`); a igreja nova nasce `ativa` no `semente`.
- Voluntário lê `arts` onde `autor_id = auth.uid()`; admin lê todas da igreja.
- Só admin da igreja grava `brand_kits`, `ministries`, `members` e `invites`.
- Só a Edge Function do webhook (chave de serviço, no servidor) e `platform_admins` mudam `subscriptions` e `organizations.status`.
- Limite de pessoas por plano (Semente 1, Essencial 2, Ministério 6) conferido no banco ao criar convite.

---

## A. Cliente novo (vai ser o admin)

**Decidido em 10/12/2026: o plano grátis (Semente) continua.** O cliente novo começa sem pagar; o pagamento só aparece
quando ele quer um plano maior. **O pagamento fica para depois** (não entra na primeira entrega da Fase 2).

```
Landing "Começar grátis"
  → /criar-conta  (nome, e-mail, senha)
  → e-mail de confirmação → clica no link
  → /comecar  (jornada guiada que já existe: igreja, logo, cores, ministérios)
       cria organizations(plano='semente', status='ativa') + members(admin) + kits
  → /app  (já usa, com os limites e o selo do Semente)

Upgrade (DEPOIS, quando o pagamento entrar):
  Ajustes → Plano → escolhe Essencial / Ministério / Rede
  → /assinar  (paga)
       ├─ Automático (ideal): Pix ou cartão no Asaas/Mercado Pago
       │    → webhook → Edge Function confere a assinatura do gateway
       │    → subscriptions.status='ativa', organizations.status='ativa'
       │    → a tela /assinar percebe (Realtime ou recarregar) e manda para /app
       └─ Manual (reserva, enquanto o gateway não existe):
            tela "Pagamento em análise" com a chave Pix e o valor
            → Ricardo/Lucas confirmam o Pix e clicam "Aprovar" em /plataforma
            → subscriptions(gateway='manual', aprovado_por=<admin>), organizations.plano=<o escolhido>
            → e-mail "Seu plano foi liberado"
  → /app com os limites do plano novo
```

Telas novas da primeira entrega: `/criar-conta`, `/confirmar-email` (aguardando o clique).
Telas do pagamento (depois): `/assinar`, `/assinar/em-analise`, `/plataforma` (pedidos de upgrade, botão Aprovar, histórico).

Casos de borda:
- Fechou o navegador no meio: ao entrar de novo, volta para onde parou (sem igreja → `/comecar`).
- Pagamento recusado ou Pix vencido (depois): continua no plano atual e em `/assinar` com o motivo.
- **Mensalidade atrasada: 3 dias de carência** (decidido em 10/12/2026), com aviso no portal e por e-mail
  (`status='atrasada'`, `atrasada_desde`). Passados os 3 dias, a igreja **volta para o Semente** (limites e selo do grátis)
  até pagar. *A confirmar com o Ricardo:* voltar para o Semente ou ficar só leitura. **Nunca apagar artes por falta de pagamento.**

## B. Pessoa nova de uma igreja que já é cliente

```
Admin: Ajustes → Pessoas → "Liberar e-mail"
   e-mail + papel (admin | voluntário) + ministérios (opcional)
   → cria invites  (confere o limite do plano)
   → manda o e-mail "Você foi liberado na <Igreja>" com o link /entrar?convite=1
      (envio pela Edge Function, com a chave de serviço; nunca no front)
   → a lista mostra "Aguardando primeiro acesso" com as opções Reenviar e Revogar

Pessoa: abre o link (ou vai direto em /entrar → "Primeiro acesso")
   → digita o e-mail → cria a senha → confirma o e-mail
   → um gatilho no banco casa o e-mail confirmado com invites abertos
        → cria members(org, papel, ministérios), marca aceito_em
   → /app da igreja, já com a marca certa
```

Casos de borda:
- E-mail não liberado: a conta é criada, mas aparece "Seu e-mail ainda não foi liberado. Peça ao responsável da sua
  igreja para liberar <email> em Ajustes → Pessoas". Nada vaza sobre quais igrejas existem.
- Liberado em duas igrejas: entra e escolhe a igreja (cai no caminho C com seletor).
- Admin revoga: `members.ativo=false`; a sessão perde acesso no próximo pedido (a RLS barra). As artes que a pessoa fez ficam na igreja.
- Não dá para tirar o último admin: o banco recusa. Passar a igreja para outro dono: admin promove outra pessoa e depois sai.
- E-mail com maiúsculas ou espaços: sempre gravar e comparar em minúsculo e sem espaços.

## C. Quem já tem conta

```
/entrar  (e-mail + senha; "Esqueci a senha")
  → sessão
  → busca members ativos
       0 igrejas      → mensagem do caso B ("ainda não foi liberado") ou /comecar se ele é dono sem igreja
       1 igreja       → /app
       2 ou mais      → "Em qual igreja?" (lembra a última escolhida)
  → mensalidade atrasada → aviso no topo (admin: "Regularize em até 3 dias"; voluntário: "Avise o responsável")
```

Detalhes:
- Lembrar a sessão no aparelho (o padrão do Supabase), com "Sair" no menu da pessoa (já existe).
- Limite de tentativas de login (Supabase + captcha Turnstile depois de N erros), que é a porta 6 das 7 portas de segurança (formulário com limite de tentativas e anti-robô).
- A demonstração continua existindo ao lado do login, sem misturar dados (a igreja fictícia segue no navegador).

---

## Ordem sugerida de construção

1. Supabase: projeto, tabelas, RLS e **testes de RLS** (admin × voluntário × outra igreja × limite do Semente × anônimo).
2. Caminho C (entrar, sair, esqueci a senha) e migração das telas que hoje leem do IndexedDB para o banco.
3. Caminho A com o **Semente direto** (sem pagamento).
4. Caminho B (liberar e-mail, gatilho, revogar).
5. E-mails transacionais (Supabase SMTP próprio ou Resend no plano grátis) com o domínio brandsheep.com.br.
6. **Depois:** upgrade pago, primeiro com aprovação manual em `/plataforma`, e então o gateway com webhook;
   carência de 3 dias para mensalidade atrasada.

## Decisões (10/12/2026)

| # | Pergunta | Resposta |
|---|---|---|
| 1 | O plano grátis (Semente) continua? | **Sim.** O cliente novo começa sem pagar (caminho A acima) |
| 2 | Gateway e quem recebe | **Fica para depois**, com todo o pagamento |
| 3 | Dono das contas (Supabase, gateway, domínio) | **A conta Google pessoal do Ricardo.** O endereço não vai para o repo (público) |
| 4 | Carência da mensalidade atrasada | **3 dias** |
| 5 | Quem é `platform_admins` | **Ricardo e Lucas**, com os e-mails pessoais passados no chat (entram direto no banco, nunca no repo) |

Ainda aberto:
- Depois da carência: voltar para o Semente (sugestão) ou ficar só leitura.
