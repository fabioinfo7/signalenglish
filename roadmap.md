# SignalEnglish — Roadmap de implementação

## Funcionalidades

- [x] **Fase 1 — Fundação:** autenticação, onboarding, perfil, navegação e proteção das rotas.
- [x] **Fase 2 — Voz e pronúncia:** síntese de voz do navegador, seleção de vozes, reconhecimento e feedback estimado de pronúncia.
- [x] **Fase 3 — Currículo e aulas:** trilhas A1, aulas guiadas, gramática aplicada e progresso por lição.
- [x] **Fase 4 — Exercícios:** compreensão auditiva, ditado, shadowing, pares mínimos, números, sotaques e treino adaptativo.
- [x] **Fase 5 — Revisão espaçada:** cartões vencidos, avaliação de memória e intervalos adaptativos.
- [x] **Fase 6 — Progresso e gamificação:** XP, níveis de jornada, metas diárias, sequência de estudo, histórico semanal e conquistas calculadas.
- [ ] **Fase 7 — Professor de IA:** tutor conversacional contextualizado, com prática guiada e correções em português.
- [ ] **Fase 8 — Extras e acabamento:** recursos finais, acessibilidade, responsividade e revisão geral de qualidade.

## Configuração operacional pendente

- [ ] Executar `supabase/seed.sql` no SQL Editor do Lovable Cloud para carregar unidades, aulas e vocabulário.
- [ ] Executar `supabase/exercise-attempts.sql` no SQL Editor do Lovable Cloud para habilitar o registro das tentativas da Fase 4.
- [ ] Implantar a Edge Function `adaptive-exercises` no Lovable Cloud e confirmar que o gateway de IA está disponível. O treino local permanece como fallback.
- [ ] Executar testes, lint e build no ambiente Lovable/local e corrigir qualquer falha encontrada.

## Limitações conhecidas

- A avaliação de pronúncia usa reconhecimento/transcrição do navegador e heurísticas de texto; não é análise fonética acústica profissional.
- As vozes disponíveis dependem do navegador e do sistema operacional.
- As chamadas de IA devem permanecer no Lovable AI Gateway, com `LOVABLE_API_KEY` apenas no backend.
- Alterações no schema e migrations são gerenciadas pelo Lovable; não editar manualmente esses arquivos.
