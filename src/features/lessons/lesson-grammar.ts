export type GrammarExample = { en: string; pt: string; focus: string };
export type GrammarQuestion = { prompt: string; options: string[]; correctIndex: number; explanation: string };
export type LessonGrammar = {
  title: string;
  objective: string;
  explanation: string;
  formula: string;
  notes: string[];
  examples: GrammarExample[];
  questions: GrammarQuestion[];
};

const lessons: Record<string, LessonGrammar> = {
  "Hello, I'm...": {
    title: "Verbo TO BE: dizer quem você é",
    objective: "Apresentar-se, dizer de onde você é e construir frases afirmativas, negativas e perguntas.",
    explanation: "O verbo TO BE significa ser ou estar. Ele muda conforme a pessoa: I am, you are, he/she/it is, we are, they are. Em inglês, normalmente precisamos colocar o sujeito antes do verbo. Não diga apenas “am Brazilian”: diga “I am Brazilian”.",
    formula: "Afirmativa: sujeito + am/is/are + complemento.\nNegativa: sujeito + am/is/are + not + complemento.\nPergunta: am/is/are + sujeito + complemento?",
    notes: ["I am = I'm; you are = you're; he is = he's. As contrações são muito comuns na conversa.", "Para negar, acrescente not: I'm not tired. / She isn't here.", "Para perguntar com TO BE, inverta o verbo e o sujeito: Are you ready? Não use do/does nessa estrutura."],
    examples: [
      { en: "I'm from Brazil.", pt: "Eu sou do Brasil.", focus: "I + am (I'm) + origem." },
      { en: "She isn't a technician.", pt: "Ela não é técnica.", focus: "is + not = isn't." },
      { en: "Are you offshore?", pt: "Você está embarcado?", focus: "Are vem antes de you." },
      { en: "Where are you from?", pt: "De onde você é?", focus: "Where + are + sujeito." }
    ],
    questions: [
      { prompt: "Complete: “They ___ from Brazil.”", options: ["is", "are", "am"], correctIndex: 1, explanation: "Com they usamos are: They are from Brazil." },
      { prompt: "Qual é a forma negativa de “I am tired”?", options: ["I don't am tired.", "I not tired.", "I'm not tired."], correctIndex: 2, explanation: "TO BE recebe not diretamente: I'm not tired." },
      { prompt: "Como perguntar “Você está pronto?”", options: ["Do you are ready?", "Are you ready?", "You are ready?"], correctIndex: 1, explanation: "Em perguntas com TO BE, invertemos: Are + you + ready?" }
    ]
  },
  "Numbers and phone numbers": {
    title: "Perguntas com WHAT, HOW e números",
    objective: "Perguntar e responder informações pessoais, horários, quantidades e números.",
    explanation: "WHAT pergunta “o quê/qual”; HOW pergunta “como” e aparece em expressões como how old (idade), how much (preço/quantidade incontável) e how many (quantidade contável). O formato da pergunta depende do verbo: com TO BE, ele vem antes do sujeito; com outros verbos no presente, normalmente usamos DO.",
    formula: "What + is + seu/sua + ...?\nHow old + are + you?\nHow much + is + it?\nDo + sujeito + verbo + ...?",
    notes: ["What is your phone number? = Qual é seu telefone? (TO BE).", "How old are you? = Quantos anos você tem? Em inglês, a estrutura usa “ser/estar”, não “ter”.", "How many é usado com coisas contáveis; how much, com preço ou coisas não contáveis."],
    examples: [
      { en: "What time is it?", pt: "Que horas são?", focus: "What + time + is + it." },
      { en: "How old are you?", pt: "Quantos anos você tem?", focus: "How old + are + you." },
      { en: "How many tickets do you need?", pt: "Quantos chamados/tíquetes você precisa?", focus: "How many + substantivo + do + sujeito + verbo." },
      { en: "What does this number mean?", pt: "O que este número significa?", focus: "Does para he/she/it; o verbo principal fica na forma base." }
    ],
    questions: [
      { prompt: "Como perguntar “Que horas são?”", options: ["What time is it?", "How time it is?", "Do what time it?"], correctIndex: 0, explanation: "A expressão natural é What time is it?" },
      { prompt: "Complete: “How many computers ___ you need?”", options: ["are", "does", "do"], correctIndex: 2, explanation: "Com you e o verbo need, usamos DO." },
      { prompt: "Qual pergunta pede o preço?", options: ["How old is it?", "How much is it?", "How many is it?"], correctIndex: 1, explanation: "How much is it? pergunta quanto custa." }
    ]
  },
  "I need help": {
    title: "CAN, CAN'T e pedidos educados",
    objective: "Pedir ajuda, falar sobre capacidade e construir perguntas e negativas com CAN.",
    explanation: "CAN é um verbo auxiliar modal. Ele pode indicar capacidade, possibilidade ou pedido. Depois de CAN, o próximo verbo fica na forma base, sem to e sem -s. Para negar, usamos cannot ou can't. Para perguntar, CAN vai para o início.",
    formula: "Afirmativa: sujeito + can + verbo base.\nNegativa: sujeito + can't + verbo base.\nPergunta: Can + sujeito + verbo base?",
    notes: ["Não diga “I can to help” nem “she can helps”. O correto é “I can help” e “she can help”.", "Can you help me? é direto; Could you help me? soa mais gentil.", "DON'T é usado com verbos comuns no presente; CAN'T é a negativa de CAN."],
    examples: [
      { en: "I can help you.", pt: "Eu posso ajudar você.", focus: "can + help (forma base)." },
      { en: "I can't understand.", pt: "Eu não consigo entender.", focus: "can't + understand." },
      { en: "Can you repeat, please?", pt: "Você pode repetir, por favor?", focus: "Can inicia a pergunta." },
      { en: "Could you speak slowly?", pt: "Você poderia falar devagar?", focus: "Could deixa o pedido mais educado." }
    ],
    questions: [
      { prompt: "Escolha a frase correta.", options: ["She can helps me.", "She can to help me.", "She can help me."], correctIndex: 2, explanation: "Depois de can, usamos o verbo na forma base: help." },
      { prompt: "Como dizer “Eu não posso ir”?", options: ["I don't can go.", "I can't go.", "I can't to go."], correctIndex: 1, explanation: "A negativa de can é can't; não usamos don't junto." },
      { prompt: "Qual pedido soa mais educado?", options: ["Could you repeat that?", "You repeat that.", "Do you can repeat?"], correctIndex: 0, explanation: "Could you...? é uma forma educada de pedir algo." }
    ]
  },
  "At the hotel and airport": {
    title: "THERE IS, THERE ARE e preposições de lugar",
    objective: "Dizer onde as coisas estão e perguntar por locais em hotéis e aeroportos.",
    explanation: "THERE IS significa “há/existe” para uma coisa; THERE ARE para mais de uma. Para localizar, usamos preposições como in (dentro/em), on (sobre/em uma superfície), at (ponto/local) e next to (ao lado).",
    formula: "There is + singular. / There are + plural.\nIs there + singular ...? / Are there + plural ...?\nWhere + is/are + coisa?",
    notes: ["There isn't a taxi here. / There aren't any rooms available.", "IN costuma indicar dentro de um espaço; ON, sobre uma superfície; AT, um ponto ou local específico.", "Não confunda “Where is the gate?” (Onde fica o portão?) com “Where are the gates?” (Onde ficam os portões?)."],
    examples: [
      { en: "There is a taxi outside.", pt: "Há um táxi lá fora.", focus: "There is + singular." },
      { en: "There are two elevators.", pt: "Há dois elevadores.", focus: "There are + plural." },
      { en: "Is there a restaurant in the hotel?", pt: "Há um restaurante no hotel?", focus: "Is there inicia a pergunta." },
      { en: "The gate is next to the café.", pt: "O portão fica ao lado do café.", focus: "next to = ao lado de." }
    ],
    questions: [
      { prompt: "Complete: “There ___ three bags.”", options: ["is", "are", "am"], correctIndex: 1, explanation: "Three bags está no plural, então usamos there are." },
      { prompt: "Como perguntar “Há um banheiro aqui?”", options: ["Is there a bathroom here?", "There is a bathroom here?", "Does there a bathroom?"], correctIndex: 0, explanation: "Para perguntar com there is, invertemos: Is there...?" },
      { prompt: "“The key is ___ the table” (sobre a mesa).", options: ["in", "at", "on"], correctIndex: 2, explanation: "ON indica contato com uma superfície: on the table." }
    ]
  },
  "My role on board": {
    title: "PRESENT SIMPLE: verbos e rotina de trabalho",
    objective: "Falar sobre sua função, tarefas habituais e rotina profissional.",
    explanation: "O PRESENT SIMPLE descreve hábitos, rotinas e fatos. Use a forma base com I/you/we/they. Com he/she/it, normalmente acrescentamos -s ou -es. Para perguntas e negativas, usamos DO ou DOES; quando DOES aparece, o verbo principal volta à forma base.",
    formula: "Afirmativa: I/you/we/they + verbo. He/she/it + verbo-s.\nNegativa: don't/doesn't + verbo base.\nPergunta: Do/Does + sujeito + verbo base?",
    notes: ["I work offshore. / He works offshore.", "I don't work at night. / She doesn't work at night.", "Does he work here? (não: Does he works here?)", "O -s aparece no verbo afirmativo com he/she/it, mas não depois de does/doesn't."],
    examples: [
      { en: "I work in IT.", pt: "Eu trabalho em TI.", focus: "I + work." },
      { en: "She checks the network.", pt: "Ela verifica a rede.", focus: "She + checks (-s)." },
      { en: "He doesn't repair computers.", pt: "Ele não conserta computadores.", focus: "doesn't + repair (forma base)." },
      { en: "Do you work offshore?", pt: "Você trabalha embarcado?", focus: "Do + you + work." }
    ],
    questions: [
      { prompt: "Complete: “My supervisor ___ the system every day.”", options: ["check", "checks", "checking"], correctIndex: 1, explanation: "My supervisor = he/she; no afirmativo, acrescentamos -s: checks." },
      { prompt: "Escolha a negativa correta de “He works here.”", options: ["He don't work here.", "He doesn't works here.", "He doesn't work here."], correctIndex: 2, explanation: "Doesn't já marca a terceira pessoa; work fica sem -s." },
      { prompt: "Como perguntar “Ela trabalha à noite?”", options: ["Does she work at night?", "Do she works at night?", "Is she work at night?"], correctIndex: 0, explanation: "Com she no presente simples, usamos Does + sujeito + verbo base." }
    ]
  },
  "My daily routine": {
    title: "Frequência e preposições de tempo",
    objective: "Descrever sua rotina e dizer quando você faz cada atividade.",
    explanation: "O PRESENT SIMPLE é usado para rotinas. Palavras como always (sempre), usually (geralmente), sometimes (às vezes) e never (nunca) indicam frequência. Em geral, vêm antes do verbo principal, mas depois do TO BE. Para tempo, usamos AT para horas, ON para dias e IN para meses, anos e períodos do dia.",
    formula: "Sujeito + frequência + verbo + complemento.\nCom TO BE: sujeito + am/is/are + frequência.\nAT + hora | ON + dia/data | IN + mês/ano/período.",
    notes: ["I usually start at 7 a.m. (usually antes do verbo start).", "I'm always busy in the morning. (always depois de am).", "At 7 o'clock; on Monday; in July; in the morning.", "Atenção: dizemos at night, mas in the morning/afternoon/evening."],
    examples: [
      { en: "I usually wake up at six.", pt: "Geralmente acordo às seis.", focus: "usually + verbo; at + hora." },
      { en: "We work on Mondays.", pt: "Trabalhamos às segundas-feiras.", focus: "on + dia." },
      { en: "She is never late.", pt: "Ela nunca se atrasa.", focus: "never depois do TO BE." },
      { en: "I study English in the evening.", pt: "Estudo inglês à noite (no período da noite).", focus: "in the evening." }
    ],
    questions: [
      { prompt: "Complete: “I start work ___ 8 a.m.”", options: ["in", "on", "at"], correctIndex: 2, explanation: "AT é usado para horários específicos." },
      { prompt: "Onde fica usually em “I ___ check emails”?", options: ["usually check", "check usually always", "am usually check"], correctIndex: 0, explanation: "Com verbo principal, usually normalmente vem antes dele." },
      { prompt: "Complete: “The meeting is ___ Friday.”", options: ["at", "on", "in"], correctIndex: 1, explanation: "ON é usado com dias da semana." }
    ]
  },
  "Computer and hardware": {
    title: "ARTIGOS, THIS/THAT e HAVE",
    objective: "Identificar equipamentos e explicar o que você tem ou está vendo.",
    explanation: "A/AN significam um/uma e aparecem antes de substantivos contáveis no singular. Use A antes de som consonantal (a computer) e AN antes de som vocálico (an email). THE indica algo específico ou conhecido. THIS é este/esta (perto), THAT é aquele/aquela (mais distante). HAVE significa ter; com he/she/it usamos HAS.",
    formula: "a + som consonantal | an + som vocálico | the + algo específico.\nThis/That + singular; These/Those + plural.\nI/you/we/they have; he/she/it has.",
    notes: ["A escolha entre a e an depende do som, não apenas da letra: an hour (h não pronunciado).", "THIS/THAT são singulares; THESE/THOSE são plurais.", "Em perguntas com have como verbo principal, use do/does: Do you have a laptop? Does she have a laptop?"],
    examples: [
      { en: "I have a laptop.", pt: "Eu tenho um notebook.", focus: "a + substantivo singular." },
      { en: "She has an old computer.", pt: "Ela tem um computador antigo.", focus: "has com she; an antes de som vocálico." },
      { en: "This cable is damaged.", pt: "Este cabo está danificado.", focus: "this = perto, singular." },
      { en: "Do you have the ticket?", pt: "Você tem o chamado?", focus: "Do + you + have." }
    ],
    questions: [
      { prompt: "Complete: “I need ___ adapter.”", options: ["a", "an", "the"], correctIndex: 1, explanation: "Adapter começa com som vocálico: an adapter." },
      { prompt: "Complete: “She ___ two monitors.”", options: ["have", "has", "haves"], correctIndex: 1, explanation: "Com she, usamos has." },
      { prompt: "Como dizer “Estes cabos”?", options: ["This cables", "That cables", "These cables"], correctIndex: 2, explanation: "These é o plural de this e indica coisas próximas." }
    ]
  },
  "Network and connection": {
    title: "PRESENT CONTINUOUS: o que está acontecendo agora",
    objective: "Descrever problemas e ações que estão acontecendo neste momento.",
    explanation: "O PRESENT CONTINUOUS descreve algo acontecendo agora ou temporariamente. Ele é formado pelo verbo TO BE + verbo com -ing. O TO BE muda conforme o sujeito; o verbo principal recebe -ing. A negativa coloca not depois do TO BE e a pergunta começa com am/is/are.",
    formula: "Afirmativa: sujeito + am/is/are + verbo-ing.\nNegativa: sujeito + am/is/are + not + verbo-ing.\nPergunta: Am/Is/Are + sujeito + verbo-ing?",
    notes: ["I am checking the connection. = Estou verificando a conexão.", "The server isn't responding. = O servidor não está respondendo.", "Are you using the network? = Você está usando a rede?", "Não use do/does junto com o present continuous."],
    examples: [
      { en: "The network is working.", pt: "A rede está funcionando.", focus: "is + working." },
      { en: "The server isn't responding.", pt: "O servidor não está respondendo.", focus: "isn't + responding." },
      { en: "Are you checking the cable?", pt: "Você está verificando o cabo?", focus: "Are + you + checking." },
      { en: "I'm restarting the router now.", pt: "Estou reiniciando o roteador agora.", focus: "am + restarting." }
    ],
    questions: [
      { prompt: "Complete: “They ___ testing the network.”", options: ["is", "are", "do"], correctIndex: 1, explanation: "Com they, usamos are: They are testing." },
      { prompt: "Qual é a negativa correta?", options: ["The server doesn't responding.", "The server not responding.", "The server isn't responding."], correctIndex: 2, explanation: "No present continuous, a negativa é TO BE + not + verbo-ing." },
      { prompt: "Como perguntar “Você está trabalhando?”", options: ["Are you working?", "Do you working?", "You are work?"], correctIndex: 0, explanation: "Inverta o TO BE e mantenha o verbo com -ing." }
    ]
  },
  "Computer won't turn on": {
    title: "Como descrever falhas: DOESN'T, ISN'T e WON'T",
    objective: "Descrever um equipamento que não funciona, fazer perguntas de diagnóstico e diferenciar negativas comuns.",
    explanation: "Para dizer que um computador não liga, você pode usar “The computer doesn't turn on” (o computador não liga) ou, muito naturalmente ao relatar uma falha, “The computer won't turn on” (o computador não quer/não consegue ligar). DOESN'T é o auxiliar de negativa no PRESENT SIMPLE com he/she/it; depois dele, o verbo fica na forma base. WON'T é a negativa de WILL e, nesse contexto, expressa que o equipamento não responde à tentativa. Para descrever uma ação acontecendo agora, use TO BE + verbo-ing: “The screen isn't working”.",
    formula: "PRESENT SIMPLE: It doesn't + verbo base. / Does + it + verbo base?\nWILL: It won't + verbo base. / Will + it + verbo base?\nPRESENT CONTINUOUS: It isn't + verbo-ing. / Is + it + verbo-ing?",
    notes: [
      "Não diga “It doesn't turns on”: depois de doesn't, use turn sem -s.",
      "“Doesn't turn on” descreve o problema; “won't turn on” é muito comum para relatar que o aparelho não liga apesar das tentativas.",
      "“The screen isn't working” usa TO BE + -ing para uma falha acontecendo agora.",
      "Pergunte “Does the computer turn on?”; não use “Is the computer turn on?”. Para perguntar se está funcionando agora: “Is the computer working?”."
    ],
    examples: [
      { en: "The computer doesn't turn on.", pt: "O computador não liga.", focus: "doesn't + turn (verbo base)." },
      { en: "The computer won't turn on.", pt: "O computador não quer/não consegue ligar.", focus: "won't = will not + verbo base." },
      { en: "The screen isn't working.", pt: "A tela não está funcionando.", focus: "isn't + working (-ing)." },
      { en: "Does the power light turn on?", pt: "A luz de energia acende?", focus: "Does + sujeito + verbo base." }
    ],
    questions: [
      { prompt: "Complete: “The computer ___ turn on.” (O computador não liga.)", options: ["doesn't", "don't", "isn't"], correctIndex: 0, explanation: "Computer equivale a it; no PRESENT SIMPLE usamos doesn't + verbo base: doesn't turn." },
      { prompt: "Qual pergunta está correta para verificar se o computador liga?", options: ["Is the computer turn on?", "Does the computer turn on?", "Do the computer turns on?"], correctIndex: 1, explanation: "Com o verbo principal turn no PRESENT SIMPLE, usamos Does + sujeito + verbo base." },
      { prompt: "Como dizer “A tela não está funcionando agora”?", options: ["The screen doesn't working.", "The screen isn't working.", "The screen not works."], correctIndex: 1, explanation: "Para uma ação/situação em andamento, usamos isn't + verbo-ing." }
    ]
  },
  "Login and slow system": {
    title: "PRESENT SIMPLE x PRESENT CONTINUOUS",
    objective: "Diferenciar hábitos de situações que estão acontecendo agora.",
    explanation: "Use PRESENT SIMPLE para rotina, hábito ou fato: “The system usually works”. Use PRESENT CONTINUOUS para uma situação em andamento ou temporária: “The system is working now”. Palavras como usually/every day apontam para rotina; now/at the moment apontam para agora.",
    formula: "Rotina: sujeito + verbo (do/does em pergunta e negativa).\nAgora: sujeito + am/is/are + verbo-ing.",
    notes: ["I check the system every day. = hábito.", "I'm checking the system now. = ação em andamento.", "The system doesn't respond every morning. (simple).", "The system isn't responding right now. (continuous)."],
    examples: [
      { en: "I usually check the logs.", pt: "Geralmente verifico os registros.", focus: "usually = rotina." },
      { en: "I'm checking the logs now.", pt: "Estou verificando os registros agora.", focus: "now = ação em andamento." },
      { en: "Does the system restart automatically?", pt: "O sistema reinicia automaticamente?", focus: "Does + sujeito + verbo base." },
      { en: "Is the system restarting?", pt: "O sistema está reiniciando?", focus: "Is + sujeito + verbo-ing." }
    ],
    questions: [
      { prompt: "Qual frase descreve uma rotina?", options: ["I'm checking it now.", "I check it every day.", "I am check every day."], correctIndex: 1, explanation: "Every day indica hábito: present simple." },
      { prompt: "Complete: “The system ___ responding at the moment.”", options: ["doesn't", "isn't", "don't"], correctIndex: 1, explanation: "At the moment indica ação atual: isn't responding." },
      { prompt: "Como perguntar se o sistema funciona normalmente?", options: ["Does the system work?", "Is the system work?", "Do the system works?"], correctIndex: 0, explanation: "Pergunta de rotina/fato: Does + the system + work." }
    ]
  },
  "Open a support ticket": {
    title: "PASSADO SIMPLES e auxiliar DID",
    objective: "Relatar o que aconteceu e perguntar sobre uma falha passada.",
    explanation: "O PAST SIMPLE fala de ações concluídas no passado. Verbos regulares geralmente recebem -ed (worked); irregulares mudam (go → went, have → had). Em perguntas e negativas, usamos DID/DIDN'T e o verbo principal volta à forma base.",
    formula: "Afirmativa: sujeito + verbo no passado.\nNegativa: sujeito + didn't + verbo base.\nPergunta: Did + sujeito + verbo base?",
    notes: ["I restarted the computer. (afirmativa no passado).", "I didn't restart the computer. (não: didn't restarted).", "Did you call support? (não: Did you called?).", "Was/were são passado do TO BE e não usam did: Were you there?"],
    examples: [
      { en: "I opened a ticket yesterday.", pt: "Abri um chamado ontem.", focus: "opened = open + ed." },
      { en: "The server went offline.", pt: "O servidor ficou offline.", focus: "went é o passado irregular de go." },
      { en: "We didn't receive the email.", pt: "Não recebemos o e-mail.", focus: "didn't + receive (forma base)." },
      { en: "Did you restart the router?", pt: "Você reiniciou o roteador?", focus: "Did + you + restart." }
    ],
    questions: [
      { prompt: "Complete: “Did you ___ the ticket?”", options: ["opened", "open", "opens"], correctIndex: 1, explanation: "Depois de did, o verbo fica na forma base: open." },
      { prompt: "Qual é a negativa correta de “She called me”?", options: ["She didn't called me.", "She doesn't called me.", "She didn't call me."], correctIndex: 2, explanation: "Didn't já marca o passado; call fica na forma base." },
      { prompt: "Qual é o passado de “go”?", options: ["goed", "went", "gone"], correctIndex: 1, explanation: "Went é o past simple de go." }
    ]
  },
  "Ticket status and handover": {
    title: "PASSADO, WAS/WERE e atualização de status",
    objective: "Explicar o estado anterior de um chamado e o que já foi feito.",
    explanation: "WAS é usado com I/he/she/it; WERE com you/we/they. Eles são o passado do TO BE. Para descrever ações concluídas, use o passado simples. Para falar do resultado atual de uma ação passada, você também pode encontrar o present perfect (have/has + particípio), muito usado em atualizações: “I've sent the report”.",
    formula: "Estado passado: sujeito + was/were + complemento.\nAção concluída: sujeito + verbo no passado.\nResultado atual: have/has + particípio.",
    notes: ["The ticket was open. = O chamado estava aberto.", "The users were offline. = Os usuários estavam offline.", "I sent the report yesterday. (tempo passado definido).", "I've sent the report. (o envio importa agora)."],
    examples: [
      { en: "The ticket was pending.", pt: "O chamado estava pendente.", focus: "was + estado no passado." },
      { en: "We were on another call.", pt: "Estávamos em outra ligação.", focus: "were com we." },
      { en: "I sent the update yesterday.", pt: "Enviei a atualização ontem.", focus: "past simple + yesterday." },
      { en: "I've sent the update.", pt: "Já enviei a atualização.", focus: "have + sent (particípio)." }
    ],
    questions: [
      { prompt: "Complete: “They ___ offline yesterday.”", options: ["was", "were", "did"], correctIndex: 1, explanation: "Com they, o passado de TO BE é were." },
      { prompt: "Escolha a frase correta.", options: ["The ticket was closed.", "The ticket were closed.", "The ticket did closed."], correctIndex: 0, explanation: "Ticket é singular: was closed." },
      { prompt: "Complete: “I have ___ the report.”", options: ["send", "sending", "sent"], correctIndex: 2, explanation: "Depois de have usamos o particípio: sent." }
    ]
  },
  "Basic troubleshooting steps": {
    title: "IMPERATIVOS, SHOULD, MUST e HAVE TO",
    objective: "Dar instruções, recomendar ações e explicar obrigações.",
    explanation: "O imperativo usa o verbo na forma base para dar instruções: Restart the computer. SHOULD recomenda algo (“deveria”). MUST indica obrigação forte; HAVE TO também expressa necessidade/obrigação. Depois de should e must, use o verbo base, sem to. Depois de have to, o to faz parte da estrutura.",
    formula: "Instrução: verbo base + complemento.\nRecomendação: sujeito + should + verbo base.\nObrigação: sujeito + must/have to + verbo base.",
    notes: ["Don't restart the server. = Não reinicie o servidor. (imperativo negativo).", "You should check the cable. = Você deveria verificar o cabo.", "You must wear a helmet. = Você deve usar capacete.", "I have to restart the router. / She has to restart the router."],
    examples: [
      { en: "Check the power cable.", pt: "Verifique o cabo de energia.", focus: "imperativo: verbo direto." },
      { en: "You should restart the router.", pt: "Você deveria reiniciar o roteador.", focus: "should + verbo base." },
      { en: "You must wear safety equipment.", pt: "Você deve usar equipamento de segurança.", focus: "must + verbo base." },
      { en: "She has to open a ticket.", pt: "Ela precisa abrir um chamado.", focus: "has to com she." }
    ],
    questions: [
      { prompt: "Complete: “You should ___ the cable.”", options: ["checks", "checking", "check"], correctIndex: 2, explanation: "Depois de should, usamos a forma base: check." },
      { prompt: "Como dar a instrução “Não desligue o computador”?", options: ["Not turn off the computer.", "Don't turn off the computer.", "Doesn't turn off the computer."], correctIndex: 1, explanation: "Imperativo negativo: Don't + verbo base." },
      { prompt: "Complete: “He ___ to wear a helmet.”", options: ["have", "has", "musts"], correctIndex: 1, explanation: "Com he, a estrutura é has to." }
    ]
  },
  "Guide a user step by step": {
    title: "PEDIDOS, PREPOSIÇÕES e conectores",
    objective: "Orientar alguém com clareza e educação, indicando sequência e localização.",
    explanation: "Para orientar, combine imperativos (Click here), pedidos educados (Could you click here?) e conectores de sequência (first, then, after that, finally). Preposições ajudam a localizar: on the screen, in the menu, at the top, next to the button. FOR indica finalidade/destinatário em vários contextos; TO pode indicar direção ou o destinatário de uma ação.",
    formula: "First, + instrução. Then, + instrução. Finally, + instrução.\nCould you + verbo base...?\nTO + destino/direção | FOR + finalidade/beneficiário.",
    notes: ["Click on the button. = Clique no botão. (on indica a superfície/interface).", "Go to Settings. = Vá para Configurações. (to indica direção).", "This tool is for new users. = Esta ferramenta é para novos usuários. (for indica finalidade/destinatário).", "Send the file to me. = Envie o arquivo para mim. (to indica destinatário)."],
    examples: [
      { en: "First, open the settings.", pt: "Primeiro, abra as configurações.", focus: "first organiza a sequência." },
      { en: "Then, click on the network tab.", pt: "Depois, clique na aba de rede.", focus: "then + on the tab." },
      { en: "Could you send the file to me?", pt: "Você poderia me enviar o arquivo?", focus: "Could you + verbo base; to me = destinatário." },
      { en: "This guide is for new users.", pt: "Este guia é para novos usuários.", focus: "for indica para quem/qual finalidade." }
    ],
    questions: [
      { prompt: "Complete: “Go ___ the main menu.”", options: ["for", "to", "at"], correctIndex: 1, explanation: "TO indica direção/destino: go to the menu." },
      { prompt: "Complete: “This instruction is ___ the technician.”", options: ["for", "to", "on"], correctIndex: 0, explanation: "FOR indica para quem a instrução é destinada." },
      { prompt: "Qual é o pedido educado correto?", options: ["Could you to open the menu?", "Could you open the menu?", "Do you could open the menu?"], correctIndex: 1, explanation: "Depois de could, o verbo vem na forma base, sem to." }
    ]
  },
  "Call remote support": {
    title: "FUTURO com WILL e GOING TO",
    objective: "Falar sobre planos, decisões, promessas e ações futuras.",
    explanation: "WILL é usado para decisões tomadas na hora, promessas e previsões. GOING TO costuma indicar planos já decididos ou algo que parece prestes a acontecer. Em ambos, o verbo principal fica na forma base. A pergunta com will começa por Will; com going to, o TO BE vai para o início.",
    formula: "WILL: sujeito + will + verbo base.\nNegativa: won't + verbo base. Pergunta: Will + sujeito + verbo base?\nGOING TO: sujeito + am/is/are + going to + verbo base.",
    notes: ["I'll call support. = Vou ligar para o suporte (decisão/promessa).", "I'm going to restart the server. = Vou reiniciar o servidor (plano).", "Will you send the report? = Você enviará o relatório?", "She isn't going to travel. = Ela não vai viajar."],
    examples: [
      { en: "I'll call you later.", pt: "Vou ligar para você mais tarde.", focus: "will + call." },
      { en: "We won't close the ticket yet.", pt: "Ainda não fecharemos o chamado.", focus: "won't + close." },
      { en: "Are you going to restart the router?", pt: "Você vai reiniciar o roteador?", focus: "Are + sujeito + going to + verbo." },
      { en: "They're going to check the network.", pt: "Eles vão verificar a rede.", focus: "are going to + check." }
    ],
    questions: [
      { prompt: "Complete: “I think it ___ rain tomorrow.”", options: ["will", "am", "do"], correctIndex: 0, explanation: "WILL é comum em previsões: it will rain." },
      { prompt: "Como dizer “Nós não vamos sair” com going to?", options: ["We don't going to leave.", "We aren't going to leave.", "We not will leave."], correctIndex: 1, explanation: "A negativa é feita no TO BE: aren't going to." },
      { prompt: "Escolha a pergunta correta com WILL.", options: ["Will you call me?", "Do you will call me?", "Will call you me?"], correctIndex: 0, explanation: "Will + sujeito + verbo base." }
    ]
  },
  "Spell names and technical details": {
    title: "TO, FOR, WITH, BY e perguntas úteis",
    objective: "Explicar finalidade, destinatário, ferramenta e modo de fazer algo.",
    explanation: "Preposições nem sempre têm tradução fixa. TO frequentemente indica direção ou destinatário; FOR indica finalidade, benefício ou duração; WITH indica companhia ou ferramenta; BY indica meio, autoria ou prazo limite. Aprenda a relação que cada uma expressa dentro da frase, em vez de traduzir palavra por palavra.",
    formula: "TO = destino/destinatário.\nFOR = finalidade/beneficiário/duração.\nWITH = junto com/ferramenta.\nBY = por meio de/feito por/até determinado prazo.",
    notes: ["Send it to me. (destinatário) / This is for me. (beneficiário).", "I work with a laptop. (ferramenta) / I work with John. (companhia).", "Contact me by email. (meio) / Finish it by Friday. (prazo limite).", "Em perguntas, use What/Where/When/Who/Why/How e a estrutura auxiliar adequada: What do you need? / Who is calling?"],
    examples: [
      { en: "Please send the details to me.", pt: "Por favor, envie os detalhes para mim.", focus: "to = destinatário." },
      { en: "This cable is for the monitor.", pt: "Este cabo é para o monitor.", focus: "for = finalidade." },
      { en: "I opened the case with a screwdriver.", pt: "Abri a caixa com uma chave de fenda.", focus: "with = ferramenta." },
      { en: "Please reply by email by Friday.", pt: "Por favor, responda por e-mail até sexta-feira.", focus: "by email = meio; by Friday = prazo." }
    ],
    questions: [
      { prompt: "Complete: “I sent the password ___ the technician.”", options: ["for", "to", "with"], correctIndex: 1, explanation: "TO indica o destinatário: send something to someone." },
      { prompt: "Complete: “This software is ___ the team.”", options: ["for", "to", "by"], correctIndex: 0, explanation: "FOR indica quem será beneficiado/quem usará." },
      { prompt: "“I opened it ___ a key” (usei uma chave).", options: ["to", "for", "with"], correctIndex: 2, explanation: "WITH indica a ferramenta utilizada." }
    ]
  }
};

const fallback: LessonGrammar = {
  title: "Como montar uma frase em inglês",
  objective: "Entender a ordem básica das palavras e identificar sujeito, verbo e complemento.",
  explanation: "Em inglês, a ordem mais comum é sujeito + verbo + complemento. Diferentemente do português, o sujeito normalmente não pode ser omitido. Primeiro identifique quem faz a ação, depois escolha o verbo e complete a ideia.",
  formula: "SUJEITO + VERBO + COMPLEMENTO\nI + need + help.\nShe + works + here.",
  notes: ["I, you, he, she, it, we e they são pronomes sujeitos.", "O verbo muda em algumas estruturas: he works, mas I work.", "Para perguntas e negativas, o inglês frequentemente usa auxiliares como do, does, did, will e can."],
  examples: [
    { en: "I need help.", pt: "Eu preciso de ajuda.", focus: "I = sujeito; need = verbo; help = complemento." },
    { en: "She works here.", pt: "Ela trabalha aqui.", focus: "She = sujeito; works = verbo." },
    { en: "Do you need help?", pt: "Você precisa de ajuda?", focus: "Do é o auxiliar que forma a pergunta." }
  ],
  questions: [
    { prompt: "Qual é a ordem básica mais comum?", options: ["Verbo + complemento + sujeito", "Sujeito + verbo + complemento", "Complemento + sujeito + verbo"], correctIndex: 1, explanation: "A estrutura mais comum é sujeito + verbo + complemento." },
    { prompt: "Qual frase está correta?", options: ["Need I help.", "I need help.", "I help need."], correctIndex: 1, explanation: "O sujeito I vem antes do verbo need." },
    { prompt: "Qual palavra inicia a pergunta “___ you work here?”", options: ["Do", "Does", "Are"], correctIndex: 0, explanation: "Com you e o verbo work no presente simples, usamos do." }
  ]
};

export function getLessonGrammar(title: string): LessonGrammar {
  return lessons[title] ?? fallback;
}
