// ============================================================================
// KONFIGURASI UTAMA GAME (MUDAH DIEDIT)
// ============================================================================

/**
 * Password 4 angka di dalam kotak hadiah merah berpita kuning.
 * Ganti angka ini sesuai password gembok/kotak hadiah asli dari Sall!
 */
export const GIFT_PASSWORD = "1234";

/**
 * Daftar pertanyaan & jawaban valid untuk 3 peti kode di Stage 3.
 * Pencocokan jawaban otomatis mengabaikan huruf besar/kecil dan spasi berlebih.
 */
export interface ChestRiddleConfig {
  id: string;
  chestLabel: string;
  question: string;
  acceptedAnswers: string[];
  placeholder: string;
  hint: string;
  weaponId: WeaponId;
}

export type WeaponId = "fire" | "water" | "wind";

export interface WeaponConfig {
  id: WeaponId;
  name: string;
  element: string;
  shortDesc: string;
  accentColor: string;
  glowColor: string;
}

export const WEAPONS: Record<WeaponId, WeaponConfig> = {
  fire: {
    id: "fire",
    name: "Pedang Api",
    element: "Api",
    shortDesc: "Tebasan bara membara yang membakar lawan",
    accentColor: "#f97316",
    glowColor: "#fed7aa",
  },
  water: {
    id: "water",
    name: "Trisula Air",
    element: "Air",
    shortDesc: "Gelombang ombak deras penghantam monster",
    accentColor: "#38bdf8",
    glowColor: "#bae6fd",
  },
  wind: {
    id: "wind",
    name: "Sabit Angin",
    element: "Angin",
    shortDesc: "Pusaran topan tajam berkecepatan tinggi",
    accentColor: "#34d399",
    glowColor: "#a7f3d0",
  },
};

export const CHEST_RIDDLES: ChestRiddleConfig[] = [
  {
    id: "chest_jadian",
    chestLabel: "Peti Kiri Atas",
    question: "Kapan kita jadian?",
    acceptedAnswers: ["2 september", "02 september", "2 sept", "02 sept", "2-9", "02-09"],
    placeholder: "Contoh: 10 oktober",
    hint: "Tanggal dan bulan jadian kalian",
    weaponId: "fire",
  },
  {
    id: "chest_ultah",
    chestLabel: "Peti Kiri Bawah",
    question: "Kapan Sall ulang tahun?",
    acceptedAnswers: ["29 september", "29 sept", "29-9", "29-09"],
    placeholder: "Contoh: 10 oktober",
    hint: "Tanggal dan bulan lahir Sall",
    weaponId: "water",
  },
  {
    id: "chest_tahun",
    chestLabel: "Peti Kanan",
    question: "Tahun berapa Sall lahir?",
    acceptedAnswers: ["2004"],
    placeholder: "Contoh: 2000",
    hint: "4 digit tahun kelahiran Sall",
    weaponId: "wind",
  },
];

// ============================================================================
// TIPE KARAKTER, EKSPRESI & DIALOG
// ============================================================================

export type CharacterId = "assa" | "snoopy" | "sall" | "malakath";

export type Expression =
  | "neutral"
  | "happy"
  | "smug"
  | "shocked"
  | "panic"
  | "crying";

export interface DialogueLine {
  speaker: CharacterId;
  speakerName: string;
  side: "left" | "right";
  expression: Expression;
  partner?: CharacterId;
  partnerExpression?: Expression;
  text: string;
  onStartEffect?: "vanish_malakath" | "stand_malakath" | "dust_off" | "give_flower" | "malakath_turn";
}

export const CHARACTER_NAMES: Record<CharacterId, string> = {
  assa: "Assa",
  snoopy: "Snoopy",
  sall: "Sall",
  malakath: "Malakath",
};

export const STAGE1_DIALOGUE: DialogueLine[] = [
  {
    speaker: "snoopy",
    speakerName: "Snoopy",
    side: "right",
    expression: "smug",
    partner: "assa",
    partnerExpression: "neutral",
    text: "Waduh, lama banget kamu! Lama sekali... aku udah 1 bulan di sini.",
  },
  {
    speaker: "assa",
    speakerName: "Assa",
    side: "left",
    expression: "shocked",
    partner: "snoopy",
    partnerExpression: "neutral",
    text: "Kenapa kamu berada di sini selama 1 bulan?",
  },
  {
    speaker: "snoopy",
    speakerName: "Snoopy",
    side: "right",
    expression: "neutral",
    partner: "assa",
    partnerExpression: "neutral",
    text: "Entahlah... Sall yang bawa aku ke sini padahal aku lagi asik tidur.",
  },
  {
    speaker: "assa",
    speakerName: "Assa",
    side: "left",
    expression: "smug",
    partner: "snoopy",
    partnerExpression: "neutral",
    text: "....",
  },
  {
    speaker: "snoopy",
    speakerName: "Snoopy",
    side: "right",
    expression: "panic",
    partner: "assa",
    partnerExpression: "neutral",
    text: "Ayo kita nggak punya banyak waktu, kita harus selamatkan Sall!",
  },
];

export const STAGE2_DIALOGUE: DialogueLine[] = [
  {
    speaker: "malakath",
    speakerName: "Malakath",
    side: "right",
    expression: "smug",
    partner: "assa",
    partnerExpression: "shocked",
    text: "Akhirnya kamu sampai di sini. Perkenalkan, aku adalah Malakath—penjaga semua gerbang di sini! Akulah yang menangkap pacarmu dan kamu nggak akan bisa menyelamatkannya! HAHAHA!",
  },
  {
    speaker: "snoopy",
    speakerName: "Snoopy",
    side: "left",
    expression: "smug",
    partner: "malakath",
    partnerExpression: "smug",
    text: "Kamu banyak bicara, raksasa gendut.",
  },
  {
    speaker: "malakath",
    speakerName: "Malakath",
    side: "right",
    expression: "panic",
    partner: "snoopy",
    partnerExpression: "smug",
    text: "APA KAMU BILANG?! Awas saja sampai kamu kalah, bakal aku santap jadi makan malamku! HAHAHA!",
  },
  {
    speaker: "snoopy",
    speakerName: "Snoopy",
    side: "left",
    expression: "shocked",
    partner: "malakath",
    partnerExpression: "smug",
    text: ".... (merinding ketakutan)",
  },
  {
    speaker: "malakath",
    speakerName: "Malakath",
    side: "right",
    expression: "smug",
    partner: "assa",
    partnerExpression: "neutral",
    text: "Jika kalian mau selamatkan Sall, kalahkan aku dulu!",
    onStartEffect: "vanish_malakath",
  },
  {
    speaker: "assa",
    speakerName: "Assa",
    side: "left",
    expression: "shocked",
    partner: "snoopy",
    partnerExpression: "neutral",
    text: "Snoopy, apa yang harus kita lakukan?",
  },
  {
    speaker: "snoopy",
    speakerName: "Snoopy",
    side: "right",
    expression: "smug",
    partner: "assa",
    partnerExpression: "neutral",
    text: "Kita harus cari senjata. Ikuti aku, aku tahu letak senjata yang bisa mengalahkan raksasa gendut itu.",
  },
];

export const STAGE4_OPENING_DIALOGUE: DialogueLine[] = [
  {
    speaker: "malakath",
    speakerName: "Malakath",
    side: "right",
    expression: "smug",
    partner: "assa",
    partnerExpression: "neutral",
    text: "HAHAHA! Ternyata kamu punya nyali untuk datang ke sini.",
  },
  {
    speaker: "sall",
    speakerName: "Sall",
    side: "right",
    expression: "crying",
    partner: "assa",
    partnerExpression: "shocked",
    text: "Sayaaangg... toloong akuuu... huhu",
  },
  {
    speaker: "snoopy",
    speakerName: "Snoopy",
    side: "left",
    expression: "smug",
    partner: "sall",
    partnerExpression: "crying",
    text: "Lebay banget Sall ini...",
  },
  {
    speaker: "malakath",
    speakerName: "Malakath",
    side: "right",
    expression: "smug",
    partner: "assa",
    partnerExpression: "neutral",
    text: "Nggak usah banyak basa-basi, ayo sekarang kita bertarung!",
    onStartEffect: "stand_malakath",
  },
];

export const STAGE4_ROUND1_AFTER: DialogueLine[] = [
  {
    speaker: "malakath",
    speakerName: "Malakath",
    side: "right",
    expression: "smug",
    partner: "assa",
    partnerExpression: "neutral",
    text: "Kalian hanya beruntung! Kalian pikir bisa kalahkan aku dengan senjata seperti itu? HAHAHA! Terima ini!",
  },
];

export const STAGE4_ROUND2_AFTER: DialogueLine[] = [
  {
    speaker: "snoopy",
    speakerName: "Snoopy",
    side: "left",
    expression: "shocked",
    partner: "malakath",
    partnerExpression: "smug",
    text: "Gawat!! Dia membesar dan nyawanya penuh lagi...!!",
  },
  {
    speaker: "malakath",
    speakerName: "Malakath",
    side: "right",
    expression: "smug",
    partner: "assa",
    partnerExpression: "shocked",
    text: "HAHAHA! Nampaknya kalian sudah kehabisan senjata ya?",
  },
];

export const STAGE4_CLIMAX_PART1: DialogueLine[] = [
  {
    speaker: "malakath",
    speakerName: "Malakath",
    side: "right",
    expression: "smug",
    partner: "assa",
    partnerExpression: "neutral",
    text: "HAHAHA! Itu senjata terakhir kalian dan kalian meleset!",
  },
  {
    speaker: "snoopy",
    speakerName: "Snoopy",
    side: "left",
    expression: "smug",
    partner: "malakath",
    partnerExpression: "smug",
    text: "Nampaknya kamu memiliki masalah baru, raksasa gendut.",
    onStartEffect: "malakath_turn",
  },
];

export const STAGE4_CLIMAX_PART2: DialogueLine[] = [
  {
    speaker: "malakath",
    speakerName: "Malakath",
    side: "right",
    expression: "crying",
    partner: "sall",
    partnerExpression: "smug",
    text: "Maafkan aku Sall, jangan serang aku! Aku akan bertobat dan pergi dari sini!",
  },
  {
    speaker: "sall",
    speakerName: "Sall",
    side: "left",
    expression: "smug",
    partner: "malakath",
    partnerExpression: "crying",
    text: "Cepat pergi dari sini sebelum aku berubah pikiran!",
  },
];

export const STAGE4_ENDING_HUG: DialogueLine[] = [
  {
    speaker: "sall",
    speakerName: "Sall",
    side: "right",
    expression: "happy",
    partner: "assa",
    partnerExpression: "happy",
    text: "Saayaang!! Terima kasih sudah tolong aku. Maafin yaa udah ngerepotin kamu sampai harus lawan monster dulu. Selamat ulang tahun yang ke-21 sayaang, semoga ulang tahun kali ini lebih berkesan dari ulang tahun sebelumnya karena ada aku hehe.",
  },
  {
    speaker: "snoopy",
    speakerName: "Snoopy",
    side: "left",
    expression: "happy",
    partner: "assa",
    partnerExpression: "happy",
    text: "Selamat ulang tahun Assa, ini hadiah buat kamu.",
    onStartEffect: "give_flower",
  },
];

export const GIFT_BOX_TEXT = {
  title: "Kotak Hadiah dari Sall",
  subtitle: "Ketuk kotak merah berpita kuning untuk membukanya!",
  passwordLabel: "Password Kotak Hadiah Asli",
  explanation:
    "Password 4 angka ini adalah kunci untuk membuka kotak hadiah langsung dari Sall di dunia nyata. Simpan baik-baik ya, sayang!",
};

export function normalizeAnswer(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/^0(\d\s)/, "$1");
}

export function checkRiddleAnswer(riddle: ChestRiddleConfig, input: string): boolean {
  const norm = normalizeAnswer(input);
  const rawLower = input.toLowerCase().trim().replace(/\s+/g, " ");
  return riddle.acceptedAnswers.some((ans) => {
    const aNorm = normalizeAnswer(ans);
    return norm === aNorm || rawLower === ans.toLowerCase();
  });
}
