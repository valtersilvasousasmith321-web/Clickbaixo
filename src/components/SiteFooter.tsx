import Link from "next/link";
import { SITE_INFO } from "@/lib/site-info";
import { LockIcon } from "@/components/icons";
import { CATEGORY_LABELS, CATEGORY_ORDER, type CategoryKey } from "@/lib/categories";

// Rodapé compartilhado entre a home e as páginas de categoria — um só
// lugar pra manter o aviso de afiliado, os links institucionais e os
// dados da empresa consistentes em todo o site.
export default function SiteFooter({
  categories = CATEGORY_ORDER,
}: {
  categories?: CategoryKey[];
}) {
  return (
    <footer className="site-footer">
      <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-sm">
        <div className="col-span-2 sm:col-span-1">
          <span className="font-extrabold text-white text-lg">
            Click<span className="text-accent">baixo</span>
          </span>
          <p className="text-white/40 mt-2 text-xs leading-relaxed">
            Curadoria diária das melhores ofertas de eletrônicos e casa na Amazon, no
            Mercado Livre, na AliExpress, no Magalu e em vendedores verificados.
          </p>
          <div className="flex items-center gap-1.5 mt-3 text-white/40 text-[11px]">
            <LockIcon className="w-3.5 h-3.5 text-accent shrink-0" />
            Conexão segura (HTTPS)
          </div>
        </div>

        <div>
          <h4 className="text-white/80 font-semibold mb-2 text-xs uppercase tracking-wide">
            Categorias
          </h4>
          <ul className="space-y-1.5 text-white/45">
            {categories.map((key) => (
              <li key={key}>
                <Link href={`/#${key}`} className="hover:text-white/80 transition-colors">
                  {CATEGORY_LABELS[key]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-white/80 font-semibold mb-2 text-xs uppercase tracking-wide">
            Institucional
          </h4>
          <ul className="space-y-1.5 text-white/45">
            <li>
              <Link href="/#duvidas" className="hover:text-white/80 transition-colors">
                Perguntas Frequentes
              </Link>
            </li>
            <li>
              <Link href="/politica-de-privacidade" className="hover:text-white/80 transition-colors">
                Política de Privacidade
              </Link>
            </li>
            <li>
              <Link href="/termos-de-uso" className="hover:text-white/80 transition-colors">
                Termos de Uso
              </Link>
            </li>
            <li>
              <Link href="/acessibilidade" className="hover:text-white/80 transition-colors">
                Acessibilidade
              </Link>
            </li>
            <li>
              <a href={`mailto:${SITE_INFO.email}`} className="hover:text-white/80 transition-colors">
                Fale conosco
              </a>
            </li>
          </ul>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <h4 className="text-white/80 font-semibold mb-2 text-xs uppercase tracking-wide">
            Aviso de Afiliado
          </h4>
          <p className="text-white/40 text-xs leading-relaxed">
            O {SITE_INFO.siteName} participa do Programa de Associados da Amazon, do Programa
            de Afiliados e Criadores do Mercado Livre, do Programa de Afiliados da AliExpress
            e do Influenciador Magalu, recebendo uma comissão por compras qualificadas feitas
            através dos links deste site, sem custo adicional para você.
            Preços e disponibilidade podem mudar a qualquer momento no site do parceiro.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-white/35">
          <p>
            {SITE_INFO.legalName} ({SITE_INFO.tradeName}) — CNPJ {SITE_INFO.cnpj}
          </p>
          <p>
            © {new Date().getFullYear()} {SITE_INFO.siteName}. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
