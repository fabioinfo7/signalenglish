# Fase 7 — Professor de IA

## Implementação
- A rota `/professor` oferece conversas persistentes com o professor configurado no perfil.
- Cenários: conversa cotidiana, trabalho offshore, suporte de TI e gramática aplicada.
- O histórico de conversas e mensagens usa as tabelas existentes `conversations` e `messages`.
- O professor adapta a linguagem ao nível e à rotina do aluno.
- Explicações e correções são em português; exemplos e perguntas em inglês vêm acompanhados de tradução.
- O tutor faz uma pergunta ou propõe uma tarefa por vez, corrige estruturas e explica o motivo do erro.
- Correções estruturadas salvam frase original, frase corrigida, explicação e tradução.
- A Edge Function `ai-tutor` valida a sessão do usuário e chama o Lovable AI Gateway no backend. O histórico enviado é limitado às últimas 12 mensagens.
- O dashboard indica o professor como funcionalidade disponível.

## Segurança e custos
- Nenhuma chave de IA é enviada ao navegador.
- A Edge Function exige usuário autenticado e limita o tamanho do histórico e das mensagens.
- O contexto enviado contém somente perfil básico e as últimas mensagens necessárias para continuar a conversa.

## Banco de dados
Usa as tabelas existentes `conversations` e `messages`; não requer migrações.

## Implantação pendente
A fonte da Edge Function está no repositório. É necessário confirmar sua implantação no Lovable Cloud e a disponibilidade da variável gerenciada `LOVABLE_API_KEY`.

## Limitação
O professor recebe texto e não realiza avaliação acústica de pronúncia. O microfone e a análise de fala continuam nos exercícios de pronúncia e shadowing.
