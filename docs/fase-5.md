# Fase 5 — Revisão espaçada

## Implementação
- A rota `/revisao` lista até 50 cartões vencidos por rodada, sempre filtrados pelo usuário autenticado.
- A resposta fica oculta até o aluno tocar em **Mostrar resposta**.
- Cada cartão recebe uma avaliação: De novo, Difícil, Bom ou Fácil.
- A programação atualiza `ease`, `interval_days`, `repetitions`, `last_result` e `due_at` na tabela existente `srs_cards`.
- A opção **De novo** agenda uma nova tentativa em 10 minutos e reinicia a sequência de acertos.
- As demais opções aumentam o intervalo progressivamente; o fator de facilidade não cai abaixo de 1,3.
- A tela apresenta total de cartões, vencidos, futuros e progresso do lote.
- O dashboard indica a revisão como disponível.

## Banco de dados
A fase usa a tabela `srs_cards` e os campos já existentes. Não requer migração nem alteração de schema.

## Testes
`src/test/srs.test.ts` cobre os intervalos iniciais, repetição após erro, progressão de intervalos, limite de facilidade e datas futuras.
