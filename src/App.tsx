import React, { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, RotateCcw, Heart } from "lucide-react";
import {
  CHEST_RIDDLES,
  ChestRiddleConfig,
  DialogueLine,
  STAGE1_DIALOGUE,
  STAGE2_DIALOGUE,
  STAGE4_CLIMAX_PART1,
  STAGE4_CLIMAX_PART2,
  STAGE4_ENDING_HUG,
  STAGE4_OPENING_DIALOGUE,
  STAGE4_ROUND1_AFTER,
  STAGE4_ROUND2_AFTER,
  WEAPONS,
  WeaponId,
} from "./game/config";
import { audio } from "./game/audio";
import {
  STAGE1_WALLS,
  STAGE2_WALLS,
  STAGE3_CHESTS,
  STAGE3_WALLS,
  VIEW_H,
  VIEW_W,
  clampWithWalls,
  renderStage1Map,
  renderStage2Map,
  renderStage3Map,
} from "./game/maps";
import {
  CutInMode,
  drawAssaSprite,
  drawBossHeartsOverhead,
  drawMalakathSprite,
  drawSnoopySprite,
} from "./game/sprites";
import { ArenaParticle, renderArenaScene } from "./game/arena";
import { PortraitBox } from "./components/PortraitBox";
import { RiddleModal } from "./components/RiddleModal";
import { CinematicCutIn } from "./components/CinematicCutIn";
import { WeaponIconCanvas } from "./components/WeaponIconCanvas";
import {
  DecisiveChoiceOverlay,
  DefeatRetryOverlay,
  GameCompleteOverlay,
  GiftBoxOverlay,
  WeaponChoiceOverlay,
} from "./components/BattleOverlay";

type GameStage = "TITLE" | "STAGE1" | "STAGE2" | "STAGE3" | "STAGE4";

type Stage4Phase =
  | "OPENING_DIALOGUE"
  | "ROUND1_CUTIN"
  | "ROUND1_BREATH"
  | "ROUND1_CHOICE"
  | "ROUND1_ATTACK_CUTIN"
  | "ROUND1_ATTACK"
  | "ROUND1_AFTER"
  | "ROUND2_CUTIN"
  | "ROUND2_BREATH"
  | "ROUND2_CHOICE"
  | "ROUND2_ATTACK_CUTIN"
  | "ROUND2_ATTACK"
  | "ROUND2_ROAR"
  | "ROUND2_AFTER"
  | "DECISIVE_CHOICE"
  | "DECISIVE_ATTACK_BOSS_CUTIN"
  | "DECISIVE_ATTACK_BOSS"
  | "DECISIVE_BOSS_COUNTER_CUTIN"
  | "DECISIVE_BOSS_COUNTER"
  | "DEFEAT_RETRY"
  | "DECISIVE_ATTACK_CAGE_CUTIN"
  | "DECISIVE_ATTACK_CAGE"
  | "CLIMAX_DIALOGUE_1"
  | "MALAKATH_TURN_AND_DUST"
  | "CLIMAX_DIALOGUE_2"
  | "MALAKATH_RUN_BONK"
  | "SALL_RUN_HUG"
  | "ENDING_DIALOGUE"
  | "SNOOPY_FLOWER_CUTIN"
  | "SALL_GIFT_CUTIN"
  | "GIFT_BOX"
  | "GAME_COMPLETE";

type Dir = "up" | "down" | "left" | "right";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // React UI States
  const [stage, setStage] = useState<GameStage>("TITLE");
  const [muted, setMuted] = useState(false);
  const [dialogueQueue, setDialogueQueue] = useState<DialogueLine[] | null>(null);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [dialogueCallbackId, setDialogueCallbackId] = useState<string | null>(null);

  // Exploration States
  const [stage1Done, setStage1Done] = useState(false);
  const [stage2Done, setStage2Done] = useState(false);
  const [openedChests, setOpenedChests] = useState<Record<string, boolean>>({});
  const [nearChest, setNearChest] = useState<ChestRiddleConfig | null>(null);
  const [activeRiddle, setActiveRiddle] = useState<ChestRiddleConfig | null>(null);

  // Stage 4 Battle States
  const [s4Phase, setS4Phase] = useState<Stage4Phase>("OPENING_DIALOGUE");
  const [bossHp, setBossHp] = useState(4);
  const [usedWeapons, setUsedWeapons] = useState<WeaponId[]>([]);

  // Mutable Simulation Refs untuk animasi 60fps tanpa re-render berlebihan
  const inputRef = useRef<{ up: boolean; down: boolean; left: boolean; right: boolean }>({
    up: false,
    down: false,
    left: false,
    right: false,
  });

  const worldRef = useRef({
    assaX: 160,
    assaY: 144,
    assaDir: "up" as Dir,
    walkTimer: 0,
    walkFrame: 0,
    stepSoundTimer: 0,
    snoopyX: 160,
    snoopyY: 84,
    snoopyFacing: "down" as "left" | "right",
    snoopyFollows: false,
    stage1Triggered: false,
    stage2Triggered: false,
    malakathVisible: true,
    smokeTimer: 0,
    smokeParticles: [] as ArenaParticle[],
  });

  const arenaRef = useRef({
    bossHp: 4,
    bossScale: 1,
    bossSitting: true,
    bossX: 226,
    bossY: 148,
    bossFacing: "left" as "left" | "right",
    bossPanic: false,
    bossFainted: false,
    bossJumpHeight: 0,
    wallCracked: false,
    bonkImpactFlash: 0,
    bonkReboundTimer: 0,
    bonkDustTimer: 0,
    cageBroken: false,
    sallX: 278,
    sallY: 146,
    sallCrying: true,
    sallDusting: false,
    sallWalking: false,
    sallFacing: "left" as "left" | "right",
    assaX: 60,
    assaY: 148,
    assaDucking: false,
    assaHugging: false,
    assaJumpHeight: 0,
    snoopyX: 34,
    snoopyY: 148,
    snoopyTremble: false,
    snoopyFlower: false,
    snoopyJumpHeight: 0,
    jumpedThisBreath: false,
    pendingWeapon: "fire" as WeaponId,
    breathKind: "none" as "none" | "fire" | "lightning",
    breathProgress: 0,
    attackWeapon: null as WeaponId | null,
    attackTarget: "boss" as "boss" | "cage",
    attackProgress: 0,
    shakeAmount: 0,
    particles: [] as ArenaParticle[],
    phaseTimer: 0,
    bonkTextTimer: 0,
  });

  // Helper spawn partikel
  const spawnBurst = useCallback(
    (
      list: ArenaParticle[],
      x: number,
      y: number,
      count: number,
      colors: string[],
      speed = 50,
      kind: "pixel" | "heart" = "pixel"
    ) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = (0.3 + Math.random() * 0.8) * speed;
        list.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 15,
          life: 0.4 + Math.random() * 0.5,
          maxLife: 0.9,
          color: colors[i % colors.length],
          size: kind === "heart" ? 3 : Math.random() > 0.5 ? 3 : 2,
          kind,
        });
      }
    },
    []
  );

  // Mulai dialog dengan callback ID
  const startDialogue = useCallback(
    (lines: DialogueLine[], callbackId: string) => {
      setDialogueQueue(lines);
      setDialogueIndex(0);
      setDialogueCallbackId(callbackId);
    },
    []
  );

  // Reset seluruh game dari awal
  const resetGame = useCallback(() => {
    audio.stopBgm();
    setStage("TITLE");
    setDialogueQueue(null);
    setDialogueIndex(0);
    setDialogueCallbackId(null);
    setStage1Done(false);
    setStage2Done(false);
    setOpenedChests({});
    setNearChest(null);
    setActiveRiddle(null);
    setS4Phase("OPENING_DIALOGUE");
    setBossHp(4);
    setUsedWeapons([]);
    inputRef.current = { up: false, down: false, left: false, right: false };

    worldRef.current = {
      assaX: 160,
      assaY: 144,
      assaDir: "up",
      walkTimer: 0,
      walkFrame: 0,
      stepSoundTimer: 0,
      snoopyX: 160,
      snoopyY: 84,
      snoopyFacing: "right",
      snoopyFollows: false,
      stage1Triggered: false,
      stage2Triggered: false,
      malakathVisible: true,
      smokeTimer: 0,
      smokeParticles: [],
    };
  }, []);

  // Masuk ke Stage tertentu
  const enterStage = useCallback(
    (next: GameStage) => {
      setStage(next);
      inputRef.current = { up: false, down: false, left: false, right: false };

      if (next === "STAGE1") {
        audio.startBgm("park");
        worldRef.current.assaX = 160;
        worldRef.current.assaY = 144;
        worldRef.current.assaDir = "up";
        worldRef.current.snoopyX = 160;
        worldRef.current.snoopyY = 82;
        worldRef.current.snoopyFollows = false;
        worldRef.current.stage1Triggered = false;
      } else if (next === "STAGE2") {
        audio.startBgm("dungeon");
        worldRef.current.assaX = 160;
        worldRef.current.assaY = 148;
        worldRef.current.assaDir = "up";
        worldRef.current.snoopyX = 140;
        worldRef.current.snoopyY = 152;
        worldRef.current.snoopyFollows = true;
        worldRef.current.stage2Triggered = false;
        worldRef.current.malakathVisible = true;
        worldRef.current.smokeParticles = [];
        setBossHp(4);
      } else if (next === "STAGE3") {
        audio.startBgm("dungeon");
        worldRef.current.assaX = 160;
        worldRef.current.assaY = 148;
        worldRef.current.assaDir = "up";
        worldRef.current.snoopyX = 142;
        worldRef.current.snoopyY = 152;
        worldRef.current.snoopyFollows = true;
      } else if (next === "STAGE4") {
        audio.startBgm("boss");
        setBossHp(4);
        setUsedWeapons([]);
        setS4Phase("OPENING_DIALOGUE");
        arenaRef.current = {
          bossHp: 4,
          bossScale: 1,
          bossSitting: true,
          bossX: 226,
          bossY: 148,
          bossFacing: "left",
          bossPanic: false,
          bossFainted: false,
          bossJumpHeight: 0,
          wallCracked: false,
          bonkImpactFlash: 0,
          bonkReboundTimer: 0,
          bonkDustTimer: 0,
          cageBroken: false,
          sallX: 278,
          sallY: 146,
          sallCrying: true,
          sallDusting: false,
          sallWalking: false,
          sallFacing: "left",
          assaX: 60,
          assaY: 148,
          assaDucking: false,
          assaHugging: false,
          assaJumpHeight: 0,
          snoopyX: 34,
          snoopyY: 148,
          snoopyTremble: false,
          snoopyFlower: false,
          snoopyJumpHeight: 0,
          jumpedThisBreath: false,
          pendingWeapon: "fire",
          breathKind: "none",
          breathProgress: 0,
          attackWeapon: null,
          attackTarget: "boss",
          attackProgress: 0,
          shakeAmount: 0,
          particles: [],
          phaseTimer: 0,
          bonkTextTimer: 0,
        };
        startDialogue(STAGE4_OPENING_DIALOGUE, "S4_OPENING");
      }
    },
    [startDialogue]
  );

  // Trigger efek khusus saat baris dialog tertentu muncul
  useEffect(() => {
    if (!dialogueQueue) return;
    const line = dialogueQueue[dialogueIndex];
    if (!line?.onStartEffect) return;

    if (line.onStartEffect === "vanish_malakath") {
      worldRef.current.malakathVisible = false;
      audio.playRoar();
      spawnBurst(
        worldRef.current.smokeParticles,
        160,
        54,
        28,
        ["#a855f7", "#cbd5e1", "#64748b", "#4c1d95"],
        65
      );
    } else if (line.onStartEffect === "stand_malakath") {
      arenaRef.current.bossSitting = false;
      arenaRef.current.bossX = 204;
    } else if (line.onStartEffect === "give_flower") {
      arenaRef.current.snoopyFlower = true;
      audio.playConfirm();
    }
  }, [dialogueQueue, dialogueIndex, spawnBurst]);

  // Lanjut baris dialog atau selesaikan blok dialog
  const handleAdvanceDialogue = useCallback(() => {
    if (!dialogueQueue) return;
    if (dialogueIndex + 1 < dialogueQueue.length) {
      setDialogueIndex((prev) => prev + 1);
      return;
    }

    const cb = dialogueCallbackId;
    setDialogueQueue(null);
    setDialogueIndex(0);
    setDialogueCallbackId(null);

    if (cb === "S1_INTRO") {
      setStage1Done(true);
      worldRef.current.snoopyFollows = true;
    } else if (cb === "S2_MALAKATH") {
      setStage2Done(true);
    } else if (cb === "S4_OPENING") {
      arenaRef.current.phaseTimer = 0;
      audio.playSuperCutIn(true);
      setS4Phase("ROUND1_CUTIN");
    } else if (cb === "S4_R1_AFTER") {
      arenaRef.current.phaseTimer = 0;
      audio.playSuperCutIn(true);
      setS4Phase("ROUND2_CUTIN");
    } else if (cb === "S4_R2_AFTER") {
      arenaRef.current.snoopyTremble = false;
      setS4Phase("DECISIVE_CHOICE");
    } else if (cb === "S4_CLIMAX_1") {
      setS4Phase("MALAKATH_TURN_AND_DUST");
      arenaRef.current.phaseTimer = 0;
      arenaRef.current.bossFacing = "right";
      arenaRef.current.bossPanic = true;
      arenaRef.current.sallX = 262;
      arenaRef.current.sallCrying = false;
      arenaRef.current.sallDusting = true;
    } else if (cb === "S4_CLIMAX_2") {
      setS4Phase("MALAKATH_RUN_BONK");
      arenaRef.current.phaseTimer = 0;
      arenaRef.current.bossFacing = "left";
      arenaRef.current.sallDusting = false;
    } else if (cb === "S4_ENDING") {
      arenaRef.current.phaseTimer = 0;
      audio.playSuperCutIn(false);
      setS4Phase("SNOOPY_FLOWER_CUTIN");
    }
  }, [dialogueQueue, dialogueIndex, dialogueCallbackId]);

  // Aksi tombol Interact / Space (buka peti terdekat)
  const handleActionPress = useCallback(() => {
    audio.unlock();
    if (dialogueQueue || activeRiddle) return;

    if (stage === "STAGE3" && nearChest && !openedChests[nearChest.id]) {
      audio.playConfirm();
      setActiveRiddle(nearChest);
    }
  }, [dialogueQueue, activeRiddle, stage, nearChest, openedChests]);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") inputRef.current.up = true;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") inputRef.current.down = true;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") inputRef.current.left = true;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") inputRef.current.right = true;

      if ((e.key === " " || e.key === "Enter") && !dialogueQueue && !activeRiddle) {
        handleActionPress();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") inputRef.current.up = false;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") inputRef.current.down = false;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") inputRef.current.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") inputRef.current.right = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [dialogueQueue, activeRiddle, handleActionPress]);

  // Game Loop Utama (60fps)
  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");

      if (ctx) {
        ctx.imageSmoothingEnabled = false;

        if (stage === "TITLE") {
          renderStage1Map(ctx, timeSec, false);
          drawSnoopySprite(ctx, 180, 92, { time: timeSec, facing: "left", sleepy: true });
          drawAssaSprite(ctx, 140, 94, { time: timeSec, dir: "down" });
        } else if (stage === "STAGE1" || stage === "STAGE2" || stage === "STAGE3") {
          const w = worldRef.current;
          const canMove = !dialogueQueue && !activeRiddle;

          if (canMove) {
            let dx = 0;
            let dy = 0;
            if (inputRef.current.left) dx -= 1;
            if (inputRef.current.right) dx += 1;
            if (inputRef.current.up) dy -= 1;
            if (inputRef.current.down) dy += 1;

            if (dx !== 0 || dy !== 0) {
              const len = Math.hypot(dx, dy);
              const speed = 78;
              const nx = w.assaX + (dx / len) * speed * dt;
              const ny = w.assaY + (dy / len) * speed * dt;

              if (Math.abs(dx) > Math.abs(dy)) {
                w.assaDir = dx > 0 ? "right" : "left";
              } else {
                w.assaDir = dy > 0 ? "down" : "up";
              }

              w.walkTimer += dt;
              if (w.walkTimer > 0.13) {
                w.walkTimer = 0;
                w.walkFrame = (w.walkFrame + 1) % 4;
              }
              w.stepSoundTimer += dt;
              if (w.stepSoundTimer > 0.28) {
                w.stepSoundTimer = 0;
                audio.playStep();
              }

              const walls =
                stage === "STAGE1"
                  ? STAGE1_WALLS
                  : stage === "STAGE2"
                  ? STAGE2_WALLS
                  : STAGE3_WALLS;

              let extraBlock = undefined;
              if (stage === "STAGE1" && !stage1Done) {
                extraBlock = { x: 128, y: 0, w: 64, h: 16 };
              } else if (stage === "STAGE2" && !stage2Done) {
                extraBlock = { x: 118, y: 0, w: 84, h: 36 };
              } else if (stage === "STAGE3") {
                const allOpened = CHEST_RIDDLES.every((r) => openedChests[r.id]);
                if (!allOpened) {
                  extraBlock = { x: 124, y: 0, w: 72, h: 22 };
                }
              }

              const clamped = clampWithWalls(nx, ny, w.assaX, w.assaY, walls, extraBlock);
              w.assaX = clamped.x;
              w.assaY = clamped.y;
            } else {
              w.walkFrame = 0;
            }
          } else {
            w.walkFrame = 0;
          }

          // Snoopy mengikuti Assa setelah dialog Stage 1
          if (w.snoopyFollows) {
            const targetX =
              w.assaDir === "right"
                ? w.assaX - 18
                : w.assaDir === "left"
                ? w.assaX + 18
                : w.assaX - 16;
            const targetY = w.assaY + 4;
            const dist = Math.hypot(targetX - w.snoopyX, targetY - w.snoopyY);
            if (dist > 3) {
              w.snoopyX += (targetX - w.snoopyX) * Math.min(1, dt * 6);
              w.snoopyY += (targetY - w.snoopyY) * Math.min(1, dt * 6);
              w.snoopyFacing = targetX >= w.snoopyX ? "right" : "left";
            }
          }

          // Update partikel asap Malakath di Stage 2
          for (let i = w.smokeParticles.length - 1; i >= 0; i--) {
            const p = w.smokeParticles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
            if (p.life <= 0) w.smokeParticles.splice(i, 1);
          }

          // Trigger event Stage 1 -> 2 -> 3
          if (stage === "STAGE1") {
            if (!w.stage1Triggered && Math.hypot(w.assaX - w.snoopyX, w.assaY - w.snoopyY) < 28) {
              w.stage1Triggered = true;
              startDialogue(STAGE1_DIALOGUE, "S1_INTRO");
            }
            if (stage1Done && w.assaY <= 24 && w.assaX >= 122 && w.assaX <= 198) {
              enterStage("STAGE2");
            }
          } else if (stage === "STAGE2") {
            if (!w.stage2Triggered && w.assaY <= 116) {
              w.stage2Triggered = true;
              startDialogue(STAGE2_DIALOGUE, "S2_MALAKATH");
            }
            if (stage2Done && w.assaY <= 34 && w.assaX >= 116 && w.assaX <= 204) {
              enterStage("STAGE3");
            }
          } else if (stage === "STAGE3") {
            let foundNear: ChestRiddleConfig | null = null;
            for (const chest of STAGE3_CHESTS) {
              if (
                !openedChests[chest.id] &&
                Math.hypot(w.assaX - chest.x, w.assaY - chest.y) < 26
              ) {
                foundNear = CHEST_RIDDLES[chest.riddleIndex];
                break;
              }
            }
            setNearChest((prev) => (prev?.id === foundNear?.id ? prev : foundNear));

            const allOpened = CHEST_RIDDLES.every((r) => openedChests[r.id]);
            if (allOpened && w.assaY <= 22 && w.assaX >= 122 && w.assaX <= 198) {
              enterStage("STAGE4");
            }
          }

          // Gambar peta sesuai Stage
          if (stage === "STAGE1") {
            renderStage1Map(ctx, timeSec, stage1Done);
          } else if (stage === "STAGE2") {
            renderStage2Map(ctx, timeSec, stage2Done);
            if (w.malakathVisible) {
              drawMalakathSprite(ctx, 160, 62, { time: timeSec, facing: "left" });
              drawBossHeartsOverhead(ctx, 160, 62, 4, 4, 1, timeSec);
            }
            for (const p of w.smokeParticles) {
              ctx.fillStyle = p.color;
              ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
            }
          } else if (stage === "STAGE3") {
            renderStage3Map(ctx, timeSec, openedChests, nearChest?.id ?? null);
          }

          // Urutan gambar Snoopy & Assa berdasar Y (depth sorting)
          const actors = [
            {
              y: w.snoopyY,
              draw: () =>
                drawSnoopySprite(ctx, w.snoopyX, w.snoopyY, {
                  walkFrame: w.snoopyFollows ? w.walkFrame : 0,
                  time: timeSec,
                  facing: w.snoopyFacing,
                  sleepy: stage === "STAGE1" && !w.stage1Triggered,
                }),
            },
            {
              y: w.assaY,
              draw: () =>
                drawAssaSprite(ctx, w.assaX, w.assaY, {
                  dir: w.assaDir,
                  walkFrame: w.walkFrame,
                  time: timeSec,
                }),
            },
          ].sort((a, b) => a.y - b.y);
          actors.forEach((a) => a.draw());
        } else if (stage === "STAGE4") {
          // Update animasi Stage 4 Side-View Arena
          const a = arenaRef.current;
          a.phaseTimer += dt;
          if (a.shakeAmount > 0) a.shakeAmount = Math.max(0, a.shakeAmount - dt * 10);
          if (a.bonkTextTimer > 0) a.bonkTextTimer = Math.max(0, a.bonkTextTimer - dt);
          if (a.bonkImpactFlash > 0) a.bonkImpactFlash = Math.max(0, a.bonkImpactFlash - dt);

          // Update partikel arena
          for (let i = a.particles.length - 1; i >= 0; i--) {
            const p = a.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.kind !== "heart") p.vy += 60 * dt;
            p.life -= dt;
            if (p.life <= 0) a.particles.splice(i, 1);
          }

          if (s4Phase === "ROUND1_CUTIN") {
            if (a.phaseTimer >= 1.15) {
              setS4Phase("ROUND1_BREATH");
              a.breathKind = "fire";
              a.breathProgress = 0;
              a.phaseTimer = 0;
              a.jumpedThisBreath = false;
              audio.playBossBreath("fire");
            }
          } else if (s4Phase === "ROUND1_BREATH") {
            a.breathProgress = Math.min(1, a.phaseTimer / 1.15);
            if (a.phaseTimer >= 0.14 && a.phaseTimer <= 1.04) {
              if (!a.jumpedThisBreath) {
                a.jumpedThisBreath = true;
                audio.playJump();
                spawnBurst(a.particles, 60, 148, 8, ["#cbd5e1", "#94a3b8"], 35);
                spawnBurst(a.particles, 34, 148, 6, ["#cbd5e1", "#94a3b8"], 35);
              }
              const jumpT = (a.phaseTimer - 0.14) / 0.9;
              const arc = Math.sin(jumpT * Math.PI);
              a.assaJumpHeight = arc * 36;
              a.snoopyJumpHeight = arc * 38;
              a.assaX = 60 - arc * 14;
              a.snoopyX = 34 - arc * 10;
            } else {
              a.assaJumpHeight = 0;
              a.snoopyJumpHeight = 0;
              a.assaX = 60;
              a.snoopyX = 34;
            }
            if (a.phaseTimer >= 1.3) {
              a.breathKind = "none";
              a.assaJumpHeight = 0;
              a.snoopyJumpHeight = 0;
              a.assaX = 60;
              a.snoopyX = 34;
              setS4Phase("ROUND1_CHOICE");
            }
          } else if (s4Phase === "ROUND1_ATTACK_CUTIN") {
            if (a.phaseTimer >= 1.1) {
              audio.playAttack(a.pendingWeapon);
              a.attackWeapon = a.pendingWeapon;
              a.attackTarget = "boss";
              a.attackProgress = 0;
              a.phaseTimer = 0;
              setS4Phase("ROUND1_ATTACK");
            }
          } else if (s4Phase === "ROUND1_ATTACK") {
            a.attackProgress = Math.min(1, a.phaseTimer / 0.65);
            if (a.phaseTimer >= 0.72) {
              a.attackWeapon = null;
              a.shakeAmount = 3.5;
              audio.playHit();
              spawnBurst(a.particles, a.bossX, 122, 22, ["#fbbf24", "#f97316", "#ffffff"], 70);
              a.bossHp = 3;
              setBossHp(3);
              setS4Phase("ROUND1_AFTER");
              startDialogue(STAGE4_ROUND1_AFTER, "S4_R1_AFTER");
            }
          } else if (s4Phase === "ROUND2_CUTIN") {
            if (a.phaseTimer >= 1.15) {
              setS4Phase("ROUND2_BREATH");
              a.breathKind = "lightning";
              a.breathProgress = 0;
              a.phaseTimer = 0;
              a.jumpedThisBreath = false;
              audio.playBossBreath("lightning");
            }
          } else if (s4Phase === "ROUND2_BREATH") {
            a.breathProgress = Math.min(1, a.phaseTimer / 1.15);
            if (a.phaseTimer >= 0.14 && a.phaseTimer <= 1.04) {
              if (!a.jumpedThisBreath) {
                a.jumpedThisBreath = true;
                audio.playJump();
                spawnBurst(a.particles, 60, 148, 8, ["#cbd5e1", "#94a3b8"], 35);
                spawnBurst(a.particles, 34, 148, 6, ["#cbd5e1", "#94a3b8"], 35);
              }
              const jumpT = (a.phaseTimer - 0.14) / 0.9;
              const arc = Math.sin(jumpT * Math.PI);
              a.assaJumpHeight = arc * 38;
              a.snoopyJumpHeight = arc * 40;
              a.assaX = 60 - arc * 15;
              a.snoopyX = 34 - arc * 10;
            } else {
              a.assaJumpHeight = 0;
              a.snoopyJumpHeight = 0;
              a.assaX = 60;
              a.snoopyX = 34;
            }
            if (a.phaseTimer >= 1.3) {
              a.breathKind = "none";
              a.assaJumpHeight = 0;
              a.snoopyJumpHeight = 0;
              a.assaX = 60;
              a.snoopyX = 34;
              setS4Phase("ROUND2_CHOICE");
            }
          } else if (s4Phase === "ROUND2_ATTACK_CUTIN") {
            if (a.phaseTimer >= 1.1) {
              audio.playAttack(a.pendingWeapon);
              a.attackWeapon = a.pendingWeapon;
              a.attackTarget = "boss";
              a.attackProgress = 0;
              a.phaseTimer = 0;
              setS4Phase("ROUND2_ATTACK");
            }
          } else if (s4Phase === "ROUND2_ATTACK") {
            a.attackProgress = Math.min(1, a.phaseTimer / 0.65);
            if (a.phaseTimer >= 0.72) {
              a.attackWeapon = null;
              a.shakeAmount = 3.5;
              audio.playHit();
              spawnBurst(a.particles, a.bossX, 122, 22, ["#38bdf8", "#a7f3d0", "#ffffff"], 70);
              a.bossHp = 2;
              setBossHp(2);
              setS4Phase("ROUND2_ROAR");
              a.phaseTimer = 0;
              audio.playRoar();
            }
          } else if (s4Phase === "ROUND2_ROAR") {
            // Malakath mengaung, membesar, dan nyawa kembali penuh (4)
            const t = Math.min(1, a.phaseTimer / 1.1);
            a.bossScale = 1 + t * 0.42;
            a.shakeAmount = 4.2;
            a.snoopyTremble = true;
            if (a.phaseTimer >= 1.35) {
              a.bossHp = 4;
              setBossHp(4);
              setS4Phase("ROUND2_AFTER");
              startDialogue(STAGE4_ROUND2_AFTER, "S4_R2_AFTER");
            }
          } else if (s4Phase === "DECISIVE_ATTACK_BOSS_CUTIN") {
            if (a.phaseTimer >= 1.1) {
              audio.playAttack(a.pendingWeapon);
              a.attackWeapon = a.pendingWeapon;
              a.attackTarget = "boss";
              a.attackProgress = 0;
              a.phaseTimer = 0;
              setS4Phase("DECISIVE_ATTACK_BOSS");
            }
          } else if (s4Phase === "DECISIVE_ATTACK_BOSS") {
            a.attackProgress = Math.min(1, a.phaseTimer / 0.65);
            if (a.phaseTimer >= 0.72) {
              a.attackWeapon = null;
              a.shakeAmount = 3;
              audio.playHit();
              a.bossHp = 3;
              setBossHp(3);
              a.phaseTimer = 0;
              audio.playSuperCutIn(true);
              setS4Phase("DECISIVE_BOSS_COUNTER_CUTIN");
            }
          } else if (s4Phase === "DECISIVE_BOSS_COUNTER_CUTIN") {
            if (a.phaseTimer >= 1.1) {
              setS4Phase("DECISIVE_BOSS_COUNTER");
              a.phaseTimer = 0;
              a.breathKind = "fire";
              a.breathProgress = 0;
              audio.playBossBreath("fire");
            }
          } else if (s4Phase === "DECISIVE_BOSS_COUNTER") {
            a.breathProgress = Math.min(1, a.phaseTimer / 0.85);
            if (a.phaseTimer >= 1.05) {
              a.breathKind = "none";
              a.shakeAmount = 4;
              audio.playError();
              setS4Phase("DEFEAT_RETRY");
            }
          } else if (s4Phase === "DECISIVE_ATTACK_CAGE_CUTIN") {
            if (a.phaseTimer >= 1.1) {
              audio.playAttack(a.pendingWeapon);
              a.attackWeapon = a.pendingWeapon;
              a.attackTarget = "cage";
              a.attackProgress = 0;
              a.phaseTimer = 0;
              setS4Phase("DECISIVE_ATTACK_CAGE");
            }
          } else if (s4Phase === "DECISIVE_ATTACK_CAGE") {
            a.attackProgress = Math.min(1, a.phaseTimer / 0.75);
            if (a.phaseTimer >= 0.8) {
              a.attackWeapon = null;
              a.cageBroken = true;
              a.shakeAmount = 5;
              audio.playHit();
              spawnBurst(
                a.particles,
                278,
                130,
                32,
                ["#94a3b8", "#cbd5e1", "#fde047", "#38bdf8"],
                90
              );
              setS4Phase("CLIMAX_DIALOGUE_1");
              startDialogue(STAGE4_CLIMAX_PART1, "S4_CLIMAX_1");
            }
          } else if (s4Phase === "MALAKATH_TURN_AND_DUST") {
            if (a.phaseTimer >= 1.4) {
              setS4Phase("CLIMAX_DIALOGUE_2");
              startDialogue(STAGE4_CLIMAX_PART2, "S4_CLIMAX_2");
            }
          } else if (s4Phase === "MALAKATH_RUN_BONK") {
            // Assa & Snoopy melompat menyingkir ke kanan agar jalur ke tembok kiri terlihat jelas!
            if (a.phaseTimer < 0.36) {
              const hopT = a.phaseTimer / 0.36;
              const hopArc = Math.sin(hopT * Math.PI) * 16;
              a.assaX = 60 + hopT * 60;
              a.snoopyX = 34 + hopT * 60;
              a.assaJumpHeight = hopArc;
              a.snoopyJumpHeight = hopArc;
            } else {
              a.assaX = 120;
              a.snoopyX = 94;
              a.assaJumpHeight = 0;
              a.snoopyJumpHeight = 0;
            }

            // Malakath berlari panik kencang ke kiri menabrak tembok batu!
            if (!a.wallCracked) {
              a.bossX = Math.max(30, a.bossX - 210 * dt);
              a.bonkDustTimer += dt;
              if (a.bonkDustTimer >= 0.065) {
                a.bonkDustTimer = 0;
                spawnBurst(a.particles, a.bossX + 14, 146, 3, ["#cbd5e1", "#94a3b8"], 30);
              }
              if (a.bossX <= 30) {
                a.wallCracked = true;
                a.bonkImpactFlash = 0.28;
                a.shakeAmount = 7.5;
                a.bonkTextTimer = 2.4;
                a.bonkReboundTimer = 0;
                audio.playBonk();
                spawnBurst(
                  a.particles,
                  20,
                  114,
                  26,
                  ["#fde047", "#ffffff", "#64748b", "#334155"],
                  85
                );
              }
            } else if (!a.bossFainted) {
              // Terpental mundur dari tembok lalu jatuh pingsan di lantai!
              a.bonkReboundTimer += dt;
              const rebT = Math.min(1, a.bonkReboundTimer / 0.48);
              a.bossX = 30 + rebT * 20;
              a.bossJumpHeight = Math.sin(rebT * Math.PI) * 18;
              if (rebT >= 1) {
                a.bossJumpHeight = 0;
                a.bossFainted = true;
                a.bossPanic = false;
                a.shakeAmount = 3.5;
                spawnBurst(a.particles, a.bossX, 146, 12, ["#cbd5e1", "#94a3b8"], 42);
              }
            }

            if (a.phaseTimer >= 2.85) {
              setS4Phase("SALL_RUN_HUG");
              a.phaseTimer = 0;
              a.sallWalking = true;
              a.sallFacing = "left";
            }
          } else if (s4Phase === "SALL_RUN_HUG") {
            if (a.sallX > 136) {
              a.sallX = Math.max(136, a.sallX - 135 * dt);
            } else {
              a.sallWalking = false;
              a.assaHugging = true;
              if (Math.random() < 0.25) {
                spawnBurst(a.particles, 128, 120, 1, ["#f43f5e", "#f9a8d4"], 25, "heart");
              }
              if (a.phaseTimer >= 1.8) {
                setS4Phase("ENDING_DIALOGUE");
                audio.startBgm("ending");
                startDialogue(STAGE4_ENDING_HUG, "S4_ENDING");
              }
            }
          } else if (s4Phase === "SNOOPY_FLOWER_CUTIN") {
            if (Math.random() < 0.14) {
              spawnBurst(a.particles, 108, 122, 1, ["#f43f5e", "#f9a8d4", "#fde047"], 24, "heart");
            }
            if (a.phaseTimer >= 1.85) {
              a.phaseTimer = 0;
              audio.playSuperCutIn(false);
              setS4Phase("SALL_GIFT_CUTIN");
            }
          } else if (s4Phase === "SALL_GIFT_CUTIN") {
            if (Math.random() < 0.14) {
              spawnBurst(a.particles, 128, 120, 1, ["#f43f5e", "#f9a8d4", "#fde047"], 24, "heart");
            }
            if (a.phaseTimer >= 1.85) {
              setS4Phase("GIFT_BOX");
            }
          } else if (s4Phase === "ENDING_DIALOGUE" || s4Phase === "GIFT_BOX" || s4Phase === "GAME_COMPLETE") {
            if (Math.random() < 0.08) {
              spawnBurst(a.particles, 128, 120, 1, ["#f43f5e", "#f9a8d4"], 22, "heart");
            }
          }

          renderArenaScene(ctx, {
            time: timeSec,
            bossHp: a.bossHp,
            bossMaxHp: 4,
            bossScale: a.bossScale,
            bossSitting: a.bossSitting,
            bossX: a.bossX,
            bossY: a.bossY,
            bossFacing: a.bossFacing,
            bossPanic: a.bossPanic,
            bossFainted: a.bossFainted,
            bossJumpHeight: a.bossJumpHeight,
            wallCracked: a.wallCracked,
            bonkImpactFlash: a.bonkImpactFlash,
            cageBroken: a.cageBroken,
            sallX: a.sallX,
            sallY: a.sallY,
            sallCrying: a.sallCrying,
            sallDusting: a.sallDusting,
            sallWalking: a.sallWalking,
            sallFacing: a.sallFacing,
            assaX: a.assaX,
            assaY: a.assaY,
            assaDucking: a.assaDucking,
            assaHugging: a.assaHugging,
            assaJumpHeight: a.assaJumpHeight,
            snoopyX: a.snoopyX,
            snoopyY: a.snoopyY,
            snoopyTremble: a.snoopyTremble,
            snoopyFlower: a.snoopyFlower,
            snoopyJumpHeight: a.snoopyJumpHeight,
            breathKind: a.breathKind,
            breathProgress: a.breathProgress,
            attackWeapon: a.attackWeapon,
            attackTarget: a.attackTarget,
            attackProgress: a.attackProgress,
            shakeAmount: a.shakeAmount,
            particles: a.particles,
            bonkTextTimer: a.bonkTextTimer,
          });
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [
    stage,
    dialogueQueue,
    activeRiddle,
    stage1Done,
    stage2Done,
    openedChests,
    nearChest,
    s4Phase,
    enterStage,
    startDialogue,
    spawnBurst,
  ]);

  // Handler memilih senjata di Ronde 1 & 2 (memicu Cut-In Street Fighter!)
  const handleSelectWeapon = (weapon: WeaponId) => {
    audio.playSuperCutIn(false);
    setUsedWeapons((prev) => [...prev, weapon]);
    arenaRef.current.pendingWeapon = weapon;
    arenaRef.current.phaseTimer = 0;

    if (s4Phase === "ROUND1_CHOICE") {
      setS4Phase("ROUND1_ATTACK_CUTIN");
    } else if (s4Phase === "ROUND2_CHOICE") {
      setS4Phase("ROUND2_ATTACK_CUTIN");
    }
  };

  // Pilihan Penentu Stage 4
  const remainingWeapon: WeaponId =
    (["fire", "water", "wind"] as WeaponId[]).find((w) => !usedWeapons.includes(w)) ?? "wind";

  const handleDecisiveAttackBoss = () => {
    audio.playSuperCutIn(false);
    arenaRef.current.pendingWeapon = remainingWeapon;
    arenaRef.current.phaseTimer = 0;
    setS4Phase("DECISIVE_ATTACK_BOSS_CUTIN");
  };

  const handleDecisiveAttackCage = () => {
    audio.playSuperCutIn(false);
    arenaRef.current.pendingWeapon = remainingWeapon;
    arenaRef.current.phaseTimer = 0;
    setS4Phase("DECISIVE_ATTACK_CAGE_CUTIN");
  };

  const handleRetryDecisiveChoice = () => {
    arenaRef.current.bossHp = 4;
    arenaRef.current.breathKind = "none";
    arenaRef.current.attackWeapon = null;
    arenaRef.current.assaJumpHeight = 0;
    arenaRef.current.snoopyJumpHeight = 0;
    setBossHp(4);
    setS4Phase("DECISIVE_CHOICE");
  };

  const activeCutIn: CutInMode | null =
    stage !== "STAGE4"
      ? null
      : s4Phase === "ROUND1_CUTIN" || s4Phase === "DECISIVE_BOSS_COUNTER_CUTIN"
      ? "boss_fire"
      : s4Phase === "ROUND2_CUTIN"
      ? "boss_lightning"
      : s4Phase === "SNOOPY_FLOWER_CUTIN"
      ? "snoopy_flower"
      : s4Phase === "SALL_GIFT_CUTIN"
      ? "sall_gift"
      : s4Phase === "ROUND1_ATTACK_CUTIN" ||
        s4Phase === "ROUND2_ATTACK_CUTIN" ||
        s4Phase === "DECISIVE_ATTACK_BOSS_CUTIN" ||
        s4Phase === "DECISIVE_ATTACK_CAGE_CUTIN"
      ? (`assa_${arenaRef.current.pendingWeapon}` as CutInMode)
      : null;

  // Label objektif bersih di HUD atas
  const getObjectiveText = (): string => {
    if (stage === "STAGE1") {
      return stage1Done
        ? "Jalan ke utara menuju Gerbang Wilayah Monster"
        : "Dekati Snoopy di dekat lampu jalan";
    }
    if (stage === "STAGE2") {
      return stage2Done
        ? "Ikuti Snoopy masuk melewati gerbang"
        : "Maju ke gerbang monster";
    }
    if (stage === "STAGE3") {
      const count = CHEST_RIDDLES.filter((r) => openedChests[r.id]).length;
      return count < 3
        ? `Buka 3 peti kode di kiri & kanan (${count}/3)`
        : "Jalan lurus ke utara menuju Ruang Singgasana!";
    }
    return "Arena Singgasana Malakath";
  };

  const stageTitleMap: Record<GameStage, string> = {
    TITLE: "Selamatkan Sall!",
    STAGE1: "Stage 1 · Taman Malam",
    STAGE2: "Stage 2 · Gerbang Monster",
    STAGE3: "Stage 3 · Perempatan Peti",
    STAGE4: "Stage 4 · Ruang Singgasana",
  };

  const showTouchPad =
    (stage === "STAGE1" || stage === "STAGE2" || stage === "STAGE3") &&
    !dialogueQueue &&
    !activeRiddle;

  const setDirPress = (dir: Dir, pressed: boolean) => {
    audio.unlock();
    inputRef.current[dir] = pressed;
  };

  return (
    <div className="relative w-full h-[100dvh] bg-[#0b0c18] flex flex-col overflow-hidden select-none">
      {/* HUD Atas Ringkas */}
      <header className="shrink-0 h-12 sm:h-14 px-3 sm:px-5 flex items-center justify-between gap-3 bg-[#121428] border-b-2 border-indigo-950/90 z-20">
        <div className="min-w-0 flex items-center gap-3">
          <span className="font-pixel text-xs sm:text-sm text-amber-300 whitespace-nowrap shrink-0">
            {stageTitleMap[stage]}
          </span>
          {stage !== "TITLE" && (
            <>
              <span className="hidden sm:inline text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="hidden sm:inline text-xs font-bold text-slate-200 truncate">
                {getObjectiveText()}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Indikator Nyawa Malakath (4 Hati Mencolok) di Stage 2 & Stage 4 */}
          {((stage === "STAGE2" && worldRef.current.malakathVisible) ||
            (stage === "STAGE4" &&
              s4Phase !== "GIFT_BOX" &&
              s4Phase !== "GAME_COMPLETE")) && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#241338] border-2 border-amber-300/80 shadow-md">
              <span className="font-pixel text-[10px] sm:text-xs text-amber-200 whitespace-nowrap">
                Malakath
              </span>
              <div className="flex items-center gap-1" aria-label={`Nyawa Malakath ${bossHp} dari 4`}>
                {[0, 1, 2, 3].map((i) => (
                  <Heart
                    key={i}
                    className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform ${
                      i < bossHp
                        ? "fill-rose-500 text-rose-200 scale-100 drop-shadow-[0_0_4px_rgba(244,63,94,0.8)]"
                        : "fill-slate-800 text-slate-600 scale-90"
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono-code text-xs font-extrabold text-white">
                {bossHp}/4
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              const next = !muted;
              setMuted(next);
              audio.setMuted(next);
            }}
            aria-label={muted ? "Nyalakan Suara" : "Bisukan Suara"}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 flex items-center justify-center text-slate-100 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {stage !== "TITLE" && (
            <button
              type="button"
              onClick={resetGame}
              aria-label="Ulang dari Awal"
              title="Ulang dari Awal"
              className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 flex items-center justify-center text-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Sub-bar Objektif Khusus Layar Sempit (HP) */}
      {stage !== "TITLE" && (
        <div className="sm:hidden shrink-0 px-3 py-1.5 bg-[#161933] border-b border-indigo-950 text-center">
          <p className="text-xs font-bold text-amber-200 truncate">
            {getObjectiveText()}
          </p>
        </div>
      )}

      {/* Area Kanvas Utama 16:9 */}
      <main className="relative flex-1 flex items-center justify-center bg-[#090a14] overflow-hidden p-1 sm:p-3">
        <div className="relative w-full h-full max-w-[1280px] max-h-[720px] aspect-video flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={VIEW_W}
            height={VIEW_H}
            className="w-full h-full object-contain pixelated rounded-lg sm:rounded-2xl border-2 border-indigo-950/90 shadow-2xl bg-[#0d1220]"
          />

          {/* Layar Judul */}
          {stage === "TITLE" && (
            <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[1px]">
              <div className="max-w-lg w-full bg-[#161830]/95 border-4 border-amber-300 rounded-2xl p-6 sm:p-8 text-center space-y-5 shadow-2xl animate-pop-in">
                <p className="font-pixel text-xs text-pink-300">
                  Petualangan Pixel Art 2D
                </p>
                <h1 className="font-pixel text-2xl sm:text-4xl text-amber-300 leading-tight">
                  Selamatkan Sall!
                </h1>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  Temani <strong className="text-white">Assa</strong> dan{" "}
                  <strong className="text-white">Snoopy</strong> menyusuri taman malam, memecahkan teka-teki peti kode, dan mengalahkan monster raksasa{" "}
                  <strong className="text-purple-300">Malakath</strong>!
                </p>
                <p className="text-xs text-slate-400">
                  Kontrol: D-Pad Sentuh (iPad/HP) · WASD / Panah + Spasi (Keyboard)
                </p>
                <button
                  type="button"
                  onClick={() => {
                    audio.unlock();
                    audio.playConfirm();
                    enterStage("STAGE1");
                  }}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-pixel text-sm sm:text-base min-h-[54px] transition-transform cursor-pointer shadow-lg"
                >
                  Mulai Petualangan
                </button>
              </div>
            </div>
          )}

          {/* Kontrol Sentuh iPad / HP (D-Pad + Tombol Aksi) */}
          {showTouchPad && (
            <>
              {/* D-Pad Kiri Bawah */}
              <div className="absolute left-3 bottom-3 sm:left-6 sm:bottom-6 z-20 grid grid-cols-3 gap-1.5 w-36 h-36 sm:w-44 sm:h-44 opacity-90">
                <div />
                <button
                  type="button"
                  aria-label="Jalan Atas"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setDirPress("up", true);
                  }}
                  onPointerUp={() => setDirPress("up", false)}
                  onPointerCancel={() => setDirPress("up", false)}
                  onPointerLeave={() => setDirPress("up", false)}
                  className="rounded-xl bg-slate-900/80 active:bg-amber-400 active:text-slate-950 border-2 border-slate-400/70 text-white font-pixel text-base flex items-center justify-center shadow-md cursor-pointer"
                >
                  ▲
                </button>
                <div />

                <button
                  type="button"
                  aria-label="Jalan Kiri"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setDirPress("left", true);
                  }}
                  onPointerUp={() => setDirPress("left", false)}
                  onPointerCancel={() => setDirPress("left", false)}
                  onPointerLeave={() => setDirPress("left", false)}
                  className="rounded-xl bg-slate-900/80 active:bg-amber-400 active:text-slate-950 border-2 border-slate-400/70 text-white font-pixel text-base flex items-center justify-center shadow-md cursor-pointer"
                >
                  ◀
                </button>
                <div className="rounded-xl bg-slate-950/50 border border-slate-700/50" />
                <button
                  type="button"
                  aria-label="Jalan Kanan"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setDirPress("right", true);
                  }}
                  onPointerUp={() => setDirPress("right", false)}
                  onPointerCancel={() => setDirPress("right", false)}
                  onPointerLeave={() => setDirPress("right", false)}
                  className="rounded-xl bg-slate-900/80 active:bg-amber-400 active:text-slate-950 border-2 border-slate-400/70 text-white font-pixel text-base flex items-center justify-center shadow-md cursor-pointer"
                >
                  ▶
                </button>

                <div />
                <button
                  type="button"
                  aria-label="Jalan Bawah"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setDirPress("down", true);
                  }}
                  onPointerUp={() => setDirPress("down", false)}
                  onPointerCancel={() => setDirPress("down", false)}
                  onPointerLeave={() => setDirPress("down", false)}
                  className="rounded-xl bg-slate-900/80 active:bg-amber-400 active:text-slate-950 border-2 border-slate-400/70 text-white font-pixel text-base flex items-center justify-center shadow-md cursor-pointer"
                >
                  ▼
                </button>
                <div />
              </div>

              {/* Tombol Aksi Kanan Bawah */}
              <div className="absolute right-4 bottom-5 sm:right-8 sm:bottom-8 z-20 flex flex-col items-end gap-2">
                {stage === "STAGE3" && nearChest && !openedChests[nearChest.id] && (
                  <button
                    type="button"
                    onClick={handleActionPress}
                    className="px-5 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 active:scale-95 border-3 border-slate-950 text-slate-950 font-pixel text-xs sm:text-sm shadow-xl animate-bounce cursor-pointer min-h-[56px]"
                  >
                    Buka Peti
                  </button>
                )}
                {(!nearChest || stage !== "STAGE3") && (
                  <button
                    type="button"
                    onClick={handleActionPress}
                    aria-label="Tombol Aksi"
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-slate-900/75 border-2 border-slate-500/60 text-slate-300 font-pixel text-xs flex items-center justify-center shadow-lg active:scale-95 cursor-pointer"
                  >
                    AKSI
                  </button>
                )}
              </div>
            </>
          )}

          {/* Slot Senjata Terkumpul di Bagian Bawah (Stage 3 & Stage 4 saat tidak tertutup overlay) */}
          {(stage === "STAGE3" ||
            (stage === "STAGE4" &&
              !dialogueQueue &&
              !activeCutIn &&
              s4Phase !== "ROUND1_CHOICE" &&
              s4Phase !== "ROUND2_CHOICE" &&
              s4Phase !== "DECISIVE_CHOICE" &&
              s4Phase !== "GIFT_BOX" &&
              s4Phase !== "GAME_COMPLETE")) && (
            <div className="absolute top-2 left-2 sm:top-auto sm:bottom-3 sm:left-1/2 sm:-translate-x-1/2 z-20 flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 rounded-2xl bg-[#111328]/90 border-2 border-indigo-500/60 shadow-xl backdrop-blur-xs">
              {CHEST_RIDDLES.map((r) => {
                const isCollected = stage === "STAGE4" || Boolean(openedChests[r.id]);
                const isUsed = stage === "STAGE4" && usedWeapons.includes(r.weaponId);
                const wInfo = WEAPONS[r.weaponId];
                return (
                  <div
                    key={r.id}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded-xl border transition-all ${
                      !isCollected
                        ? "bg-slate-900/70 border-slate-700/70 opacity-50"
                        : isUsed
                        ? "bg-slate-900/80 border-slate-600 opacity-55"
                        : "bg-[#1d193d] border-amber-300/80 shadow-sm"
                    }`}
                  >
                    {isCollected ? (
                      <WeaponIconCanvas weapon={r.weaponId} size={26} dimmed={isUsed} />
                    ) : (
                      <div className="w-[26px] h-[26px] rounded-md bg-slate-800/80 flex items-center justify-center font-pixel text-[10px] text-slate-400">
                        ?
                      </div>
                    )}
                    <span
                      className="hidden md:inline font-pixel text-[10px] whitespace-nowrap"
                      style={{
                        color: !isCollected
                          ? "#64748b"
                          : isUsed
                          ? "#94a3b8"
                          : wInfo.accentColor,
                      }}
                    >
                      {!isCollected ? "Terkunci" : isUsed ? "Habis" : wInfo.name}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Panel Dialog Portrait Kartun */}
          {dialogueQueue && dialogueQueue[dialogueIndex] && (
            <PortraitBox
              line={dialogueQueue[dialogueIndex]}
              onNext={handleAdvanceDialogue}
            />
          )}

          {/* Cut-In Jurus ala Street Fighter (Full Layar) */}
          {activeCutIn && <CinematicCutIn mode={activeCutIn} />}

          {/* Modal Teka-Teki Peti Stage 3 */}
          {activeRiddle && (
            <RiddleModal
              riddle={activeRiddle}
              onSolved={(riddle) => {
                setOpenedChests((prev) => ({ ...prev, [riddle.id]: true }));
                setActiveRiddle(null);
              }}
              onClose={() => setActiveRiddle(null)}
            />
          )}

          {/* Stage 4 Overlays */}
          {stage === "STAGE4" &&
            (s4Phase === "ROUND1_CHOICE" || s4Phase === "ROUND2_CHOICE") && (
              <WeaponChoiceOverlay
                usedWeapons={usedWeapons}
                round={s4Phase === "ROUND1_CHOICE" ? 1 : 2}
                onSelect={handleSelectWeapon}
              />
            )}

          {stage === "STAGE4" && s4Phase === "DECISIVE_CHOICE" && (
            <DecisiveChoiceOverlay
              remainingWeapon={remainingWeapon}
              onAttackBoss={handleDecisiveAttackBoss}
              onAttackCage={handleDecisiveAttackCage}
            />
          )}

          {stage === "STAGE4" && s4Phase === "DEFEAT_RETRY" && (
            <DefeatRetryOverlay onRetryChoice={handleRetryDecisiveChoice} />
          )}

          {stage === "STAGE4" && s4Phase === "GIFT_BOX" && (
            <GiftBoxOverlay onFinish={() => setS4Phase("GAME_COMPLETE")} />
          )}

          {stage === "STAGE4" && s4Phase === "GAME_COMPLETE" && (
            <GameCompleteOverlay onRestart={resetGame} />
          )}
        </div>
      </main>
    </div>
  );
}
