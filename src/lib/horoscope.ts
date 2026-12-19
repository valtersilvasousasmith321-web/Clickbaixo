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
  "A semana começa mais devagar, mas ganha ritmo depois de terça — vale guardar energia pro meio de semana.",
  "Uma decisão que estava em aberto há dias tende a se resolver antes do fim de semana chegar.",
  "O clima geral é de reorganização: vale revisar a agenda da semana logo no começo, antes que ela te atropele.",
  "Uma notícia inesperada pode chegar no meio da semana, mudando um plano que parecia certo.",
  "Boa fase pra fechar pendências antigas — a semana favorece quem termina em vez de só começar coisas novas.",
  "O ambiente ao redor pede mais paciência que o normal nos primeiros dias, mas melhora com o passar da semana.",
  "A intuição ajuda bastante nas escolhas dessa semana — vale confiar no primeiro instinto mais do que de costume.",
  "Uma oportunidade que parecia pequena no início da semana pode crescer mais do que você esperava até o fim dela.",
];

const FRASES_AMOR_SEMANA = [
  "No campo afetivo, a semana favorece conversa sincera em vez de deixar o assunto se arrastar mais uns dias.",
  "Quem está em um relacionamento pode sentir vontade de retomar algo que ficou pra trás nos últimos tempos.",
  "Solteiros tendem a receber um sinal de interesse ao longo da semana, possivelmente vindo de onde menos esperavam.",
  "A paciência com quem está do seu lado rende mais essa semana do que insistir em ter razão numa discussão.",
  "Um reencontro ou uma lembrança do passado pode mexer com o coração no meio da semana.",
  "Dia bom pra reforçar quem já está por perto, principalmente perto do fim de semana.",
  "Ciúme ou insegurança podem aparecer sem motivo claro em algum momento da semana — vale respirar antes de reagir.",
  "Um elogio sincero, vindo de onde menos se espera, pode abrir uma porta que parecia fechada.",
];

const FRASES_DINHEIRO_SEMANA = [
  "No trabalho, a semana pede entregar menos coisas mas bem-feitas, em vez de tentar abraçar tudo de uma vez.",
  "Um gasto que parecia pequeno no início da semana pode se somar e pesar até o fim dela — vale anotar.",
  "Uma proposta profissional pode surgir ao longo da semana, mas sem pressa pra responder de primeira.",
  "Bom momento pra organizar as contas ou revisar um planejamento financeiro que estava largado há tempo.",
  "Reconhecimento no trabalho pode vir de forma discreta em algum dia dessa semana, sem anúncio grande.",
  "Um projeto parado pode voltar a andar se você der o primeiro passo logo no começo da semana.",
  "Boa fase pra negociar um preço ou prazo — a conversa tende a sair mais fácil do que parece essa semana.",
  "Cuidado redobrado com decisão financeira por impulso ao longo da semana, principalmente em compra parcelada.",
];

const FRASES_SAUDE_SEMANA = [
  "O corpo pede atenção a detalhes simples essa semana — água, sono e pausas de verdade fazem diferença.",
  "O humor tende a melhorar ao longo da semana, mesmo que ela comece mais pesada no início.",
  "Uma atividade física leve, nem que seja só uma caminhada, ajuda a equilibrar a semana inteira.",
  "Evite forçar demais a rotina nos primeiros dias — o corpo agradece um ritmo mais tranquilo até o meio da semana.",
  "Um momento sozinho, sem tela nem barulho, pode render mais clareza do que qualquer conversa essa semana.",
  "A irritação pode aparecer fácil em algum dia da semana — contar até dez antes de responder evita desgaste à toa.",
  "Cuidar da alimentação logo no início da semana rende energia extra pros dias mais puxados que vêm depois.",
  "O sono de uma das noites dessa semana pesa mais do que o normal — vale recolher mais cedo se puder escolher qual.",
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
    resumo: pickTwo(rand, FRASES_GERAL_SEMANA),
    amor: pickTwo(rand, FRASES_AMOR_SEMANA),
    dinheiroTrabalho: pickTwo(rand, FRASES_DINHEIRO_SEMANA),
    saudeHumor: pickTwo(rand, FRASES_SAUDE_SEMANA),
    melhorDia,
    conselho: pick(rand, CONSELHOS_SEMANA),
    compatibilidade: { sign: matchSign, texto: pick(rand, COMPATIBILIDADE_FRASES) },
    numeroSorte: 1 + Math.floor(rand() * 99),
    corSorte: pick(rand, CORES_SORTE),
    energiaPercent,
    energiaLabel,
  };
}

const FRASES_GERAL_MES = [
  "O mês começa pedindo organização e ganha tração a partir da segunda semana, quando as coisas tendem a engrenar.",
  "Uma decisão importante que vinha sendo adiada encontra espaço pra se resolver em algum ponto do mês.",
  "O clima geral do mês é de reorganização: vale revisar metas e prioridades logo nos primeiros dias.",
  "Uma notícia ou mudança de planos pode chegar no meio do mês, exigindo mais flexibilidade que o normal.",
  "Mês favorável pra fechar pendências antigas, em vez de só acumular ideias novas sem terminar as de antes.",
  "A intuição ajuda bastante nas escolhas desse mês — vale confiar mais no instinto do que na pressa de decidir.",
  "Uma oportunidade que parece pequena no início do mês pode crescer bem mais do que o esperado até o fim dele.",
  "O ambiente ao redor pede paciência extra nas primeiras semanas, com melhora nítida perto do fim do mês.",
];

const FRASES_AMOR_MES = [
  "No campo afetivo, o mês favorece conversa sincera em vez de deixar um assunto se arrastar por semanas.",
  "Quem está em um relacionamento pode sentir vontade de retomar algo que ficou pra trás há um tempo.",
  "Solteiros tendem a receber um sinal de interesse em algum momento do mês, possivelmente vindo de onde menos esperavam.",
  "A paciência com quem está do seu lado rende mais nesse mês do que insistir em ter razão.",
  "Um reencontro ou uma lembrança do passado pode mexer com o coração durante o mês.",
  "Mês bom pra reforçar quem já está por perto, em vez de correr atrás de algo totalmente novo.",
  "Ciúme ou insegurança podem aparecer sem motivo claro em alguma semana do mês — vale respirar antes de reagir.",
  "Um elogio sincero pode abrir uma porta que parecia fechada no campo afetivo em algum momento do mês.",
];

const FRASES_DINHEIRO_MES = [
  "No trabalho, o mês pede entregar menos coisas mas bem-feitas, em vez de tentar abraçar tudo de uma vez.",
  "Um gasto que parece pequeno no início do mês pode se somar e pesar no fechamento dele — vale anotar cedo.",
  "Uma proposta profissional pode surgir ao longo do mês, mas sem pressa pra responder de primeira.",
  "Bom momento pra organizar as contas ou revisar um planejamento financeiro que estava largado há meses.",
  "Reconhecimento no trabalho pode vir de forma discreta em algum ponto do mês, sem anúncio grande.",
  "Um projeto parado pode voltar a andar se você der o primeiro passo logo nas primeiras semanas do mês.",
  "Boa fase pra negociar um preço ou prazo mais longo — a conversa tende a sair mais fácil do que parece nesse mês.",
  "Cuidado redobrado com decisão financeira por impulso ao longo do mês, principalmente em compra parcelada.",
];

const FRASES_SAUDE_MES = [
  "O corpo pede atenção a hábitos simples esse mês — água, sono regular e pausas de verdade fazem diferença no fim dele.",
  "O humor tende a melhorar ao longo do mês, mesmo que ele comece mais pesado nas primeiras semanas.",
  "Uma atividade física leve e constante ao longo do mês ajuda a equilibrar o resto dele.",
  "Evite forçar demais a rotina nas primeiras semanas — o corpo agradece um ritmo mais tranquilo até engrenar.",
  "Momentos sozinho, sem tela nem barulho, rendem mais clareza do que qualquer conversa nesse mês.",
  "A irritação pode aparecer fácil em alguma semana do mês — contar até dez antes de responder evita desgaste à toa.",
  "Cuidar da alimentação logo nas primeiras semanas rende energia extra pros dias mais puxados do mês.",
  "Alguma noite de sono mal dormida ao longo do mês pesa mais do que o normal — vale priorizar descanso quando puder escolher.",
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
    resumo: pickTwo(rand, FRASES_GERAL_MES),
    amor: pickTwo(rand, FRASES_AMOR_MES),
    dinheiroTrabalho: pickTwo(rand, FRASES_DINHEIRO_MES),
    saudeHumor: pickTwo(rand, FRASES_SAUDE_MES),
    melhorSemana: pick(rand, SEMANAS_DO_MES),
    conselho: pick(rand, CONSELHOS_MES),
    compatibilidade: { sign: matchSign, texto: pick(rand, COMPATIBILIDADE_FRASES) },
    numeroSorte: 1 + Math.floor(rand() * 99),
    corSorte: pick(rand, CORES_SORTE),
    energiaPercent,
    energiaLabel,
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
