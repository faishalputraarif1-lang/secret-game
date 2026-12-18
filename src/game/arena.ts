import { WeaponId } from "./config";
import { VIEW_H, VIEW_W } from "./maps";
import {
  drawAssaSprite,
  drawBossHeartsOverhead,
  drawIronCage,
  drawMalakathSprite,
  drawSallSprite,
  drawSnoopySprite,
  drawThrone,
  drawWeaponIcon,
} from "./sprites";

export interface ArenaParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  kind?: "pixel" | "heart";
}

export interface ArenaRenderState {
  time: number;
  bossHp: number;
  bossMaxHp: number;
  bossScale: number;
  bossSitting: boolean;
  bossX: number;
  bossY: number;
  bossFacing: "left" | "right";
  bossPanic: boolean;
  bossFainted: boolean;
  bossJumpHeight?: number;
  wallCracked?: boolean;
  bonkImpactFlash?: number;
  cageBroken: boolean;
  sallX: number;
  sallY: number;
  sallCrying: boolean;
  sallDusting: boolean;
  sallWalking: boolean;
  sallFacing: "left" | "right";
  assaX: number;
  assaY: number;
  assaDucking: boolean;
  assaHugging: boolean;
  assaJumpHeight: number;
  snoopyX: number;
  snoopyY: number;
  snoopyTremble: boolean;
  snoopyFlower: boolean;
  snoopyJumpHeight: number;
  breathKind: "none" | "fire" | "lightning";
  breathProgress: number; // 0..1
  attackWeapon: WeaponId | null;
  attackTarget: "boss" | "cage";
  attackProgress: number; // 0..1
  shakeAmount: number;
  particles: ArenaParticle[];
  bonkTextTimer: number;
}

export function renderArenaScene(
  ctx: CanvasRenderingContext2D,
  state: ArenaRenderState
) {
  ctx.save();
  if (state.shakeAmount > 0.2) {
    const sx = (Math.random() - 0.5) * state.shakeAmount * 2;
    const sy = (Math.random() - 0.5) * state.shakeAmount * 2;
    ctx.translate(Math.round(sx), Math.round(sy));
  }

  // Latar belakang ruang singgasana kastil megah
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, "#10081e");
  bg.addColorStop(0.75, "#1f1238");
  bg.addColorStop(1, "#2a1b47");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Dinding batu kastil bertekstur
  ctx.fillStyle = "#1c1230";
  ctx.fillRect(0, 22, VIEW_W, 122);
  ctx.fillStyle = "#261942";
  for (let y = 28; y < 140; y += 14) {
    for (let x = y % 28 === 0 ? 0 : 12; x < VIEW_W; x += 26) {
      ctx.fillRect(x, y, 22, 10);
    }
  }

  // Jendela kaca patri tinggi & berkas cahaya bulan
  for (const wx of [72, 152, 232]) {
    ctx.fillStyle = "#312e81";
    ctx.fillRect(wx, 28, 20, 48);
    ctx.fillStyle = "#6366f1";
    ctx.fillRect(wx + 2, 32, 7, 18);
    ctx.fillStyle = "#a855f7";
    ctx.fillRect(wx + 11, 32, 7, 18);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(wx + 2, 52, 16, 20);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(wx + 9, 28, 2, 48);
    ctx.fillRect(wx, 50, 20, 2);

    // Berkas cahaya bulan diagonal
    ctx.fillStyle = "rgba(129, 140, 248, 0.07)";
    ctx.beginPath();
    ctx.moveTo(wx, 76);
    ctx.lineTo(wx + 20, 76);
    ctx.lineTo(wx + 38, 144);
    ctx.lineTo(wx + 6, 144);
    ctx.closePath();
    ctx.fill();
  }

  // Pilar batu kokoh & spanduk kerajaan Malakath
  for (const pxPos of [114, 194, 294]) {
    ctx.fillStyle = "#2b1f47";
    ctx.fillRect(pxPos - 6, 22, 12, 122);
    ctx.fillStyle = "#3d2d63";
    ctx.fillRect(pxPos - 4, 22, 4, 122);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(pxPos - 7, 22, 14, 3);
    ctx.fillRect(pxPos - 7, 141, 14, 3);
  }
  for (const bx of [46, 126, 206]) {
    ctx.fillStyle = "#4c1d45";
    ctx.fillRect(bx, 30, 18, 44);
    ctx.fillStyle = "#831843";
    ctx.fillRect(bx + 2, 32, 14, 38);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(bx + 2, 30, 14, 3);
    ctx.fillRect(bx + 7, 42, 4, 10);
  }

  // Obor dinding berkedip + halo cahaya hangat
  for (const tx of [24, 114, 194, 294]) {
    const tGlow = ctx.createRadialGradient(tx, 58, 2, tx, 58, 30);
    tGlow.addColorStop(0, "rgba(251, 146, 60, 0.35)");
    tGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = tGlow;
    ctx.beginPath();
    ctx.arc(tx, 58, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#78350f";
    ctx.fillRect(tx - 1, 62, 3, 10);
    const flicker = Math.sin(state.time * 16 + tx) > 0;
    ctx.fillStyle = flicker ? "#f97316" : "#facc15";
    ctx.fillRect(tx - 3, 55, 6, 7);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(tx - 1, 57, 2, 4);
  }

  // Lantai batu arena side-view + karpet merah-emas megah
  ctx.fillStyle = "#261e3b";
  ctx.fillRect(0, 144, VIEW_W, 36);
  ctx.fillStyle = "#48396e";
  ctx.fillRect(0, 144, VIEW_W, 4);
  for (let fx = 8; fx < VIEW_W; fx += 28) {
    ctx.fillStyle = "#342952";
    ctx.fillRect(fx, 154, 18, 5);
    ctx.fillRect(fx + 10, 165, 18, 5);
  }
  ctx.fillStyle = "#701a49";
  ctx.fillRect(24, 145, 250, 5);
  ctx.fillStyle = "#eab308";
  ctx.fillRect(24, 145, 250, 1);

  // Tembok batu tebal di ujung kiri arena (tempat Malakath menabrak!)
  ctx.fillStyle = "#2e2447";
  ctx.fillRect(0, 18, 17, 162);
  for (let wy = 22; wy < 176; wy += 12) {
    ctx.fillStyle = wy % 24 === 2 ? "#3f3261" : "#352954";
    ctx.fillRect(0, wy, 15, 9);
    ctx.fillStyle = "#52437a";
    ctx.fillRect(13, wy, 3, 9);
  }
  ctx.fillStyle = "#090a14";
  ctx.fillRect(17, 18, 2, 162);

  // Retakan besar pada tembok kiri saat Malakath menabraknya!
  if (state.wallCracked) {
    ctx.fillStyle = "#090a14";
    ctx.fillRect(8, 108, 9, 3);
    ctx.fillRect(4, 104, 6, 3);
    ctx.fillRect(2, 100, 4, 4);
    ctx.fillRect(6, 111, 7, 3);
    ctx.fillRect(3, 114, 5, 4);
    ctx.fillRect(11, 114, 5, 6);
    ctx.fillRect(8, 120, 4, 5);
    ctx.fillStyle = "#1e1b4b";
    ctx.fillRect(12, 105, 5, 12);
  }

  // Singgasana Malakath (di depan penjara Sall)
  drawThrone(ctx, 226, 148);

  // Penjara Kotak Besi & Sall di kanan belakang Malakath
  if (!state.cageBroken) {
    drawSallSprite(ctx, state.sallX, state.sallY, {
      time: state.time,
      crying: state.sallCrying,
      facing: state.sallFacing,
    });
    drawIronCage(ctx, 278, 148, false);
  } else {
    drawIronCage(ctx, 278, 148, true);
    drawSallSprite(ctx, state.sallX, state.sallY, {
      time: state.time,
      crying: state.sallCrying,
      dusting: state.sallDusting,
      walking: state.sallWalking,
      facing: state.sallFacing,
    });
  }

  // Malakath + 4 Hati di atas kepalanya
  drawMalakathSprite(ctx, state.bossX, state.bossY, {
    time: state.time,
    scale: state.bossScale,
    sitting: state.bossSitting,
    panic: state.bossPanic,
    fainted: state.bossFainted,
    facing: state.bossFacing,
    jumpHeight: state.bossJumpHeight ?? 0,
  });
  if (!state.bossFainted) {
    drawBossHeartsOverhead(
      ctx,
      state.bossX,
      state.bossY,
      state.bossHp,
      state.bossMaxHp,
      state.bossScale,
      state.time
    );
  }

  // Afterimage saat Assa & Snoopy loncat menghindar!
  if (state.assaJumpHeight > 4) {
    ctx.save();
    ctx.globalAlpha = 0.28;
    drawSnoopySprite(ctx, state.snoopyX + 4, state.snoopyY, {
      time: state.time,
      facing: "right",
      jumpHeight: Math.max(0, state.snoopyJumpHeight - 8),
    });
    drawAssaSprite(ctx, state.assaX + 5, state.assaY, {
      time: state.time,
      sideView: true,
      jumpHeight: Math.max(0, state.assaJumpHeight - 8),
    });
    ctx.restore();
  }

  // Snoopy & Assa di kiri (dengan animasi loncat menghindar!)
  drawSnoopySprite(ctx, state.snoopyX, state.snoopyY, {
    time: state.time,
    facing: "right",
    tremble: state.snoopyTremble,
    holdingFlower: state.snoopyFlower,
    jumpHeight: state.snoopyJumpHeight,
  });

  drawAssaSprite(ctx, state.assaX, state.assaY, {
    time: state.time,
    sideView: true,
    ducking: state.assaDucking,
    hugging: state.assaHugging,
    jumpHeight: state.assaJumpHeight,
  });

  // Efek semburan Api / Listrik Malakath yang dahsyat
  if (state.breathKind !== "none") {
    const startX = state.bossX - 18;
    const endX = 10;
    const curX = startX + (endX - startX) * state.breathProgress;
    if (state.breathKind === "fire") {
      for (let i = 0; i < 24; i++) {
        const px = startX - i * 8.5 * state.breathProgress;
        const py = 124 + Math.sin(state.time * 26 + i * 0.7) * 9;
        const sz = i % 3 === 0 ? 11 : 8;
        ctx.fillStyle = i % 4 === 0 ? "#ffffff" : i % 3 === 0 ? "#fef08a" : i % 2 === 0 ? "#f97316" : "#dc2626";
        ctx.fillRect(Math.round(px), Math.round(py), sz, sz - 2);
      }
    } else {
      // Petir bercabang ganda
      for (let b = 0; b < 2; b++) {
        ctx.strokeStyle = b === 0 ? "#fde047" : "#38bdf8";
        ctx.lineWidth = b === 0 ? 3 : 1.5;
        ctx.beginPath();
        ctx.moveTo(startX, 118 + b * 4);
        for (let seg = 1; seg <= 12; seg++) {
          const sx = startX + ((curX - startX) * seg) / 12;
          const sy =
            122 +
            (seg % 2 === 0 ? -11 : 11) +
            Math.sin(state.time * 55 + seg + b * 2) * 5;
          ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
    }
  }

  // Animasi Serangan Jurus 3 Senjata Berelemen
  if (state.attackWeapon) {
    const targetX = state.attackTarget === "cage" ? 278 : state.bossX;
    const curX = state.assaX + 16 + (targetX - (state.assaX + 16)) * state.attackProgress;
    const arcY =
      state.attackTarget === "cage"
        ? 124 - Math.sin(state.attackProgress * Math.PI) * 38
        : 124 - Math.sin(state.attackProgress * Math.PI) * 16;

    if (state.attackWeapon === "fire") {
      // Gelombang komet api besar
      for (let i = 0; i < 12; i++) {
        const fx = curX - i * 6;
        const fy = arcY + Math.sin(state.time * 30 + i) * 7;
        ctx.fillStyle = i < 3 ? "#fef08a" : i < 7 ? "#f97316" : "#ef4444";
        ctx.fillRect(Math.round(fx), Math.round(fy), 8 - Math.floor(i / 3), 8 - Math.floor(i / 3));
      }
    } else if (state.attackWeapon === "water") {
      // Gelombang ombak samudra menerjang
      for (let i = 0; i < 12; i++) {
        const wx = curX - i * 6;
        const wy = arcY + Math.cos(i * 0.8 + state.time * 24) * 8;
        ctx.fillStyle = i < 3 ? "#e0f2fe" : i < 7 ? "#38bdf8" : "#0284c7";
        ctx.fillRect(Math.round(wx), Math.round(wy), 8, 6);
      }
    } else {
      // Pusaran topan angin zamrud
      for (let i = 0; i < 12; i++) {
        const angle = state.time * 28 + i * 0.7;
        const gx = curX - i * 4 + Math.cos(angle) * 6;
        const gy = arcY + Math.sin(angle) * 10;
        ctx.fillStyle = i % 2 === 0 ? "#a7f3d0" : "#10b981";
        ctx.fillRect(Math.round(gx), Math.round(gy), 6, 4);
      }
    }

    drawWeaponIcon(ctx, state.attackWeapon, curX, arcY, 1.5);
  }

  // Partikel
  for (const p of state.particles) {
    ctx.fillStyle = p.color;
    if (p.kind === "heart") {
      const hx = Math.round(p.x);
      const hy = Math.round(p.y);
      ctx.fillRect(hx - 2, hy - 1, 2, 2);
      ctx.fillRect(hx + 1, hy - 1, 2, 2);
      ctx.fillRect(hx - 1, hy, 3, 2);
      ctx.fillRect(hx, hy + 2, 1, 1);
    } else {
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
  }

  // Ledakan kilat komik saat menabrak tembok kiri
  if (state.bonkImpactFlash && state.bonkImpactFlash > 0) {
    ctx.save();
    ctx.fillStyle = "rgba(254, 240, 138, 0.78)";
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const ang = (i * Math.PI) / 6;
      const rad = i % 2 === 0 ? 22 : 10;
      const px = 20 + Math.cos(ang) * rad;
      const py = 112 + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Teks BONK! & PINGSAN! komikal saat Malakath menabrak tembok
  if (state.bonkTextTimer > 0) {
    const label = state.bossFainted ? "BONK!! PINGSAN!" : "DUAAR!!";
    const tx = Math.max(22, Math.round(state.bossX - 24));
    const ty = state.bossFainted ? Math.round(state.bossY - 40) : Math.round(state.bossY - 56);
    ctx.font = "bold 11px monospace";
    ctx.fillStyle = "#090a14";
    ctx.fillText(label, tx + 1, ty + 1);
    ctx.fillText(label, tx - 1, ty - 1);
    ctx.fillStyle = state.bossFainted ? "#fef08a" : "#ffffff";
    ctx.fillText(label, tx, ty);
  }

  ctx.restore();
}
