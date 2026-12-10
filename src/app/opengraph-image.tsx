import { ImageResponse } from "next/og";

export const alt = "Clickbaixo — Ofertas de verdade";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          // Mesmo par "fundo escuro de marca + dourado" usado no
          // rodapé/nav e na área VIP do site de verdade (antes era um
          // gradiente verde/vermelho que não batia com nenhuma cor real).
          backgroundImage:
            "radial-gradient(circle at 20% 20%, #c2750a 0%, transparent 40%), radial-gradient(circle at 85% 75%, #ffb703 0%, transparent 45%), linear-gradient(135deg, #14161a 0%, #1f2228 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 110,
            fontWeight: 800,
            color: "white",
            letterSpacing: -2,
          }}
        >
          Click
          <span style={{ color: "#ffb703" }}>baixo</span>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 24,
            fontSize: 34,
            color: "rgba(255,255,255,0.85)",
            textAlign: "center",
            maxWidth: 900,
          }}
        >
          As melhores ofertas da Amazon, Mercado Livre, AliExpress, Magalu e Shopee em TVs, celulares e eletrodomésticos
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 36,
            gap: 16,
          }}
        >
          {["Amazon e Mercado Livre", "Compra 100% segura", "Preços reais"].map(
            (t) => (
              <div
                key={t}
                style={{
                  display: "flex",
                  background: "rgba(255,255,255,0.12)",
                  color: "white",
                  padding: "10px 22px",
                  borderRadius: 999,
                  fontSize: 22,
                }}
              >
                {t}
              </div>
            )
          )}
        </div>
      </div>
    ),
    { ...size }
  );
}
