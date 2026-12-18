import { CharacterId, Expression, WeaponId } from "./config";

// Helper untuk menggambar piksel blok tajam
function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// ============================================================================
// SPRITE DUNIA (TOP-DOWN & SIDE-VIEW) - RESOLUSI DASAR ~16x22 - 36x40 PIKSEL
// ============================================================================

export function drawAssaSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  options: {
    dir?: "down" | "up" | "left" | "right";
    walkFrame?: number;
    time?: number;
    sideView?: boolean;
    ducking?: boolean;
    hugging?: boolean;
    jumpHeight?: number;
  } = {}
) {
  const {
    dir = "down",
    walkFrame = 0,
    time = 0,
    sideView = false,
    ducking = false,
    hugging = false,
    jumpHeight = 0,
  } = options;
  const jumping = jumpHeight > 1;
  const bob = jumping
    ? 0
    : walkFrame > 0
    ? walkFrame % 2 === 1
      ? -1
      : 0
    : Math.sin(time * 4) > 0.4
    ? -1
    : 0;
  const dy = ducking ? 3 : 0;
  const ox = Math.round(x - 8);
  const oy = Math.round(y - 20 + bob + dy - jumpHeight);

  // Bayangan kaki tetap menempel di lantai dan mengecil saat melompat
  const shadowW = jumping ? 6 : 10;
  px(ctx, ox + (jumping ? 5 : 3), Math.round(y - 1), shadowW, 3, "rgba(0,0,0,0.35)");

  // Rambut belakang (ash blonde / abu-abu kecoklatan lembut)
  px(ctx, ox + 2, oy + 1, 12, 10, "#b8afa2");
  px(ctx, ox + 3, oy + 0, 10, 3, "#cfc7bc");
  px(ctx, ox + 1, oy + 3, 2, 7, "#b8afa2");
  px(ctx, ox + 13, oy + 3, 2, 7, "#b8afa2");

  // Wajah
  if (dir !== "up") {
    px(ctx, ox + 3, oy + 4, 10, 7, "#ffe0cc");
    // Poni rambut bob
    px(ctx, ox + 3, oy + 2, 10, 3, "#d6cec2");
    px(ctx, ox + 4, oy + 4, 2, 2, "#cfc7bc");
    px(ctx, ox + 10, oy + 4, 2, 2, "#cfc7bc");
    px(ctx, ox + 7, oy + 4, 2, 1, "#cfc7bc");

    // Mata besar biru keabuan + pipi merona
    const eyeShift = sideView || dir === "right" ? 1 : dir === "left" ? -1 : 0;
    if (sideView || dir === "right") {
      px(ctx, ox + 6 + eyeShift, oy + 6, 2, 3, "#5a7ea6");
      px(ctx, ox + 6 + eyeShift, oy + 6, 1, 1, "#ffffff");
      px(ctx, ox + 10 + eyeShift, oy + 6, 2, 3, "#5a7ea6");
      px(ctx, ox + 10 + eyeShift, oy + 6, 1, 1, "#ffffff");
      px(ctx, ox + 5 + eyeShift, oy + 9, 2, 1, "#f29aa0");
      px(ctx, ox + 11 + eyeShift, oy + 9, 2, 1, "#f29aa0");
    } else {
      px(ctx, ox + 4 + eyeShift, oy + 6, 2, 3, "#5a7ea6");
      px(ctx, ox + 4 + eyeShift, oy + 6, 1, 1, "#ffffff");
      px(ctx, ox + 10 + eyeShift, oy + 6, 2, 3, "#5a7ea6");
      px(ctx, ox + 10 + eyeShift, oy + 6, 1, 1, "#ffffff");
      px(ctx, ox + 3 + eyeShift, oy + 9, 2, 1, "#f29aa0");
      px(ctx, ox + 11 + eyeShift, oy + 9, 2, 1, "#f29aa0");
    }
  } else {
    px(ctx, ox + 3, oy + 2, 10, 9, "#c4bbb0");
  }

  // Badan: Atasan putih bintik hitam + strap gelap + pita hitam kecil
  px(ctx, ox + 4, oy + 11, 8, 5, "#f5f5f5");
  // Strap gelap
  px(ctx, ox + 4, oy + 11, 2, 3, "#262630");
  px(ctx, ox + 10, oy + 11, 2, 3, "#262630");
  // Bintik hitam kecil
  px(ctx, ox + 6, oy + 12, 1, 1, "#262630");
  px(ctx, ox + 9, oy + 13, 1, 1, "#262630");
  px(ctx, ox + 5, oy + 14, 1, 1, "#262630");
  px(ctx, ox + 10, oy + 14, 1, 1, "#262630");
  // Pita hitam kecil di tengah dada
  px(ctx, ox + 7, oy + 11, 2, 1, "#181820");

  // Tangan
  const armSwing = walkFrame === 1 ? 1 : walkFrame === 3 ? -1 : 0;
  if (hugging) {
    px(ctx, ox + 12, oy + 11, 4, 2, "#ffe0cc");
  } else if (jumping) {
    // Tangan terangkat saat loncat menghindar
    px(ctx, ox + 1, oy + 8, 2, 4, "#ffe0cc");
    px(ctx, ox + 13, oy + 8, 2, 4, "#ffe0cc");
  } else {
    px(ctx, ox + 2, oy + 11 + armSwing, 2, 4, "#ffe0cc");
    px(ctx, ox + 12, oy + 11 - armSwing, 2, 4, "#ffe0cc");
  }

  // Sabuk hitam + Celana pendek abu-abu
  px(ctx, ox + 4, oy + 16, 8, 1, "#1c1d26");
  px(ctx, ox + 4, oy + 17, 8, 2, "#6c707e");

  // Kaki & Sepatu abu-abu
  const leftStep = jumping ? -2 : walkFrame === 1 ? -1 : 0;
  const rightStep = jumping ? -1 : walkFrame === 3 ? -1 : 0;
  px(ctx, ox + 4, oy + 19 + leftStep, 3, 2, "#ffe0cc");
  px(ctx, ox + 9, oy + 19 + rightStep, 3, 2, "#ffe0cc");
  px(ctx, ox + 4, oy + 20 + leftStep, 3, 2, "#7c8190");
  px(ctx, ox + 9, oy + 20 + rightStep, 3, 2, "#7c8190");
}

export function drawSnoopySprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  options: {
    walkFrame?: number;
    time?: number;
    facing?: "left" | "right";
    tremble?: boolean;
    holdingFlower?: boolean;
    sleepy?: boolean;
    jumpHeight?: number;
  } = {}
) {
  const {
    walkFrame = 0,
    time = 0,
    facing = "right",
    tremble = false,
    holdingFlower = false,
    sleepy = false,
    jumpHeight = 0,
  } = options;
  const jumping = jumpHeight > 1;
  const shakeX = tremble ? (Math.sin(time * 55) > 0 ? 1 : -1) : 0;
  const bob = jumping
    ? 0
    : walkFrame > 0
    ? walkFrame % 2 === 1
      ? -1
      : 0
    : Math.sin(time * 4.5 + 1) > 0.5
    ? -1
    : 0;
  const ox = Math.round(x - 7 + shakeX);
  const oy = Math.round(y - 16 + bob - jumpHeight);

  // Bayangan tetap di lantai
  px(ctx, ox + (jumping ? 4 : 2), Math.round(y - 1), jumping ? 6 : 10, 3, "rgba(0,0,0,0.35)");

  // Badan putih
  px(ctx, ox + 3, oy + 9, 8, 5, "#f8fafc");
  px(ctx, ox + 4, oy + 14, 2, 2, "#e2e8f0");
  px(ctx, ox + 8, oy + 14, 2, 2, "#e2e8f0");
  // Ekor
  const tailWag = Math.sin(time * 12) > 0 ? -1 : 0;
  if (facing === "right") {
    px(ctx, ox + 1, oy + 10 + tailWag, 2, 2, "#f8fafc");
  } else {
    px(ctx, ox + 11, oy + 10 + tailWag, 2, 2, "#f8fafc");
  }

  // Kalung hitam tipis
  px(ctx, ox + 4, oy + 9, 6, 1, "#181822");

  // Kepala Snoopy klasik (moncong memanjang)
  if (facing === "right") {
    px(ctx, ox + 3, oy + 2, 7, 7, "#ffffff");
    px(ctx, ox + 8, oy + 4, 5, 4, "#ffffff");
    // Hidung bulat hitam
    px(ctx, ox + 12, oy + 4, 2, 2, "#14141c");
    // Telinga hitam
    px(ctx, ox + 2, oy + 4, 3, 5, "#14141c");
    // Mata
    if (sleepy) {
      px(ctx, ox + 7, oy + 4, 2, 1, "#14141c");
    } else {
      px(ctx, ox + 7, oy + 3, 2, 2, "#14141c");
    }
  } else {
    px(ctx, ox + 4, oy + 2, 7, 7, "#ffffff");
    px(ctx, ox + 1, oy + 4, 5, 4, "#ffffff");
    px(ctx, ox, oy + 4, 2, 2, "#14141c");
    px(ctx, ox + 9, oy + 4, 3, 5, "#14141c");
    if (sleepy) {
      px(ctx, ox + 5, oy + 4, 2, 1, "#14141c");
    } else {
      px(ctx, ox + 5, oy + 3, 2, 2, "#14141c");
    }
  }

  // Kaki
  const step = jumping ? 2 : walkFrame % 2 === 1 ? 1 : 0;
  px(ctx, ox + 3, oy + 14 - step, 3, 2, "#ffffff");
  px(ctx, ox + 8, oy + 14 - (jumping ? 2 : -step), 3, 2, "#ffffff");

  // Garis kaget jika loncat menghindar
  if (jumping) {
    px(ctx, ox + 5, oy - 3, 1, 3, "#fde047");
    px(ctx, ox + 8, oy - 4, 1, 3, "#fde047");
  }

  // Bunga di tangan jika sedang memberi hadiah
  if (holdingFlower) {
    const fx = facing === "right" ? ox + 12 : ox - 2;
    px(ctx, fx, oy + 9, 1, 5, "#22c55e");
    px(ctx, fx - 1, oy + 7, 3, 3, "#f43f5e");
    px(ctx, fx, oy + 8, 1, 1, "#fde047");
  }
}

export function drawSallSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  options: {
    time?: number;
    crying?: boolean;
    dusting?: boolean;
    walking?: boolean;
    facing?: "left" | "right";
  } = {}
) {
  const { time = 0, crying = false, dusting = false, walking = false, facing = "left" } = options;
  const bob = walking ? (Math.sin(time * 14) > 0 ? -1 : 0) : Math.sin(time * 3.5) > 0.5 ? -1 : 0;
  const ox = Math.round(x - 8);
  const oy = Math.round(y - 21 + bob);

  px(ctx, ox + 3, Math.round(y - 1), 10, 3, "rgba(0,0,0,0.35)");

  // Rambut putih silver acak berponi
  px(ctx, ox + 2, oy + 0, 12, 5, "#eef2fa");
  px(ctx, ox + 1, oy + 2, 2, 4, "#dbe2f0");
  px(ctx, ox + 13, oy + 2, 2, 4, "#dbe2f0");
  px(ctx, ox + 3, oy - 1, 3, 2, "#ffffff");
  px(ctx, ox + 8, oy - 1, 4, 2, "#ffffff");

  // Wajah
  px(ctx, ox + 3, oy + 4, 10, 7, "#ffe3d3");
  // Poni acak di atas dahi
  px(ctx, ox + 3, oy + 3, 2, 2, "#e2e8f5");
  px(ctx, ox + 6, oy + 3, 3, 2, "#eef2fa");
  px(ctx, ox + 10, oy + 3, 3, 2, "#e2e8f5");

  // Mata besar bulat + pipi merona + mulut kecil "w"
  if (crying) {
    px(ctx, ox + 4, oy + 6, 2, 2, "#181822");
    px(ctx, ox + 10, oy + 6, 2, 2, "#181822");
    const tearY = Math.floor((time * 8) % 3);
    px(ctx, ox + 4, oy + 8 + tearY, 2, 2, "#60a5fa");
    px(ctx, ox + 10, oy + 8 + tearY, 2, 2, "#60a5fa");
  } else {
    const shift = facing === "left" ? -1 : 0;
    px(ctx, ox + 5 + shift, oy + 6, 2, 3, "#14141e");
    px(ctx, ox + 5 + shift, oy + 6, 1, 1, "#ffffff");
    px(ctx, ox + 10 + shift, oy + 6, 2, 3, "#14141e");
    px(ctx, ox + 10 + shift, oy + 6, 1, 1, "#ffffff");
  }
  px(ctx, ox + 3, oy + 9, 2, 1, "#f497a7");
  px(ctx, ox + 11, oy + 9, 2, 1, "#f497a7");

  // Hoodie putih motif hitam-putih
  px(ctx, ox + 3, oy + 11, 10, 6, "#f8fafc");
  // Motif hitam-putih di hoodie
  px(ctx, ox + 4, oy + 11, 2, 1, "#1e202b");
  px(ctx, ox + 10, oy + 11, 2, 1, "#1e202b");
  px(ctx, ox + 5, oy + 13, 6, 2, "#1e202b");
  px(ctx, ox + 6, oy + 13, 4, 1, "#f8fafc");
  px(ctx, ox + 3, oy + 16, 10, 1, "#272736");

  // Aksen pink pastel di lengan/tangan
  const armWave = dusting ? Math.sin(time * 18) * 2 : 0;
  px(ctx, ox + 1, oy + 11 + armWave, 2, 4, "#f9b4cb");
  px(ctx, ox + 13, oy + 11 - armWave, 2, 4, "#f9b4cb");
  px(ctx, ox + 1, oy + 14 + armWave, 2, 1, "#ffe3d3");
  px(ctx, ox + 13, oy + 14 - armWave, 2, 1, "#ffe3d3");

  // Celana putih keabuan & sepatu
  px(ctx, ox + 4, oy + 17, 3, 4, "#cfd5e2");
  px(ctx, ox + 9, oy + 17, 3, 4, "#cfd5e2");
  px(ctx, ox + 4, oy + 21, 3, 1, "#94a3b8");
  px(ctx, ox + 9, oy + 21, 3, 1, "#94a3b8");
}

export function drawMalakathSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  options: {
    time?: number;
    scale?: number;
    sitting?: boolean;
    panic?: boolean;
    fainted?: boolean;
    facing?: "left" | "right";
    jumpHeight?: number;
  } = {}
) {
  const {
    time = 0,
    scale = 1,
    sitting = false,
    panic = false,
    fainted = false,
    facing = "left",
    jumpHeight = 0,
  } = options;

  ctx.save();

  if (fainted) {
    // Tergeletak pingsan besar & jelas setelah menabrak tembok kiri
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale, scale);

    // Bayangan panjang di lantai
    px(ctx, -24, -2, 48, 5, "rgba(0,0,0,0.45)");

    // Tubuh & jubah ungu terkapar mendatar
    px(ctx, -8, -11, 24, 10, "#581c46");
    px(ctx, -6, -12, 20, 9, "#351c4d");
    px(ctx, -3, -10, 12, 6, "#492769");
    // Kaki & sepatu terkapar di kanan
    px(ctx, 15, -9, 7, 5, "#261238");
    px(ctx, 16, -4, 6, 4, "#1c0d2b");
    // Lengan terkulai di lantai
    px(ctx, -2, -5, 11, 4, "#2c1642");
    px(ctx, 6, -13, 8, 3, "#eab308"); // sabuk miring

    // Kepala ungu di kiri menghadap atas/miring
    px(ctx, -21, -13, 14, 12, "#2c1642");
    px(ctx, -19, -11, 10, 9, "#3d2159");

    // Tanduk emas & mahkota miring di kiri kepala
    px(ctx, -25, -14, 5, 3, "#eab308");
    px(ctx, -27, -15, 3, 2, "#fef08a");
    px(ctx, -24, -6, 5, 3, "#eab308");
    px(ctx, -22, -10, 2, 5, "#ca8a04");

    // Mata silang (X X) tanda pingsan jelas!
    px(ctx, -18, -10, 1, 1, "#ffffff");
    px(ctx, -16, -10, 1, 1, "#ffffff");
    px(ctx, -17, -9, 1, 1, "#ffffff");
    px(ctx, -18, -8, 1, 1, "#ffffff");
    px(ctx, -16, -8, 1, 1, "#ffffff");

    px(ctx, -13, -10, 1, 1, "#ffffff");
    px(ctx, -11, -10, 1, 1, "#ffffff");
    px(ctx, -12, -9, 1, 1, "#ffffff");
    px(ctx, -13, -8, 1, 1, "#ffffff");
    px(ctx, -11, -8, 1, 1, "#ffffff");

    // Mulut menganga & lidah terjulur
    px(ctx, -16, -5, 5, 3, "#150921");
    px(ctx, -15, -3, 3, 3, "#fb7185");

    // Benjol merah komikal di jidat!
    const bumpH = Math.sin(time * 8) > 0 ? 4 : 3;
    px(ctx, -16, -13 - bumpH, 5, bumpH, "#ef4444");
    px(ctx, -15, -13 - bumpH, 2, 1, "#fecaca");

    // 3 bintang pusing berputar di atas kepala
    for (let s = 0; s < 3; s++) {
      const ang = time * 5.2 + (s * Math.PI * 2) / 3;
      const sx = -14 + Math.cos(ang) * 9;
      const sy = -20 + Math.sin(ang) * 3;
      px(ctx, sx, sy, 3, 1, "#fde047");
      px(ctx, sx + 1, sy - 1, 1, 3, "#ffffff");
    }

    ctx.restore();
    return;
  }

  // Bayangan tetap di lantai saat terpental
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fillRect(Math.round(x - 14 * scale), Math.round(y - 2), Math.round(28 * scale), 4);

  ctx.translate(Math.round(x), Math.round(y - jumpHeight));
  ctx.scale(facing === "right" ? -scale : scale, scale);
  const shake = panic ? Math.sin(time * 48) * 1.5 : 0;
  const bob = sitting ? 0 : Math.sin(time * 3) > 0.3 ? -1 : 0;
  ctx.translate(shake, bob);

  // Jubah penjaga gerbang ungu-merah gelap
  px(ctx, -12, sitting ? -26 : -28, 24, sitting ? 22 : 24, "#581c46");
  px(ctx, -14, sitting ? -20 : -22, 28, 16, "#451536");

  // Tubuh kekar gelap/ungu
  px(ctx, -11, sitting ? -25 : -27, 22, 18, "#351c4d");
  px(ctx, -9, sitting ? -23 : -25, 18, 13, "#492769");

  // Sabuk & emblem tengkorak/emas
  px(ctx, -11, -11, 22, 2, "#1c0d2b");
  px(ctx, -2, -12, 4, 4, "#eab308");

  // Kaki
  if (!sitting) {
    const runOffset = panic ? Math.sin(time * 28) * 4 : 0;
    px(ctx, -9 - runOffset * 0.4, -9 + runOffset, 6, 8, "#261238");
    px(ctx, 3 + runOffset * 0.4, -9 - runOffset, 6, 8, "#261238");
  } else {
    px(ctx, -10, -7, 7, 6, "#261238");
    px(ctx, 3, -7, 7, 6, "#261238");
  }

  // Kepala & Tanduk Mahkota
  const headY = sitting ? -35 : -37;
  px(ctx, -9, headY, 18, 13, "#2c1642");
  // Tanduk kiri & kanan
  px(ctx, -12, headY - 5, 4, 7, "#eab308");
  px(ctx, -13, headY - 7, 2, 3, "#fef08a");
  px(ctx, 8, headY - 5, 4, 7, "#eab308");
  px(ctx, 11, headY - 7, 2, 3, "#fef08a");
  // Mahkota gerbang di tengah
  px(ctx, -5, headY - 3, 10, 3, "#ca8a04");
  px(ctx, -1, headY - 5, 2, 3, "#f43f5e");

  // Mata & Mulut
  if (panic) {
    px(ctx, -6, headY + 4, 4, 4, "#ffffff");
    px(ctx, -5, headY + 5, 2, 2, "#11111b");
    px(ctx, 1, headY + 4, 4, 4, "#ffffff");
    px(ctx, 2, headY + 5, 2, 2, "#11111b");
    // Air mata & ingus
    px(ctx, -6, headY + 8, 2, 3, "#60a5fa");
    px(ctx, 2, headY + 8, 2, 3, "#60a5fa");
    px(ctx, -1, headY + 9, 2, 4, "#86efac");
  } else {
    // Mata merah-kuning garang
    px(ctx, -6, headY + 4, 4, 2, "#fbbf24");
    px(ctx, 1, headY + 4, 4, 2, "#fbbf24");
    px(ctx, -5, headY + 4, 2, 2, "#ef4444");
    px(ctx, 2, headY + 4, 2, 2, "#ef4444");
    // Taring
    px(ctx, -5, headY + 9, 10, 2, "#150a21");
    px(ctx, -4, headY + 9, 2, 2, "#f8fafc");
    px(ctx, 2, headY + 9, 2, 2, "#f8fafc");
  }

  // Lengan besar (diangkat panik saat kabur)
  const armWave = panic ? Math.sin(time * 28) * 3 : 0;
  const armY = panic ? -31 : -24;
  px(ctx, -15, armY + armWave, 4, 10, "#2c1642");
  px(ctx, 11, armY - armWave, 4, 10, "#2c1642");

  ctx.restore();
}

export function drawBossHeartsOverhead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hp: number,
  maxHp = 4,
  scale = 1,
  time = 0
) {
  const floatBob = Math.sin(time * 4) * 1.2;
  const centerX = Math.round(x);
  const topY = Math.max(8, Math.round(y - 52 * scale + floatBob));
  const boxW = maxHp * 10 + 6;
  const boxH = 12;
  const startX = Math.round(centerX - boxW / 2);

  // Kotak latar kontras tinggi di atas kepala Malakath
  px(ctx, startX - 1, topY - 1, boxW + 2, boxH + 2, "#fde047");
  px(ctx, startX, topY, boxW, boxH, "#140b24");

  for (let i = 0; i < maxHp; i++) {
    const hx = startX + 4 + i * 10;
    const hy = topY + 3;
    const full = i < hp;
    const main = full ? "#f43f5e" : "#334155";
    const dark = full ? "#9f1239" : "#1e293b";

    // Bentuk hati piksel 7x6 tajam
    px(ctx, hx + 1, hy, 2, 1, main);
    px(ctx, hx + 4, hy, 2, 1, main);
    px(ctx, hx, hy + 1, 7, 2, main);
    px(ctx, hx + 1, hy + 3, 5, 1, main);
    px(ctx, hx + 2, hy + 4, 3, 1, dark);
    px(ctx, hx + 3, hy + 5, 1, 1, dark);

    if (full) {
      px(ctx, hx + 1, hy + 1, 1, 1, "#ffffff");
    }
  }
}

// ============================================================================
// OBJEK DUNIA & ARENA
// ============================================================================

export function drawIronCage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  broken: boolean
) {
  const ox = Math.round(x - 16);
  const oy = Math.round(y - 34);

  if (broken) {
    // Puing besi penjara hancur
    px(ctx, ox + 2, oy + 28, 12, 3, "#64748b");
    px(ctx, ox + 18, oy + 29, 10, 3, "#475569");
    px(ctx, ox + 5, oy + 24, 3, 7, "#94a3b8");
    px(ctx, ox + 24, oy + 25, 3, 6, "#64748b");
    return;
  }

  // Lantai & Atap Kotak Besi
  px(ctx, ox, oy, 32, 4, "#475569");
  px(ctx, ox + 1, oy + 1, 30, 2, "#94a3b8");
  px(ctx, ox, oy + 31, 32, 4, "#334155");

  // Jeruji Besi Vertikal
  for (let i = 0; i <= 28; i += 7) {
    px(ctx, ox + i + 1, oy + 4, 2, 27, "#64748b");
    px(ctx, ox + i + 1, oy + 4, 1, 27, "#cbd5e1");
  }
}

export function drawThrone(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const ox = Math.round(x - 14);
  const oy = Math.round(y - 32);
  px(ctx, ox + 2, oy, 24, 26, "#4c1d45");
  px(ctx, ox + 4, oy + 2, 20, 22, "#7e2259");
  px(ctx, ox + 2, oy, 24, 3, "#eab308");
  px(ctx, ox, oy + 18, 28, 14, "#3b0729");
  px(ctx, ox + 2, oy + 20, 24, 4, "#9d174d");
}

export function drawChestSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  opened: boolean,
  highlight: boolean,
  time: number
) {
  const ox = Math.round(x - 9);
  const oy = Math.round(y - 14);

  if (highlight && !opened) {
    const pulse = Math.sin(time * 8) > 0 ? "#fde047" : "#f59e0b";
    px(ctx, ox - 1, oy - 1, 20, 16, pulse);
  }

  px(ctx, ox, oy + 2, 18, 12, "#78350f");
  px(ctx, ox + 1, oy + 3, 16, 10, "#b45309");
  px(ctx, ox, oy + 6, 18, 2, "#fbbf24");

  if (opened) {
    px(ctx, ox + 1, oy - 2, 16, 5, "#451a03");
    px(ctx, ox + 6, oy + 5, 6, 4, "#fde047");
  } else {
    px(ctx, ox + 7, oy + 5, 4, 5, "#fde047");
    px(ctx, ox + 8, oy + 7, 2, 2, "#1c1917");
  }
}

export function drawStreetLamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number
) {
  const ox = Math.round(x);
  const oy = Math.round(y);
  const flicker = 0.24 + Math.sin(time * 5 + x) * 0.02;

  // Cahaya hangat lampu jalan
  const grad = ctx.createRadialGradient(ox, oy - 22, 4, ox, oy - 10, 56);
  grad.addColorStop(0, `rgba(255, 224, 130, ${flicker + 0.14})`);
  grad.addColorStop(0.5, `rgba(255, 196, 86, ${flicker * 0.55})`);
  grad.addColorStop(1, "rgba(255, 180, 60, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(ox, oy - 10, 56, 0, Math.PI * 2);
  ctx.fill();

  // Tiang lampu
  px(ctx, ox - 3, oy - 2, 6, 4, "#1e293b");
  px(ctx, ox - 1, oy - 26, 2, 24, "#334155");
  px(ctx, ox - 4, oy - 29, 8, 3, "#1e293b");
  px(ctx, ox - 3, oy - 26, 6, 5, "#fef08a");
  px(ctx, ox - 2, oy - 25, 4, 3, "#ffffff");
}

export function drawWeaponIcon(
  ctx: CanvasRenderingContext2D,
  weapon: WeaponId,
  x: number,
  y: number,
  scale = 1,
  dimmed = false
) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);

  if (weapon === "fire") {
    // Pedang Api detail tajam
    const bladeOuter = dimmed ? "#64748b" : "#ea580c";
    const bladeInner = dimmed ? "#94a3b8" : "#fde047";
    const flameTip = dimmed ? "#cbd5e1" : "#ffffff";
    px(ctx, -3, -8, 6, 12, bladeOuter);
    px(ctx, -2, -11, 4, 3, bladeOuter);
    px(ctx, -1, -13, 2, 3, flameTip);
    px(ctx, -1, -10, 2, 13, bladeInner);
    if (!dimmed) {
      px(ctx, -4, -5, 1, 4, "#fb923c");
      px(ctx, 3, -7, 1, 4, "#fb923c");
    }
    px(ctx, -6, 4, 12, 2, dimmed ? "#475569" : "#b45309");
    px(ctx, -2, 6, 4, 5, "#451a03");
    px(ctx, -3, 10, 6, 2, dimmed ? "#64748b" : "#facc15");
  } else if (weapon === "water") {
    // Trisula Air detail tajam
    const shaft = dimmed ? "#475569" : "#0369a1";
    const head = dimmed ? "#94a3b8" : "#38bdf8";
    const tip = dimmed ? "#cbd5e1" : "#e0f2fe";
    px(ctx, -1, -7, 2, 19, shaft);
    px(ctx, -6, -7, 12, 2, head);
    px(ctx, -6, -13, 2, 7, head);
    px(ctx, -6, -14, 1, 2, tip);
    px(ctx, -1, -15, 2, 9, tip);
    px(ctx, 4, -13, 2, 7, head);
    px(ctx, 5, -14, 1, 2, tip);
    if (!dimmed) {
      px(ctx, -8, -10, 1, 2, "#7dd3fc");
      px(ctx, 7, -11, 1, 2, "#7dd3fc");
    }
  } else {
    // Sabit Angin melengkung tajam
    const staff = dimmed ? "#475569" : "#047857";
    const blade = dimmed ? "#94a3b8" : "#10b981";
    const edge = dimmed ? "#cbd5e1" : "#a7f3d0";
    px(ctx, -3, -8, 2, 20, staff);
    px(ctx, -3, -11, 9, 3, blade);
    px(ctx, 4, -9, 5, 3, blade);
    px(ctx, 7, -6, 3, 4, blade);
    px(ctx, 8, -2, 2, 3, edge);
    px(ctx, -1, -12, 8, 1, edge);
    px(ctx, 6, -10, 3, 1, edge);
    if (!dimmed) {
      px(ctx, -7, -6, 3, 1, "#6ee7b7");
      px(ctx, -6, -3, 2, 1, "#a7f3d0");
    }
  }
  ctx.restore();
}

export function drawGiftBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  opened: boolean
) {
  const ox = Math.round(x - 10);
  const oy = Math.round(y - 12);

  // Kotak merah
  px(ctx, ox, oy + 4, 20, 12, "#dc2626");
  px(ctx, ox + 1, oy + 5, 18, 10, "#ef4444");
  // Pita kuning vertikal
  px(ctx, ox + 8, oy + 4, 4, 12, "#facc15");

  if (!opened) {
    // Tutup kotak merah + pita kuning
    px(ctx, ox - 1, oy + 1, 22, 4, "#b91c1c");
    px(ctx, ox + 8, oy + 1, 4, 4, "#fde047");
    // Simpul pita di atas
    px(ctx, ox + 5, oy - 2, 4, 3, "#facc15");
    px(ctx, ox + 11, oy - 2, 4, 3, "#facc15");
  } else {
    // Tutup terangkat miring
    px(ctx, ox - 4, oy - 7, 20, 4, "#b91c1c");
    px(ctx, ox + 4, oy - 7, 4, 4, "#fde047");
    // Kertas kecil mengintip
    px(ctx, ox + 5, oy - 1, 10, 6, "#fef9c3");
    px(ctx, ox + 7, oy + 1, 6, 1, "#78350f");
  }
}

// ============================================================================
// PORTRAIT KOMIK CLOSE-UP (64x64 PIKSEL TAJAM DENGAN LIP-SYNC & 6 EKSPRESI)
// ============================================================================

export function drawComicPortrait(
  ctx: CanvasRenderingContext2D,
  charId: CharacterId,
  expression: Expression,
  mouthOpen: boolean,
  time: number
) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 64);

  const shakeX = expression === "panic" || expression === "shocked" ? (Math.sin(time * 42) > 0 ? 1 : -1) : 0;
  const bobY = Math.sin(time * 3.2) > 0.6 ? 1 : 0;

  // Background warna lembut di dalam frame portrait
  const bgMap: Record<CharacterId, string> = {
    assa: "#272944",
    snoopy: "#1e324a",
    sall: "#332542",
    malakath: "#261233",
  };
  px(ctx, 0, 0, 64, 64, bgMap[charId]);
  // Garis piksel diagonal halus
  px(ctx, 0, 48, 64, 16, "rgba(0,0,0,0.22)");

  const ox = shakeX;
  const oy = bobY;
  const blink = Math.sin(time * 1.4) > 0.96 && expression === "neutral";

  if (charId === "assa") {
    // Rambut bob belakang
    px(ctx, 12 + ox, 10 + oy, 40, 40, "#b2a89b");
    px(ctx, 16 + ox, 6 + oy, 32, 8, "#cfc7bc");
    // Baju putih bintik hitam + strap
    px(ctx, 18 + ox, 48 + oy, 28, 16, "#f8fafc");
    px(ctx, 20 + ox, 48 + oy, 5, 16, "#262632");
    px(ctx, 39 + ox, 48 + oy, 5, 16, "#262632");
    px(ctx, 28 + ox, 52 + oy, 2, 2, "#262632");
    px(ctx, 34 + ox, 56 + oy, 2, 2, "#262632");
    px(ctx, 29 + ox, 48 + oy, 6, 3, "#14141c"); // pita hitam

    // Leher & Wajah
    px(ctx, 27 + ox, 42 + oy, 10, 7, "#f7cdb4");
    px(ctx, 17 + ox, 16 + oy, 30, 28, "#ffe0cc");
    // Poni bob
    px(ctx, 15 + ox, 10 + oy, 34, 12, "#d6cec2");
    px(ctx, 18 + ox, 20 + oy, 5, 5, "#cfc7bc");
    px(ctx, 28 + ox, 19 + oy, 4, 4, "#cfc7bc");
    px(ctx, 41 + ox, 20 + oy, 5, 5, "#cfc7bc");

    // Pipi merona
    px(ctx, 19 + ox, 33 + oy, 5, 3, "#f39aa4");
    px(ctx, 40 + ox, 33 + oy, 5, 3, "#f39aa4");

    // Mata biru keabuan sesuai ekspresi
    if (expression === "happy") {
      // Mata melengkung bahagia
      px(ctx, 21 + ox, 27 + oy, 6, 2, "#324966");
      px(ctx, 20 + ox, 28 + oy, 2, 2, "#324966");
      px(ctx, 26 + ox, 28 + oy, 2, 2, "#324966");
      px(ctx, 37 + ox, 27 + oy, 6, 2, "#324966");
      px(ctx, 36 + ox, 28 + oy, 2, 2, "#324966");
      px(ctx, 42 + ox, 28 + oy, 2, 2, "#324966");
    } else if (expression === "smug") {
      // Mata sinis setengah tertutup
      px(ctx, 20 + ox, 26 + oy, 8, 2, "#24344d");
      px(ctx, 21 + ox, 28 + oy, 6, 4, "#5d7ea3");
      px(ctx, 36 + ox, 26 + oy, 8, 2, "#24344d");
      px(ctx, 37 + ox, 28 + oy, 6, 4, "#5d7ea3");
    } else if (blink) {
      px(ctx, 21 + ox, 29 + oy, 6, 2, "#324966");
      px(ctx, 37 + ox, 29 + oy, 6, 2, "#324966");
    } else {
      // Mata besar biru keabuan
      px(ctx, 21 + ox, 25 + oy, 6, 7, "#5d7ea3");
      px(ctx, 22 + ox, 27 + oy, 4, 4, "#24344d");
      px(ctx, 22 + ox, 26 + oy, 2, 2, "#ffffff");
      px(ctx, 37 + ox, 25 + oy, 6, 7, "#5d7ea3");
      px(ctx, 38 + ox, 27 + oy, 4, 4, "#24344d");
      px(ctx, 38 + ox, 26 + oy, 2, 2, "#ffffff");
      if (expression === "shocked" || expression === "panic") {
        px(ctx, 21 + ox, 22 + oy, 6, 2, "#8f8578");
        px(ctx, 37 + ox, 22 + oy, 6, 2, "#8f8578");
      }
    }

    // Mulut dengan lip-sync
    if (mouthOpen) {
      px(ctx, 29 + ox, 36 + oy, 6, 4, "#9f3648");
      px(ctx, 30 + ox, 38 + oy, 4, 2, "#f47280");
    } else if (expression === "happy") {
      px(ctx, 28 + ox, 37 + oy, 8, 2, "#9f3648");
      px(ctx, 27 + ox, 36 + oy, 2, 1, "#9f3648");
      px(ctx, 35 + ox, 36 + oy, 2, 1, "#9f3648");
    } else {
      px(ctx, 29 + ox, 37 + oy, 6, 2, "#9f3648");
    }
  } else if (charId === "snoopy") {
    // Badan & Kalung
    px(ctx, 20 + ox, 46 + oy, 24, 18, "#f8fafc");
    px(ctx, 21 + ox, 46 + oy, 22, 3, "#14141c");

    // Kepala putih Snoopy klasik
    px(ctx, 16 + ox, 14 + oy, 26, 30, "#ffffff");
    px(ctx, 24 + ox, 24 + oy, 26, 16, "#ffffff"); // moncong memanjang
    px(ctx, 28 + ox, 40 + oy, 18, 4, "#e2e8f0");
    // Telinga hitam besar
    px(ctx, 12 + ox, 22 + oy, 10, 20, "#14141c");
    px(ctx, 11 + ox, 26 + oy, 2, 12, "#14141c");
    // Hidung bulat hitam
    px(ctx, 45 + ox, 23 + oy, 7, 6, "#111118");
    px(ctx, 47 + ox, 24 + oy, 2, 2, "#64748b");

    // Mata Snoopy
    if (expression === "smug") {
      px(ctx, 29 + ox, 22 + oy, 7, 2, "#14141c");
      px(ctx, 31 + ox, 24 + oy, 4, 3, "#14141c");
    } else if (expression === "happy") {
      px(ctx, 30 + ox, 21 + oy, 6, 2, "#14141c");
      px(ctx, 29 + ox, 23 + oy, 2, 2, "#14141c");
      px(ctx, 35 + ox, 23 + oy, 2, 2, "#14141c");
    } else if (expression === "shocked" || expression === "panic") {
      px(ctx, 28 + ox, 18 + oy, 8, 8, "#ffffff");
      px(ctx, 28 + ox, 18 + oy, 8, 1, "#14141c");
      px(ctx, 28 + ox, 25 + oy, 8, 1, "#14141c");
      px(ctx, 31 + ox, 21 + oy, 3, 3, "#14141c");
      // Garis merinding biru di dahi
      px(ctx, 20 + ox, 15 + oy, 2, 5, "#38bdf8");
      px(ctx, 23 + ox, 15 + oy, 2, 6, "#38bdf8");
    } else {
      px(ctx, 30 + ox, 20 + oy, 4, 6, "#14141c");
    }

    // Mulut Snoopy lip-sync
    if (mouthOpen) {
      px(ctx, 34 + ox, 34 + oy, 9, 5, "#9f3648");
      px(ctx, 36 + ox, 37 + oy, 5, 2, "#f47280");
    } else if (expression === "happy") {
      px(ctx, 32 + ox, 35 + oy, 11, 2, "#14141c");
      px(ctx, 42 + ox, 33 + oy, 2, 2, "#14141c");
    } else {
      px(ctx, 34 + ox, 35 + oy, 9, 2, "#14141c");
    }
  } else if (charId === "sall") {
    // Hoodie putih motif hitam-putih + lengan aksen pink pastel
    px(ctx, 14 + ox, 47 + oy, 36, 17, "#f8fafc");
    px(ctx, 14 + ox, 49 + oy, 7, 15, "#f9b4cb"); // aksen pink pastel
    px(ctx, 43 + ox, 49 + oy, 7, 15, "#f9b4cb");
    px(ctx, 24 + ox, 50 + oy, 16, 6, "#1c1d28"); // motif hitam-putih
    px(ctx, 27 + ox, 52 + oy, 10, 2, "#f8fafc");

    // Rambut putih silver acak
    px(ctx, 13 + ox, 8 + oy, 38, 16, "#e8edf7");
    px(ctx, 17 + ox, 4 + oy, 8, 6, "#ffffff");
    px(ctx, 29 + ox, 3 + oy, 10, 7, "#ffffff");
    px(ctx, 41 + ox, 6 + oy, 8, 6, "#dbe3f2");

    // Wajah
    px(ctx, 17 + ox, 18 + oy, 30, 27, "#ffe3d3");
    // Poni acak
    px(ctx, 16 + ox, 16 + oy, 8, 7, "#eef2fa");
    px(ctx, 26 + ox, 15 + oy, 10, 8, "#ffffff");
    px(ctx, 38 + ox, 16 + oy, 10, 7, "#e2e8f5");

    // Pipi merona
    px(ctx, 19 + ox, 33 + oy, 5, 3, "#f497a7");
    px(ctx, 40 + ox, 33 + oy, 5, 3, "#f497a7");

    // Mata hitam besar bulat
    if (expression === "crying") {
      px(ctx, 21 + ox, 27 + oy, 6, 4, "#14141e");
      px(ctx, 37 + ox, 27 + oy, 6, 4, "#14141e");
      const ty = Math.floor((time * 10) % 4);
      px(ctx, 22 + ox, 31 + oy + ty, 3, 6, "#60a5fa");
      px(ctx, 39 + ox, 31 + oy + ty, 3, 6, "#60a5fa");
    } else if (expression === "happy") {
      px(ctx, 21 + ox, 26 + oy, 6, 6, "#14141e");
      px(ctx, 22 + ox, 27 + oy, 2, 2, "#ffffff");
      px(ctx, 37 + ox, 26 + oy, 6, 6, "#14141e");
      px(ctx, 38 + ox, 27 + oy, 2, 2, "#ffffff");
    } else if (expression === "smug") {
      px(ctx, 21 + ox, 26 + oy, 7, 2, "#14141e");
      px(ctx, 22 + ox, 28 + oy, 5, 4, "#14141e");
      px(ctx, 36 + ox, 26 + oy, 7, 2, "#14141e");
      px(ctx, 37 + ox, 28 + oy, 5, 4, "#14141e");
    } else {
      px(ctx, 21 + ox, 26 + oy, 6, 6, "#14141e");
      px(ctx, 22 + ox, 27 + oy, 2, 2, "#ffffff");
      px(ctx, 37 + ox, 26 + oy, 6, 6, "#14141e");
      px(ctx, 38 + ox, 27 + oy, 2, 2, "#ffffff");
    }

    // Mulut kecil "w" atau terbuka saat bicara
    if (mouthOpen) {
      px(ctx, 29 + ox, 36 + oy, 6, 4, "#b9384f");
    } else {
      // Bentuk "w" imut
      px(ctx, 28 + ox, 36 + oy, 2, 2, "#9f3648");
      px(ctx, 30 + ox, 37 + oy, 2, 2, "#9f3648");
      px(ctx, 32 + ox, 36 + oy, 2, 2, "#9f3648");
      px(ctx, 34 + ox, 37 + oy, 2, 2, "#9f3648");
      px(ctx, 36 + ox, 36 + oy, 2, 2, "#9f3648");
    }
  } else {
    // MALAKATH
    // Jubah penjaga gerbang & bahu lebar
    px(ctx, 6 + ox, 45 + oy, 52, 19, "#581c46");
    px(ctx, 14 + ox, 47 + oy, 36, 17, "#351c4d");

    // Tanduk emas & Mahkota
    px(ctx, 7 + ox, 4 + oy, 8, 14, "#eab308");
    px(ctx, 4 + ox, 0 + oy, 6, 7, "#fef08a");
    px(ctx, 49 + ox, 4 + oy, 8, 14, "#eab308");
    px(ctx, 54 + ox, 0 + oy, 6, 7, "#fef08a");
    px(ctx, 20 + ox, 8 + oy, 24, 6, "#ca8a04");
    px(ctx, 29 + ox, 4 + oy, 6, 6, "#f43f5e");

    // Kepala besar ungu gelap
    px(ctx, 14 + ox, 14 + oy, 36, 33, "#351c4d");
    px(ctx, 18 + ox, 17 + oy, 28, 26, "#492769");

    // Mata & Ekspresi Komikal Malakath
    if (expression === "crying" || expression === "panic") {
      // Mata ketakutan putih besar + pupil kecil gemetar
      px(ctx, 19 + ox, 23 + oy, 9, 8, "#ffffff");
      px(ctx, 22 + ox, 26 + oy, 3, 3, "#14141e");
      px(ctx, 36 + ox, 23 + oy, 9, 8, "#ffffff");
      px(ctx, 39 + ox, 26 + oy, 3, 3, "#14141e");
      // Alis panik terangkat
      px(ctx, 19 + ox, 19 + oy, 8, 2, "#1c0d2b");
      px(ctx, 37 + ox, 19 + oy, 8, 2, "#1c0d2b");
      if (expression === "crying") {
        // Air mata banjir + ingus mengucur!
        const drip = Math.floor((time * 12) % 5);
        px(ctx, 20 + ox, 31 + oy, 4, 10 + drip, "#60a5fa");
        px(ctx, 40 + ox, 31 + oy, 4, 10 + drip, "#60a5fa");
        // Hidung & Ingus hijau-biru meler
        px(ctx, 30 + ox, 33 + oy, 4, 3, "#251238");
        px(ctx, 31 + ox, 35 + oy, 3, 8 + drip, "#86efac");
        px(ctx, 30 + ox, 42 + oy + drip, 5, 4, "#bbf7d0");
      }
    } else if (expression === "shocked") {
      px(ctx, 19 + ox, 23 + oy, 9, 7, "#fef08a");
      px(ctx, 22 + ox, 25 + oy, 3, 3, "#14141e");
      px(ctx, 36 + ox, 23 + oy, 9, 7, "#fef08a");
      px(ctx, 39 + ox, 25 + oy, 3, 3, "#14141e");
    } else {
      // Mata sombong / galak
      px(ctx, 19 + ox, 24 + oy, 9, 5, "#fbbf24");
      px(ctx, 22 + ox, 25 + oy, 4, 4, "#ef4444");
      px(ctx, 36 + ox, 24 + oy, 9, 5, "#fbbf24");
      px(ctx, 38 + ox, 25 + oy, 4, 4, "#ef4444");
      // Alis menukik
      px(ctx, 19 + ox, 22 + oy, 9, 2, "#1c0d2b");
      px(ctx, 36 + ox, 22 + oy, 9, 2, "#1c0d2b");
    }

    // Mulut Malakath + Taring + Lip-sync
    if (mouthOpen) {
      px(ctx, 22 + ox, 36 + oy, 20, 8, "#150921");
      px(ctx, 24 + ox, 36 + oy, 3, 3, "#f8fafc");
      px(ctx, 37 + ox, 36 + oy, 3, 3, "#f8fafc");
      px(ctx, 26 + ox, 40 + oy, 12, 3, "#be123c");
    } else if (expression === "crying") {
      px(ctx, 24 + ox, 38 + oy, 16, 4, "#150921");
    } else {
      px(ctx, 23 + ox, 38 + oy, 18, 3, "#150921");
      px(ctx, 25 + ox, 36 + oy, 3, 3, "#f8fafc");
      px(ctx, 36 + ox, 36 + oy, 3, 3, "#f8fafc");
    }
  }
}

// ============================================================================
// STREET FIGHTER STYLE FULL-SCREEN SUPER JURUS CUT-IN (160x90 PIXEL ART)
// ============================================================================

export type CutInMode =
  | "assa_fire"
  | "assa_water"
  | "assa_wind"
  | "boss_fire"
  | "boss_lightning"
  | "snoopy_flower"
  | "sall_gift";

export function drawStreetFighterCutIn(
  ctx: CanvasRenderingContext2D,
  mode: CutInMode,
  time: number,
  progress: number
) {
  ctx.imageSmoothingEnabled = false;
  const W = 160;
  const H = 90;
  ctx.clearRect(0, 0, W, H);

  const isBoss = mode === "boss_fire" || mode === "boss_lightning";
  const isRightSide = isBoss || mode === "sall_gift";
  const palette: Record<
    CutInMode,
    { bg1: string; bg2: string; streak: string; aura: string }
  > = {
    assa_fire: { bg1: "#2a0909", bg2: "#7c1d12", streak: "#f97316", aura: "#fef08a" },
    assa_water: { bg1: "#071b33", bg2: "#0e4d7a", streak: "#38bdf8", aura: "#e0f2fe" },
    assa_wind: { bg1: "#062921", bg2: "#0d5e49", streak: "#34d399", aura: "#bbf7d0" },
    boss_fire: { bg1: "#1a0726", bg2: "#581332", streak: "#ef4444", aura: "#fde047" },
    boss_lightning: { bg1: "#150c2e", bg2: "#3b1764", streak: "#a855f7", aura: "#fde047" },
    snoopy_flower: { bg1: "#2b1026", bg2: "#6b1d4a", streak: "#f472b6", aura: "#fde047" },
    sall_gift: { bg1: "#291124", bg2: "#69183b", streak: "#fb7185", aura: "#fef08a" },
  };
  const pal = palette[mode];

  // Latar belakang dramatis + speedlines ala Street Fighter
  px(ctx, 0, 0, W, H, pal.bg1);
  px(ctx, 0, 14, W, 62, pal.bg2);
  px(ctx, 0, 13, W, 2, pal.aura);
  px(ctx, 0, 75, W, 2, pal.aura);

  for (let i = 0; i < 24; i++) {
    const speed = isRightSide ? -220 : 220;
    const lx = ((i * 29 + time * speed) % (W + 60) + (W + 60)) % (W + 60) - 40;
    const ly = 16 + ((i * 17) % 56);
    const lw = 14 + (i % 4) * 10;
    px(ctx, lx, ly, lw, i % 3 === 0 ? 2 : 1, i % 2 === 0 ? pal.streak : pal.aura);
  }

  const slideEase = Math.min(1, progress * 3.5);

  if (mode === "snoopy_flower") {
    // SNOOPY MEMBERIKAN BUNGA SPESIAL (geser dramatis dari kiri)
    const cx = Math.round(-26 + slideEase * 72);
    const cy = 48 + (Math.sin(time * 18) > 0 ? -1 : 0);

    // Aura berkilau di belakang Snoopy
    for (let a = 0; a < 7; a++) {
      px(ctx, cx - 22 - (a % 3) * 4, cy - 26 + a * 8, 16, 3, "#f9a8d4");
    }

    // Badan Snoopy + kalung hitam
    px(ctx, cx - 12, cy + 4, 22, 22, "#f8fafc");
    px(ctx, cx - 10, cy + 4, 18, 3, "#14141c");
    // Ekor bergoyang cepat
    const wag = Math.sin(time * 24) > 0 ? -3 : 1;
    px(ctx, cx - 16, cy + 12 + wag, 5, 4, "#ffffff");

    // Kepala Snoopy besar menggemaskan menghadap kanan
    px(ctx, cx - 12, cy - 24, 24, 26, "#ffffff");
    px(ctx, cx + 6, cy - 14, 18, 14, "#ffffff"); // moncong
    px(ctx, cx + 20, cy - 15, 6, 5, "#111118"); // hidung bulat
    px(ctx, cx - 16, cy - 16, 9, 18, "#14141c"); // telinga hitam besar
    // Mata bahagia melengkung
    px(ctx, cx + 3, cy - 17, 6, 2, "#14141c");
    px(ctx, cx + 2, cy - 15, 2, 2, "#14141c");
    px(ctx, cx + 8, cy - 15, 2, 2, "#14141c");
    // Senyum manis
    px(ctx, cx + 8, cy - 6, 8, 2, "#9f3648");

    // Tangan menjulur ke depan memegang buket bunga besar!
    px(ctx, cx + 8, cy + 6, 16, 5, "#ffffff");

    // Buket Bunga Spesial (besar, jelas, warna-warni!)
    const bx = cx + 28;
    const by = cy - 4;
    // Kertas pembungkus buket pink-emas
    px(ctx, bx - 4, by + 4, 10, 14, "#f472b6");
    px(ctx, bx - 2, by + 10, 6, 10, "#ec4899");
    px(ctx, bx - 3, by + 10, 8, 2, "#fde047");
    // Tangkai & Daun hijau
    px(ctx, bx - 6, by - 4, 14, 10, "#16a34a");
    px(ctx, bx - 8, by - 2, 4, 5, "#22c55e");
    px(ctx, bx + 6, by - 2, 4, 5, "#22c55e");
    // Bunga Mawar Merah Besar + Bunga Pink + Kuning
    px(ctx, bx - 3, by - 14, 10, 10, "#e11d48");
    px(ctx, bx - 1, by - 12, 6, 6, "#fb7185");
    px(ctx, bx + 1, by - 10, 2, 2, "#fde047");
    px(ctx, bx - 11, by - 9, 7, 7, "#f472b6");
    px(ctx, bx - 9, by - 7, 3, 3, "#fef08a");
    px(ctx, bx + 6, by - 9, 7, 7, "#facc15");
    px(ctx, bx + 8, by - 7, 3, 3, "#ffffff");

    // Bintang berkilau di sekitar bunga
    const tw = Math.sin(time * 16) > 0 ? 1 : 0;
    px(ctx, bx - 14, by - 16 + tw, 3, 3, "#fef08a");
    px(ctx, bx + 14, by - 14 - tw, 3, 3, "#ffffff");
    px(ctx, bx + 12, by + 8 + tw, 2, 2, "#fde047");
  } else if (mode === "sall_gift") {
    // SALL MEMBERIKAN KOTAK HADIAH MERAH PITA KUNING (geser dari kanan)
    const cx = Math.round(186 - slideEase * 72);
    const cy = 48 + (Math.sin(time * 16) > 0 ? -1 : 0);

    // Aura bintang & hati di belakang Sall
    for (let a = 0; a < 7; a++) {
      px(ctx, cx + 10 + (a % 3) * 4, cy - 26 + a * 8, 16, 3, "#fb7185");
    }

    // Hoodie putih motif hitam-putih + lengan aksen pink pastel
    px(ctx, cx - 12, cy - 4, 24, 26, "#f8fafc");
    px(ctx, cx - 8, cy + 4, 14, 7, "#1e202b");
    px(ctx, cx - 5, cy + 6, 8, 3, "#f8fafc");
    px(ctx, cx - 16, cy - 2, 12, 6, "#f9b4cb"); // lengan pastel pink menjulur ke kiri!
    px(ctx, cx - 22, cy - 2, 7, 5, "#ffe3d3"); // tangan memegang kotak

    // Rambut putih silver acak berponi
    px(ctx, cx - 14, cy - 28, 28, 14, "#eef2fa");
    px(ctx, cx - 10, cy - 32, 10, 6, "#ffffff");
    px(ctx, cx + 2, cy - 30, 8, 5, "#dbe2f0");

    // Wajah imut menghadap kiri
    px(ctx, cx - 12, cy - 21, 22, 18, "#ffe3d3");
    px(ctx, cx - 13, cy - 22, 24, 5, "#e2e8f5"); // poni acak
    // Mata bulat hitam berkilau
    px(ctx, cx - 9, cy - 15, 5, 5, "#14141e");
    px(ctx, cx - 8, cy - 14, 2, 2, "#ffffff");
    px(ctx, cx + 1, cy - 15, 5, 5, "#14141e");
    px(ctx, cx + 2, cy - 14, 2, 2, "#ffffff");
    // Pipi merona & senyum "w"
    px(ctx, cx - 10, cy - 9, 4, 2, "#f497a7");
    px(ctx, cx + 4, cy - 9, 4, 2, "#f497a7");
    px(ctx, cx - 5, cy - 7, 2, 2, "#9f3648");
    px(ctx, cx - 3, cy - 6, 2, 2, "#9f3648");
    px(ctx, cx - 1, cy - 7, 2, 2, "#9f3648");

    // Kotak Hadiah Merah Pita Kuning Besar Bercahaya di tangan Sall!
    const gx = cx - 44;
    const gy = cy - 4;
    // Glow kuning di sekitar kotak
    const gPulse = Math.sin(time * 20) > 0 ? 1 : 0;
    px(ctx, gx - 16 - gPulse, gy - 14 - gPulse, 32 + gPulse * 2, 28 + gPulse * 2, "rgba(253, 224, 71, 0.25)");
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(1.6, 1.6);
    drawGiftBox(ctx, 0, 2, false);
    ctx.restore();
  } else if (!isBoss) {
    // ASSA ANCANG-ANCANG JURUS (geser masuk dari kiri)
    const cx = Math.round(-28 + slideEase * 72);
    const cy = 46 + (Math.sin(time * 28) > 0 ? -1 : 0);

    // Aura di belakang Assa
    for (let a = 0; a < 8; a++) {
      const ay = cy - 28 + a * 7;
      px(ctx, cx - 22 - (a % 3) * 4, ay, 18, 3, pal.streak);
    }

    // Rambut bob berkibar ke belakang
    px(ctx, cx - 18, cy - 24, 24, 20, "#b8afa2");
    px(ctx, cx - 24, cy - 20, 10, 8, "#cfc7bc");
    px(ctx, cx - 14, cy - 28, 20, 6, "#d6cec2");

    // Wajah fokus penuh tekad menghadap kanan
    px(ctx, cx - 8, cy - 22, 20, 18, "#ffe0cc");
    px(ctx, cx - 10, cy - 25, 22, 7, "#d6cec2"); // poni
    // Mata biru keabuan tajam bersinar
    px(ctx, cx + 2, cy - 16, 7, 5, "#ffffff");
    px(ctx, cx + 4, cy - 15, 4, 4, "#5a7ea6");
    px(ctx, cx + 5, cy - 15, 2, 2, "#ffffff");
    px(ctx, cx + 1, cy - 18, 8, 2, "#6c6356"); // alis tajam
    px(ctx, cx + 3, cy - 10, 4, 2, "#f29aa0"); // pipi merona
    px(ctx, cx + 2, cy - 7, 6, 2, "#9f3648"); // mulut teriak jurus!

    // Badan baju putih bintik hitam + pita hitam
    px(ctx, cx - 10, cy - 4, 20, 22, "#f8fafc");
    px(ctx, cx - 8, cy - 4, 4, 8, "#262632");
    px(ctx, cx + 4, cy - 4, 4, 8, "#262632");
    px(ctx, cx - 2, cy + 2, 2, 2, "#262632");
    px(ctx, cx + 3, cy + 6, 2, 2, "#262632");
    px(ctx, cx - 2, cy - 3, 5, 2, "#14141c");

    // Lengan ancang-ancang memegang senjata besar
    px(ctx, cx + 6, cy - 2, 16, 5, "#ffe0cc");
    px(ctx, cx - 14, cy + 2, 10, 5, "#ffe0cc");

    // Senjata Raksasa Berkilau di tangan Assa
    const wId: WeaponId =
      mode === "assa_fire" ? "fire" : mode === "assa_water" ? "water" : "wind";
    ctx.save();
    ctx.translate(cx + 30, cy - 6);
    ctx.rotate(0.45 + Math.sin(time * 24) * 0.05);
    drawWeaponIcon(ctx, wId, 0, 0, 2.3);
    ctx.restore();

    // Kilatan jurus di ujung layar kanan
    for (let s = 0; s < 5; s++) {
      px(ctx, cx + 48 + s * 8, cy - 22 + s * 9, 12, 2, pal.aura);
    }
  } else {
    // MALAKATH ANCANG-ANCANG SEMBURAN (geser masuk dari kanan)
    const cx = Math.round(184 - slideEase * 72);
    const cy = 48 + (Math.sin(time * 32) > 0 ? -1 : 1);

    // Jubah & Bahu raksasa
    px(ctx, cx - 28, cy - 10, 56, 40, "#581c46");
    px(ctx, cx - 22, cy - 8, 44, 36, "#351c4d");

    // Tanduk emas raksasa & mahkota
    px(ctx, cx - 24, cy - 38, 10, 18, "#eab308");
    px(ctx, cx - 28, cy - 42, 6, 8, "#fef08a");
    px(ctx, cx + 10, cy - 38, 10, 18, "#eab308");
    px(ctx, cx + 18, cy - 42, 6, 8, "#fef08a");
    px(ctx, cx - 10, cy - 32, 20, 6, "#ca8a04");

    // Kepala buas menghadap kiri
    px(ctx, cx - 20, cy - 28, 38, 28, "#2c1642");
    px(ctx, cx - 16, cy - 24, 30, 22, "#492769");

    // Mata menyala merah-kuning
    px(ctx, cx - 14, cy - 18, 9, 5, "#fef08a");
    px(ctx, cx - 13, cy - 17, 5, 4, "#ef4444");
    px(ctx, cx - 15, cy - 21, 11, 2, "#150a21");

    // Rahang terbuka lebar penuh bola energi!
    px(ctx, cx - 18, cy - 8, 24, 14, "#150a21");
    px(ctx, cx - 15, cy - 8, 3, 4, "#ffffff");
    px(ctx, cx - 5, cy - 8, 3, 4, "#ffffff");
    px(ctx, cx - 15, cy + 2, 3, 4, "#ffffff");

    // Bola energi Api / Petir berdenyut di mulut Malakath
    const orbColor1 = mode === "boss_fire" ? "#f97316" : "#38bdf8";
    const orbColor2 = mode === "boss_fire" ? "#fef08a" : "#fde047";
    const pulse = Math.sin(time * 40) > 0 ? 2 : 0;
    px(ctx, cx - 28 - pulse, cy - 9 - pulse, 14 + pulse * 2, 14 + pulse * 2, orbColor1);
    px(ctx, cx - 24, cy - 5, 8, 8, orbColor2);
  }
}

