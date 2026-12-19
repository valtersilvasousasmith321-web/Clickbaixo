// Horóscopo diário do Clickbaixo.
//
// Sem API externa de propósito: nenhuma chave, nenhum limite de uso,
// nenhum serviço de terceiro que pode cair ou mudar de preço. O texto do
// dia é gerado sozinho, de forma determinística — a mesma data e o mesmo
// signo sempre dão o mesmo resultado (todo mundo que visitar no mesmo dia
// vê o mesmo texto), e o texto muda sozinho à meia-noite porque a "semente"
// do sorteio inclui a data de hoje. Não precisa de ninguém mexer em nada
// pra atualizar — atualiza todo santo dia sozinho.

export interface ZodiacSign {
  slug: string;
  name: string;
  symbol: string;
  element: "Fogo" | "Terra" | "Ar" | "Água";
  dateRangeLabel: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}

export const ZODIAC_SIGNS: ZodiacSign[] = [
  { slug: "aries", name: "Áries", symbol: "♈", element: "Fogo", dateRangeLabel: "21/03 a 19/04", startMonth: 3, startDay: 21, endMonth: 4, endDay: 19 },
  { slug: "touro", name: "Touro", symbol: "♉", element: "Terra", dateRangeLabel: "20/04 a 20/05", startMonth: 4, startDay: 20, endMonth: 5, endDay: 20 },
  { slug: "gemeos", name: "Gêmeos", symbol: "♊", element: "Ar", dateRangeLabel: "21/05 a 20/06", startMonth: 5, startDay: 21, endMonth: 6, endDay: 20 },
  { slug: "cancer", name: "Câncer", symbol: "♋", element: "Água", dateRangeLabel: "21/06 a 22/07", startMonth: 6, startDay: 21, endMonth: 7, endDay: 22 },
  { slug: "leao", name: "Leão", symbol: "♌", element: "Fogo", dateRangeLabel: "23/07 a 22/08", startMonth: 7, startDay: 23, endMonth: 8, endDay: 22 },
  { slug: "virgem", name: "Virgem", symbol: "♍", element: "Terra", dateRangeLabel: "23/08 a 22/09", startMonth: 8, startDay: 23, endMonth: 9, endDay: 22 },
  { slug: "libra", name: "Libra", symbol: "♎", element: "Ar", dateRangeLabel: "23/09 a 22/10", startMonth: 9, startDay: 23, endMonth: 10, endDay: 22 },
  { slug: "escorpiao", name: "Escorpião", symbol: "♏", element: "Água", dateRangeLabel: "23/10 a 21/11", startMonth: 10, startDay: 23, endMonth: 11, endDay: 21 },
  { slug: "sagitario", name: "Sagitário", symbol: "♐", element: "Fogo", dateRangeLabel: "22/11 a 21/12", startMonth: 11, startDay: 22, endMonth: 12, endDay: 21 },
  { slug: "capricornio", name: "Capricórnio", symbol: "♑", element: "Terra", dateRangeLabel: "22/12 a 19/01", startMonth: 12, startDay: 22, endMonth: 1, endDay: 19 },
  { slug: "aquario", name: "Aquário", symbol: "♒", element: "Ar", dateRangeLabel: "20/01 a 18/02", startMonth: 1, startDay: 20, endMonth: 2, endDay: 18 },
  { slug: "peixes", name: "Peixes", symbol: "♓", element: "Água", dateRangeLabel: "19/02 a 20/03", startMonth: 2, startDay: 19, endMonth: 3, endDay: 20 },
];

export function getZodiacSign(slug: string): ZodiacSign | undefined {
  return ZODIAC_SIGNS.find((s) => s.slug === slug);
}

// Signo de quem nasceu num dia/mês específico — usado na calculadora "qual
// é o meu signo" dentro da página.
export function getZodiacSignByBirthday(month: number, day: number): ZodiacSign {
  const sign = ZODIAC_SIGNS.find((s) => {
    if (s.startMonth <= s.endMonth) {
      return (
        (month === s.startMonth && day >= s.startDay) ||
        (month === s.endMonth && day <= s.endDay) ||
        (month > s.startMonth && month < s.endMonth)
      );
    }
    // Capricórnio cruza o ano (22/12 a 19/01).
    return (
      (month === s.startMonth && day >= s.startDay) ||
      (month === s.endMonth && day <= s.endDay)
    );
  });
  // Nunca deveria cair aqui (os 12 signos cobrem o ano inteiro), mas o
  // TypeScript não sabe disso — Capricórnio como fallback seguro.
  return sign ?? ZODIAC_SIGNS[9];
}

// ---- Perfil fixo de cada signo ("Sobre esse signo") ----
//
// Diferente do horóscopo do dia/semana/mês (que muda sozinho), isso aqui é
// conteúdo fixo sobre a personalidade do signo em si — o tipo de bloco que
// todo site de astrologia traz ("personalidade de Touro", "pontos fortes
// de Touro") e que também ajuda bastante o Google a indexar por esses
// termos, já que não muda com a data.

export interface SignProfile {
  descricao: string;
  pontosFortes: string[];
  pontosFracos: string[];
  planetaRegente: string;
  signosCompativeisSlugs: string[];
}

export const SIGN_PROFILES: Record<string, SignProfile> = {
  aries: {
    descricao:
      "Áries é o primeiro signo do zodíaco e carrega a energia de quem gosta de começar as coisas — direto, impulsivo e corajoso, tende a agir antes de pensar duas vezes. É o tipo de pessoa que prefere tentar e errar a ficar parada esperando o momento perfeito.",
    pontosFortes: ["Coragem", "Iniciativa", "Sinceridade", "Energia"],
    pontosFracos: ["Impaciência", "Impulsividade", "Teimosia"],
    planetaRegente: "Marte",
    signosCompativeisSlugs: ["leao", "sagitario", "gemeos"],
  },
  touro: {
    descricao:
      "Touro valoriza estabilidade, conforto e prazer — é o signo que prefere construir algo sólido com calma a arriscar por pressa, e costuma ser leal e persistente em tudo que decide fazer. Mudança não é o forte de Touro, mas constância sim.",
    pontosFortes: ["Lealdade", "Persistência", "Praticidade", "Paciência"],
    pontosFracos: ["Teimosia", "Resistência a mudanças", "Possessividade"],
    planetaRegente: "Vênus",
    signosCompativeisSlugs: ["virgem", "capricornio", "cancer"],
  },
  gemeos: {
    descricao:
      "Gêmeos é curioso, comunicativo e adora variedade — tem facilidade pra conversar sobre qualquer assunto e se adapta rápido a situações novas. A mente de Gêmeos funciona rápido, às vezes rápido demais pra conseguir focar numa coisa só.",
    pontosFortes: ["Comunicação", "Curiosidade", "Adaptabilidade", "Senso de humor"],
    pontosFracos: ["Inconstância", "Dispersão", "Indecisão"],
    planetaRegente: "Mercúrio",
    signosCompativeisSlugs: ["libra", "aquario", "aries"],
  },
  cancer: {
    descricao:
      "Câncer é profundamente emotivo e protetor — valoriza família, lar e vínculos antigos, e tem uma memória afetiva forte que faz guardar sentimentos por mais tempo do que outros signos costumam guardar.",
    pontosFortes: ["Empatia", "Lealdade", "Intuição", "Cuidado com quem ama"],
    pontosFracos: ["Mudanças de humor", "Apego ao passado", "Insegurança"],
    planetaRegente: "Lua",
    signosCompativeisSlugs: ["escorpiao", "peixes", "touro"],
  },
  leao: {
    descricao:
      "Leão gosta de brilhar e ser reconhecido — tem generosidade genuína com quem ama, lidera com confiança e costuma inspirar as pessoas ao redor com sua energia calorosa e expressiva.",
    pontosFortes: ["Generosidade", "Liderança", "Confiança", "Lealdade"],
    pontosFracos: ["Orgulho", "Necessidade de atenção", "Teimosia"],
    planetaRegente: "Sol",
    signosCompativeisSlugs: ["aries", "sagitario", "libra"],
  },
  virgem: {
    descricao:
      "Virgem é analítico e detalhista — presta atenção no que passa despercebido pros outros e tem prazer em organizar, melhorar e resolver problemas práticos do dia a dia, sempre buscando fazer as coisas direito.",
    pontosFortes: ["Organização", "Praticidade", "Senso crítico", "Dedicação"],
    pontosFracos: ["Perfeccionismo", "Autocrítica excessiva", "Preocupação em excesso"],
    planetaRegente: "Mercúrio",
    signosCompativeisSlugs: ["touro", "capricornio", "cancer"],
  },
  libra: {
    descricao:
      "Libra busca equilíbrio e harmonia nas relações — tem facilidade pra enxergar os dois lados de uma situação, valoriza a estética e costuma evitar conflito sempre que é possível.",
    pontosFortes: ["Diplomacia", "Senso de justiça", "Charme", "Cooperação"],
    pontosFracos: ["Indecisão", "Dependência da opinião alheia", "Evitar conflito até demais"],
    planetaRegente: "Vênus",
    signosCompativeisSlugs: ["gemeos", "aquario", "leao"],
  },
  escorpiao: {
    descricao:
      "Escorpião é intenso e observador — não se contenta com superficialidade, gosta de entender o que está por trás das coisas e costuma ser extremamente leal com quem conquista a sua confiança.",
    pontosFortes: ["Intensidade", "Lealdade", "Determinação", "Intuição"],
    pontosFracos: ["Ciúme", "Desconfiança", "Dificuldade de perdoar"],
    planetaRegente: "Plutão",
    signosCompativeisSlugs: ["cancer", "peixes", "virgem"],
  },
  sagitario: {
    descricao:
      "Sagitário é otimista e ama liberdade — tem sede de aprender, viajar e experimentar coisas novas, e costuma dizer o que pensa sem rodeios, às vezes sem medir bem as consequências.",
    pontosFortes: ["Otimismo", "Sinceridade", "Espírito aventureiro", "Generosidade"],
    pontosFracos: ["Impaciência", "Falta de tato", "Dificuldade com rotina"],
    planetaRegente: "Júpiter",
    signosCompativeisSlugs: ["aries", "leao", "aquario"],
  },
  capricornio: {
    descricao:
      "Capricórnio é disciplinado e ambicioso — tem paciência pra construir algo a longo prazo, leva compromissos a sério e costuma colocar responsabilidade acima de impulso.",
    pontosFortes: ["Disciplina", "Responsabilidade", "Determinação", "Praticidade"],
    pontosFracos: ["Rigidez", "Dificuldade de relaxar", "Pessimismo ocasional"],
    planetaRegente: "Saturno",
    signosCompativeisSlugs: ["touro", "virgem", "peixes"],
  },
  aquario: {
    descricao:
      "Aquário valoriza independência e originalidade — pensa fora do padrão, se importa genuinamente com causas coletivas, mas pode parecer distante quando está processando algo por dentro.",
    pontosFortes: ["Originalidade", "Independência", "Visão de futuro", "Senso de coletividade"],
    pontosFracos: ["Distanciamento emocional", "Teimosia", "Imprevisibilidade"],
    planetaRegente: "Urano",
    signosCompativeisSlugs: ["gemeos", "libra", "sagitario"],
  },
  peixes: {
    descricao:
      "Peixes é sensível e imaginativo — absorve com facilidade o clima emocional ao redor, tem uma veia criativa forte e costuma se guiar mais pela intuição do que pela lógica fria.",
    pontosFortes: ["Empatia", "Criatividade", "Intuição", "Compaixão"],
    pontosFracos: ["Fuga da realidade", "Dificuldade de dizer não", "Instabilidade emocional"],
    planetaRegente: "Netuno",
    signosCompativeisSlugs: ["cancer", "escorpiao", "capricornio"],
  },
};

export function getSignProfile(slug: string): SignProfile | undefined {
  return SIGN_PROFILES[slug];
}

// ---- Gerador determinístico ("sorteio" que dá sempre o mesmo resultado
// pra mesma data + mesmo signo, mas muda sozinho todo dia) ----

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// mulberry32 — gerador pseudo-aleatório simples e rápido, determinístico a
// partir de uma semente numérica.
function mulberry32(seed: number): () => number {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rand: () => number, pool: readonly T[]): T {
  return pool[Math.floor(rand() * pool.length)];
}

// Pega 2 itens DIFERENTES do mesmo "pool" e junta num parágrafo de duas
// frases — mesmo texto-base de antes, só que em dose dupla, pra dar mais
// corpo de leitura em cada seção sem precisar escrever o dobro de frases
// à mão.
function pickTwo<T extends string>(rand: () => number, pool: readonly T[]): string {
  const i = Math.floor(rand() * pool.length);
  let j = Math.floor(rand() * pool.length);
  if (j === i) j = (j + 1) % pool.length;
  return `${pool[i]} ${pool[j]}`;
}

// Mesma ideia, com 3 frases DIFERENTES — usado nos blocos principais
// (Geral/Resumo) pra dar um parágrafo mais longo e com mais corpo de
// leitura, já que o pedido foi texto maior.
function pickThree<T extends string>(rand: () => number, pool: readonly T[]): string {
  const chosen = new Set<number>();
  while (chosen.size < Math.min(3, pool.length)) {
    chosen.add(Math.floor(rand() * pool.length));
  }
  return Array.from(chosen)
    .map((i) => pool[i])
    .join(" ");
}

const FRASES_GERAL = [
  "Pode ser que você sinta que está carregando mais peso do que divide com os outros ao seu redor hoje — perceber isso já é o primeiro passo antes que o cansaço fale mais alto que você.",
  "Uma conversa que você vem adiando por medo da reação do outro tende a ficar mais leve do que você imagina, se tiver coragem de começar primeiro.",
  "Você pode estar tentando resolver algo de hoje usando uma solução que funcionou em outro momento da sua vida — e notar que ela já não serve do mesmo jeito.",
  "Alguém ao seu redor pode estar precisando de atenção sem pedir diretamente, e você é provavelmente a pessoa mais preparada pra perceber isso hoje.",
  "Talvez você esteja se cobrando por algo que, visto de fora, já está bem mais resolvido do que parece de dentro da sua própria cabeça.",
  "Uma decisão que parecia urgente ontem pode hoje mostrar que, na verdade, tinha mais tempo do que você imaginava pra ser tomada com calma.",
  "Você pode notar que está repetindo um padrão antigo numa situação nova — e o simples fato de perceber isso já muda o que vem a seguir.",
  "Hoje tende a trazer um pequeno sinal de que algo que você vinha duvidando sobre si mesmo não era bem assim.",
  "Pode ser que você esteja confundindo cansaço com desinteresse — vale checar qual dos dois realmente está pesando antes de desistir de algo.",
  "Uma notícia ou mensagem que chega de surpresa pode reorganizar sua agenda, mas também abrir um caminho que você não tinha considerado.",
  "Você talvez perceba hoje que está esperando reconhecimento de alguém que simplesmente não costuma demonstrar isso — e que buscar isso em outro lugar não é desistir.",
  "Algo que parecia definitivo pode se mostrar mais flexível do que você supunha, principalmente se você for quem pergunta em vez de supor a resposta.",
  "Pode ser que você esteja carregando uma preocupação que ainda nem aconteceu, gastando hoje uma energia que o problema de verdade ainda nem pediu.",
  "Você pode sentir vontade de recuar de um compromisso, não porque mudou de ideia, mas porque está mais cansado do que está admitindo pra si mesmo.",
  "Uma pequena vitória de hoje pode passar despercebida se você já estiver de olho no próximo desafio antes de reconhecer essa.",
  "Você talvez esteja certo sobre o que precisa mudar, mas o momento de agir pode pedir mais paciência do que pressa.",
];

const FRASES_AMOR = [
  "Você pode estar interpretando o silêncio do outro como desinteresse, quando na verdade pode ser só cansaço ou uma fase difícil que não tem nada a ver com você.",
  "Uma mágoa pequena que você guardou sem comentar pode pesar mais do que imagina — dizer agora costuma doer menos do que acumular.",
  "Quem está em um relacionamento pode notar que está cobrando do outro algo que também não está entregando por completo.",
  "Solteiros podem sentir que estão disponíveis pra alguém novo só quando, no fundo, ainda estão processando algo do passado.",
  "Você talvez perceba que está testando o outro sem querer — pedindo provas de algo que já foi demonstrado de outras formas.",
  "Uma conversa que você evita por medo de parecer carente pode, na verdade, aproximar mais do que o silêncio que você está escolhendo.",
  "Pode ser que você esteja confundindo rotina com desinteresse dentro de uma relação que, no fundo, só precisa de um gesto diferente, não de uma crise.",
  "Você pode sentir que está dando mais do que recebe, mas vale perguntar se o outro sabe o tamanho do que está sendo oferecido.",
  "Um ciúme ou desconfiança que aparece sem motivo claro pode ter mais a ver com uma insegurança antiga do que com a pessoa que está do seu lado agora.",
  "Você talvez esteja adiando uma conversa sobre o futuro por medo da resposta — mas a dúvida sem resposta costuma pesar mais do que ouvir um 'ainda não'.",
  "Pode ser que alguém do passado volte à cabeça hoje não porque você quer voltar, mas porque um gesto parecido aconteceu agora com outra pessoa.",
  "Você pode estar certo sobre o que sente, mas talvez não esteja sendo claro o suficiente sobre isso pra quem está do seu lado.",
  "Uma demonstração de carinho pequena, quase sem querer, pode valer mais hoje do que qualquer declaração pensada com antecedência.",
  "Você talvez perceba que está mais disponível emocionalmente do que estava há pouco tempo — e isso também merece ser comemorado, mesmo sozinho.",
];

const FRASES_DINHEIRO_TRABALHO = [
  "Você pode estar entregando um bom trabalho, mas de um jeito que só quem acompanha de perto consegue perceber — vale tornar isso mais visível hoje.",
  "Um gasto que parecia pequeno pode estar se repetindo sem que você perceba o quanto já soma no mês.",
  "Você talvez esteja dizendo sim a mais uma tarefa por medo de decepcionar, quando o cansaço já está pedindo um não.",
  "Uma proposta pode parecer boa demais pra ser simples — vale perguntar os detalhes antes de se animar ou recusar de primeira.",
  "Você pode estar certo sobre uma mudança necessária no trabalho, mas talvez ainda não seja a hora de anunciar isso em voz alta.",
  "Um reconhecimento que você espera de alguém específico pode nunca vir do jeito que você imagina — mas pode já estar vindo de outro lugar que você não notou.",
  "Você talvez esteja adiando uma conversa sobre dinheiro com alguém próximo por desconforto, quando essa mesma pessoa pode estar esperando você dar o primeiro passo.",
  "Uma tarefa que te incomoda há dias pode ser mais rápida de resolver do que parece — o peso maior costuma ser o de evitar, não o de fazer.",
  "Você pode estar comparando seu ritmo de trabalho com o de alguém que está numa fase completamente diferente da sua.",
  "Um projeto parado pode voltar a andar se você aceitar que o primeiro passo não precisa ser perfeito, só precisa existir.",
  "Você talvez esteja certo sobre merecer mais reconhecimento, mas talvez também precise ser mais claro sobre o que fez pra que isso chegue até você.",
  "Uma decisão financeira por impulso hoje pode ter mais a ver com o cansaço do dia do que com a vontade real de comprar algo.",
  "Você pode estar carregando uma responsabilidade que, se dividida, aliviaria mais do que você imagina pedir ajuda de verdade.",
  "Um erro recente pode estar pesando mais na sua cabeça do que pesou pra quem realmente percebeu — vale medir o tamanho real do problema.",
];

const FRASES_SAUDE_HUMOR = [
  "Você pode estar confundindo cansaço físico com desânimo — às vezes o corpo só está pedindo uma noite de sono de verdade, não uma solução grande pra vida.",
  "Uma irritação que surge do nada pode ter raiz em algo pequeno que se acumulou ao longo da semana sem você perceber.",
  "Você talvez esteja adiando um descanso porque parece improdutivo, quando na verdade ele é exatamente o que falta pra render melhor depois.",
  "Um mal-estar leve pode ser só reflexo de dias puxados — vale observar antes de se preocupar além da conta.",
  "Você pode estar carregando uma ansiedade sobre algo que ainda nem aconteceu, gastando hoje uma energia que talvez nem seja necessária.",
  "Uma vontade de ficar sozinho hoje não significa afastamento de ninguém — pode ser só o corpo pedindo uma pausa de estímulo.",
  "Você talvez perceba que está mais sensível do que de costume, e tudo bem que isso apareça sem motivo óbvio.",
  "Uma risada boa, mesmo pequena, pode fazer mais diferença hoje do que qualquer tentativa de resolver tudo de uma vez.",
  "Você pode estar adiando uma caminhada ou atividade simples achando que não tem tempo, quando na real é o que mais daria clareza agora.",
  "Um sono mais pesado essa noite pode ser o corpo cobrando o que a rotina dos últimos dias não deixou descansar direito.",
  "Você talvez esteja se cobrando por não estar '100%' hoje, quando só estar funcionando já é mais do que suficiente nesse momento.",
  "Uma alimentação mais cuidada hoje pode render um ânimo que nenhum café a mais vai conseguir repor.",
  "Você pode notar o corpo pedindo mais água, mais pausa e menos tela do que você costuma dar — vale escutar antes que ele peça mais alto.",
  "Um momento de silêncio, sem nenhum estímulo, pode trazer mais clareza hoje do que qualquer conversa.",
];

// Frase curta, no estilo "frase pra compartilhar" que os sites de
// horóscopo mais lidos sempre trazem no fim — funciona bem sozinha, fora
// de contexto, e é o texto que vai junto no botão de compartilhar no
// WhatsApp.
const FRASES_COMPARTILHAR = [
  "Nem toda pressa chega mais rápido — algumas respostas só aparecem no tempo certo.",
  "Dividir o peso com alguém não é fraqueza, é estratégia de quem já carregou demais.",
  "Ficar por perto, sem precisar resolver nada, já é uma forma de cuidar.",
  "Um gesto bonito também precisa ser explicado às vezes, senão passa despercebido.",
  "Descansar sem culpa também é um jeito de produzir mais depois.",
  "Dizer o que incomoda evita bem mais desgaste do que o silêncio educado.",
  "Reconhecer um limite a tempo é mais inteligente do que ultrapassá-lo.",
  "Todo incômodo sem explicação clara tem uma razão — só falta encontrar qual.",
  "São os gestos pequenos e constantes que seguram uma relação, não as promessas grandes.",
  "Terminar o que já foi começado rende mais do que abrir mais uma coisa nova.",
];

const CONSELHOS_DIA = [
  "Faça menos coisas hoje, mas termine o que começar — isso vale mais que começar tudo e não fechar nada.",
  "Antes de responder no impulso, conte até três — o resultado costuma ser bem melhor.",
  "Peça ajuda se precisar: fazer tudo sozinho hoje só vai cansar mais do que resolver.",
  "Guarde energia pra quem realmente importa — nem toda discussão de hoje merece sua atenção inteira.",
  "Comece pelo que é mais chato da lista — o resto do dia fica mais leve depois disso.",
  "Confie no que já funcionou antes em vez de testar algo totalmente novo hoje.",
  "Diga 'não' pro que não é prioridade — abrir espaço é tão produtivo quanto aceitar mais uma tarefa.",
  "Escute mais do que fala nas próximas horas — vai aparecer informação importante nas entrelinhas.",
  "Revise antes de enviar: uma segunda olhada evita um retrabalho chato mais tarde.",
  "Permita-se uma pausa de verdade no meio do dia — ela rende mais do que forçar o dia inteiro sem parar.",
  "Seja gentil com quem errou perto de você hoje — amanhã pode ser você do outro lado.",
  "Anote a ideia que vier à cabeça, mesmo que pareça boba agora — ela pode fazer sentido depois.",
];

const EVITAR_HOJE = [
  "Evite prometer prazo apertado demais só pra agradar alguém no calor da hora.",
  "Não leve pro pessoal um comentário que provavelmente nem era sobre você.",
  "Cuidado pra não gastar energia discutindo algo que, no fundo, nem te importa tanto assim.",
  "Evite decisão grande tomada cansado ou com fome — o julgamento fica mais curto nessas horas.",
  "Não deixe de checar a letra miúda antes de assinar ou confirmar algo hoje.",
  "Evite comparar sua semana com a de outra pessoa — cada um tem o próprio ritmo.",
  "Cuidado com fofoca ou informação de segunda mão — confirme antes de repassar.",
  "Não force uma conversa difícil se o outro lado claramente não está pronto pra ter ela agora.",
  "Evite deixar pra última hora algo que já podia ter sido resolvido hoje de manhã.",
  "Cuidado pra não prometer o que não vai conseguir cumprir só pra evitar um 'não' agora.",
  "Evite responder mensagem importante com pressa — um erro de leitura pode custar caro.",
  "Não ignore um sinal de cansaço do corpo só porque a agenda está cheia hoje.",
];

const COMPATIBILIDADE_FRASES = [
  "a conversa flui fácil e sem muito esforço — um puxa assunto que o outro não esperava.",
  "existe uma troca de energia que ajuda os dois a enxergar o dia com outros olhos.",
  "a combinação funciona bem pra resolver um problema prático que estava emperrado.",
  "um ajuda o outro a sair da própria cabeça e enxergar o dia de um jeito mais leve.",
  "rola uma sintonia boa pra planejar algo juntos, mesmo que pequeno.",
  "a parceria rende risada fácil, o que já ajuda bastante num dia mais pesado.",
  "um equilibra o que o outro exagera, formando uma dupla mais estável hoje.",
  "há espaço pra um conselho sincero cair bem entre os dois, sem climão.",
  "juntos, resolvem mais rápido algo que sozinhos renderia o dia inteiro.",
  "a confiança entre os dois tende a crescer um pouco mais hoje, mesmo sem grandes gestos.",
];

const CORES_SORTE = [
  "Azul", "Verde", "Vermelho", "Amarelo", "Roxo", "Branco", "Dourado", "Prateado",
  "Laranja", "Rosa", "Turquesa", "Vinho", "Bege", "Preto",
];

const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

export function formatDateLabelPtBr(date: Date): string {
  return `${date.getDate()} de ${MESES[date.getMonth()]} de ${date.getFullYear()}`;
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export interface DailyHoroscope {
  sign: ZodiacSign;
  dateLabel: string;
  geral: string;
  amor: string;
  dinheiroTrabalho: string;
  saudeHumor: string;
  conselhoDia: string;
  evitarHoje: string;
  compatibilidade: { sign: ZodiacSign; texto: string };
  numeroSorte: number;
  corSorte: string;
  energiaPercent: number;
  energiaLabel: string;
  fraseCompartilhar: string;
}

// ---- Horóscopo da semana e do mês ----
//
// Mesma lógica do diário (semente determinística), só que a semente usa a
// segunda-feira da semana (pro texto não mudar todo dia, só uma vez por
// semana) ou o ano+mês (pro texto do mês ficar parado o mês inteiro). A URL
// de cada signo continua sempre a mesma — só o conteúdo dentro atualiza
// sozinho quando a semana ou o mês vira.

const WEEKDAY_NAMES = [
  "domingo", "segunda-feira", "terça-feira", "quarta-feira",
  "quinta-feira", "sexta-feira", "sábado",
];

const SEMANAS_DO_MES = ["primeira semana", "segunda semana", "terceira semana", "última semana"];

function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function getMondayOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 = domingo, 1 = segunda...
  const diffParaSegunda = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffParaSegunda);
  return d;
}

export function formatWeekRangeLabel(monday: Date): string {
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const startLabel = `${monday.getDate()} de ${MESES[monday.getMonth()]}`;
  const endLabel =
    monday.getFullYear() === sunday.getFullYear()
      ? `${sunday.getDate()} de ${MESES[sunday.getMonth()]} de ${sunday.getFullYear()}`
      : `${sunday.getDate()} de ${MESES[sunday.getMonth()]} de ${sunday.getFullYear()}`;
  return `${startLabel} a ${endLabel}`;
}

export function formatMonthLabel(date: Date): string {
  return capitalizeFirst(`${MESES[date.getMonth()]} de ${date.getFullYear()}`);
}

const FRASES_GERAL_SEMANA = [
  "Essa semana pode trazer a sensação de estar carregando mais do que divide com os outros — o primeiro passo é notar isso antes que o cansaço fale mais alto que você.",
  "Uma conversa que você vem adiando há dias tende a ficar mais leve ao longo da semana, se você for quem dá o primeiro passo.",
  "Você pode perceber, em algum momento da semana, que está usando uma solução antiga pra um problema que já mudou de cara.",
  "Alguém próximo pode precisar de atenção sem pedir diretamente nos próximos dias, e você tende a ser quem percebe isso primeiro.",
  "Uma cobrança que você faz consigo mesmo pode, olhando a semana inteira, já estar bem mais resolvida do que parece por dentro.",
  "Uma decisão que parecia urgente no início da semana pode, com alguns dias de distância, mostrar que havia mais tempo do que você imaginava.",
  "Você talvez repita um padrão conhecido numa situação nova essa semana — perceber isso já muda o que vem depois.",
  "Essa semana tende a trazer um pequeno sinal de que algo que você duvidava sobre si mesmo não era bem assim.",
];

const FRASES_AMOR_SEMANA = [
  "Ao longo da semana, você pode notar que está interpretando o silêncio do outro como desinteresse, quando pode ser só uma fase cansada que não tem a ver com você.",
  "Uma mágoa pequena guardada sem comentar tende a pesar mais com os dias — dizer algo ainda nessa semana costuma doer menos que acumular.",
  "Quem está em um relacionamento pode notar, em algum dia da semana, que está cobrando do outro algo que também não entrega por completo.",
  "Solteiros podem perceber que só estão disponíveis pra algo novo quando, no fundo, ainda processam algo do passado — e essa semana ajuda a enxergar isso.",
  "Uma conversa evitada por medo de parecer carente pode, se acontecer nessa semana, aproximar mais do que o silêncio escolhido até agora.",
  "Você pode sentir que está dando mais do que recebe — vale, em algum momento da semana, perguntar se o outro sabe o tamanho do que está sendo oferecido.",
  "Um ciúme sem motivo claro que aparecer essa semana pode ter mais raiz numa insegurança antiga do que na pessoa que está do seu lado.",
  "Uma demonstração de carinho pequena, quase sem querer, pode valer mais nessa semana do que qualquer declaração pensada com antecedência.",
];

const FRASES_DINHEIRO_SEMANA = [
  "Você pode estar entregando um bom trabalho de um jeito que só quem acompanha de perto percebe — vale torná-lo mais visível em algum dia dessa semana.",
  "Um gasto que parece pequeno pode se repetir ao longo da semana sem que você perceba o quanto já soma até o fim dela.",
  "Você talvez diga sim a mais uma tarefa por medo de decepcionar nessa semana, quando o cansaço já está pedindo um não.",
  "Uma proposta que surgir nos próximos dias pode parecer boa demais pra ser simples — vale perguntar os detalhes antes de decidir de primeira.",
  "Um reconhecimento que você espera de alguém específico pode não vir do jeito esperado essa semana, mas pode já estar vindo de outro lugar que passou despercebido.",
  "Uma conversa sobre dinheiro que você evita por desconforto pode precisar só do seu primeiro passo em algum momento da semana.",
  "Uma tarefa que incomoda há dias tende a ser mais rápida de resolver do que parece — o peso maior costuma ser o de evitar, não o de fazer.",
  "Um projeto parado pode voltar a andar nessa semana se você aceitar que o primeiro passo não precisa ser perfeito, só precisa existir.",
];

const FRASES_SAUDE_SEMANA = [
  "Você pode confundir cansaço físico com desânimo em algum ponto da semana — às vezes o corpo só pede uma noite de sono de verdade.",
  "Uma irritação que surgir sem motivo claro pode ter raiz em algo pequeno que se acumulou ao longo da semana.",
  "Você talvez adie um descanso por parecer improdutivo, quando ele é exatamente o que falta pra render melhor no resto da semana.",
  "Um mal-estar leve em algum dia pode ser só reflexo do ritmo puxado dos dias anteriores — vale observar antes de se preocupar além da conta.",
  "Uma ansiedade sobre algo que ainda nem aconteceu pode consumir energia extra nessa semana sem necessidade real.",
  "Uma vontade de ficar mais sozinho em algum momento não significa afastamento de ninguém — pode ser só o corpo pedindo uma pausa de estímulo.",
  "Uma risada boa, mesmo pequena, pode fazer mais diferença nessa semana do que tentar resolver tudo de uma vez.",
  "Uma noite de sono mais pesado ao longo da semana pode ser o corpo cobrando o que a rotina não deixou descansar direito.",
];

const CONSELHOS_SEMANA = [
  "Comece a semana pelo que é mais chato da lista — o resto dela fica mais leve depois disso.",
  "Guarde energia pro meio da semana, que tende a pedir mais de você do que o começo ou o fim dela.",
  "Diga 'não' pro que não é prioridade essa semana — abrir espaço rende tanto quanto aceitar mais uma tarefa.",
  "Revise o planejamento da semana logo na segunda-feira — evita correria desnecessária depois.",
  "Confie no que já funcionou antes em vez de testar algo totalmente novo logo nos primeiros dias da semana.",
  "Reserve um momento de descanso de verdade antes do fim de semana, não só durante ele.",
  "Escute mais do que fala nas reuniões ou conversas importantes dessa semana — vai aparecer informação valiosa.",
  "Anote as ideias que vierem à cabeça ao longo da semana, mesmo que pareçam bobas agora — podem fazer sentido depois.",
];

export interface WeeklyHoroscope {
  sign: ZodiacSign;
  weekLabel: string;
  resumo: string;
  amor: string;
  dinheiroTrabalho: string;
  saudeHumor: string;
  melhorDia: string;
  conselho: string;
  compatibilidade: { sign: ZodiacSign; texto: string };
  numeroSorte: number;
  corSorte: string;
  energiaPercent: number;
  energiaLabel: string;
  fraseCompartilhar: string;
}

export function getWeeklyHoroscope(slug: string, date: Date = new Date()): WeeklyHoroscope | undefined {
  const sign = getZodiacSign(slug);
  if (!sign) return undefined;

  const monday = getMondayOfWeek(date);
  const seed = hashSeed(`${sign.slug}|semana|${dateKey(monday)}`);
  const rand = mulberry32(seed);

  const energiaPercent = 45 + Math.floor(rand() * 51);
  const energiaLabel =
    energiaPercent >= 85 ? "Alta" : energiaPercent >= 65 ? "Boa" : energiaPercent >= 50 ? "Moderada" : "Instável";

  const candidatos = ZODIAC_SIGNS.filter((s) => s.slug !== sign.slug);
  const matchSign = pick(rand, candidatos);
  // Dias úteis (segunda a sexta) são o foco do "melhor dia" da semana de
  // trabalho — sorteado entre índices 1 a 5 de WEEKDAY_NAMES.
  const melhorDia = WEEKDAY_NAMES[1 + Math.floor(rand() * 5)];

  return {
    sign,
    weekLabel: formatWeekRangeLabel(monday),
    resumo: pickThree(rand, FRASES_GERAL_SEMANA),
    amor: pickThree(rand, FRASES_AMOR_SEMANA),
    dinheiroTrabalho: pickThree(rand, FRASES_DINHEIRO_SEMANA),
    saudeHumor: pickThree(rand, FRASES_SAUDE_SEMANA),
    melhorDia,
    conselho: pick(rand, CONSELHOS_SEMANA),
    compatibilidade: { sign: matchSign, texto: pick(rand, COMPATIBILIDADE_FRASES) },
    numeroSorte: 1 + Math.floor(rand() * 99),
    corSorte: pick(rand, CORES_SORTE),
    energiaPercent,
    energiaLabel,
    fraseCompartilhar: pick(rand, FRASES_COMPARTILHAR),
  };
}

const FRASES_GERAL_MES = [
  "Esse mês pode trazer a sensação de estar carregando mais do que divide com os outros — perceber isso logo nas primeiras semanas já ajuda a aliviar o resto dele.",
  "Uma conversa adiada há tempo tende a ficar mais leve se você for quem dá o primeiro passo em algum momento do mês.",
  "Você pode perceber, ao longo do mês, que está usando uma solução antiga pra um problema que já mudou de forma.",
  "Alguém próximo pode precisar de atenção sem pedir diretamente em algum momento do mês, e você tende a ser quem percebe isso primeiro.",
  "Uma cobrança que você faz consigo mesmo pode, olhando o mês inteiro, já estar bem mais resolvida do que parece por dentro.",
  "Uma decisão que parecia urgente no início do mês pode, com o tempo, mostrar que havia mais espaço do que você imaginava pra pensar com calma.",
  "Você talvez repita um padrão conhecido numa situação nova esse mês — perceber isso já muda o que vem a seguir.",
  "Esse mês tende a trazer, em algum momento, um pequeno sinal de que algo que você duvidava sobre si mesmo não era bem assim.",
];

const FRASES_AMOR_MES = [
  "Ao longo do mês, você pode notar que está interpretando o silêncio do outro como desinteresse, quando pode ser só uma fase cansada que não tem a ver com você.",
  "Uma mágoa pequena guardada sem comentar tende a pesar mais com as semanas — dizer algo ainda nesse mês costuma doer menos que acumular.",
  "Quem está em um relacionamento pode notar, em algum momento do mês, que está cobrando do outro algo que também não entrega por completo.",
  "Solteiros podem perceber que só estão disponíveis pra algo novo quando, no fundo, ainda processam algo do passado — e esse mês ajuda a enxergar isso.",
  "Uma conversa evitada por medo de parecer carente pode, se acontecer esse mês, aproximar mais do que o silêncio escolhido até agora.",
  "Você pode sentir que está dando mais do que recebe — vale, em algum momento do mês, perguntar se o outro sabe o tamanho do que está sendo oferecido.",
  "Um ciúme sem motivo claro que aparecer esse mês pode ter mais raiz numa insegurança antiga do que na pessoa que está do seu lado.",
  "Uma demonstração de carinho pequena, quase sem querer, pode valer mais nesse mês do que qualquer declaração pensada com antecedência.",
];

const FRASES_DINHEIRO_MES = [
  "Você pode estar entregando um bom trabalho de um jeito que só quem acompanha de perto percebe — vale torná-lo mais visível em algum momento do mês.",
  "Um gasto que parece pequeno pode se repetir ao longo do mês sem que você perceba o quanto já soma no fechamento dele.",
  "Você talvez diga sim a mais uma tarefa por medo de decepcionar esse mês, quando o cansaço já está pedindo um não.",
  "Uma proposta que surgir ao longo do mês pode parecer boa demais pra ser simples — vale perguntar os detalhes antes de decidir de primeira.",
  "Um reconhecimento que você espera de alguém específico pode não vir do jeito esperado esse mês, mas pode já estar vindo de outro lugar que passou despercebido.",
  "Uma conversa sobre dinheiro que você evita por desconforto pode precisar só do seu primeiro passo em algum momento do mês.",
  "Uma tarefa que incomoda há tempo tende a ser mais rápida de resolver do que parece — o peso maior costuma ser o de evitar, não o de fazer.",
  "Um projeto parado pode voltar a andar esse mês se você aceitar que o primeiro passo não precisa ser perfeito, só precisa existir.",
];

const FRASES_SAUDE_MES = [
  "Você pode confundir cansaço físico com desânimo em algum momento do mês — às vezes o corpo só pede uma noite de sono de verdade.",
  "Uma irritação que surgir sem motivo claro pode ter raiz em algo pequeno que se acumulou ao longo do mês.",
  "Você talvez adie um descanso por parecer improdutivo, quando ele é exatamente o que falta pra render melhor no resto do mês.",
  "Um mal-estar leve em alguma semana pode ser só reflexo do ritmo puxado dos dias anteriores — vale observar antes de se preocupar além da conta.",
  "Uma ansiedade sobre algo que ainda nem aconteceu pode consumir energia extra nesse mês sem necessidade real.",
  "Uma vontade de ficar mais sozinho em algum momento não significa afastamento de ninguém — pode ser só o corpo pedindo uma pausa de estímulo.",
  "Uma risada boa, mesmo pequena, pode fazer mais diferença nesse mês do que tentar resolver tudo de uma vez.",
  "Uma noite de sono mais pesado ao longo do mês pode ser o corpo cobrando o que a rotina não deixou descansar direito.",
];

const CONSELHOS_MES = [
  "Comece o mês revisando prioridades por escrito — evita se perder entre tarefas urgentes e as que realmente importam.",
  "Guarde energia pra segunda quinzena do mês, que tende a pedir mais de você do que a primeira.",
  "Diga 'não' pro que não é prioridade nesse mês — abrir espaço rende tanto quanto aceitar mais um compromisso.",
  "Revise metas e gastos logo na primeira semana do mês — evita correria desnecessária no fechamento dele.",
  "Confie no que já funcionou antes em vez de testar algo totalmente novo logo nas primeiras semanas do mês.",
  "Reserve pelo menos um fim de semana do mês pra descanso de verdade, sem compromisso nenhum.",
  "Escute mais do que fala nas decisões importantes desse mês — vai aparecer informação valiosa pelo caminho.",
  "Anote as ideias que vierem à cabeça ao longo do mês, mesmo que pareçam bobas agora — podem fazer sentido depois.",
];

export interface MonthlyHoroscope {
  sign: ZodiacSign;
  monthLabel: string;
  resumo: string;
  amor: string;
  dinheiroTrabalho: string;
  saudeHumor: string;
  melhorSemana: string;
  conselho: string;
  compatibilidade: { sign: ZodiacSign; texto: string };
  numeroSorte: number;
  corSorte: string;
  energiaPercent: number;
  energiaLabel: string;
  fraseCompartilhar: string;
}

export function getMonthlyHoroscope(slug: string, date: Date = new Date()): MonthlyHoroscope | undefined {
  const sign = getZodiacSign(slug);
  if (!sign) return undefined;

  const seed = hashSeed(`${sign.slug}|mes|${date.getFullYear()}-${date.getMonth() + 1}`);
  const rand = mulberry32(seed);

  const energiaPercent = 45 + Math.floor(rand() * 51);
  const energiaLabel =
    energiaPercent >= 85 ? "Alta" : energiaPercent >= 65 ? "Boa" : energiaPercent >= 50 ? "Moderada" : "Instável";

  const candidatos = ZODIAC_SIGNS.filter((s) => s.slug !== sign.slug);
  const matchSign = pick(rand, candidatos);

  return {
    sign,
    monthLabel: formatMonthLabel(date),
    resumo: pickThree(rand, FRASES_GERAL_MES),
    amor: pickThree(rand, FRASES_AMOR_MES),
    dinheiroTrabalho: pickThree(rand, FRASES_DINHEIRO_MES),
    saudeHumor: pickThree(rand, FRASES_SAUDE_MES),
    melhorSemana: pick(rand, SEMANAS_DO_MES),
    conselho: pick(rand, CONSELHOS_MES),
    compatibilidade: { sign: matchSign, texto: pick(rand, COMPATIBILIDADE_FRASES) },
    numeroSorte: 1 + Math.floor(rand() * 99),
    corSorte: pick(rand, CORES_SORTE),
    energiaPercent,
    energiaLabel,
    fraseCompartilhar: pick(rand, FRASES_COMPARTILHAR),
  };
}

export function getDailyHoroscope(slug: string, date: Date = new Date()): DailyHoroscope | undefined {
  const sign = getZodiacSign(slug);
  if (!sign) return undefined;

  const seed = hashSeed(`${sign.slug}|${dateKey(date)}`);
  const rand = mulberry32(seed);

  const energiaPercent = 45 + Math.floor(rand() * 51); // 45–95
  const energiaLabel =
    energiaPercent >= 85 ? "Alta" : energiaPercent >= 65 ? "Boa" : energiaPercent >= 50 ? "Moderada" : "Instável";

  // Signo mais combinando do dia — qualquer um menos ele mesmo.
  const candidatos = ZODIAC_SIGNS.filter((s) => s.slug !== sign.slug);
  const matchSign = pick(rand, candidatos);

  return {
    sign,
    dateLabel: formatDateLabelPtBr(date),
    geral: pickThree(rand, FRASES_GERAL),
    amor: pickThree(rand, FRASES_AMOR),
    dinheiroTrabalho: pickThree(rand, FRASES_DINHEIRO_TRABALHO),
    saudeHumor: pickThree(rand, FRASES_SAUDE_HUMOR),
    conselhoDia: pick(rand, CONSELHOS_DIA),
    evitarHoje: pick(rand, EVITAR_HOJE),
    compatibilidade: { sign: matchSign, texto: pick(rand, COMPATIBILIDADE_FRASES) },
    numeroSorte: 1 + Math.floor(rand() * 99),
    corSorte: pick(rand, CORES_SORTE),
    energiaPercent,
    energiaLabel,
    fraseCompartilhar: pick(rand, FRASES_COMPARTILHAR),
  };
}
