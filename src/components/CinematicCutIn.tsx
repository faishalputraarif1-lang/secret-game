import React, { useEffect, useRef } from "react";
import { CutInMode, drawStreetFighterCutIn } from "../game/sprites";

interface CinematicCutInProps {
  mode: CutInMode;
}

const CUTIN_TITLES: Record<
  CutInMode,
  { actor: string; moveName: string; accent: string }
> = {
  assa_fire: {
    actor: "ASSA — JURUS API",
    moveName: "TEBASAN BARA API!!",
    accent: "text-orange-300",
  },
  assa_water: {
    actor: "ASSA — JURUS AIR",
    moveName: "OMBAK TRISULA SAMUDRA!!",
    accent: "text-sky-300",
  },
  assa_wind: {
    actor: "ASSA — JURUS ANGIN",
    moveName: "BADAI SABIT TOPAN!!",
    accent: "text-emerald-300",
  },
  boss_fire: {
    actor: "MALAKATH — SERANGAN BOS",
    moveName: "SEMBURAN API NERAKA!!",
    accent: "text-rose-300",
  },
  boss_lightning: {
    actor: "MALAKATH — SERANGAN BOS",
    moveName: "PETIR GERBANG KUTUKAN!!",
    accent: "text-amber-300",
  },
  snoopy_flower: {
    actor: "SNOOPY — HADIAH SPESIAL",
    moveName: "BUNGA ULANG TAHUN ASSA!!",
    accent: "text-pink-300",
  },
  sall_gift: {
    actor: "SALL — KEJUTAN UTAMA",
    moveName: "KOTAK HADIAH SPESIAL!!",
    accent: "text-amber-300",
  },
};

export const CinematicCutIn: React.FC<CinematicCutInProps> = ({ mode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const meta = CUTIN_TITLES[mode];
  const isRightSide = mode === "boss_fire" || mode === "boss_lightning" || mode === "sall_gift";

  useEffect(() => {
    let raf = 0;
    const start = performance.now();

    const render = (now: number) => {
      const elapsed = (now - start) / 1000;
      const progress = Math.min(1, elapsed / 1.1);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          drawStreetFighterCutIn(ctx, mode, now / 1000, progress);
        }
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 pointer-events-none animate-pop-in">
      <div className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden">
        <canvas
          ref={canvasRef}
          width={160}
          height={90}
          className="w-full h-full object-cover pixelated"
        />

        {/* Teks Jurus ala Street Fighter di sisi berlawanan karakter */}
        <div
          className={`absolute bottom-5 sm:bottom-8 px-4 sm:px-8 max-w-full ${
            isRightSide ? "left-3 sm:left-8 text-left" : "right-3 sm:right-8 text-right"
          }`}
        >
          <p className="font-pixel text-[10px] sm:text-xs text-white/90 drop-shadow-[0_2px_0_#000]">
            {meta.actor}
          </p>
          <h2
            className={`font-pixel text-base sm:text-2xl md:text-3xl ${meta.accent} drop-shadow-[0_4px_0_#000] tracking-wide mt-1`}
          >
            {meta.moveName}
          </h2>
        </div>
      </div>
    </div>
  );
};
