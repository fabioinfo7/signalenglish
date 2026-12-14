# Fase 4 — Exercícios com foco em compreensão auditiva

## Implementação
- Componentes reutilizáveis alimentados a partir do JSON das lições: ouvir e escolher, ditado, escada de velocidade, shadowing, completar lacuna, ordenar palavras, pares mínimos, números/soletração, variação de sotaques e repetição de trecho.
- A escada de velocidade percorre 0,6×, 0,8×, 1,0× e 1,15×; só avança após a comparação da fala reconhecida com a frase-alvo.
- Pares mínimos incluem ship/sheep, live/leave, full/fool, think/sink, three/free e work/walk.
- Números e soletração cobrem números, horários, endereços IP, códigos e alfabeto fonético NATO.
- Variação de sotaques usa as vozes inglesas instaladas no navegador (en-US, en-GB, en-AU e en-IN). Se o navegador não tiver vozes regionais, a tela informa e oferece a voz padrão.
- Repetição de trecho permite editar o trecho, ajustar a velocidade e ativar repetição contínua.
- A página /treinar oferece uma sessão mista de cinco minutos, usando conteúdo de uma lição existente.
- Tentativas corretas e incorretas são registradas em exercise_attempts. Erros criam ou antecipam cartões em srs_cards.

## Banco de dados
Antes de usar o registro de tentativas, execute uma vez `supabase/exercise-attempts.sql` no SQL Editor do projeto Supabase. A tabela tem RLS por usuário e permissões restritas ao papel authenticated. Se a tabela não aparecer na API, habilite sua exposição em Supabase Dashboard > Integrations > Data API.

## Testes
Foi adicionado `src/test/exercise-utils.test.ts` para normalização de respostas, comparação, lacunas e organização de palavras. Os testes, lint e build ainda precisam ser executados no ambiente Lovable/local com as variáveis Supabase configuradas.
