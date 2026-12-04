/**
 * Normaliza texto pra busca: minúsculas e sem acentos. Assim, buscar
 * "eletronico" encontra "Eletrônico", "tv 4k" encontra "TV 4K", etc —
 * sem depender do usuário digitar o acento certo.
 */
export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}
