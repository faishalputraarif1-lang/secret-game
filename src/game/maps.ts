import { CHEST_RIDDLES } from "./config";
import { drawChestSprite, drawStreetLamp } from "./sprites";

export const VIEW_W = 320;
export const VIEW_H = 180;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ChestEntity {
  id: string;
  x: number;
  y: number;
  riddleIndex: number;
}

export const STAGE1_WALLS: Rect[] = [
  { x: 0, y: 0, w: 128, h: 16 }, // pagar kiri atas
  { x: 192, y: 0, w: 128, h: 16 }, // pagar kanan atas (celah tengah keluar terbuka)
  { x: 0, y: 168, w: 320, h: 12 },
  { x: 0, y: 0, w: 14, h: 180 },
  { x: 306, y: 0, w: 14, h: 180 },
  // Bangku taman
  { x: 46, y: 66, w: 28, h: 12 },
  { x: 244, y: 66, w: 28, h: 12 },
  // Kolam kecil dekoratif kanan bawah
  { x: 230, y: 124, w: 48, h: 24 },
];

export const STAGE2_WALLS: Rect[] = [
  { x: 0, y: 0, w: 118, h: 36 },
  { x: 202, y: 0, w: 118, h: 36 },
  { x: 0, y: 168, w: 320, h: 12 },
  { x: 0, y: 0, w: 18, h: 180 },
  { x: 302, y: 0, w: 18, h: 180 },
  // Pilar batu
  { x: 64, y: 68, w: 20, h: 22 },
  { x: 236, y: 68, w: 20, h: 22 },
];

export const STAGE3_WALLS: Rect[] = [
  // Dinding luar
  { x: 0, y: 0, w: 124, h: 22 },
  { x: 196, y: 0, w: 124, h: 22 },
  { x: 0, y: 168, w: 320, h: 12 },
  { x: 0, y: 0, w: 12, h: 180 },
  { x: 308, y: 0, w: 12, h: 180 },
  // Pembatas ruang perempatan (membentuk lorong kiri, kanan, tengah)
  { x: 12, y: 22, w: 96, h: 38 },
  { x: 212, y: 22, w: 96, h: 38 },
  { x: 12, y: 124, w: 96, h: 44 },
  { x: 212, y: 124, w: 96, h: 44 },
];

export const STAGE3_CHESTS: ChestEntity[] = [
  { id: CHEST_RIDDLES[0].id, x: 42, y: 78, riddleIndex: 0 }, // Kiri Atas
  { id: CHEST_RIDDLES[1].id, x: 42, y: 108, riddleIndex: 1 }, // Kiri Bawah
  { id: CHEST_RIDDLES[2].id, x: 274, y: 92, riddleIndex: 2 }, // Kanan
];

export function clampWithWalls(
  nx: number,
  ny: number,
  ox: number,
  oy: number,
  walls: Rect[],
  extraBlock?: Rect
): { x: number; y: number } {
  const halfW = 6;
  const halfH = 4;

  const hits = (px: number, py: number) => {
    const box = { x: px - halfW, y: py - halfH, w: halfW * 2, h: halfH * 2 };
    for (const w of walls) {
      if (
        box.x < w.x + w.w &&
        box.x + box.w > w.x &&
        box.y < w.y + w.h &&
        box.y + box.h > w.y
      ) {
        return true;
      }
    }
    if (extraBlock) {
      if (
        box.x < extraBlock.x + extraBlock.w &&
        box.x + box.w > extraBlock.x &&
        box.y < extraBlock.y + extraBlock.h &&
        box.y + box.h > extraBlock.y
      ) {
        return true;
      }
    }
    return false;
  };

  let rx = ox;
  let ry = oy;
  if (!hits(nx, ry)) rx = nx;
  if (!hits(rx, ny)) ry = ny;
  return { x: rx, y: ry };
}

export function renderStage1Map(
  ctx: CanvasRenderingContext2D,
  time: number,
  exitUnlocked: boolean
) {
  // Gradien rumput malam romantis + cahaya bulan lembut
  const bgGrad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bgGrad.addColorStop(0, "#0b1424");
  bgGrad.addColorStop(0.5, "#111f33");
  bgGrad.addColorStop(1, "#0d1728");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Tekstur rumput malam & bunga liar kecil
  for (let gx = 18; gx < VIEW_W - 18; gx += 20) {
    for (let gy = 22; gy < VIEW_H - 16; gy += 18) {
      ctx.fillStyle = "#172b42";
      ctx.fillRect(gx + ((gy * 7) % 9), gy, 2, 1);
      ctx.fillRect(gx + 5, gy + 5, 1, 2);
      if ((gx + gy) % 40 === 0) {
        ctx.fillStyle = "#1d3a4f";
        ctx.fillRect(gx + 2, gy + 2, 3, 2);
      }
    }
  }

  // Taman bunga hias simetris di sisi kiri & kanan jalan
  const flowerBeds = [
    { x: 34, y: 26, w: 64, h: 24 },
    { x: 222, y: 26, w: 64, h: 24 },
    { x: 34, y: 128, w: 60, h: 24 },
  ];
  for (const fb of flowerBeds) {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(fb.x - 1, fb.y - 1, fb.w + 2, fb.h + 2);
    ctx.fillStyle = "#122b29";
    ctx.fillRect(fb.x, fb.y, fb.w, fb.h);
    for (let fx = fb.x + 5; fx < fb.x + fb.w - 4; fx += 9) {
      for (let fy = fb.y + 5; fy < fb.y + fb.h - 4; fy += 8) {
        const sway = Math.sin(time * 2.5 + fx) > 0 ? 1 : 0;
        ctx.fillStyle = "#15803d";
        ctx.fillRect(fx, fy + 2, 2, 2);
        ctx.fillStyle =
          (fx + fy) % 3 === 0 ? "#fb7185" : (fx + fy) % 2 === 0 ? "#fde047" : "#f472b6";
        ctx.fillRect(fx + sway, fy, 3, 2);
      }
    }
  }

  // Jalan setapak cobblestone bertrotoar rapi
  ctx.fillStyle = "#1e2638";
  ctx.fillRect(128, 0, 64, 172);
  ctx.fillRect(42, 82, 236, 34);
  ctx.fillStyle = "#2b354d";
  ctx.fillRect(132, 0, 56, 170);
  ctx.fillRect(46, 86, 228, 26);

  // Trotoar pinggir jalan
  ctx.fillStyle = "#475569";
  ctx.fillRect(130, 0, 2, 86);
  ctx.fillRect(188, 0, 2, 86);
  ctx.fillRect(130, 112, 2, 60);
  ctx.fillRect(188, 112, 2, 60);

  // Detail batu jalan cobblestone bervariasi
  for (let y = 6; y < 166; y += 11) {
    ctx.fillStyle = "#3a4563";
    ctx.fillRect(137 + ((y * 3) % 7), y, 11, 5);
    ctx.fillRect(163 - ((y * 2) % 6), y + 4, 12, 5);
    ctx.fillStyle = "#475478";
    ctx.fillRect(138 + ((y * 3) % 7), y, 8, 2);
  }
  for (let x = 50; x < 264; x += 14) {
    ctx.fillStyle = "#3a4563";
    ctx.fillRect(x, 91 + ((x * 2) % 4), 9, 5);
    ctx.fillRect(x + 4, 102, 8, 5);
  }

  // Pagar besi tempa taman bagian atas & gerbang keluar
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 128, 16);
  ctx.fillRect(192, 0, 128, 16);
  ctx.fillStyle = "#334155";
  ctx.fillRect(0, 13, 128, 3);
  ctx.fillRect(192, 13, 128, 3);
  for (let px = 6; px < 316; px += 10) {
    if (px < 124 || px > 194) {
      ctx.fillStyle = "#475569";
      ctx.fillRect(px, 2, 3, 13);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(px + 1, 1, 1, 2);
    }
  }
  // Pilar batu gerbang taman
  ctx.fillStyle = "#334155";
  ctx.fillRect(122, 0, 8, 18);
  ctx.fillRect(190, 0, 8, 18);
  ctx.fillStyle = "#fde047";
  ctx.fillRect(125, 4, 2, 3);
  ctx.fillRect(193, 4, 2, 3);

  if (!exitUnlocked) {
    ctx.fillStyle = "#475569";
    ctx.fillRect(130, 6, 60, 4);
  } else {
    // Portal gerbang keluar bercahaya + panah animasi
    const glow = 0.25 + Math.sin(time * 5) * 0.1;
    ctx.fillStyle = `rgba(253, 224, 71, ${glow})`;
    ctx.fillRect(130, 0, 60, 16);
    const bob = Math.sin(time * 6) * 2;
    ctx.fillStyle = "#fde047";
    ctx.fillRect(158, 9 + bob, 4, 7);
    ctx.fillRect(155, 11 + bob, 10, 2);
    ctx.fillRect(157, 8 + bob, 6, 2);
  }

  // Bangku taman kayu berbingkai besi
  for (const bx of [46, 244]) {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(bx - 1, 65, 30, 13);
    ctx.fillStyle = "#78350f";
    ctx.fillRect(bx + 1, 66, 26, 4);
    ctx.fillStyle = "#b45309";
    ctx.fillRect(bx + 2, 67, 24, 2);
    ctx.fillRect(bx + 1, 71, 26, 4);
    ctx.fillStyle = "#475569";
    ctx.fillRect(bx, 68, 2, 9);
    ctx.fillRect(bx + 26, 68, 2, 9);
  }

  // Kolam air mancur taman berkilau + daun teratai
  ctx.fillStyle = "#334155";
  ctx.fillRect(228, 122, 52, 28);
  ctx.fillStyle = "#1e3a5f";
  ctx.fillRect(230, 124, 48, 24);
  ctx.fillStyle = "#2563eb";
  ctx.fillRect(233, 127, 42, 18);
  // Daun teratai
  ctx.fillStyle = "#16a34a";
  ctx.fillRect(238, 138, 6, 4);
  ctx.fillRect(264, 130, 5, 4);
  ctx.fillStyle = "#f472b6";
  ctx.fillRect(240, 137, 2, 2);
  // Riak air mancur di tengah kolam
  const ripple = Math.floor(time * 4) % 3;
  ctx.fillStyle = "#93c5fd";
  ctx.fillRect(252 - ripple * 2, 135, 4 + ripple * 4, 1);
  ctx.fillStyle = "#e0f2fe";
  ctx.fillRect(253, 132 - ripple, 2, 3);

  // Pepohonan & semak rimbun berlapis di tepi taman
  for (let sy = 20; sy < 166; sy += 22) {
    ctx.fillStyle = "#0b2922";
    ctx.fillRect(0, sy, 15, 20);
    ctx.fillRect(305, sy, 15, 20);
    ctx.fillStyle = "#14473a";
    ctx.fillRect(2, sy + 2, 11, 14);
    ctx.fillRect(307, sy + 2, 11, 14);
    ctx.fillStyle = "#1f6351";
    ctx.fillRect(4, sy + 4, 6, 6);
    ctx.fillRect(309, sy + 4, 6, 6);
  }

  // Lampu jalan hangat
  drawStreetLamp(ctx, 118, 92, time);
  drawStreetLamp(ctx, 202, 92, time);
  drawStreetLamp(ctx, 118, 36, time);
  drawStreetLamp(ctx, 202, 36, time);

  // Kunang-kunang malam berkilau lembut
  for (let i = 0; i < 12; i++) {
    const fx = 28 + ((i * 47 + Math.sin(time * 1.1 + i) * 16) % 264);
    const fy = 26 + ((i * 29 + Math.cos(time * 1.3 + i * 2) * 12) % 132);
    const alpha = 0.35 + 0.5 * Math.abs(Math.sin(time * 3 + i));
    ctx.fillStyle = `rgba(253, 224, 71, ${alpha})`;
    ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
  }
}

export function renderStage2Map(
  ctx: CanvasRenderingContext2D,
  time: number,
  gateOpen: boolean
) {
  // Tanah vulkanik / obsidian wilayah monster
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, "#12091f");
  bg.addColorStop(1, "#1e1233");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Retakan energi ungu menyala di tanah batu
  ctx.fillStyle = "#4c1d95";
  ctx.fillRect(28, 52, 30, 2);
  ctx.fillRect(50, 52, 2, 26);
  ctx.fillRect(256, 108, 36, 2);
  ctx.fillRect(272, 94, 2, 16);
  ctx.fillRect(36, 128, 42, 2);
  const pulseMana = 0.35 + Math.sin(time * 4) * 0.2;
  ctx.fillStyle = `rgba(192, 132, 252, ${pulseMana})`;
  ctx.fillRect(34, 52, 14, 1);
  ctx.fillRect(262, 108, 20, 1);
  ctx.fillRect(44, 128, 22, 1);

  // Jalur batu benteng menuju gerbang
  ctx.fillStyle = "#1f1633";
  ctx.fillRect(114, 0, 92, 180);
  ctx.fillStyle = "#2b1f45";
  ctx.fillRect(118, 0, 84, 180);

  // Karpet merah tua / rune kuno di jalur tengah
  ctx.fillStyle = "#4a153b";
  ctx.fillRect(142, 30, 36, 150);
  ctx.fillStyle = "#701a54";
  ctx.fillRect(146, 32, 28, 148);

  // Ubin batu jalur
  ctx.fillStyle = "#3a2b5c";
  for (let y = 12; y < 172; y += 16) {
    ctx.fillRect(122, y, 16, 7);
    ctx.fillRect(182, y + 5, 16, 7);
  }

  // Dinding benteng batu raksasa kiri & kanan gerbang
  ctx.fillStyle = "#231c36";
  ctx.fillRect(0, 0, 118, 36);
  ctx.fillRect(202, 0, 118, 36);
  ctx.fillStyle = "#352b52";
  for (let bx = 4; bx < 112; bx += 18) {
    ctx.fillRect(bx, 6, 14, 8);
    ctx.fillRect(bx + 4, 18, 14, 8);
  }
  for (let bx = 206; bx < 312; bx += 18) {
    ctx.fillRect(bx, 6, 14, 8);
    ctx.fillRect(bx + 4, 18, 14, 8);
  }
  ctx.fillStyle = "#4c3e73";
  ctx.fillRect(0, 32, 118, 4);
  ctx.fillRect(202, 32, 118, 4);

  // Pilar gerbang raksasa bertanduk emas
  ctx.fillStyle = "#4c1d95";
  ctx.fillRect(112, 0, 10, 40);
  ctx.fillRect(198, 0, 10, 40);
  ctx.fillStyle = "#eab308";
  ctx.fillRect(114, 6, 6, 4);
  ctx.fillRect(200, 6, 6, 4);
  ctx.fillRect(114, 24, 6, 4);
  ctx.fillRect(200, 24, 6, 4);

  if (!gateOpen) {
    // Jeruji gerbang terkunci + segel sihir ungu
    ctx.fillStyle = "#5b21b6";
    for (let x = 124; x < 196; x += 10) {
      ctx.fillRect(x, 2, 3, 32);
    }
    ctx.fillStyle = "#c084fc";
    ctx.fillRect(122, 16, 76, 3);
    ctx.fillStyle = "#f43f5e";
    ctx.fillRect(156, 13, 8, 9);
  } else {
    // Portal gerbang terbuka bercahaya
    const pGlow = 0.3 + Math.sin(time * 6) * 0.15;
    ctx.fillStyle = `rgba(168, 85, 247, ${pGlow})`;
    ctx.fillRect(122, 0, 76, 34);
    const bob = Math.sin(time * 6) * 2;
    ctx.fillStyle = "#fde047";
    ctx.fillRect(158, 12 + bob, 4, 8);
    ctx.fillRect(154, 15 + bob, 12, 2);
  }

  // Pilar batu + Angin api obor menyala dengan cahaya radial
  for (const pxPos of [64, 236]) {
    const rad = ctx.createRadialGradient(pxPos + 10, 68, 3, pxPos + 10, 72, 48);
    rad.addColorStop(0, "rgba(249, 115, 22, 0.35)");
    rad.addColorStop(0.5, "rgba(168, 85, 247, 0.18)");
    rad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(pxPos + 10, 72, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2d2542";
    ctx.fillRect(pxPos, 68, 20, 22);
    ctx.fillStyle = "#433863";
    ctx.fillRect(pxPos + 2, 70, 16, 12);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(pxPos + 4, 67, 12, 3);
    const flame = Math.sin(time * 14 + pxPos) > 0;
    ctx.fillStyle = flame ? "#f97316" : "#ef4444";
    ctx.fillRect(pxPos + 7, 60, 6, 7);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(pxPos + 9, 62, 2, 4);
  }

  // Bara api melayang di udara
  for (let i = 0; i < 10; i++) {
    const ex = (i * 37 + time * 12) % VIEW_W;
    const ey = VIEW_H - ((i * 23 + time * 24) % VIEW_H);
    ctx.fillStyle = i % 2 === 0 ? "rgba(251, 146, 60, 0.7)" : "rgba(192, 132, 252, 0.65)";
    ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2);
  }
}

export function renderStage3Map(
  ctx: CanvasRenderingContext2D,
  time: number,
  openedChests: Record<string, boolean>,
  nearChestId: string | null
) {
  // Ruang batu kuil kuno
  ctx.fillStyle = "#141024";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Koridor perempatan berlantai batu halus
  ctx.fillStyle = "#26203d";
  ctx.fillRect(108, 0, 104, 180);
  ctx.fillRect(12, 60, 296, 64);

  // Pola ubin kuno di lantai koridor
  ctx.fillStyle = "#332b52";
  for (let x = 18; x < 302; x += 20) {
    ctx.fillRect(x, 64, 14, 10);
    ctx.fillRect(x, 108, 14, 10);
  }
  for (let y = 12; y < 172; y += 20) {
    ctx.fillRect(114, y, 16, 10);
    ctx.fillRect(190, y, 16, 10);
  }

  // Karpet kerajaan merah-emas menuju Ruang Singgasana & ke Peti
  ctx.fillStyle = "#581c46";
  ctx.fillRect(142, 0, 36, 180);
  ctx.fillRect(28, 84, 264, 16);
  ctx.fillStyle = "#9d174d";
  ctx.fillRect(146, 0, 28, 180);
  ctx.fillRect(30, 86, 260, 12);
  ctx.fillStyle = "#eab308";
  ctx.fillRect(145, 0, 1, 180);
  ctx.fillRect(174, 0, 1, 180);

  // Alas pedestal peti bercahaya
  for (const chest of STAGE3_CHESTS) {
    ctx.fillStyle = "#3b2d5c";
    ctx.fillRect(chest.x - 14, chest.y - 12, 28, 22);
    ctx.fillStyle = openedChests[chest.id] ? "#10b981" : "#f59e0b";
    ctx.fillRect(chest.x - 12, chest.y + 8, 24, 2);
  }

  // Dinding batu tebal + bata & trim atas
  for (const w of STAGE3_WALLS) {
    ctx.fillStyle = "#1a142e";
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.fillStyle = "#292045";
    for (let bx = w.x + 4; bx < w.x + w.w - 10; bx += 16) {
      for (let by = w.y + 4; by < w.y + w.h - 8; by += 10) {
        ctx.fillRect(bx, by, 12, 6);
      }
    }
    ctx.fillStyle = "#483b70";
    ctx.fillRect(w.x, w.y + w.h - 4, w.w, 4);
  }

  // Obor dinding menyala di sudut perempatan
  const torches = [
    { x: 104, y: 58 },
    { x: 214, y: 58 },
    { x: 104, y: 124 },
    { x: 214, y: 124 },
  ];
  for (const t of torches) {
    const grad = ctx.createRadialGradient(t.x, t.y, 2, t.x, t.y, 38);
    grad.addColorStop(0, "rgba(251, 191, 36, 0.28)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 38, 0, Math.PI * 2);
    ctx.fill();

    const flick = Math.sin(time * 15 + t.x) > 0;
    ctx.fillStyle = flick ? "#f97316" : "#fde047";
    ctx.fillRect(t.x - 2, t.y - 4, 4, 5);
  }

  const allOpened = CHEST_RIDDLES.every((r) => openedChests[r.id]);
  const lockColors = ["#f97316", "#38bdf8", "#34d399"];

  // Penghalang lorong lurus ke singgasana dengan 3 kristal elemen
  if (!allOpened) {
    ctx.fillStyle = "#4c1d95";
    ctx.fillRect(124, 12, 72, 10);
    ctx.fillStyle = "#7e22ce";
    ctx.fillRect(124, 15, 72, 4);
    CHEST_RIDDLES.forEach((r, idx) => {
      const unlocked = Boolean(openedChests[r.id]);
      ctx.fillStyle = unlocked ? lockColors[idx] : "#1e1b38";
      ctx.fillRect(138 + idx * 18, 12, 10, 10);
      ctx.fillStyle = unlocked ? "#ffffff" : "#64748b";
      ctx.fillRect(141 + idx * 18, 15, 4, 4);
    });
  } else {
    // Jalan ke Singgasana Malakath terbuka dengan cahaya emas!
    const pGlow = 0.25 + Math.sin(time * 6) * 0.12;
    ctx.fillStyle = `rgba(253, 224, 71, ${pGlow})`;
    ctx.fillRect(124, 0, 72, 24);
    const pulse = Math.sin(time * 6) * 2;
    ctx.fillStyle = "#fde047";
    ctx.fillRect(158, 8 + pulse, 4, 8);
    ctx.fillRect(154, 11 + pulse, 12, 2);
  }

  // 3 Peti Kode
  for (const chest of STAGE3_CHESTS) {
    drawChestSprite(
      ctx,
      chest.x,
      chest.y,
      Boolean(openedChests[chest.id]),
      nearChestId === chest.id,
      time
    );
  }
}
