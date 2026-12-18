import React, { useState } from "react";
import { GIFT_BOX_TEXT, GIFT_PASSWORD, WEAPONS, WeaponId } from "../game/config";
import { audio } from "../game/audio";
import { WeaponIconCanvas } from "./WeaponIconCanvas";

interface WeaponChoiceProps {
  usedWeapons: WeaponId[];
  round: 1 | 2;
  onSelect: (weapon: WeaponId) => void;
}

export const WeaponChoiceOverlay: React.FC<WeaponChoiceProps> = ({
  usedWeapons,
  round,
  onSelect,
}) => {
  const weaponOrder: WeaponId[] = ["fire", "water", "wind"];

  return (
    <div className="absolute inset-x-0 bottom-0 z-30 p-3 sm:p-5 bg-gradient-to-t from-[#090a14]/95 via-[#090a14]/85 to-transparent">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-3">
          <p className="font-pixel text-xs sm:text-sm text-amber-300">
            Ronde {round} — Pilih Senjata untuk Menyerang!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
          {weaponOrder.map((wId) => {
            const weapon = WEAPONS[wId];
            const isExhausted = usedWeapons.includes(wId);
            return (
              <button
                key={wId}
                type="button"
                disabled={isExhausted}
                onClick={() => {
                  audio.unlock();
                  audio.playConfirm();
                  onSelect(wId);
                }}
                className={`p-3 sm:p-4 rounded-2xl border-3 text-left transition-transform min-h-[72px] flex items-center gap-3 ${
                  isExhausted
                    ? "bg-slate-900/70 border-slate-700 opacity-50 cursor-not-allowed"
                    : "bg-[#1b1836] hover:bg-[#26214a] active:scale-95 border-amber-300 shadow-lg cursor-pointer"
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-slate-950/70 border border-slate-700 flex items-center justify-center shrink-0">
                  <WeaponIconCanvas weapon={wId} size={36} dimmed={isExhausted} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span
                      className="font-pixel text-xs sm:text-sm truncate"
                      style={{ color: isExhausted ? "#94a3b8" : weapon.accentColor }}
                    >
                      {isExhausted ? `${weapon.name} (Biasa)` : weapon.name}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-snug">
                    {isExhausted
                      ? "Kekuatan elemennya telah hilang."
                      : weapon.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface DecisiveChoiceProps {
  remainingWeapon: WeaponId;
  onAttackBoss: () => void;
  onAttackCage: () => void;
}

export const DecisiveChoiceOverlay: React.FC<DecisiveChoiceProps> = ({
  remainingWeapon,
  onAttackBoss,
  onAttackCage,
}) => {
  const weapon = WEAPONS[remainingWeapon];

  return (
    <div className="absolute inset-x-0 bottom-0 z-30 p-4 sm:p-6 bg-gradient-to-t from-[#090a14]/95 via-[#090a14]/85 to-transparent">
      <div className="max-w-2xl mx-auto text-center space-y-3">
        <div>
          <p className="font-pixel text-xs sm:text-sm text-amber-300">
            Pilihan Penentu! ({weapon.name} Tersisa)
          </p>
          <p className="text-xs sm:text-sm text-slate-200 mt-1">
            Senjata terakhir hanya bisa dipakai sekali. Mau diarahkan ke mana?
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              audio.unlock();
              audio.playConfirm();
              onAttackBoss();
            }}
            className="px-5 py-4 rounded-2xl bg-rose-600 hover:bg-rose-500 active:scale-95 border-3 border-rose-200 text-white font-pixel text-xs sm:text-sm min-h-[56px] transition-transform cursor-pointer shadow-lg"
          >
            Serang Malakath
          </button>
          <button
            type="button"
            onClick={() => {
              audio.unlock();
              audio.playConfirm();
              onAttackCage();
            }}
            className="px-5 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 border-3 border-emerald-100 text-slate-950 font-pixel text-xs sm:text-sm min-h-[56px] transition-transform cursor-pointer shadow-lg"
          >
            Serang Penjara Sall
          </button>
        </div>
      </div>
    </div>
  );
};

interface DefeatRetryProps {
  onRetryChoice: () => void;
}

export const DefeatRetryOverlay: React.FC<DefeatRetryProps> = ({
  onRetryChoice,
}) => {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
      <div className="max-w-md w-full bg-[#241326] border-4 border-rose-400 rounded-2xl p-6 text-center space-y-4 shadow-2xl animate-pop-in">
        <p className="font-pixel text-sm text-rose-300">Kalah!</p>
        <h3 className="text-xl font-black text-white">
          Malakath Terlalu Kuat untuk Diserang Langsung!
        </h3>
        <p className="text-sm text-slate-200 leading-relaxed">
          Nyawa Malakath cuma berkurang 1 dan serangan api balasannya membuat Assa & Snoopy kewalahan. Coba lihat apa yang ada di belakang Malakath!
        </p>
        <button
          type="button"
          onClick={() => {
            audio.unlock();
            audio.playConfirm();
            onRetryChoice();
          }}
          className="w-full px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-pixel text-xs sm:text-sm min-h-[52px] cursor-pointer"
        >
          Coba Lagi di Pilihan Ini
        </button>
      </div>
    </div>
  );
};

interface GiftBoxOverlayProps {
  onFinish: () => void;
}

export const GiftBoxOverlay: React.FC<GiftBoxOverlayProps> = ({ onFinish }) => {
  const [opened, setOpened] = useState(false);

  const handleOpen = () => {
    if (opened) return;
    audio.unlock();
    audio.playChestOpen();
    setTimeout(() => audio.playVictory(), 260);
    setOpened(true);
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
      <div className="max-w-md w-full bg-[#241a38] border-4 border-amber-300 rounded-2xl p-6 text-center space-y-4 shadow-2xl animate-pop-in">
        <h3 className="font-pixel text-sm sm:text-base text-amber-300">
          {GIFT_BOX_TEXT.title}
        </h3>

        {!opened ? (
          <>
            <p className="text-sm text-slate-200">{GIFT_BOX_TEXT.subtitle}</p>
            <button
              type="button"
              onClick={handleOpen}
              aria-label="Buka Kotak Hadiah"
              className="mx-auto my-2 block p-4 rounded-2xl bg-slate-900/60 hover:bg-slate-900 active:scale-95 border-2 border-amber-300/60 transition-transform cursor-pointer animate-float-slow"
            >
              {/* Ilustrasi Pixel Art CSS Kotak Merah Pita Kuning */}
              <div className="relative w-28 h-24 mx-auto">
                {/* Simpul Pita */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 flex gap-1">
                  <div className="w-5 h-4 bg-yellow-400 border-2 border-slate-950 rounded-sm" />
                  <div className="w-5 h-4 bg-yellow-400 border-2 border-slate-950 rounded-sm" />
                </div>
                {/* Tutup Kotak */}
                <div className="absolute top-2 inset-x-0 h-6 bg-red-600 border-3 border-slate-950 rounded-md flex justify-center">
                  <div className="w-5 h-full bg-yellow-400 border-x-2 border-slate-950" />
                </div>
                {/* Badan Kotak */}
                <div className="absolute top-8 inset-x-2 bottom-0 bg-red-500 border-3 border-slate-950 rounded-b-md flex justify-center">
                  <div className="w-5 h-full bg-yellow-400 border-x-2 border-slate-950" />
                </div>
              </div>
              <span className="mt-3 inline-block font-pixel text-xs text-amber-300">
                Ketuk untuk Membuka!
              </span>
            </button>
          </>
        ) : (
          <div className="space-y-4 animate-pop-in">
            {/* Kotak terbuka + Kertas Password */}
            <div className="relative mx-auto w-32 h-24 flex items-end justify-center">
              <div className="absolute top-0 left-1 w-28 h-5 bg-red-600 border-2 border-slate-950 rounded-sm animate-lid-open flex justify-center">
                <div className="w-4 h-full bg-yellow-400" />
              </div>
              <div className="relative z-10 w-24 bg-[#fef9c3] border-3 border-amber-800 rounded-lg py-2 px-3 shadow-lg">
                <p className="text-[10px] font-bold text-amber-900 uppercase">
                  {GIFT_BOX_TEXT.passwordLabel}
                </p>
                <p className="font-mono-code text-2xl sm:text-3xl font-extrabold text-rose-700 tracking-widest mt-0.5">
                  {GIFT_PASSWORD}
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-100 leading-relaxed">
              {GIFT_BOX_TEXT.explanation}
            </p>

            <button
              type="button"
              onClick={() => {
                audio.playConfirm();
                onFinish();
              }}
              className="w-full px-6 py-3.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-slate-950 font-pixel text-xs sm:text-sm min-h-[48px] cursor-pointer"
            >
              Selesai & Rayakan!
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface GameCompleteProps {
  onRestart: () => void;
}

export const GameCompleteOverlay: React.FC<GameCompleteProps> = ({
  onRestart,
}) => {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xs">
      <div className="max-w-md w-full bg-[#1e1b3a] border-4 border-amber-300 rounded-2xl p-6 sm:p-8 text-center space-y-5 shadow-2xl animate-pop-in">
        <p className="font-pixel text-xs text-pink-300">
          Selamat Ulang Tahun ke-21, Assa!
        </p>
        <h2 className="font-pixel text-2xl sm:text-3xl text-amber-300">
          Game Tamat
        </h2>
        <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
          Sall berhasil diselamatkan, Malakath kabur bertobat, dan hadiah ulang tahun menunggumu di dunia nyata!
        </p>
        <div className="py-3 px-4 rounded-xl bg-slate-900/80 border-2 border-amber-400/50">
          <p className="text-xs text-slate-400">Password Kotak Hadiah Sall</p>
          <p className="font-mono-code text-2xl font-extrabold text-amber-300 tracking-widest mt-1">
            {GIFT_PASSWORD}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            audio.unlock();
            audio.playConfirm();
            onRestart();
          }}
          className="w-full px-6 py-4 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-pixel text-xs sm:text-sm min-h-[52px] cursor-pointer"
        >
          Main Lagi
        </button>
      </div>
    </div>
  );
};
