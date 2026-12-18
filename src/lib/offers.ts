import { promises as fs } from "fs";
import path from "path";
import { Redis } from "@upstash/redis";
import { isOfferExpired } from "@/lib/offer-expiry";
import { getPartnerName } from "@/lib/partner-name";

export interface Offer {
  id: string;
  title: string;
  category:
    | "tv"
    | "monitor-projetor"
    | "celular"
    | "celular-usado"
    | "notebook"
    | "acessorios-pc"
    | "eletrodomestico"
    | "beleza"
    | "ferramentas-utilidades"
    | "smartwatch"
    | "bolsas-mochilas"
    | "bijuterias-acessorios"
    | "calcados"
    | "roupas"
    | "casa"
    | "livros"
    | "suplementos"
    | "pet"
    | "jogos-games"
    | "brinquedos"
    | "bike-mobilidade"
    | "papelaria-arte"
    | "alimentos-bebidas"
    | "outro";
  priceOld: number | null;
  priceNew: number;
  imageUrl: string;
  // Link de afiliado Amazon (SiteStripe) — OU, quando isOwnProduct é true,
  // um link wa.me já pronto pra abrir o WhatsApp (ver /admin, que monta
  // esse link sozinho). Pro resto do site (card, página da oferta, link de
  // parceiro, JSON-LD) isso é só um link igual qualquer outro — não muda
  // nada no funcionamento, só o destino do clique.
  affiliateUrl: string;
  createdAt: string;
  // Produto próprio: o Valter comprou (ex.: um kit) e vende direto, sem
  // passar pela Amazon — o clique leva pro WhatsApp em vez do afiliado, e o
  // selo "Vendido pelo Clickbaixo" aparece no card. Opcional pra não
  // quebrar ofertas antigas (que são todas afiliadas).
  isOwnProduct?: boolean;
  // Preço líquido que o Valter quer ficar depois de pagar a comissão de um
  // parceiro — só usado como referência de cálculo no /admin, nunca
  // mostrado pro cliente final.
  netPrice?: number;
  // Histórico de preços anteriores (preenchido automaticamente a cada edição
  // de preço pelo painel /admin). Opcional pra não quebrar ofertas antigas
  // que ainda não têm esse campo. Usado pra mostrar "menor preço em X dias"
  // assim que houver histórico suficiente.
  priceHistory?: { price: number; recordedAt: string }[];
  // Marca uma oferta como parte de uma coleção temática (ex.: "black-friday",
  // "natal") — além de já pertencer a uma categoria fixa. Uma oferta pode
  // estar em mais de uma coleção (ex.: notebook que também é "black-friday").
  // Opcional pra não quebrar ofertas antigas sem esse campo. Ver
  // src/lib/collections.ts pra lista de coleções conhecidas.
  tags?: string[];
  // Produto do marketplace de vendedores terceiros (ver src/lib/marketplace.ts) —
  // renderizado na mesma grade de ofertas, mas o clique leva pro checkout
  // interno do marketplace em vez de um link de afiliado/WhatsApp. Esses
  // objetos são montados em tempo de renderização a partir de
  // MarketplaceProduct (nunca ficam salvos na lista de ofertas no Redis).
  marketplaceProductId?: string;
  marketplaceSellerName?: string;
  // Prazo de uma promoção relâmpago (ex.: "termina em 11:28:30" que a
  // Shopee mostra na página do produto) — timestamp ISO de quando o preço
  // anunciado deixa de valer. Opcional: a maioria das ofertas não tem prazo.
  // Depois que passa, a oferta some das vitrines públicas (home, categoria,
  // coleção, busca, sitemap) sozinha, sem precisar editar nada — assim
  // nunca fica no ar um preço de promoção que já acabou. Continua visível
  // e editável no /admin (com um aviso de "expirada"), e a página da oferta
  // em si continua abrindo normal caso alguém tenha o link salvo/compartilhado,
  // só com um aviso de que o prazo passou.
  expiresAt?: string;
}

// ---- Armazenamento ----
//
// Fonte de verdade em produção: Redis (Upstash, já conectado pro painel de
// estatísticas). Na Vercel, a pasta do deploy é só-leitura — gravar direto
// nela some a qualquer momento — então o painel /admin (adicionar, editar,
// excluir ofertas no site ao vivo) só funciona de verdade gravando no Redis.
//
// data/offers.json continua existindo e tem um papel importante: é como o
// Valter manda uma oferta nova (cola o link na conversa, eu edito este
// arquivo e publico). Toda vez que o site lê as ofertas, qualquer entrada
// NOVA do arquivo (que ainda não foi sincronizada) é copiada pro Redis
// automaticamente — sem precisar mexer no /admin pra isso.
//
// Importante: essa sincronização assume que o arquivo só recebe itens NOVOS
// no final (nunca edita ou remove uma oferta que já existia) — é exatamente
// como construímos esse arquivo até aqui. Editar ou excluir uma oferta que
// já foi sincronizada deve ser feito pelo painel /admin (isso grava direto
// no Redis), não editando uma entrada antiga do arquivo.
//
// Sem Redis configurado (ex.: rodando localmente sem as variáveis de
// ambiente), tudo cai de volta pro comportamento antigo: lê e grava só no
// arquivo — então continua funcionando local sem precisar de banco nenhum.

const DATA_FILE = path.join(process.cwd(), "data", "offers.json");
const REDIS_KEY = "offers:data";
// Ofertas que já foram excluídas pelo /admin (ou pelo diagnóstico de
// duplicadas/não-sincronizadas) — guardamos os ids aqui pra NUNCA
// resincronizar essas de volta, mesmo que elas continuem no arquivo (o
// arquivo é append-only por natureza, nunca apagamos linha de lá).
const REDIS_DELETED_IDS_KEY = "offers:deleted-ids";

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

async function readFile(): Promise<Offer[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as Offer[];
  } catch {
    return [];
  }
}

async function writeFile(offers: Offer[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(offers, null, 2), "utf-8");
}

async function getDeletedIds(kv: Redis): Promise<Set<string>> {
  const ids = (await kv.get<string[]>(REDIS_DELETED_IDS_KEY)) ?? [];
  return new Set(ids);
}

async function markAsDeleted(kv: Redis, id: string): Promise<void> {
  const ids = (await kv.get<string[]>(REDIS_DELETED_IDS_KEY)) ?? [];
  if (!ids.includes(id)) {
    ids.push(id);
    await kv.set(REDIS_DELETED_IDS_KEY, ids);
  }
}

// Sincroniza o arquivo local com o Redis por ID, não por posição/contagem.
//
// Antes disso comparava só o TAMANHO do arquivo com uma contagem salva
// ("já sincronizei os primeiros N") e copiava o resto a partir dali. Isso
// parecia funcionar, mas tinha um furo sério: se em algum momento uma
// função serverless antiga (de um deploy anterior, ainda "quente" na
// Vercel) rodasse essa sincronização com uma cópia do arquivo mais curta
// do que a realidade, ela travava a contagem num número menor — e qualquer
// oferta que ficasse "no meio do caminho" entre essa contagem errada e o
// tamanho real nunca mais era adicionada, porque a lógica só olhava pra
// frente a partir da contagem salva. Foi exatamente isso que fez só
// aparecer 234 das 314 ofertas no ar.
//
// Agora comparamos por ID: qualquer oferta do arquivo cujo id ainda não
// está no Redis (e que não foi excluída manualmente, ver REDIS_DELETED_IDS_KEY)
// é adicionada. Não importa a ordem, não importa se um deploy antigo rodou
// fora de hora — cada oferta só precisa aparecer no Redis uma vez, e o
// próprio sistema se corrige sozinho na primeira leitura seguinte.
async function readAll(): Promise<Offer[]> {
  const kv = getClient();
  if (!kv) return readFile();

  const [stored, fileOffers, deletedIds] = await Promise.all([
    kv.get<Offer[]>(REDIS_KEY),
    readFile(),
    getDeletedIds(kv),
  ]);

  const current = stored ?? [];
  const currentIds = new Set(current.map((o) => o.id));
  const newFromFile = fileOffers.filter(
    (o) => !currentIds.has(o.id) && !deletedIds.has(o.id)
  );

  if (newFromFile.length === 0) {
    return current;
  }

  const merged = [...current, ...newFromFile];
  await kv.set(REDIS_KEY, merged);
  return merged;
}

async function writeAll(offers: Offer[]): Promise<void> {
  const kv = getClient();
  if (kv) {
    await kv.set(REDIS_KEY, offers);
    return;
  }
  await writeFile(offers);
}

export async function getOffers(): Promise<Offer[]> {
  const offers = await readAll();
  return offers.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

// Mesma lista de getOffers(), mas sem as promoções relâmpago já vencidas —
// é o que toda vitrine pública (home, categoria, coleção, busca, sitemap)
// deve usar, pra nunca ficar exibindo/indexando um preço de oferta
// relâmpago que já acabou. O /admin continua usando getOffers() puro (sem
// filtrar) porque ele precisa enxergar e poder editar/apagar as expiradas.
export async function getActiveOffers(): Promise<Offer[]> {
  const offers = await getOffers();
  return offers.filter((o) => !isOfferExpired(o));
}

// Lista só-leitura: entradas que ainda existem no arquivo histórico
// (data/offers.json) mas já foram apagadas de vez do ar há algum tempo
// (estão em REDIS_DELETED_IDS_KEY). Não mexe em nada, só mostra quais
// linhas do arquivo já são "peso morto" e podem ser removidas com
// segurança do histórico — usada pelo botão de limpeza no /admin.
export async function getGhostFileEntries(): Promise<Offer[]> {
  const kv = getClient();
  if (!kv) return [];
  const [fileOffers, deletedIds] = await Promise.all([readFile(), getDeletedIds(kv)]);
  return fileOffers.filter((o) => deletedIds.has(o.id));
}

export async function addOffer(
  input: Omit<Offer, "id" | "createdAt">
): Promise<Offer> {
  const offers = await readAll();
  const offer: Offer = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  offers.push(offer);
  await writeAll(offers);
  return offer;
}

export async function addOffersBulk(
  inputs: Omit<Offer, "id" | "createdAt">[]
): Promise<Offer[]> {
  const offers = await readAll();
  const now = new Date().toISOString();
  const created = inputs.map((input) => ({
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
  }));
  offers.push(...created);
  await writeAll(offers);
  return created;
}

export async function updateOffer(
  id: string,
  patch: Partial<Omit<Offer, "id" | "createdAt">>
): Promise<Offer | null> {
  const offers = await readAll();
  const idx = offers.findIndex((o) => o.id === id);
  if (idx === -1) return null;

  const current = offers[idx];
  // Se o preço mudou, guarda o valor antigo no histórico antes de sobrescrever
  // — assim vamos acumulando dados reais pra mostrar "menor preço" no futuro,
  // sem precisar de nenhuma ação manual extra no cadastro.
  const priceChanged =
    typeof patch.priceNew === "number" && patch.priceNew !== current.priceNew;
  const priceHistory = priceChanged
    ? [
        ...(current.priceHistory ?? []),
        { price: current.priceNew, recordedAt: new Date().toISOString() },
      ]
    : current.priceHistory;

  offers[idx] = { ...current, ...patch, priceHistory };
  await writeAll(offers);
  return offers[idx];
}

export async function deleteOffer(id: string): Promise<boolean> {
  const offers = await readAll();
  const next = offers.filter((o) => o.id !== id);
  if (next.length === offers.length) return false;
  await writeAll(next);
  // Marca como excluída pra readAll() nunca mais trazer ela de volta do
  // arquivo (o arquivo nunca é limpo, então sem isso ela "ressuscitaria"
  // na próxima leitura).
  const kv = getClient();
  if (kv) await markAsDeleted(kv, id);
  return true;
}

// ---- Diagnóstico: duplicadas e "fantasmas" (no arquivo, nunca sincronizadas) ----
//
// Ferramenta de autodefesa do /admin: compara o arquivo local com o que
// está realmente no ar (Redis) e aponta dois tipos de problema —
// 1) "nao-sincronizada": está no arquivo mas nunca chegou no Redis (era
//    exatamente o bug corrigido acima; depois do conserto isso deve ficar
//    sempre vazio, mas a checagem continua existindo como alarme).
// 2) "duplicada": duas ou mais ofertas (no ar ou só no arquivo) com o
//    mesmo título — guarda a mais antiga (priorizando a que já está no ar)
//    e aponta as outras pra remoção.
export interface OfferDiagnostic {
  id: string;
  title: string;
  category: string;
  priceNew: number;
  createdAt: string;
  reasons: ("duplicada" | "nao-sincronizada" | "dados-invalidos")[];
  keepInstead?: string;
  // Detalhe do que especificamente está errado quando reasons inclui
  // "dados-invalidos" (ex.: "preço antigo menor que o novo", "imagem de
  // host inesperado pra Amazon") — mostrado no /admin pra não precisar
  // adivinhar o motivo.
  details?: string[];
}

const VALID_CATEGORIES = new Set<Offer["category"]>([
  "tv", "monitor-projetor", "celular", "celular-usado", "notebook", "acessorios-pc",
  "eletrodomestico", "beleza", "ferramentas-utilidades", "smartwatch", "bolsas-mochilas",
  "bijuterias-acessorios", "calcados", "roupas", "casa", "livros", "suplementos", "pet",
  "jogos-games", "brinquedos", "bike-mobilidade", "papelaria-arte", "alimentos-bebidas", "outro",
]);

// CDN de imagem esperado por parceiro — uma oferta com link de afiliado de
// um parceiro mas imagem hospedada em outro domínio é sinal forte de foto
// trocada (colou a imagem errada, ou o link errado) na hora do cadastro.
const EXPECTED_IMAGE_HOSTS: Record<string, string[]> = {
  "Amazon": ["m.media-amazon.com"],
  "Mercado Livre": ["http2.mlstatic.com"],
  "AliExpress": ["ae-pic-a1.aliexpress-media.com"],
  "Magalu": ["a-static.mlcdn.com.br"],
  "Shopee": [
    "down-zl-br.img.susercontent.com",
    "down-tx-br.img.susercontent.com",
    "down-bs-br.img.susercontent.com",
  ],
};

export async function diagnoseOffers(): Promise<OfferDiagnostic[]> {
  const kv = getClient();
  const fileOffers = await readFile();
  const liveOffers = kv ? (await kv.get<Offer[]>(REDIS_KEY)) ?? [] : fileOffers;
  const deletedIds = kv ? await getDeletedIds(kv) : new Set<string>();

  const liveIds = new Set(liveOffers.map((o) => o.id));
  const problems = new Map<string, OfferDiagnostic>();

  function flag(
    o: Offer,
    reason: "duplicada" | "nao-sincronizada" | "dados-invalidos",
    opts?: { keepInstead?: string; detail?: string }
  ) {
    const existing = problems.get(o.id);
    if (existing) {
      if (!existing.reasons.includes(reason)) existing.reasons.push(reason);
      if (opts?.keepInstead) existing.keepInstead = opts.keepInstead;
      if (opts?.detail) existing.details = [...(existing.details ?? []), opts.detail];
    } else {
      problems.set(o.id, {
        id: o.id,
        title: o.title,
        category: o.category,
        priceNew: o.priceNew,
        createdAt: o.createdAt,
        reasons: [reason],
        keepInstead: opts?.keepInstead,
        details: opts?.detail ? [opts.detail] : undefined,
      });
    }
  }

  // 1) No arquivo, não excluída, mas nunca sincronizada pro Redis.
  if (kv) {
    for (const o of fileOffers) {
      if (deletedIds.has(o.id)) continue;
      if (!liveIds.has(o.id)) flag(o, "nao-sincronizada");
    }
  }

  // Base de comparação pro resto do diagnóstico: tudo que existe (ao vivo +
  // só no arquivo), menos o que já foi excluído.
  const all: Offer[] = [...liveOffers];
  for (const o of fileOffers) {
    if (deletedIds.has(o.id)) continue;
    if (!all.some((x) => x.id === o.id)) all.push(o);
  }

  // Agrupa um conjunto de ofertas por uma chave e marca "duplicada" em
  // todo mundo do grupo menos a que vai ficar (prioriza a que já está no
  // ar, e entre essas a mais antiga).
  function flagDuplicateGroups(keyOf: (o: Offer) => string | null) {
    const byKey = new Map<string, Offer[]>();
    for (const o of all) {
      const key = keyOf(o);
      if (!key) continue;
      if (!byKey.has(key)) byKey.set(key, []);
      byKey.get(key)!.push(o);
    }
    for (const group of byKey.values()) {
      if (group.length < 2) continue;
      const sorted = [...group].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      const liveOnes = sorted.filter((o) => liveIds.has(o.id));
      const keep = (liveOnes[0] ?? sorted[0]).id;
      for (const o of sorted) {
        if (o.id === keep) continue;
        flag(o, "duplicada", { keepInstead: keep });
      }
    }
  }

  // 2) Duplicatas por título (ignorando maiúsculas/espaços nas pontas) —
  // pega o caso óbvio de cadastrar o mesmo produto duas vezes com o mesmo
  // texto.
  flagDuplicateGroups((o) => o.title.trim().toLowerCase());

  // 3) Duplicatas por link de afiliado — mais confiável que o título,
  // porque pega o mesmo produto cadastrado com títulos ligeiramente
  // diferentes (ex.: um com "NanoCell" no nome e outro sem).
  flagDuplicateGroups((o) => o.affiliateUrl || null);

  // 4) Dados inconsistentes: campo obrigatório vazio, preço sem sentido,
  // categoria que não existe mais, ou imagem hospedada num domínio que não
  // bate com o parceiro do link — sinal de foto trocada no cadastro.
  for (const o of all) {
    const details: string[] = [];
    if (!o.title || o.title.trim().length < 3) details.push("título vazio ou curto demais");
    if (!o.imageUrl) details.push("sem imagem");
    if (!o.affiliateUrl) details.push("sem link de afiliado/parceiro");
    if (typeof o.priceNew !== "number" || !(o.priceNew > 0)) {
      details.push("preço atual inválido");
    }
    if (o.priceOld != null && o.priceOld <= o.priceNew) {
      details.push("preço antigo não é maior que o novo (desconto não faz sentido)");
    }
    if (!VALID_CATEGORIES.has(o.category)) {
      details.push(`categoria "${o.category}" não existe mais`);
    }
    if (o.affiliateUrl && o.imageUrl) {
      const partner = getPartnerName(o.affiliateUrl);
      const expectedHosts = EXPECTED_IMAGE_HOSTS[partner];
      if (expectedHosts) {
        try {
          const actualHost = new URL(o.imageUrl).hostname;
          if (!expectedHosts.includes(actualHost)) {
            details.push(`imagem de host inesperado pra ${partner} (${actualHost}) — confira se é a foto certa`);
          }
        } catch {
          details.push("link de imagem inválido");
        }
      }
    }
    if (details.length > 0) {
      for (const d of details) flag(o, "dados-invalidos", { detail: d });
    }
  }

  return Array.from(problems.values());
}

// Apaga de vez uma oferta diagnosticada — tanto do Redis (se ela chegou a
// ficar no ar) quanto marcando como excluída (pra nunca mais resincronizar
// do arquivo, mesmo que a linha continue lá). Usada pelo botão "Excluir"
// do diagnóstico no /admin.
export async function purgeOffer(id: string): Promise<void> {
  const kv = getClient();
  if (!kv) {
    const fileOffers = await readFile();
    await writeFile(fileOffers.filter((o) => o.id !== id));
    return;
  }
  const stored = (await kv.get<Offer[]>(REDIS_KEY)) ?? [];
  const next = stored.filter((o) => o.id !== id);
  if (next.length !== stored.length) {
    await kv.set(REDIS_KEY, next);
  }
  await markAsDeleted(kv, id);
}

// Corrige uma oferta já sincronizada sem precisar editar pelo /admin, pra
// nenhuma "pendência" ficar entalada depois que uma oferta já foi pro ar:
// quando uma oferta tem a categoria OU as tags mudadas direto em
// data/offers.json (ex.: marcar uma oferta antiga numa coleção sazonal
// como "natal", feito batendo no arquivo em vez de editar pelo painel),
// isso sozinho NÃO muda nada no ar — o readAll() só adiciona itens NOVOS
// do arquivo, nunca atualiza um que já está no Redis (de propósito, pra
// não sobrescrever preço/edições feitas pelo /admin). Essa função varre as
// ofertas já sincronizadas e, pra cada uma que também existe no arquivo
// com categoria ou tags diferentes, atualiza só esses dois campos no
// Redis — nunca mexe em preço, título, imagem ou qualquer outro dado que
// só deve mudar por edição manual no painel.
export interface PendingSyncResult {
  id: string;
  title: string;
  field: "category" | "tags";
  from: string;
  to: string;
}

function tagsKey(tags: string[] | undefined): string {
  return JSON.stringify([...(tags ?? [])].sort());
}

export async function syncPendingFileChanges(): Promise<PendingSyncResult[]> {
  const kv = getClient();
  if (!kv) return [];

  const [stored, fileOffers] = await Promise.all([
    kv.get<Offer[]>(REDIS_KEY),
    readFile(),
  ]);
  const current = stored ?? [];
  const fileById = new Map(fileOffers.map((o) => [o.id, o]));

  const changes: PendingSyncResult[] = [];
  const next = current.map((offer) => {
    const fileOffer = fileById.get(offer.id);
    if (!fileOffer) return offer;

    let updated = offer;

    if (fileOffer.category !== offer.category) {
      changes.push({
        id: offer.id,
        title: offer.title,
        field: "category",
        from: offer.category,
        to: fileOffer.category,
      });
      updated = { ...updated, category: fileOffer.category };
    }

    if (tagsKey(fileOffer.tags) !== tagsKey(offer.tags)) {
      changes.push({
        id: offer.id,
        title: offer.title,
        field: "tags",
        from: (offer.tags ?? []).join(", ") || "(nenhuma)",
        to: (fileOffer.tags ?? []).join(", ") || "(nenhuma)",
      });
      updated = { ...updated, tags: fileOffer.tags };
    }

    return updated;
  });

  if (changes.length > 0) {
    await kv.set(REDIS_KEY, next);
  }
  return changes;
}
