import React, { useEffect, useRef, useState } from "react";
import { CHARACTER_NAMES, CharacterId, DialogueLine, Expression } from "../game/config";
import { drawComicPortrait } from "../game/sprites";
import { audio } from "../game/audio";

interface PortraitCanvasProps {
  charId: CharacterId;
  expression: Expression;
  mouthOpen: boolean;
  active: boolean;
}

const PortraitCanvas: React.FC<PortraitCanvasProps> = ({
  charId,
  expression,
  mouthOpen,
  active,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          drawComicPortrait(ctx, charId, expression, mouthOpen, now / 1000);
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [charId, expression, mouthOpen]);

  return (
    <div
      className={`relative shrink-0 rounded-xl border-3 transition-transform duration-150 overflow-hidden shadow-lg ${
        active
          ? "border-amber-300 scale-100 opacity-100 bg-slate-900"
          : "border-slate-600 scale-95 opacity-60 bg-slate-950"
      }`}
      style={{ width: "clamp(72px, 12vw, 112px)", height: "clamp(72px, 12vw, 112px)" }}
    >
      <canvas
        ref={canvasRef}
        width={64}
        height={64}
        className="w-full h-full pixelated block"
      />
    </div>
  );
};

interface PortraitBoxProps {
  line: DialogueLine;
  onNext: () => void;
}

export const PortraitBox: React.FC<PortraitBoxProps> = ({ line, onNext }) => {
  const [visibleChars, setVisibleChars] = useState(0);
  const [mouthOpen, setMouthOpen] = useState(false);

  const fullText = line.text;
  const isDone = visibleChars >= fullText.length;

  useEffect(() => {
    setVisibleChars(0);
    setMouthOpen(false);
  }, [line]);

  useEffect(() => {
    if (isDone) {
      setMouthOpen(false);
      return;
    }

    const timer = window.setInterval(() => {
      setVisibleChars((prev) => {
        const next = prev + 1;
        const ch = fullText[prev];
        if (ch && ch !== " " && next % 2 === 0) {
          audio.playTalkBlip(line.speaker);
        }
        setMouthOpen(ch !== " " && next % 3 !== 0);
        return next;
      });
    }, 24);

    return () => clearInterval(timer);
  }, [fullText, isDone, line.speaker]);

  const handleTap = () => {
    audio.unlock();
    if (!isDone) {
      setVisibleChars(fullText.length);
      setMouthOpen(false);
    } else {
      audio.playConfirm();
      onNext();
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const leftChar: CharacterId =
    line.side === "left" ? line.speaker : line.partner ?? (line.speaker === "assa" ? "snoopy" : "assa");
  const leftExpr: Expression =
    line.side === "left" ? line.expression : line.partnerExpression ?? "neutral";

  const rightChar: CharacterId =
    line.side === "right" ? line.speaker : line.partner ?? (line.speaker === "assa" ? "snoopy" : "assa");
  const rightExpr: Expression =
    line.side === "right" ? line.expression : line.partnerExpression ?? "neutral";

  return (
    <div
      onClick={handleTap}
      role="button"
      tabIndex={0}
      aria-label="Lanjutkan dialog"
      className="absolute inset-x-0 bottom-0 z-30 p-3 sm:p-5 bg-gradient-to-t from-[#090a14]/95 via-[#090a14]/80 to-transparent cursor-pointer"
    >
      <div className="max-w-4xl mx-auto flex items-end gap-2 sm:gap-4">
        {/* Portrait Kiri */}
        <PortraitCanvas
          charId={leftChar}
          expression={leftExpr}
          mouthOpen={line.side === "left" && mouthOpen}
          active={line.side === "left"}
        />

        {/* Balon Teks Komik */}
        <div className="relative flex-1 bg-[#fffdf7] text-slate-900 rounded-2xl border-4 border-slate-900 p-3 sm:p-4 shadow-[0_6px_0_#0f172a] min-h-[96px] sm:min-h-[112px] flex flex-col justify-between animate-pop-in">
          {/* Ekor balon menunjuk pembicara */}
          {line.side === "left" ? (
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -left-3.5 bottom-6 w-4 h-4 bg-[#fffdf7] border-l-4 border-b-4 border-slate-900 rotate-45"
            />
          ) : (
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -right-3.5 bottom-6 w-4 h-4 bg-[#fffdf7] border-r-4 border-t-4 border-slate-900 rotate-45"
            />
          )}

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-pixel text-xs sm:text-sm text-indigo-900 tracking-wide">
                {CHARACTER_NAMES[line.speaker]}
              </span>
              <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
                {isDone ? "Ketuk untuk lanjut" : "..."}
              </span>
            </div>
            <p className="text-sm sm:text-base md:text-lg font-extrabold leading-snug text-slate-900">
              {fullText.slice(0, visibleChars)}
            </p>
          </div>

          <div className="flex justify-end mt-2">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-300 border-2 border-slate-900 text-slate-900 font-pixel text-[11px] sm:text-xs whitespace-nowrap">
              {isDone ? "Lanjut ▸" : "Percepat ▸"}
            </span>
          </div>
        </div>

        {/* Portrait Kanan */}
        <PortraitCanvas
          charId={rightChar}
          expression={rightExpr}
          mouthOpen={line.side === "right" && mouthOpen}
          active={line.side === "right"}
        />
      </div>
    </div>
  );
};
