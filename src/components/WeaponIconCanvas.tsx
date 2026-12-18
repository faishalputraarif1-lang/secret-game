import React, { useEffect, useRef } from "react";
import { WeaponId } from "../game/config";
import { drawWeaponIcon } from "../game/sprites";

interface WeaponIconCanvasProps {
  weapon: WeaponId;
  size?: number;
  dimmed?: boolean;
  className?: string;
}

export const WeaponIconCanvas: React.FC<WeaponIconCanvasProps> = ({
  weapon,
  size = 48,
  dimmed = false,
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 32, 32);
    drawWeaponIcon(ctx, weapon, 16, 17, 1, dimmed);
  }, [weapon, dimmed]);

  return (
    <canvas
      ref={canvasRef}
      width={32}
      height={32}
      style={{ width: size, height: size }}
      className={`pixelated shrink-0 block ${className}`}
    />
  );
};
