# PROJETO INJOY — Contexto geral

> Leia este arquivo inteiro antes de qualquer trabalho. Depois leia o arquivo do assunto
> (01 a 08). Atualize a seção "Estado atual" do assunto ao terminar cada entrega.

## O negócio
- **IN.JOY Hostel Design Pousada** (INJOY HOTÉIS — injoyhoteis.com), Rio de Janeiro.
- Duas unidades: **Botafogo** (19 quartos, tem recepção) e **Ipanema** (12 quartos, sem recepção fixa).
- Dono do projeto: **Rodrigo** (gestor). Fala português; 20 anos em automação industrial.
- Equipe usa celulares da empresa. Papéis: gestor, admin, recepcao, camareira, funcionario.
- Mayara (recepção) alimenta a Bonificação. **Nunca usar senha de funcionário** para testar.

## O aplicativo
- Repositório: **https://github.com/RodrigorjSousa/injoy-fix-it** (branch `main`).
- Feito no **Lovable**. O Lovable sincroniza com o GitHub nos dois sentidos.
- Stack: TanStack Start/Router (rotas em `src/routes/_authenticated/*`, `routeTree.gen.ts` é gerado
  no build), React Query, Supabase JS, shadcn/ui, Tailwind, vitest, bun.
- Banco: **Lovable Cloud (Supabase) projeto `vpeuugeoetwvrmrtemgj`**. Nunca usar `uxteuvvtlgoipixnwubl`.
- Integrações: Cloudbeds (reservas, PDV, check-out, pagamentos), fechaduras Tuya, Pontomais
  (ponto oficial, legado), push notifications (`public/push-sw.js`).

### Peças importantes
| O quê | Onde |
|---|---|
| Usuário logado / papéis | `useMe()` em `src/lib/store.ts` |
| Proteção de rota | `src/lib/require-gestor.ts` (`requireGestor({somenteGestor})` ou `{tela}`) |
| Menu lateral | `src/components/app-shell.tsx` (`ALL_NAV`) |
| Botão Voltar | `src/components/botao-voltar.tsx` (lateral no computador, topo no celular; regras em `src/lib/voltar.ts`) |
| Telas liberáveis por funcionário | `src/lib/telas-catalog.ts` + `funcionarios.telas_permitidas` |
| Área do gestor | `src/routes/_authenticated/gestor/*` |
| Papel no banco | `private.has_role(uid, 'gestor')` (enum `public.app_role`) |
| Migrações | `drizzle/migrations/NNNN_nome.sql` |

## Como trabalhamos (fluxo que funciona)
Rodrigo prefere mudanças pelo GitHub para economizar créditos do Lovable.

1. Claude cria uma branch a partir de `origin/main`, faz a mudança e verifica:
   `npx tsc --noEmit -p .` · `npx vitest run` · `npx vite build`.
   Migrações SQL são testadas antes num Postgres local, com stubs de `auth.users`, `auth.uid()` e
   `private.has_role`, simulando cada usuário com `set role authenticated`.
2. **Envio pelo PC do Rodrigo** (o push direto da nuvem dá 403):
   - `git bundle create x.bundle origin/main..HEAD`, depois SendUserFile e `device_commit_files` para
     `C:\Users\ideapad\Documents\GitHub\injoy-fix-it\`.
   - No PC (Desktop Commander, PowerShell): `git fetch origin; git fetch .\x.bundle HEAD:<branch>;
     git push -u origin <branch>`; apagar o bundle.
3. Rodrigo faz o merge em `https://github.com/RodrigorjSousa/injoy-fix-it/pull/new/<branch>`.
   **Não fazer merge na main sem ele.**
4. Se houver migração, Rodrigo manda ao Lovable:
   *"Aplique a migração `drizzle/migrations/NNNN_x.sql` exatamente como está, sem alterar nem
   esvaziar o arquivo. Se der erro, me mostre a mensagem completa."*
5. **Lovable → Publicar → Atualizar.** Sem publicar, o app usado pela equipe continua antigo.

Commits terminam com:
```
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Cuidados que já custaram tempo
- 21/10/2026: o merge do PR #102 entrou na main do GitHub, mas o Lovable não puxou (o histórico parou no commit
  anterior, mesmo recarregando). O Lovable não tem botão de "puxar da main": ele só atualiza quando recebe um novo
  aviso de push do GitHub. Saída: fazer um novo commit na main (um PR pequeno, como este registro) e conferir no
  Histórico do Lovable se o merge apareceu antes de Publicar.
- O Lovable **renumera ou esvazia migrações** (ex.: 0031 esvaziada depois de falhar). Quando falhar,
  crie um arquivo NOVO e idempotente (`IF NOT EXISTS`, `CREATE OR REPLACE`, `DROP POLICY IF EXISTS`).
  Não edite `meta/_journal.json`.
- `public.profiles` **não tem coluna email**: use `auth.users.email`.
- O Lovable não cria bucket por migração (`storage.buckets`); bucket é criado pela ferramenta de
  storage dele, e as policies vão numa migração separada.
- A ferramenta de leitura SQL do Lovable não é um usuário logado: funções só com `GRANT authenticated`
  dão "permission denied" ali. Isso é esperado.
- plpgsql: `text[] || 'literal'` dá erro; use `array_append`.
- A ferramenta de migração do Lovable **recusa INSERT de dados no nível do arquivo e FK para
  `auth.users`**. Dados iniciais vão dentro de uma função (ex.: `bonus_meta_preparar()`) chamada pelo
  app. Agendamentos com `cron.schedule` ficam em migração separada.
- `.maybeSingle()` dá erro com 2 linhas: em `funcionarios` use `.order("nome").limit(1).maybeSingle()`.
- RLS em DELETE apaga 0 linhas sem erro: use `.select("id")` e confira se apagou.
- Permissões: uma única fonte no banco (RPC) usada pela rota, pelo menu e pela tela. Nada de
  regra pelo nome da pessoa.
- Nunca afirmar "vai funcionar" sem teste. Mostrar a mensagem de erro real na tela.

## Módulos já entregues (resumo)
- Área do gestor + Financeiro (0006–0009, 0017/0018).
- Escala (0010–0016) — ver `01-escalas.md`.
- Ponto facial (0019–0026) — ver `02-ponto.md`.
- Bonificação: lançamento conjunto Recepção + Camareiras, aba **Acessos** (tabela
  `bonificacao_acessos`, RPC `minha_permissao_bonificacao`), botões Editar e Excluir, e notas
  Geral/Funcionário/Limpeza na tela inicial com janela só de visualização (0003–0005, 0026–0032).
  - Comentário individual (0107, 19/11/2026): o elogio nominal vale só para a pessoa elogiada
    (`config_bonificacao.valor_elogio`, ex.: R$ 20) e NÃO soma mais no valor da avaliação do setor. Quem lança a
    avaliação marca "Teve elogio nominal?" e escolhe o(s) nome(s) (`registrar_bonificacao_com_elogios`; ao editar,
    `bonificacao_definir_elogiados`); cada nome vira uma linha em `bonus_elogios`. Apagar a avaliação apaga os
    elogios dela. Bonificação › Pagamento mostra por pessoa: Comentário individual | Nota ≥ 9 (meta) | Geral
    (total), com as mesmas regras de atrasos e faltas. A 0108 recalculou as avaliações de novembro/2026 com elogio
    (ex.: Vanessa 13/11: -20 em cada setor e R$ 20 só para a Julia) e ligou o nome elogiado quando a observação cita
    o primeiro nome de um único funcionário; meses anteriores ficaram como estavam.
- **Medidas disciplinares** (`/gestor/disciplinar`, migrações 0110–0111, 02/12/2026): só gestor/admin.
  Comunicados de procedimento (modelo pronto: comunicação Recepção → Camareiras) com a ciência de cada funcionária,
  ocorrências com a medida (só registro / advertência / suspensão de 1 a 30 dias, retorno calculado no servidor),
  sugestão da próxima medida pela escala (advertência → 1 dia → 3 dias → avaliar justa causa), PDFs para imprimir
  (comunicado com lista de ciência, advertência, suspensão, registro) já preenchidos com nome, CPF, função, unidade,
  regra, data de ciência e medidas anteriores. Anexos (prints e via assinada) no bucket privado `disciplinar`.
  Nada se apaga (sem DELETE; cancela com motivo) e toda alteração vai para `disc_historico` (antes/depois, quem, quando).
- Meta da equipe (0034 + agendamento 0035; a 0033 foi recusada pelo Lovable por inserir dados): +R$ 100 por pessoa quando a nota Geral E a nota do setor do mês ficam na nota mínima (regra do Rodrigo, 02/11/2026; antes, 0039, a Geral não contava): Recepção → Geral + Funcionário; Camareiras/Manutenção → Geral + Limpeza (`avaliarMetaSetores`). A pessoa perde
  as duas bonificações com mais de 3 atrasos (tolerância de 10 min contra a Escala) ou com falta
  sem justificativa.
  - Atrasos e faltas vêm do Pontomais (`registro_ponto_pontomais`) ou do ponto do app
    (`ponto_batidas`).
  - O gestor justifica em Bonificação › Meta equipe.
  - Atualização automática 3x/dia: cron chama `private.run_bonus_meta_sync`, que chama
    `/api/public/bonus-meta`.
    Até o dia 10 do mês ela busca de novo o Pontomais do MÊS ANTERIOR e recalcula (ajustes de fechamento feitos na
    virada do mês). Em Bonificação › Pagamento, "Buscar Pontomais e recalcular" faz isso para o mês escolhido, e os
    números de atrasos/faltas abrem a lista para justificar (`atualizarMetaEquipe(mes)` em `pontomais-sync.server.ts`).
    Abono lançado no Pontomais (sem batida) não chega pela API de batidas: justificar no app.
  - Participantes: Raquel, Julia, Mayara, Gleidiane, Lucivaldo e Flavio.
- Totem (0041, 0042, 0059, 0060): check-in com senha Tuya, check-out, avaliação, pagamento na
  maquininha Stone (Connect 2.0), identificação estilo gov.br (selfie com prova de vida + selfie com
  documento) e comprovante térmico em `/totem`; gestão em Área
  do Gestor › Totem. Ver `04-totem.md`.

- Previsão de Carga (0015/0016 + 0048 + 0056): tela `/previsao-carga` para a Recepção (ou quem tiver
  `previsao-carga` em Equipe › Telas; regra no banco `private.pode_ver_previsao_carga`).
  - Desde a 0056 a Recepção **lança** o reforço (sem autorização): botão "Pedir reforço" no card do dia (data e
    unidade preenchidas) ou no topo (escolhe unidade e dia) → freelancer da lista ou nome novo (cria o cadastro
    freelance de camareiras), valor (padrão da modalidade de reforço, editável) e entrada. `previsao_lancar_reforco`
    cria o dia `extra` na Escala (vai sozinho ao Financeiro), grava em `previsao_reforco_pedidos` (status `lancado`,
    `escala_dia_id`, `freelancer_nome`, `valor`) e manda push "Reforço lançado" ao gestor.
  - Só o gestor corrige: Área do Gestor › Previsão de Carga lista os reforços com Editar (resumo dos plantões) e
    Excluir (`previsao_excluir_reforco`, apaga o pedido e o plantão). Pedidos antigos (pendente/autorizado/negado)
    também podem ser excluídos. Autorizar/Negar saíram da tela.

- Check-out pela camareira (Botafogo e Ipanema): faz pelo app só em quarto com GERAL/GERAL - CHECK-IN;
  o servidor faz no Cloudbeds, confere o status e grava `cloudbeds_checkout_logs.status`
  (confirmado/nao_confirmado/falhou) + recado `to_recepcao`. A Recepção de Botafogo vê o quadro
  "Check-outs feitos pelas camareiras" e marca "Conferi" (`checkout_log_conferir`, 0050).

- Card do quarto: hora prevista de chegada vem do DETALHE da reserva (`horariosDeChegada` em
  `_shared/cloudbeds-quarto.ts`, a listagem não traz); noites do próximo hóspede em `next_nights` (0052).
  Camareira "Finalizar serviço" marca o quarto LIMPO no Cloudbeds (`cloudbedsMarcarQuartoLimpo`).
  Serviço iniciado por engano (08/12/2026): gestor/admin veem "Cancelar início" no card em andamento
  (`cancelarInicio` em `camareiras.tsx`): volta para idle + sujo, só aquele quarto, sem senha.

- Quarto limpo no Cloudbeds com confirmação (migração 0055, branch `fix/camareira-quarto-limpo-cloudbeds`):
  - Ao finalizar, o app grava `room_housekeeping.cloudbeds_limpo_status = 'pendente'` e o servidor manda
    `postHousekeepingStatus roomID + roomCondition=clean` (sem `roomCondition` o Cloudbeds INVERTE o estado),
    depois lê `getHousekeepingStatus` de volta. Só diz "confirmado" se o Cloudbeds mostrar clean/inspected.
  - O quarto é achado pelo `cloudbeds_room_id` gravado pela sincronização; sem ele, pelo número (recusa se
    houver dois quartos com o mesmo número).
  - Não confirmou → continua `pendente` e `consolidar-dados` (a cada 5 min) confere e reenvia; para depois de
    6 tentativas ou 12 h (`falhou`, aparece nas pendências do dashboard) ou se o quarto deixou de estar
    finalizado / ficou em Não perturbe. Regras em `supabase/functions/_shared/cloudbeds-limpeza.ts`
    (testes em `src/lib/cloudbeds/cloudbeds-limpeza.test.ts`). Cada tentativa fica em `cloudbeds_limpeza_logs`.
  - Não perturbe e a vistoria da recepção NÃO mandam limpo ao Cloudbeds (decisão do Rodrigo, 13/10/2026:
    a vistoria fica só no app).

- Plantões de freelancer editáveis (0056, `src/components/escala/plantoes-freelancer.tsx`): no Financeiro, a linha
  que veio da Escala abre o resumo dia a dia (editar, excluir, incluir, excluir todos); a lixeira e o lápis dessas
  linhas abrem o mesmo resumo (antes a lixeira apagava o lançamento e a sincronização o recriava). O nome do
  freelancer aparece na linha. Na Escala, editar um dia `extra` tem "Valor e horas do plantão" e "Excluir dia".
  Lançamento já pago não é alterado pela Escala (aviso no resumo).

- Previsão de Carga — REFORÇO x SUBSTITUIÇÃO: extra com `substitui_colaborador_id` (cobre férias,
  folga ou falta) é substituição (soma na capacidade, não conta como reforço). Reforço = extra sem
  `substitui_colaborador_id`. `freelancers_escalados` e "Reforço chamado" contam só reforço.
- Previsão de Carga — NÍVEL (`nivelPrevisao` em `src/lib/previsao-reforco-status.ts`): carga x capacidade SOMADA de
  todas as pessoas escaladas; os limites de GERAIS (amarelo/vermelho) são POR CAMAREIRA (gerais do dia ÷ pessoas com
  capacidade). Antes o total de gerais era comparado ao limite sozinho e dava "Chamar reforço" com duas fixas
  (Botafogo 17/11/2026: 9 gerais, 513 de 969 min). A calibração usa a mesma regra.
  Capacidade de cada pessoa (`minutosDaPessoa`): fixa sem horário no dia usa o horário do padrão vigente
  (`padraoNaData`); extra sem horas contratadas usa o horário do dia. Antes essas pessoas contavam 0 min.

- Reservas (0061 + agendamento 0062): tela `/reservas` com as reservas com saldo em aberto que a recepção deve cobrar
  no Cloudbeds (regras NR do 8º dia e Standard 2 dias antes do check-in). Recepcionista só vê quando o gestor libera
  (Reservas › Quem vê). Ver `07-recepcao.md`.

- WhatsApp com IA (Joy), entrega E1 (0074): simulador, configuração e execuções em Área do Gestor ›
  WhatsApp (Joy), sem WhatsApp ainda e sem mensagem real a hóspede. Ver `08-whatsapp-ia.md`.

- FNRH Digital (pré-checagem): o app "Brazil Police Report (FNRH)" do Cloudbeds envia a ficha no check-in e um
  hóspede com erro trava a reserva toda. A edge function `dados-recepcao` checa todos os hóspedes da reserva
  (`supabase/functions/_shared/fnrh.ts`, teste `src/lib/fnrh.test.ts`): nome completo, nascimento, nacionalidade,
  CPF válido (brasileiro; aceita no taxID) ou passaporte (estrangeiro), cidade, UF e CEP (endereço no Brasil; o estado
  tem que bater com a faixa de CEP da UF — caso real: Minas Gerais + Poço Redondo/SE), país, CPF repetido
  entre hóspedes, acompanhantes sem cadastro e, se o campo existir, motivo da viagem / meio de transporte. O card
  da Recepção mostra "FNRH: falta …" (laranja; clique mostra por hóspede). Erros vistos em 11/2026: "cidade_id não
  informado" e CPF que não bate com a pessoa na Receita (não dá para checar daqui — só formato e repetição).
  Reenvio: o app do Cloudbeds só manda a ficha quando o STATUS da reserva muda; corrigir o hóspede depois do
  check-in não reenvia. Para reenviar: status → Confirmada ("Confirmar", sem e-mail) → Hospedado ("check-in de
  qualquer maneira" se reclamar de Raça/Necessidade especial). Conferir em Reservas no site da FNRH.
  Mudou a edge function: pedir deploy de `dados-recepcao` no Lovable.

- Histórico das Camareiras (0110): Área do Gestor › HISTÓRICO DAS CAMAREIRAS (`/gestor/historico-camareiras`).
  Abas: **Recados** (`recados_camareiras`, os dois sentidos + recado privado da líder; filtros, lido/não lido,
  planilha CSV), **Tela das camareiras** (como estava a tela num dia e hora, e cada mudança com quem fez:
  Sistema/Cloudbeds, Recepção, Camareira ou Gestor) e **Serviços do dia** (`room_housekeeping_history`).
  A tela vem de `room_housekeeping_log`: gatilho em `room_housekeeping` grava só quando muda um campo que aparece
  na tela (antes/depois, `auth.uid()` → nome e papel; sem usuário = sistema) + "marco" com a tela inteira às 00:05
  (cron `historico-camareiras-marco`, e a própria página chama se faltar). Apaga registros com mais de 180 dias.
  Só gestor/admin lê. Dias antes da 0110 não têm a tela guardada (recados e serviços sim).
  Regras puras: `src/lib/historico-camareiras.ts` (+ teste).

- **TÉCNICO (rede)** (`/gestor/tecnico`, migrações 0114–0115, 21/12/2026): só gestor/admin. Rede da unidade ao vivo
  (atualiza a cada 10 s) lida da **Open API do Omada** (ER605): cada link WAN (operadora e velocidade contratada
  configuradas na tela em `rede_links_config`; no ar / instável ≥150 ms ou ≥3% perda / FORA; latência, perda,
  download/upload agora em Mbps), aparelhos conectados (clientes + tabela ARP do ER605) e **dispositivos fixos**
  (`rede_dispositivos`: câmeras, NVR, APs, Zigbee, impressora, tablets; IP/MAC únicos por unidade; avisa IP diferente do
  fixo e conflito de IP). Histórico de quedas: cron `rede-monitor` a cada minuto → `/api/public/rede-monitor` grava
  `rede_links_estado` + `rede_link_eventos`; caiu/voltou manda push `rede_link` a gestor/admin (instável não avisa).
  Falha do Omada não vira queda falsa. Segredos no Lovable: `OMADA_API_URL`, `OMADA_ID`, `OMADA_CLIENT_ID`,
  `OMADA_CLIENT_SECRET` (aplicação Open API modo Client, papel Viewer) e opcional `OMADA_SITE_BOTAFOGO`/`OMADA_SITE_IPANEMA`
  (nome do site; padrão = nome da unidade). Limite: APs Intelbras não são Omada, então não há sinal Wi-Fi por aparelho
  (só "online" pelo IP/MAC). Regras em `src/lib/rede/rede-tecnico.ts` (+ teste); cliente Omada em `src/lib/rede/omada.server.ts`.

- Lavanderia: conta corrente de peças por talão Clean Soft, com foto obrigatória e fechamento mensal (0043–0044)
  — ver `03-lavanderia.md`.

## Conversas do PROJETO INJOY
Uma conversa por assunto. Cada uma começa lendo este arquivo e o arquivo do assunto:
1. Escalas — `01-escalas.md`
2. Marcação de ponto — `02-ponto.md`
3. Lavanderia — `03-lavanderia.md`
4. Totem (auto check-in, check-out e avaliação) — `04-totem.md`
5. Mercado autônomo no hall — `05-mercado-autonomo.md`
6. Dashboard do gestor — `06-dashboard.md`
7. Recepção — `07-recepcao.md`
8. WhatsApp humanizado com IA (Joy) — `08-whatsapp-ia.md`

Pendências gerais: Fase 3 (licenças e vistorias obrigatórias: bombeiros, vigilância sanitária,
caixa d'água/cisternas, dedetização, extintores, Cadastur) ainda não começou; limpeza automática
das selfies antigas do ponto foi oferecida.

## Cloudbeds → card do quarto (bloqueio, manutenção, ECI, LCO)
- Card das camareiras mostra a data de saída do hóspede ("Sai amanhã, 23/10 (sex) · 3ª de 5 noites"; laranja se sai
  hoje, amarelo se sai amanhã) e "sai dd/mm" de quem chega hoje. Datas gravadas pela sincronização em
  `room_housekeeping.guest_checkin_date/guest_checkout_date/next_checkout_date` (0076); regra em `src/lib/estadia.ts`.
- 21/10: card das camareiras no mesmo formato da Recepção (nome + "pax · noites" + SAI HOJE/SAI AMANHÃ/CHEGA HOJE;
  caixa Chegada | Saída dd/mm/aaaa; "Próximo hóspede (chega hoje)" tracejado azul com "Após check-out").
  Hóspede do card = quem está no quarto (o que fica, depois o que sai e ainda não fez check-out); quem chega vai
  para next_* e toda chegada de hoje aparece no destaque tracejado (com "Quarto livre" se o quarto já vagou). A Recepção mostra igual: chegada de hoje com quarto vazio = "Quarto Vazio" + caixa tracejada (nome, pax·noites, chegada prevista, saída, "Quarto livre"); até o check-in. Check-out feito no Cloudbeds tira o nome do card na hora (Camareiras na próxima sincronização, até
  5 min; Recepção no próximo refresh, até 3 min) — antes ficava até o dia virar. A tarefa GERAL continua.
- Check-in (21/10): o Cloudbeds devolve o hóspede hospedado como `checked_in` ou `in_house`; agora as duas
  funções normalizam (`normalizarStatusReserva` em `_shared/cloudbeds-quarto.ts`). Quem fez check-in aparece no
  topo como HOSPEDADO (Recepção: Ocupado / Hóspede em Quarto). Se entrou hoje, o card das camareiras mostra o
  serviço de AMANHÃ (ARRUMAÇÃO, ou GERAL se sai amanhã) com o aviso "é para amanhã" embaixo do botão.
  Botão "Realizar Check-in" da Recepção (21/10): faz o check-in DE VERDADE no Cloudbeds (`postRoomCheckIn`, em
  `src/lib/cloudbeds-checkin.functions.ts`): pede confirmação, usa só o quarto certo da reserva, confere no
  Cloudbeds se ficou hospedado, avisa as camareiras do quarto (recado) e atualiza Recepção e Camareiras.
  Permissão: gestor, admin, recepção (papel ou tela liberada). Antes ele só marcava na tela de quem clicou.
- `consolidar-dados` responde `versao` (VERSAO_SYNC); a tela das Camareiras avisa se o servidor roda versão antiga
  (função não publicada).
- Regras únicas em `supabase/functions/_shared/cloudbeds-quarto.ts`, usadas por `consolidar-dados`
  (Camareiras/Gestão, grava `room_housekeeping`) e `dados-recepcao` (Recepção). Testes em
  `src/lib/cloudbeds/cloudbeds-quarto.test.ts`.
- "Hoje" é a data do hotel (America/Sao_Paulo). Usar UTC quebrava tudo depois das 21h.
- Bloqueios vêm de `getRoomBlocks` (consulta de ontem a amanhã, filtrada pelo dia):
  - `out_of_service` ou motivo de manutenção → MANUTENÇÃO;
  - outros bloqueios → BLOQUEADO;
  - motivo com ECI/LCO (também "early check-in", "saída atrasada" etc.) → só aviso, não bloqueia.
- Se o Cloudbeds falhar (com 3 tentativas), a unidade NÃO é regravada: fica o último dado bom.
- Sincronização automática a cada 5 min (migração 0058; a 0051_room_housekeeping_bloqueio_cloudbeds nunca chegou ao
  banco porque o Lovable aplicou a outra 0051).
- Motivo e tipo do bloqueio no card das camareiras: colunas `room_housekeeping.block_kind/block_reason` (0057). Sem
  elas a sincronização gravava os quartos sem o motivo e o card da camareira mostrava só o texto genérico; a Recepção
  via o motivo porque lê o Cloudbeds ao vivo (`dados-recepcao`). Os dois cards usam `AvisosCloudbedsQuarto`.
- **Desbloqueio (episódio de 14/10/2026)**: 3 quartos desbloqueados no Cloudbeds continuaram bloqueados na Recepção e
  nas Camareiras, e as camareiras não viram o check-in de dois deles. Causa: o `getRoomBlocks` ainda devolvia um
  bloco que "terminava hoje" (a data final do bloco funciona como dia de saída) e o app contava o dia final como
  bloqueado; nas Camareiras o `status = 'maintenance'` ainda ficava preso para sempre no banco. Regra única agora em
  `bloqueioDeHoje` (as duas telas): um bloqueio do `getRoomBlocks` NÃO vale quando
  1. o quarto tem reserva para esta noite (chega hoje ou hóspede em casa que não sai hoje) — o Cloudbeds não aceita
     reserva e bloqueio na mesma noite, então a reserva prova o desbloqueio;
  2. o `getHousekeepingStatus` diz `roomBlocked=false`;
  3. o bloco começou antes e termina hoje, e o housekeeping não confirma `roomBlocked=true`.
  Bloqueio descartado aparece no log da função ("bloqueio do Cloudbeds ignorado (motivo)"). `getRoomBlocks` agora
  pede `pageSize=100` (o padrão do Cloudbeds é 20).
- Camareiras: faixa amarela "Cloudbeds sem atualizar há X min" quando a última sincronização da unidade
  (`hotel_metrics.updated_at`) passa de 15 min, com botão Atualizar — falha de sincronização não fica mais calada.
  A Recepção já avisava ("Mostrando os últimos dados").

## Notificações (push) e Painel de chamados
- Caminho: gatilho no banco → `private.enqueue_push_notification` (lê `app_settings.push_dispatcher_url/secret`) →
  `/api/public/push-dispatcher` (confere `PUSH_DISPATCH_SECRET`) → `push_subscriptions` → aparelho (`public/push-sw.js`).
- Quem recebe chamado novo: o técnico designado + gestor/admin. Chamado redesignado (troca de técnico): o novo
  técnico (`chamado_designado`, migração 0068). Chamado finalizado: quem abriu (`chamado_concluido`, 0069), menos
  quando foi a mesma pessoa que fechou. Toque no aviso abre o próprio chamado.
- Recepção (18/10): quem é "da recepção" para os avisos = mesma regra do menu (`usuariosDaRecepcao` em
  `src/lib/push-destinatarios.ts`): tela Recepção liberada no cadastro, ou papel `recepcao` quando não há lista de
  telas. Antes o envio olhava só o papel e quem entrou pela lista de telas não recebia nada. A recepção recebe:
  chamado novo (Painel), chamado finalizado (0070 manda em todo fechamento; quem fechou não recebe), troca de turno,
  reservas para cobrar (além dos liberados em Reservas) e recados que as camareiras mandam para a recepção.
- Prazo (0071/0072): o chamado tem 3 dias (72 h desde a abertura) para ser concluído. De hora em hora (minuto 13)
  `private.chamados_avisar_atrasados()` manda `chamado_atrasado` URGENTE (fica na tela até tocar, vibração longa)
  para o técnico responsável + gestores, e repete a cada 24 h enquanto continuar aberto (`chamados.prazo_avisado_em`).
  Gestão: bloco "Chamados fora do prazo" no /gestor (começa recolhido; toque no resumo abre a lista) e contador em "Precisa de você hoje"; Painel com selo "Atrasado"
  e filtro `/painel?tipo=atrasados`. Regra no app em `src/lib/chamado-prazo.ts` (a mesma do banco).
- Fechamento (0069): ao virar "Concluído" o BANCO grava `concluido_em`, `concluido_por` e `concluido_por_nome`
  (o app só muda o status; não dá para forjar). Reabrir apaga. Painel e tela do chamado mostram "Fechado por X em
  dd/mm hh:mm · levou N" (`src/lib/chamado-tempo.ts`). Chamados fechados antes da 0069 podem não ter quem/quando.
- Relato de 18/10 ("sininho ativo e não chega"). Causas encontradas: (1) o aparelho é uma inscrição só; em
  celular/tablet usado por mais de uma pessoa a linha ficava com a primeira, e a regra de segurança recusava a
  troca, então os avisos iam para outra pessoa; (2) o sininho ficava verde só por o navegador estar inscrito, mesmo
  sem a linha no banco (apagada por 404/410 ou recusada); (3) inscrição feita com chave VAPID antiga nunca recebe.
  Correção: `push_registrar_aparelho` (0068) passa o aparelho para quem está logado; ao abrir o app e a cada login
  o app confere o aparelho e refaz a inscrição se a chave mudou; o sininho só fica verde com a linha no banco;
  ao ativar, chega um aviso de teste pelo mesmo caminho dos chamados (`enviarNotificacaoTeste`) e, se falhar, a
  tela diz o motivo (endereço/senha do banco, nenhum aparelho, push recusado). Envio com `Urgency: high`.
- Regra prática: um aparelho avisa só a última pessoa que entrou nele. iPhone só recebe com o app instalado na
  tela inicial (Safari → Compartilhar → Adicionar à Tela de Início) e iOS 16.4+.
- Log do envio no Lovable: `[push] <evento>: enviados/aparelhos de N pessoa(s) · falhas: <status>`.
- Painel (`/painel`): Kanban/Lista com os filtros ao lado (Unidade → Quartos → Categoria). Quartos só libera com a
  unidade escolhida e mostra os chamados ABERTOS (A Fazer + Fazendo) daquele quarto; lista de quartos única em
  `src/lib/chamados-quarto.ts` (a mesma da tela de abrir chamado). "Minha escala" no Painel começa recolhida.

- Papéis de equipe (camareira, recepção, técnico) no Editar funcionário: gravados pelo servidor (`gestorDefinirPapelEquipe` em `src/lib/user-management.functions.ts`), porque o RLS de `user_roles` só deixa o admin inserir direto. Gestor/admin continuam só para admin.
- Push para CAMAREIRAS (recado da recepção): destinatárias = papel `camareira` OU tela "camareiras" liberada no cadastro (`usuariosDasCamareiras` em `src/lib/push-destinatarios.ts`, mesma regra do menu `podeCamareira`). Antes só o papel contava.
- Camareiras: voltou o card "Chegadas de Hoje" (amarelo-claro, recolhido; abre ao tocar) abaixo dos recados — `ChegadasCheckinCards recolhivel` (Cloudbeds getReservasHoje, com status de limpeza). getReservasHoje/getReservasFeitasHoje aceitam também quem tem a tela Camareiras/Recepção liberada no cadastro.
- Financeiro › Adiantamento (migração 0086, `fin_adiantamentos`): botão "Adiantamento" no topo do Financeiro registra o
  dinheiro adiantado a funcionário/freelancer (pessoa, valor, data, forma, unidade, observação, comprovante; recibo PDF
  para assinar). Adiantamento NÃO é despesa: fica "a descontar". Em Lançamentos a linha da pessoa mostra
  "− R$ X de adiantamento a descontar"; "Marcar como pago" lista os adiantamentos da pessoa (todos marcados), mostra
  valor − adiantamento = pagar agora e grava pela RPC `fin_pagar_com_adiantamentos` (mais antigos primeiro; se sobrar,
  o saldo continua aberto). O lançamento fica com o valor cheio (custo do mês) e `adiantamento_descontado`.
  Lançamento que volta de "pago" ou é excluído reabre os adiantamentos (trigger). "A pagar por pessoa" tem as colunas
  Adiantamento e Líquido. Pessoa = cadastro (funcionario_id) ou nome normalizado (freelancer/plantões da Escala).
  Parcelado: "Descontar em" 1–12 parcelas + mês da 1ª → N linhas com o mesmo `grupo_id`, `parcela/parcelas` e
  `descontar_a_partir` (1º do mês). No pagamento só vêm marcadas as parcelas liberadas para a competência do lançamento
  (futuras aparecem desmarcadas, dá para adiantar). Recibo do grupo lista as parcelas. Excluir apaga as parcelas abertas.
  Regras em `src/lib/adiantamentos.ts` (+ teste).
- Financeiro › Folha de pagamento (migração 0101, branch `feat/financeiro-folha`): botão verde "Folha de pagamento" no
  topo do Financeiro abre a folha do mês (padrão = mês anterior) com todos os fixos e os freelancers com plantão.
  Colunas: base/plantões, VT, VR, bônus individual, bônus de grupo, HE 100% (domingo/feriado que era folga), HE 50%
  sábado/folga, HE 50% antes/depois do horário, noturno (20% sobre hora reduzida), DSR das variáveis (liga/desliga),
  outros, descontos, adiantamentos e total (coluna fixa à direita). Tocar na pessoa abre o editor: cadastro (salário,
  divisor 220, VT/dia e VR/mês — os vales são as mesmas colunas `vale_*` de `escala_colaboradores` —, modo do ponto
  pagar/banco, freelancer por plantão ou valor cheio, recebe VT/VR/bônus) e "Este mês" (qualquer valor pode ser trocado
  à mão; VT/VR/bônus têm caixa para pagar só no mês; outros proventos/descontos; observação), com prévia ao vivo.
  Horas vêm do ponto do app (`useBancoHoras`; modo banco = extras não pagas). Bônus vêm de Bonificação › Pagamento
  (grupo = meta do setor, individual = elogios). Freelancer: tabela editável (8 h R$ 150, 12 h R$ 200), fora da tabela
  usa o valor combinado; não recebe VT/VR/bônus a não ser que marque. Desconto de faltas/atrasos do ponto vem
  DESLIGADO (liga em Tabela e regras). "Lançar no Financeiro" = RPC `fin_folha_lancar`: preço de cada plantão vai para
  `escala_dias.valor_combinado` (a sincronização da Escala atualiza "Freelancers (diárias)", sem dobrar), VT/VR por
  `escala_lancar_beneficios` (mesmas chaves) e o resto num lançamento por pessoa em "Salários" (`origem_folha`,
  vencimento no dia de pagamento do mês seguinte); pagos não mudam; saiu da folha = cancelado. Tabelas
  `fin_folha_config` (linha id 1 criada pelo app), `fin_folha_pessoas`, `fin_folha_ajustes`, `fin_folha_meses`.
  Regras puras em `src/lib/folha.ts` (+ teste), dados em `src/lib/folha-dados.ts`, telas em
  `src/components/financeiro/folha/`. INSS/FGTS/IR do holerite oficial continuam com o contador.
  Correção (migração 0102, branch `fix/folha-horas-extras`): fixo escalado como "extra" é HORA EXTRA (100% em
  domingo/feriado cadastrado, 50% em folga), pelas horas do ponto ou, sem batida, pelas horas da escala; ao lançar,
  a diária desse dia vai a 0 na escala e o lançamento "Freelancers (diárias)" dela é cancelado. No editor, HE 100%,
  HE 50% sábado, HE 50% horário e noturno recebem HORAS (8, 8:30, 8h30; noturno = horas reais 22h–5h) e o sistema
  calcula o valor (`valores.min_<campo>` em `fin_folha_ajustes`).
- Recado do Gestor (migração 0087): o botão em Boas-vindas envia para Todos, Setores (Camareiras, Recepção, Manutenção,
  Ar condicionado; vários de uma vez) ou Pessoas escolhidas (busca + marcar uma ou várias). Unidade Botafogo/Ipanema/Ambas.
  A lista de quem recebe é resolvida no envio (`recados_gestor.destinatarios` + `destinatarios_nomes`; regra em
  `src/lib/recados-gestor.ts`: Camareiras/Recepção = mesma regra do menu; Manutenção = categoria técnica; Ar condicionado
  = categoria "Ar condicionado"; Todos = todos com login menos gestor/admin). Recado para pessoas fica privado (RLS).
  Push `recado_gestor` (urgente) só para a lista. Quem recebe vê o recado no topo de QUALQUER tela
  (`RecadosGestorParaMim` em `_authenticated/route.tsx`) até tocar em "Ciente" (`recados_gestor_leituras`); o gestor vê
  "Ciente X de N" e quem falta na aba Enviados. Recados antigos (só setor) aparecem por 30 dias.
- Bonificação › Pagamento (gestor; migração 0091 `bonus_elogios`): escolhe o mês (padrão: mês passado) e mostra por pessoa
  Meta do setor (R$ por pessoa, notas da unidade da pessoa; "Ambas" usa as duas) + Elogios diretos (valor_elogio das Regras
  × elogios marcados) = Total, com PDF/planilha. Quem passa do máximo de atrasos ou tem falta sem justificativa perde meta e
  elogios do mês. O gestor marca quem foi elogiado em cada avaliação com elogio (ou lança elogio avulso). Botão "Conferir
  atrasos do mês" roda `bonus_meta_apurar(_mes)`. Regras em `src/lib/bonificacao-pagamento.ts` (+ teste).
- Líder das camareiras (migração 0097, `funcionarios.lider_camareiras`): o gestor marca em Configurações › Equipe › Editar
  ("Líder das camareiras"). Hoje: Gleidiane (Botafogo) e Maria (Ipanema). A líder vê "Vistoriar Quarto" nos quartos com
  check-in na tela das Camareiras também em Botafogo (Ipanema já tinha para todas) e pode abrir/resolver pendências da
  vistoria (`private.eh_lider_camareiras`; políticas novas só somam). Hook `src/lib/lider-camareiras.ts`. Próximos itens da
  líder devem usar o mesmo flag.
- Avaliação da arrumação (migração 0098): a líder das camareiras (e o gestor) tem "⭐ Avaliar arrumação" em TODOS os
  quartos da tela das Camareiras (`AvaliarArrumacaoModal`). Escolhe o serviço (room_housekeeping_history dos últimos 3 dias;
  ou outra camareira) e marca cada item OK / Ajustar / Refazer (erro pede descrição; Refazer pede foto, bucket
  `inspections`). Nota 0–10 automática (OK=1, Ajustar=0,5, Refazer=0; `calcularNota`). Refazer → push
  `arrumacao_refazer` para a camareira (cadastro pelo nome). Gestor: Área do Gestor › Qualidade da arrumação
  (`/gestor/qualidade-arrumacao`): nota média, erros mais comuns por item, por camareira, por líder, avaliações com fotos,
  apagar, e editor dos itens (`avaliacao_arrumacao_itens`; 7 iniciais via `avaliacao_arrumacao_preparar()`).
  Não entra na bonificação (decisão do Rodrigo, 04/11/2026). Sem cota: a líder avalia o que conseguir.
- Recado da líder é PRIVADO (migração 0099, `recados_camareiras.privado/destinatarios/destinatario_nome`): pendência de
  vistoria aberta pela líder e avaliação com "Refazer" viram recado só para a camareira do quarto
  (`private.camareira_do_quarto`: último serviço em 24 h, senão a designada), a própria líder e gestor/admin (RLS).
  No card: caixa roxa "Recado da Gleidiane"/"Recado da Maria" + "Só você vê", botão "Já ajustei". Push só para ela.
  Pendência resolvida tira o recado do card. Recados da Recepção seguem públicos ("Recado da recepção").
