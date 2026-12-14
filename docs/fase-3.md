# SignalEnglish — Fase 3

## Carregar o currículo inicial

A Fase 3 adiciona o player e o catálogo, mas não altera o esquema do banco.
O projeto está conectado ao Lovable, que gerencia o banco e as migrações.
Por isso, o currículo inicial fica em `supabase/seed.sql`, separado das migrações.

1. Abra o projeto Supabase conectado ao SignalEnglish.
2. Entre em **SQL Editor**.
3. Abra `supabase/seed.sql` neste repositório e copie todo o conteúdo.
4. Execute o script.
5. Volte ao app e abra **Aulas**.

O script é idempotente para unidades/lições por trilha + ordem e para vocabulário por termo.

## Conteúdo incluído

- 4 unidades de sobrevivência, com 1 lição completa por unidade.
- 6 unidades de TI Offshore, com 2 lições completas por unidade.
- 79 termos únicos com transcrição fonêmica simplificada do inglês americano, tradução e categoria.
- Cada lição contém aquecimento, diálogo de escuta, expressões, shadowing, produção oral, ditado, roleplay e fechamento com cartões.

## Observações

- A fala usa exclusivamente a Web Speech API do navegador.
- O progresso e a nota são salvos em `lesson_progress`.
- O XP e os minutos da primeira conclusão aprovada são registrados em `study_sessions`, sem duplicar pontos ao revisar uma aula já aprovada.
- A próxima lição exige média mínima de 70%. O aluno pode pular uma aula com confirmação e aviso.
- Os cartões novos são inseridos em `srs_cards` ao concluir a lição.
- A Fase 3 não implementa o algoritmo de revisão espaçada (Fase 5), nem os tipos avançados de exercício (Fase 4).
