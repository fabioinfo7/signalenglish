# Ativação do SignalEnglish no Lovable Cloud

Este guia cobre as pendências operacionais que não podem ser concluídas apenas com um push no GitHub. O backend deste projeto é o **Lovable Cloud**; não crie nem conecte outro projeto Supabase.

## Recursos já versionados

- Currículo e vocabulário: `supabase/seed.sql` (10 unidades, 16 lições e 79 termos).
- Histórico de exercícios: `supabase/exercise-attempts.sql`.
- Exercícios adaptativos: `supabase/functions/adaptive-exercises/index.ts`.
- Professor de IA: `supabase/functions/ai-tutor/index.ts`.

As duas funções chamam o Lovable AI Gateway no servidor. A chave `LOVABLE_API_KEY` deve continuar como segredo gerenciado pelo Lovable Cloud; não a coloque no frontend, no GitHub ou em arquivos `.env` versionados.

## Prompt de ativação

Cole o texto abaixo no chat do projeto SignalEnglish no Lovable:

```text
Ative e valide as funcionalidades de backend já implementadas neste repositório SignalEnglish, usando exclusivamente o Lovable Cloud já conectado a este projeto.

REGRAS:
- Não crie outro projeto Supabase, não migre o backend e não altere a conexão atual do Lovable Cloud.
- Não exponha, copie ou solicite a LOVABLE_API_KEY. Use o segredo gerenciado automaticamente pelo Lovable Cloud no ambiente das Edge Functions.
- Não coloque segredos no frontend, no GitHub ou em arquivos versionados.
- Preserve o código, a interface, os dados existentes e as políticas RLS. Não reescreva funcionalidades já prontas.
- Antes de executar SQL, inspecione o schema atual e confirme quais objetos já existem. Não apague tabelas nem dados.

ETAPA 1 — BANCO DE DADOS
1. Verifique se o schema base já contém profiles, units, lessons, vocab, lesson_progress, srs_cards, pronunciation_attempts, study_sessions, streaks, conversations e messages.
2. Se o schema base estiver ausente ou incompleto, não improvise nem aplique a migration Drizzle diretamente sem antes explicar a diferença entre o schema atual do Cloud e o schema versionado.
3. Execute supabase/seed.sql no banco do Lovable Cloud para inserir/atualizar as 10 unidades, 16 lições e 79 termos. Preserve progresso e dados dos alunos.
4. Execute supabase/exercise-attempts.sql somente se a tabela public.exercise_attempts ainda não existir. Confirme RLS habilitado, política de propriedade por auth.uid(), grants para authenticated e índices. Se já existir, compare a estrutura e corrija somente diferenças necessárias, sem apagar dados.
5. Confirme se public.exercise_attempts está exposta à Data API do Lovable Cloud. Se a configuração exigir exposição explícita, habilite-a sem abrir acesso anônimo. Usuários autenticados só podem ler e gravar suas próprias tentativas.

ETAPA 2 — EDGE FUNCTIONS
1. Publique a versão atual de supabase/functions/adaptive-exercises/index.ts como função adaptive-exercises.
2. Publique a versão atual de supabase/functions/ai-tutor/index.ts como função ai-tutor.
3. Mantenha a verificação JWT habilitada. A função ai-tutor também valida o usuário no próprio código.
4. Confirme que LOVABLE_API_KEY está disponível no ambiente de execução gerenciado pelo Lovable Cloud. Não peça chave externa.
5. Não troque o modelo nem o endpoint do gateway sem necessidade comprovada. Não altere o fallback local do frontend.

ETAPA 3 — TESTES REAIS
1. Com uma conta autenticada de teste, abra uma sessão de treino e confirme que adaptive-exercises retorna um lote válido. Simule indisponibilidade/limite de IA e confirme que o treino continua pelo fallback local.
2. Abra o Professor, envie uma pergunta curta em cada cenário disponível e confirme resposta em português, inglês acompanhado de tradução e correção estruturada quando houver erro.
3. Confirme que usuário não autenticado recebe 401 ao chamar ai-tutor e que chamadas sem JWT válido não conseguem usar as funções.
4. Salve uma tentativa de exercício e confirme que o usuário consegue consultar somente seus próprios registros.
5. Verifique logs das duas funções e erros de banco/Data API. Não declare sucesso se não executar os testes.

RELATÓRIO FINAL:
- Liste os SQL executados e os objetos já existentes que foram preservados.
- Informe a versão/implantação de cada Edge Function.
- Informe o resultado de cada teste, com erros e correções aplicadas.
- Se alguma etapa não puder ser concluída pelas permissões do Cloud, pare nessa etapa e diga exatamente qual permissão ou ação do proprietário está faltando. Não simule sucesso.
```

## Critérios para considerar a ativação concluída

- [ ] Schema base conferido no Lovable Cloud.
- [ ] Seed do currículo executado e contagens confirmadas.
- [ ] `exercise_attempts` criada/validada, com RLS e Data API configuradas.
- [ ] `adaptive-exercises` publicada e testada.
- [ ] `ai-tutor` publicada e testada.
- [ ] Fallback local confirmado quando a IA estiver indisponível.
- [ ] Testes de autenticação e isolamento de dados aprovados.
- [ ] Revisão visual em desktop e celular realizada.

## Observação sobre acesso

Projetos Lovable Cloud são gerenciados pela Lovable e podem não aparecer na lista de projetos da conta pessoal do Supabase. Não use um projeto Supabase diferente só porque ele aparece na lista. O identificador encontrado no `supabase/config.toml` deste repositório não deve ser substituído sem confirmação no painel Cloud do próprio projeto.
