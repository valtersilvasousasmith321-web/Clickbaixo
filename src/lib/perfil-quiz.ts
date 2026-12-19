import type { CategoryKey } from "@/lib/categories";

// Teste "Qual é o seu perfil de compras?" — mesmo espírito do horóscopo
// (conteúdo leve, pessoal e compartilhável) só que o resultado aponta pra
// uma categoria REAL do catálogo, então vira um empurrão direto pra
// página de categoria em vez de só entreter.

export type QuizOption = {
  id: string;
  label: string;
  category: CategoryKey;
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: QuizOption[];
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    prompt: "Como você curte mais um dia de folga?",
    options: [
      { id: "q1a", label: "Jogando videogame até tarde", category: "jogos-games" },
      { id: "q1b", label: "Maratonando série ou filme", category: "tv" },
      { id: "q1c", label: "Treinando ou numa trilha", category: "suplementos" },
      { id: "q1d", label: "Arrumando e decorando a casa", category: "casa" },
      { id: "q1e", label: "Pedalando por aí", category: "bike-mobilidade" },
    ],
  },
  {
    id: "q2",
    prompt: "O que não pode faltar na sua bolsa ou mochila?",
    options: [
      { id: "q2a", label: "Celular com a bateria cheia", category: "celular" },
      { id: "q2b", label: "Notebook do trabalho", category: "notebook" },
      { id: "q2c", label: "Hidratante ou um batom", category: "beleza" },
      { id: "q2d", label: "Petisco pro seu pet", category: "pet" },
      { id: "q2e", label: "Caderno e caneta", category: "papelaria-arte" },
    ],
  },
  {
    id: "q3",
    prompt: "Se seu chefe liberasse um dia de folga de surpresa, você ia...",
    options: [
      { id: "q3a", label: "Resolver aquele conserto que vinha enrolando", category: "ferramentas-utilidades" },
      { id: "q3b", label: "Fazer compra de roupa e calçado", category: "roupas" },
      { id: "q3c", label: "Ficar jogando o dia inteiro", category: "jogos-games" },
      { id: "q3d", label: "Passear com seu pet", category: "pet" },
      { id: "q3e", label: "Ficar de TV ligada o dia todo", category: "tv" },
    ],
  },
  {
    id: "q4",
    prompt: "Qual é o seu sonho de consumo agora?",
    options: [
      { id: "q4a", label: "Um celular novo", category: "celular" },
      { id: "q4b", label: "Um notebook mais rápido", category: "notebook" },
      { id: "q4c", label: "Uma bike boa", category: "bike-mobilidade" },
      { id: "q4d", label: "Um kit completo de skincare", category: "beleza" },
      { id: "q4e", label: "Um equipamento ou suplemento pra treinar", category: "suplementos" },
    ],
  },
  {
    id: "q5",
    prompt: "O que te deixa mais satisfeito?",
    options: [
      { id: "q5a", label: "Casa organizada e bonita", category: "casa" },
      { id: "q5b", label: "Resolver um problema com a ferramenta certa", category: "ferramentas-utilidades" },
      { id: "q5c", label: "Terminar um desenho ou projeto criativo", category: "papelaria-arte" },
      { id: "q5d", label: "Zerar um jogo difícil", category: "jogos-games" },
      { id: "q5e", label: "Uma roupa nova combinando certinho", category: "roupas" },
    ],
  },
];

export type QuizProfile = {
  title: string;
  blurb: string;
  fraseCompartilhar: string;
};

// Um perfil por categoria possível nas opções acima — nome e texto
// escritos no mesmo tom "cold reading" leve do horóscopo, mas sempre
// amarrado numa categoria de produto de verdade.
export const QUIZ_PROFILES: Record<CategoryKey, QuizProfile> = {
  celular: {
    title: "Conectado 24/7",
    blurb:
      "Seu celular é praticamente uma extensão da sua mão — é nele que a vida acontece, do trabalho ao lazer. Faz sentido que ele seja o primeiro item a merecer atenção quando a bateria começa a segurar menos do que devia.",
    fraseCompartilhar: "Descobri meu perfil de compras no Clickbaixo — e claro que deu celular 😅",
  },
  notebook: {
    title: "Produtivo Raiz",
    blurb:
      "Você rende mais com a ferramenta certa do lado, e sabe que um notebook travando no meio de um prazo custa mais caro do que parece. Seu jeito de economizar é investir no que realmente sustenta sua rotina.",
    fraseCompartilhar: "Fiz o teste de perfil de compras do Clickbaixo e saiu bem a minha cara",
  },
  tv: {
    title: "Mestre do Streaming",
    blurb:
      "Pra você, um fim de tarde bom é sinônimo de tela boa e som que preenche a sala. Você entende que qualidade de imagem muda a experiência inteira — não é luxo, é sobre aproveitar de verdade o pouco tempo livre que sobra.",
    fraseCompartilhar: "Meu perfil de compras no Clickbaixo saiu certeiro, olha só",
  },
  "celular-usado": {
    title: "Esperto nas Escolhas",
    blurb:
      "Você não liga pra rótulo de \"novo\" quando um seminovo bem cuidado resolve igual, por bem menos. Esse olhar prático é o que te faz economizar sem abrir mão de ter um aparelho bom na mão.",
    fraseCompartilhar: "Descobri meu perfil de compras no Clickbaixo — bateu certinho",
  },
  "acessorios-pc": {
    title: "Detalhista de Setup",
    blurb:
      "Pra você o detalhe é o que faz a diferença: um mouse bom, um teclado gostoso de digitar, um cabo que não atrapalha. São essas pequenas melhorias que deixam o dia a dia mais leve.",
    fraseCompartilhar: "Fiz o teste do Clickbaixo e saiu exatamente o que eu curto",
  },
  eletrodomestico: {
    title: "Casa Funcionando",
    blurb:
      "Você sabe o quanto um eletrodoméstico que realmente funciona bem facilita a rotina inteira — e o quanto um que vive dando problema rouba seu tempo e sua paciência todo santo dia.",
    fraseCompartilhar: "Meu perfil de compras no Clickbaixo saiu bem a minha cara",
  },
  beleza: {
    title: "Cuidando de Si",
    blurb:
      "Separar um tempo pra cuidar de você não é vaidade, é manutenção — e isso aparece nas suas escolhas. Um bom produto de beleza rende semanas de um cuidado que vale muito mais do que o preço na etiqueta.",
    fraseCompartilhar: "Fiz o teste de perfil no Clickbaixo e saiu muito a minha cara",
  },
  "ferramentas-utilidades": {
    title: "Faz-Tudo",
    blurb:
      "Você é do tipo que resolve — com a ferramenta certa, qualquer conserto vira só mais uma tarefa riscada da lista. Essa autonomia economiza tempo, dinheiro de mão de obra e, no fim, um bocado de dor de cabeça.",
    fraseCompartilhar: "Descobri meu perfil de compras no Clickbaixo — bem a minha cara",
  },
  smartwatch: {
    title: "Antenado no Próprio Ritmo",
    blurb:
      "Você gosta de acompanhar de perto: passos, sono, notificação na hora certa. Um bom smartwatch vira parceiro silencioso do seu dia, sem precisar ficar com o celular na mão toda hora.",
    fraseCompartilhar: "Meu perfil de compras no Clickbaixo saiu certinho",
  },
  "bolsas-mochilas": {
    title: "Sempre Pronto Pra Sair",
    blurb:
      "Pra você, uma bolsa ou mochila boa é sobre organização e praticidade no dia a dia — cada coisa no seu lugar, pronta pra sair de casa sem perder tempo procurando nada.",
    fraseCompartilhar: "Fiz o teste de perfil no Clickbaixo e saiu bem a minha cara",
  },
  "bijuterias-acessorios": {
    title: "Antenado no Estilo",
    blurb:
      "Você sabe que é o detalhe que fecha o visual — um acessório bem escolhido muda a cara de qualquer produção sem precisar gastar muito pra isso.",
    fraseCompartilhar: "Meu perfil de compras no Clickbaixo saiu na mosca",
  },
  calcados: {
    title: "Antenado no Estilo",
    blurb:
      "Pra você, calçado bom é a base de tudo — conforto e estilo andam juntos, e um par bem escolhido carrega o visual inteiro sem esforço.",
    fraseCompartilhar: "Fiz o teste de perfil no Clickbaixo e saiu bem a minha cara",
  },
  roupas: {
    title: "Antenado no Estilo",
    blurb:
      "Você presta atenção em como as peças combinam entre si, e sabe que trocar o guarda-roupa de vez em quando é parte de se sentir bem na própria pele.",
    fraseCompartilhar: "Descobri meu perfil de compras no Clickbaixo — saiu certeiro",
  },
  casa: {
    title: "Lar Doce Lar",
    blurb:
      "Casa organizada e bem cuidada é prioridade pra você — não é sobre perfeição, é sobre ter um lugar que realmente parece seu quando a porta fecha no fim do dia.",
    fraseCompartilhar: "Meu perfil de compras no Clickbaixo saiu bem a minha cara",
  },
  livros: {
    title: "Mente Sempre Ativa",
    blurb:
      "Você é do tipo que sempre tem um livro por perto — seja pra aprender, relaxar ou só fugir um pouco da correria. Pra você, um bom livro vale mais do que qualquer tela.",
    fraseCompartilhar: "Fiz o teste de perfil no Clickbaixo e saiu certinho",
  },
  suplementos: {
    title: "Modo Fitness Ativado",
    blurb:
      "Treino é rotina, não exceção, e você sabe que o resultado vem de constância aliada ao suporte certo — seja um suplemento, seja o equipamento que facilita cada sessão.",
    fraseCompartilhar: "Meu perfil de compras no Clickbaixo saiu certeiro, modo fitness ativado",
  },
  pet: {
    title: "Apaixonado por Pet",
    blurb:
      "Seu bichinho entra na conta de tudo — e você faz questão de que ele tenha o que precisa, do petisco ao brinquedo, porque o bem-estar dele é, de verdade, parte do seu.",
    fraseCompartilhar: "Fiz o teste de perfil no Clickbaixo e, claro, deu pet",
  },
  "jogos-games": {
    title: "Gamer de Carteirinha",
    blurb:
      "Pra você, jogar não é só passatempo — é onde a cabeça desliga de verdade. Um bom equipamento faz toda diferença entre uma sessão travada e uma sessão de ficar até tarde sem perceber.",
    fraseCompartilhar: "Fiz o teste de perfil do Clickbaixo e, claro, saiu gamer",
  },
  brinquedos: {
    title: "Guardião da Diversão",
    blurb:
      "Você entende o valor de um brinquedo que realmente prende a atenção e faz rir — seja pra um filho, sobrinho ou pra guardar um pouco da criança que ainda mora em você.",
    fraseCompartilhar: "Meu perfil de compras no Clickbaixo saiu bem a minha cara",
  },
  "bike-mobilidade": {
    title: "Sempre em Movimento",
    blurb:
      "Ficar parado não é bem o seu estilo — pedalar, se deslocar, estar em movimento é parte de como você recarrega a energia pro resto do dia.",
    fraseCompartilhar: "Descobri meu perfil de compras no Clickbaixo — sempre em movimento",
  },
  "papelaria-arte": {
    title: "Criativo Nato",
    blurb:
      "Você precisa de espaço pra colocar ideias pra fora — um caderno bom, um material de qualidade fazem diferença real na hora de criar, seja por trabalho ou só por prazer.",
    fraseCompartilhar: "Fiz o teste de perfil no Clickbaixo e, claro, deu criativo",
  },
  "alimentos-bebidas": {
    title: "Apreciador de Boas Coisas",
    blurb:
      "Você gosta de cuidar também desse lado — um bom café, uma bebida ou um alimento especial fazem parte do que te dá prazer no dia a dia, sem precisar de ocasião especial.",
    fraseCompartilhar: "Fiz o teste de perfil no Clickbaixo e saiu bem a minha cara",
  },
  "monitor-projetor": {
    title: "Mestre do Streaming",
    blurb:
      "Imagem boa muda tudo pra você, seja assistindo, jogando ou trabalhando — um bom monitor ou projetor é investimento direto na sua experiência de todo dia.",
    fraseCompartilhar: "Meu perfil de compras no Clickbaixo saiu certeiro",
  },
  outro: {
    title: "Explorador de Achados",
    blurb:
      "Seu perfil é diverso — você gosta de garimpar um bom achado onde ele aparecer, sem se prender a uma categoria só. O jeito certo de aproveitar é ficar de olho em tudo que pinta de oferta boa.",
    fraseCompartilhar: "Fiz o teste de perfil no Clickbaixo, vale a pena fazer também",
  },
};

export function computeQuizResult(selectedCategories: CategoryKey[]): CategoryKey {
  const counts = new Map<CategoryKey, number>();
  for (const cat of selectedCategories) {
    counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }
  let winner: CategoryKey = selectedCategories[0] ?? "outro";
  let best = -1;
  for (const cat of selectedCategories) {
    const n = counts.get(cat) ?? 0;
    if (n > best) {
      best = n;
      winner = cat;
    }
  }
  return winner;
}
