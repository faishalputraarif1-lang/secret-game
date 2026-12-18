import React, { useState } from "react";
import { ChestRiddleConfig, WEAPONS, checkRiddleAnswer } from "../game/config";
import { audio } from "../game/audio";
import { WeaponIconCanvas } from "./WeaponIconCanvas";

interface RiddleModalProps {
  riddle: ChestRiddleConfig;
  onSolved: (riddle: ChestRiddleConfig) => void;
  onClose: () => void;
}

export const RiddleModal: React.FC<RiddleModalProps> = ({
  riddle,
  onSolved,
  onClose,
}) => {
  const [answer, setAnswer] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const weapon = WEAPONS[riddle.weaponId];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    audio.unlock();
    if (checkRiddleAnswer(riddle, answer)) {
      audio.playChestOpen();
      setErrorMsg(null);
      setSolved(true);
    } else {
      audio.playError();
      setErrorMsg("Hmm, kodenya belum tepat nih! Coba ingat lagi ya.");
    }
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#1e1b38] border-4 border-amber-300 rounded-2xl p-5 sm:p-6 shadow-2xl animate-pop-in">
        {!solved ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-pixel text-xs text-amber-300">
                {riddle.chestLabel}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold min-h-[36px]"
              >
                Tutup
              </button>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-white leading-snug">
              {riddle.question}
            </h3>

            <p className="text-xs text-slate-300">
              Petunjuk: {riddle.hint}
            </p>

            <input
              type="text"
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={riddle.placeholder}
              autoFocus
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border-2 border-indigo-400 text-white text-base font-bold focus:outline-none focus:border-amber-300"
            />

            {errorMsg && (
              <p className="text-sm font-bold text-rose-300">{errorMsg}</p>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-pixel text-xs sm:text-sm min-h-[48px] transition-transform cursor-pointer"
              >
                Buka Peti
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center space-y-4">
            <p className="font-pixel text-xs text-emerald-300">
              Peti Terbuka!
            </p>
            <h3 className="text-xl font-black text-white">
              Dapat {weapon.name}!
            </h3>
            <div
              className="mx-auto w-24 h-24 rounded-2xl flex flex-col items-center justify-center border-3 shadow-inner"
              style={{
                borderColor: weapon.accentColor,
                backgroundColor: "rgba(15, 23, 42, 0.85)",
              }}
            >
              <WeaponIconCanvas weapon={riddle.weaponId} size={56} />
              <span
                className="font-pixel text-[10px] mt-1"
                style={{ color: weapon.accentColor }}
              >
                Elemen {weapon.element}
              </span>
            </div>
            <p className="text-sm text-slate-200">{weapon.shortDesc}</p>
            <button
              type="button"
              onClick={() => {
                audio.playConfirm();
                onSolved(riddle);
              }}
              className="w-full px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-pixel text-xs sm:text-sm min-h-[48px] cursor-pointer"
            >
              Simpan Senjata
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
