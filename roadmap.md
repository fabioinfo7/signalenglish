# SignalEnglish — Roadmap de implementação

## Funcionalidades

- [x] **Fase 1 — Fundação:** autenticação, onboarding, perfil, navegação e proteção das rotas.
- [x] **Fase 2 — Voz e pronúncia:** síntese de voz do navegador, seleção de vozes, reconhecimento e feedback estimado de pronúncia.
- [x] **Fase 3 — Currículo e aulas:** trilhas A1, aulas guiadas, gramática aplicada e progresso por lição.
- [x] **Fase 4 — Exercícios:** compreensão auditiva, ditado, shadowing, pares mínimos, números, sotaques e treino adaptativo.
- [x] **Fase 5 — Revisão espaçada:** cartões vencidos, avaliação de memória e intervalos adaptativos.
- [x] **Fase 6 — Progresso e gamificação:** XP, níveis de jornada, metas diárias, sequência de estudo, histórico semanal e conquistas calculadas.
- [x] **Fase 7 — Professor de IA:** conversas por cenário, histórico persistido, correção estruturada e prática guiada com explicações em português.
- [x] **Fase 8 — Extras e acabamento:** navegação por teclado, atalho para pular ao conteúdo, foco visível, rótulos acessíveis, estados de erro e ajustes responsivos.

## Configuração operacional pendente

- [ ] Executar `supabase/seed.sql` no SQL Editor do Lovable Cloud para carregar unidades, aulas e vocabulário.
- [ ] Executar `supabase/exercise-attempts.sql` no SQL Editor do Lovable Cloud para habilitar o registro das tentativas da Fase 4.
- [ ] Implantar as Edge Functions `adaptive-exercises` e `ai-tutor` no Lovable Cloud e confirmar que o gateway de IA está disponível. O treino local permanece como fallback para exercícios. Consulte o [guia de ativação e validação](docs/LOVABLE-CLOUD-ACTIVATION.md).
- [x] Configurar CI no GitHub para lint, testes unitários e build em PRs e pushes para main.

## Limitações conhecidas

- A avaliação de pronúncia usa reconhecimento/transcrição do navegador e heurísticas de texto; não é análise fonética acústica profissional.
- As vozes disponíveis dependem do navegador e do sistema operacional.
- As chamadas de IA devem permanecer no Lovable AI Gateway, com `LOVABLE_API_KEY` apenas no backend.
- Alterações no schema e migrations são gerenciadas pelo Lovable; não editar manualmente esses arquivos.
