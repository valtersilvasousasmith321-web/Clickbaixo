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

const FRASES_GERAL = [
  "O dia pede mais calma do que pressa: uma decisão importante fica melhor se esperar algumas horas antes de ser fechada.",
  "Uma conversa parada pode render um bom avanço hoje, principalmente se você for quem dá o primeiro passo.",
  "A energia está mais voltada pra dentro — bom dia pra organizar ideias antes de colocar algo novo em prática.",
  "Pequenos imprevistos podem aparecer, mas nada que uma dose de paciência não resolva até o fim do dia.",
  "Boa fase pra encerrar o que está pela metade antes de começar outra coisa — o foco rende mais que a pressa hoje.",
  "Uma notícia ou mensagem inesperada pode mudar os planos do dia — vale manter a agenda mais flexível que o normal.",
  "O ambiente ao redor pede atenção: gente próxima pode precisar de um ombro ou de um conselho sem nem pedir direto.",
  "Dia favorável pra resolver pendências burocráticas ou aquele papel que está acumulando há tempo.",
  "A intuição está mais afiada que o normal — se algo parecer errado antes mesmo de você entender o porquê, vale escutar.",
  "Boa disposição pra sair da rotina, mas sem exagerar nos compromissos — melhor fazer pouco e bem feito.",
  "Um reconhecimento por algo que você fez há um tempo pode aparecer hoje, mesmo que em forma de elogio simples.",
  "Vale desconfiar de promessa fácil demais — checar duas vezes antes de confiar de primeira.",
  "O humor pode oscilar ao longo do dia; nada que uma pausa de verdade, sem tela, não ajude a equilibrar.",
  "Boa hora pra se reconectar com alguém que você deixou de lado sem querer — uma mensagem simples já resolve.",
  "O dia favorece quem organiza antes de agir — rascunhar o plano por escrito evita retrabalho depois.",
  "Uma oportunidade pode aparecer disfarçada de trabalho chato — vale olhar com mais atenção antes de recusar.",
];

const FRASES_AMOR = [
  "No campo afetivo, um gesto pequeno pode pesar mais que qualquer palavra bonita hoje.",
  "Quem está em um relacionamento pode sentir vontade de retomar algo que ficou pra trás — vale a conversa sincera.",
  "Solteiros podem receber um sinal de interesse vindo de onde menos esperavam.",
  "A sinceridade rende mais que o silêncio hoje — dizer o que incomoda evita mal-entendido maior depois.",
  "Dia bom pra reforçar quem já está por perto, em vez de correr atrás de algo novo.",
  "Ciúme ou insegurança podem aparecer sem motivo claro — vale respirar antes de reagir.",
  "Uma lembrança do passado pode mexer com o coração, mas sem precisar virar ação nenhuma.",
  "Afeto em família ganha destaque hoje — um gesto de carinho simples cai bem.",
  "Quem está sozinho pode sentir mais vontade de companhia que o normal — não há nada de errado nisso.",
  "Hora de cuidar de quem já está do seu lado, com atenção em vez de cobrança.",
  "Um elogio sincero pode abrir uma porta que parecia fechada no campo afetivo.",
  "Evite decisão de relacionamento tomada no calor do momento — o dia de amanhã pensa melhor que o de hoje.",
  "A paciência com o parceiro ou pretendente rende mais hoje do que insistir em ter razão.",
  "Um reencontro, mesmo que rápido, pode deixar saudade boa pro resto da semana.",
];

const FRASES_DINHEIRO_TRABALHO = [
  "No trabalho, entregar menos coisas mas bem-feitas pesa mais hoje do que tentar abraçar tudo de uma vez.",
  "Gasto que parecia pequeno pode se somar e pesar no fim do mês — vale anotar antes de gastar.",
  "Uma proposta profissional pode surgir, mas sem pressa pra responder — perguntar os detalhes primeiro evita arrependimento.",
  "Bom dia pra organizar as contas ou revisar um planejamento financeiro que estava largado.",
  "Reconhecimento no trabalho pode vir de forma discreta, sem anúncio grande — mas ainda assim vale.",
  "Evite emprestar ou pegar emprestado hoje sem deixar tudo combinado por escrito.",
  "Um projeto parado pode voltar a andar se você der o primeiro passo em vez de esperar o convite.",
  "Boa fase pra negociar um preço ou prazo — a conversa tende a sair mais fácil do que parece.",
  "Cuidado redobrado com decisão financeira por impulso, principalmente em compra parcelada.",
  "Trabalho em equipe rende mais que tentar resolver tudo sozinho hoje.",
  "Uma ideia guardada há tempo pode finalmente ganhar espaço pra ser apresentada.",
  "Vale revisar um contrato ou combinado antigo antes de assumir um compromisso novo.",
  "Pequena economia feita hoje pode fazer diferença maior do que parece lá na frente.",
  "Reconhecer um erro no trabalho logo cedo evita problema maior mais pra frente no dia.",
];

const FRASES_SAUDE_HUMOR = [
  "O corpo pede atenção a detalhes simples hoje — água, sono e uma pausa de verdade fazem diferença.",
  "O humor tende a melhorar ao longo do dia, mesmo que comece mais pesado pela manhã.",
  "Uma dor de cabeça ou cansaço fora do normal pode ser só reflexo de noite maldormida — vale descansar cedo hoje.",
  "Atividade física leve ajuda a colocar a cabeça no lugar nas próximas horas.",
  "Evite forçar demais a rotina hoje — o corpo agradece um ritmo mais tranquilo.",
  "Um momento sozinho, sem tela nem barulho, pode render mais clareza que qualquer conversa.",
  "A irritação pode vir fácil hoje — contar até dez antes de responder evita desgaste à toa.",
  "Boa disposição física, mas vale não exagerar — o corpo cobra depois o que a empolgação promete agora.",
  "Cuidar da alimentação hoje rende energia extra pra encarar o restante da semana.",
  "O sono de hoje à noite pesa mais do que o normal — vale recolher mais cedo se der.",
  "Uma risada boa, mesmo que pequena, pode virar o ponto alto do dia.",
  "Ansiedade por algo que ainda nem aconteceu pode aparecer — vale lembrar que preocupação antecipada raramente ajuda.",
  "O ar livre faz bem hoje — uma caminhada curta já ajuda a clarear a cabeça.",
  "Vale ouvir o corpo antes que ele precise gritar mais alto — um descanso simples resolve agora.",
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
    geral: pickTwo(rand, FRASES_GERAL),
    amor: pickTwo(rand, FRASES_AMOR),
    dinheiroTrabalho: pickTwo(rand, FRASES_DINHEIRO_TRABALHO),
    saudeHumor: pickTwo(rand, FRASES_SAUDE_HUMOR),
    conselhoDia: pick(rand, CONSELHOS_DIA),
    evitarHoje: pick(rand, EVITAR_HOJE),
    compatibilidade: { sign: matchSign, texto: pick(rand, COMPATIBILIDADE_FRASES) },
    numeroSorte: 1 + Math.floor(rand() * 99),
    corSorte: pick(rand, CORES_SORTE),
    energiaPercent,
    energiaLabel,
  };
}
