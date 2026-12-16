"use client";

import { useEffect, useState } from "react";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";

const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
// Mesmos blocos já usados no site (quadrado do meio do feed + faixa do
// topo/rodapé) — a Adsterra só nos deu esses tamanhos de anúncio; não dá
// pra criar um formato maior sem acesso ao painel da conta. Pra não ficar
// pequeno numa TV, a gente aumenta visualmente os dois com CSS (escala) e
// mostra os dois juntos, o que também é mais espaço de anúncio de verdade
// (dois blocos, não só um).
const ADSTERRA_SQUARE = { key: "11cc98364254e7ad3808c8caa67068ad", width: 300, height: 250, scale: 2 };
const ADSTERRA_LEADERBOARD = { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90, scale: 1.6 };

function ScaledAd({ ad }: { ad: { key: string; width: number; height: number; scale: number } }) {
  return (
    <div style={{ width: ad.width * ad.scale, height: ad.height * ad.scale, overflow: "hidden" }}>
      <div
        style={{
          width: ad.width,
          height: ad.height,
          transform: `scale(${ad.scale})`,
          transformOrigin: "top left",
        }}
      >
        <AdSlotAdsterra
          width={ad.width}
          height={ad.height}
          adKey={ad.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ad.key}`}
        />
      </div>
    </div>
  );
}

const TROCA_MS = 20_000; // a cada 20s muda de publicidade
const RECARREGA_MS = 30 * 60 * 1000; // recarrega a página a cada 30min pra pegar banners novos/removidos

interface Banner {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl?: string;
}

type Slide = { kind: "banner"; banner: Banner } | { kind: "ad" };

// Intercala 1 anúncio da Adsterra a cada 2 banners nossos/de parceiros —
// é o que o Valter pediu: misturar os dois no rodízio.
function buildSlides(banners: Banner[]): Slide[] {
  if (banners.length === 0) return [{ kind: "ad" }];
  const slides: Slide[] = [];
  banners.forEach((banner, i) => {
    slides.push({ kind: "banner", banner });
    if (i % 2 === 1) slides.push({ kind: "ad" });
  });
  if (slides[slides.length - 1].kind !== "ad") slides.push({ kind: "ad" });
  return slides;
}

export default function VitrineDisplay() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    fetch("/api/vitrine")
      .then((r) => r.json())
      .then((data) => setBanners(Array.isArray(data.banners) ? data.banners : []))
      .catch(() => setBanners([]))
      .finally(() => setLoaded(true));

    const reloadTimer = setTimeout(() => window.location.reload(), RECARREGA_MS);
    return () => clearTimeout(reloadTimer);
  }, []);

  const slides = buildSlides(banners);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, TROCA_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides.length]);

  if (!loaded) {
    return <div style={{ background: "#0b0d12", width: "100vw", height: "100vh" }} />;
  }

  const current = slides[index % slides.length];

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        background: "linear-gradient(135deg, #0b0d12 0%, #151a24 55%, #0b0d12 100%)",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {slides.map((slide, i) => {
        const active = i === index % slides.length;
        return (
          <div
            key={slide.kind === "banner" ? slide.banner.id : `ad-${i}`}
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 24,
              padding: 32,
              opacity: active ? 1 : 0,
              transition: "opacity 900ms ease",
              pointerEvents: active ? "auto" : "none",
            }}
          >
            {slide.kind === "banner" ? (
              <a
                href={slide.banner.linkUrl || undefined}
                style={{
                  display: "flex",
                  maxWidth: "92vw",
                  maxHeight: "80vh",
                  borderRadius: 24,
                  overflow: "hidden",
                  boxShadow: "0 24px 80px rgba(0,0,0,0.55)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.banner.imageUrl}
                  alt={slide.banner.title}
                  style={{ maxWidth: "92vw", maxHeight: "80vh", objectFit: "contain", display: "block" }}
                />
              </a>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 20,
                  padding: 40,
                  borderRadius: 24,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  boxShadow: "0 24px 80px rgba(0,0,0,0.45)",
                }}
              >
                <ScaledAd ad={ADSTERRA_SQUARE} />
                <ScaledAd ad={ADSTERRA_LEADERBOARD} />
              </div>
            )}
          </div>
        );
      })}

      <div
        style={{
          position: "absolute",
          bottom: 28,
          left: 0,
          right: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
        }}
      >
        {slides.map((_, i) => (
          <span
            key={i}
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              background: i === index % slides.length ? "#f97316" : "rgba(255,255,255,0.25)",
              transition: "background 300ms ease",
            }}
          />
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          top: 24,
          left: 28,
          color: "rgba(255,255,255,0.55)",
          fontFamily: "system-ui, sans-serif",
          fontWeight: 700,
          fontSize: 18,
          letterSpacing: 0.4,
        }}
      >
        Clickbaixo
      </div>
    </div>
  );
}
