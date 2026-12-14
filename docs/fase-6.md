# Fase 6 — Progresso e gamificação

## Implementação
- Dashboard com sequência atual e melhor sequência de dias.
- Total de XP e nível de jornada, com 250 XP por nível e barra até o próximo nível.
- Meta diária de minutos baseada na preferência `daily_goal_min` do perfil.
- Gráfico de minutos estudados nos últimos sete dias.
- Total de aulas concluídas e minutos acumulados.
- Conquistas calculadas: primeira aula, sete dias de sequência, uma hora de estudo e mil XP.
- Aulas concluídas, repetições de aulas e lotes completos de revisão atualizam a sequência de estudo.
- Sessões de prática registram minutos e XP; repetir uma aula registra tempo sem duplicar XP.

## Banco de dados
A fase utiliza as tabelas existentes `streaks`, `study_sessions`, `lesson_progress` e `profiles`. Não requer migrações ou alterações de schema.

## Regras de XP
- A primeira aprovação de uma aula registra o XP definido no conteúdo da lição.
- Repetir uma aula registra minutos e sequência, mas não concede XP duplicado.
- A prática concede 5 XP por resposta correta, com mínimo de 5 XP por sessão concluída.
- Um lote de revisão concluído concede 1 XP por cartão revisado.

## Testes
`src/test/progress.test.ts` cobre a sequência diária, continuidade após o dia anterior, reinício após intervalo, cálculo de nível e agregação semanal.
