import { promises as fs } from "fs";
import path from "path";

export interface Offer {
  id: string;
  title: string;
  category:
    | "tv"
    | "celular"
    | "notebook"
    | "eletrodomestico"
    | "casa"
    | "outro";
  priceOld: number | null;
  priceNew: number;
  imageUrl: string;
  affiliateUrl: string; // link de afiliado Amazon (SiteStripe)
  createdAt: string;
}

// ATENÇÃO (persistência em produção):
// Na Vercel, o sistema de arquivos do deploy é somente leitura (exceto /tmp,
// que não é compartilhado entre instâncias e some a qualquer momento).
// Esse arquivo JSON funciona local (`npm run dev`) e serve de modelo de dados,
// mas em produção as ofertas cadastradas pelo painel NÃO vão persistir até
// trocarmos esta camada por um banco de verdade (Supabase é o indicado —
// grátis, Postgres, API simples). A troca é só nesta arquivo: as funções
// abaixo (getOffers/addOffer/updateOffer/deleteOffer) continuam com a mesma
// assinatura, só a implementação interna muda.

const DATA_FILE = path.join(process.cwd(), "data", "offers.json");

async function readAll(): Promise<Offer[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as Offer[];
  } catch {
    return [];
  }
}

async function writeAll(offers: Offer[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(offers, null, 2), "utf-8");
}

export async function getOffers(): Promise<Offer[]> {
  const offers = await readAll();
  return offers.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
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
  offers[idx] = { ...offers[idx], ...patch };
  await writeAll(offers);
  return offers[idx];
}

export async function deleteOffer(id: string): Promise<boolean> {
  const offers = await readAll();
  const next = offers.filter((o) => o.id !== id);
  if (next.length === offers.length) return false;
  await writeAll(next);
  return true;
}
