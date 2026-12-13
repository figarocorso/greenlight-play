import { getLocale, type Lang } from "./i18n";
import {
  computeActiveSafetyTips,
  getDisplayIdentity,
  getRelevantProtectionZones,
  type CardState,
  type MarkLimitKey,
  type RestraintLimitKey,
} from "./questionnaire";

interface PillRowLayout {
  pills: Array<{ text: string; x: number; y: number; w: number; h: number }>;
  height: number;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function layoutPills(
  ctx: CanvasRenderingContext2D,
  texts: string[],
  maxWidth: number
): PillRowLayout {
  const pillHeight = 46;
  const padX = 20;
  const gapX = 12;
  const gapY = 12;

  let x = 0;
  let y = 0;
  const pills: PillRowLayout["pills"] = [];

  for (const text of texts) {
    const measured = Math.ceil(ctx.measureText(text).width) + padX * 2;
    const w = Math.min(measured, maxWidth);
    if (x > 0 && x + w > maxWidth) {
      x = 0;
      y += pillHeight + gapY;
    }
    pills.push({ text, x, y, w, h: pillHeight });
    x += w + gapX;
  }

  return {
    pills,
    height: pills.length > 0 ? y + pillHeight : 0,
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function renderCardToPngBlob(
  state: CardState,
  lang: Lang
): Promise<Blob> {
  const t = getLocale(lang);
  const width = 1080;
  const pad = 64;
  const innerPad = 28;
  const contentWidth = width - pad * 2;
  const innerWidth = contentWidth - innerPad * 2;

  const toyPills = state.toys
    .map((id) => t.toy_options[id]?.title ?? null)
    .filter((x): x is string => Boolean(x));

  const receiveGroups = Object.entries(state.receive)
    .filter(([, sel]) => sel.actors.length > 0)
    .map(([zoneId, sel]) => ({
      title: t.zones[zoneId] ?? zoneId,
      pills: sel.actors.map((actorId) => {
        const label = t.zones[actorId] ?? t.special_actors[actorId] ?? actorId;
        const isProtected = sel.protectedActors.includes(actorId);
        return isProtected ? `${label} · 🛡 ${t.flow.protection_badge}` : label;
      }),
    }));

  const giveGroups = Object.entries(state.giveTools)
    .filter(([, targets]) => targets.length > 0)
    .map(([toolId, targets]) => ({
      title: t.give_tools[toolId] ?? toolId,
      pills: targets.map((z) => t.zones[z] ?? z),
    }));

  const protectedLimitZones = getRelevantProtectionZones(state).filter(
    (z) => state.limits.protection[z]
  );
  const activeMarks = (
    [
      "soft_hidden",
      "soft_visible",
      "lasting_hidden",
      "lasting_visible",
    ] as MarkLimitKey[]
  ).filter((k) => state.limits.marks[k]);
  const activeRestraints = (
    ["hands_arms", "legs_feet"] as RestraintLimitKey[]
  ).filter((k) => state.limits.restraints[k]);

  const limitPills: string[] = [];
  if (protectedLimitZones.length > 0) {
    limitPills.push(
      `🛡️ ${t.limits.card_protection_prefix}: ${protectedLimitZones
        .map((z) => t.zones[z] ?? z)
        .join(", ")}`
    );
  }
  if (activeMarks.length > 0) {
    for (const k of activeMarks) limitPills.push(t.limits.marks[k]);
  } else {
    limitPills.push(t.limits.card_no_marks);
  }
  if (!state.limits.media.photos && !state.limits.media.videos) {
    limitPills.push(t.limits.card_no_media);
  } else {
    if (state.limits.media.photos) limitPills.push(t.limits.media.photos);
    if (state.limits.media.videos) limitPills.push(t.limits.media.videos);
  }
  if (activeRestraints.length > 0) {
    limitPills.push(
      `🪢 ${t.limits.card_restraints_prefix}: ${activeRestraints
        .map((k) => t.limits.restraints[k])
        .join(", ")}`
    );
  }

  const carePills = [
    ...limitPills,
    ...state.care
      .map((id) => t.care_rules[id]?.text ?? null)
      .filter((x): x is string => Boolean(x)),
  ];

  const tipLines = computeActiveSafetyTips(state)
    .map((id) => t.safety_tips[id])
    .filter((x): x is string => Boolean(x));

  // Measure layout using scratch canvas
  const scratch = document.createElement("canvas");
  const sctx = scratch.getContext("2d")!;

  type MeasuredBlock =
    | {
        kind: "pills";
        title: string;
        accent: "emerald" | "violet";
        layout: PillRowLayout;
        blockHeight: number;
      }
    | {
        kind: "groups";
        title: string;
        accent: "emerald" | "violet";
        groups: Array<{ title: string; layout: PillRowLayout }>;
        blockHeight: number;
      }
    | {
        kind: "tips";
        title: string;
        wrappedTips: string[][];
        blockHeight: number;
      };

  const blocks: MeasuredBlock[] = [];
  let cursorY = 276;

  sctx.font = "600 24px Inter, system-ui, sans-serif";

  if (toyPills.length > 0) {
    const layout = layoutPills(sctx, toyPills, innerWidth);
    const blockHeight = 64 + layout.height + 24;
    blocks.push({
      kind: "pills",
      title: t.card.section_toys,
      accent: "emerald",
      layout,
      blockHeight,
    });
    cursorY += blockHeight + 22;
  }

  if (receiveGroups.length > 0) {
    const groups = receiveGroups.map((g) => ({
      title: g.title,
      layout: layoutPills(sctx, g.pills, innerWidth),
    }));
    const groupsHeight = groups.reduce(
      (sum, g) => sum + 36 + g.layout.height + 20,
      0
    );
    const blockHeight = 62 + groupsHeight + 8;
    blocks.push({
      kind: "groups",
      title: t.card.section_receive,
      accent: "emerald",
      groups,
      blockHeight,
    });
    cursorY += blockHeight + 22;
  }

  if (giveGroups.length > 0) {
    const groups = giveGroups.map((g) => ({
      title: g.title,
      layout: layoutPills(sctx, g.pills, innerWidth),
    }));
    const groupsHeight = groups.reduce(
      (sum, g) => sum + 36 + g.layout.height + 20,
      0
    );
    const blockHeight = 62 + groupsHeight + 8;
    blocks.push({
      kind: "groups",
      title: t.card.section_give,
      accent: "violet",
      groups,
      blockHeight,
    });
    cursorY += blockHeight + 22;
  }

  if (carePills.length > 0) {
    const layout = layoutPills(sctx, carePills, innerWidth);
    const blockHeight = 64 + layout.height + 24;
    blocks.push({
      kind: "pills",
      title: t.card.section_care,
      accent: "emerald",
      layout,
      blockHeight,
    });
    cursorY += blockHeight + 22;
  }

  if (tipLines.length > 0) {
    sctx.font = "500 24px Inter, system-ui, sans-serif";
    const wrappedTips = tipLines.map((tip) =>
      wrapText(sctx, `💡 ${tip}`, innerWidth)
    );
    const tipsH = wrappedTips.reduce(
      (sum, lines) => sum + lines.length * 34 + 14,
      0
    );
    const blockHeight = 62 + tipsH + 14;
    blocks.push({
      kind: "tips",
      title: t.card.section_tips,
      wrappedTips,
      blockHeight,
    });
    cursorY += blockHeight + 22;
  }

  const totalHeight = Math.max(980, cursorY + 210);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = totalHeight;
  const ctx = canvas.getContext("2d")!;

  // Deep obsidian background with ambient radial glows
  ctx.fillStyle = "#07080e";
  ctx.fillRect(0, 0, width, totalHeight);

  const emGlow = ctx.createRadialGradient(140, 120, 10, 140, 120, 480);
  emGlow.addColorStop(0, "rgba(16, 185, 129, 0.25)");
  emGlow.addColorStop(1, "rgba(16, 185, 129, 0)");
  ctx.fillStyle = emGlow;
  ctx.fillRect(0, 0, width, totalHeight);

  const viGlow = ctx.createRadialGradient(
    width - 120,
    totalHeight * 0.45,
    10,
    width - 120,
    totalHeight * 0.45,
    460
  );
  viGlow.addColorStop(0, "rgba(168, 85, 247, 0.18)");
  viGlow.addColorStop(1, "rgba(168, 85, 247, 0)");
  ctx.fillStyle = viGlow;
  ctx.fillRect(0, 0, width, totalHeight);

  // Outer VIP Pass card frame
  drawRoundedRect(ctx, 28, 28, width - 56, totalHeight - 56, 40);
  ctx.fillStyle = "rgba(17, 19, 31, 0.94)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(52, 211, 153, 0.42)";
  ctx.stroke();

  // Top gradient accent bar clipped inside card
  ctx.save();
  drawRoundedRect(ctx, 28, 28, width - 56, totalHeight - 56, 40);
  ctx.clip();
  const topBarGrad = ctx.createLinearGradient(28, 28, width - 28, 28);
  topBarGrad.addColorStop(0, "#34d399");
  topBarGrad.addColorStop(0.5, "#5eead4");
  topBarGrad.addColorStop(1, "#c084fc");
  ctx.fillStyle = topBarGrad;
  ctx.fillRect(28, 28, width - 56, 10);
  ctx.restore();

  // Brand luminous orb icon
  drawRoundedRect(ctx, pad, 76, 68, 68, 20);
  ctx.fillStyle = "#062c22";
  ctx.fill();
  ctx.strokeStyle = "rgba(52, 211, 153, 0.55)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const orbX = pad + 34;
  const orbY = 110;
  const orbGlow = ctx.createRadialGradient(orbX, orbY, 2, orbX, orbY, 24);
  orbGlow.addColorStop(0, "#a7f3d0");
  orbGlow.addColorStop(0.55, "#10b981");
  orbGlow.addColorStop(1, "rgba(16, 185, 129, 0)");
  ctx.fillStyle = orbGlow;
  ctx.beginPath();
  ctx.arc(orbX, orbY, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#34d399";
  ctx.beginPath();
  ctx.arc(orbX, orbY, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ecfdf5";
  ctx.beginPath();
  ctx.arc(orbX, orbY, 5, 0, Math.PI * 2);
  ctx.fill();

  // Header text
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 44px Inter, system-ui, sans-serif";
  ctx.fillText(
    `${t.card.title} · ${getDisplayIdentity(state)}`,
    pad + 88,
    114
  );

  ctx.fillStyle = "#34d399";
  ctx.font = "800 22px Inter, system-ui, sans-serif";
  ctx.fillText(t.card.subtitle.toUpperCase(), pad + 88, 146);

  // Mandatory Stop Word banner
  const stopWordText = state.customStopWord.trim()
    ? `${t.flow.stopword_default} / ${state.customStopWord.trim()}`
    : t.flow.stopword_default;

  drawRoundedRect(ctx, pad, 184, contentWidth, 58, 18);
  ctx.fillStyle = "rgba(244, 63, 94, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(251, 113, 133, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#f43f5e";
  ctx.beginPath();
  ctx.arc(pad + 30, 213, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fecdd3";
  ctx.font = "800 24px Inter, system-ui, sans-serif";
  ctx.fillText(`${t.card.stopword_label}: ${stopWordText}`, pad + 52, 222);

  // Draw blocks
  let y = 270;
  for (const block of blocks) {
    const isViolet = block.kind !== "tips" && block.accent === "violet";
    const isTips = block.kind === "tips";

    drawRoundedRect(ctx, pad, y, contentWidth, block.blockHeight, 26);
    ctx.fillStyle = isTips
      ? "rgba(245, 158, 11, 0.11)"
      : isViolet
      ? "rgba(168, 85, 247, 0.08)"
      : "rgba(16, 185, 129, 0.07)";
    ctx.fill();
    ctx.strokeStyle = isTips
      ? "rgba(251, 191, 36, 0.32)"
      : isViolet
      ? "rgba(192, 132, 252, 0.28)"
      : "rgba(52, 211, 153, 0.24)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Section title
    ctx.fillStyle = isTips ? "#fbbf24" : isViolet ? "#c084fc" : "#34d399";
    ctx.font = "800 20px Inter, system-ui, sans-serif";
    ctx.fillText(block.title.toUpperCase(), pad + innerPad, y + 38);

    if (block.kind === "pills") {
      ctx.font = "600 24px Inter, system-ui, sans-serif";
      for (const p of block.layout.pills) {
        const px = pad + innerPad + p.x;
        const py = y + 58 + p.y;
        drawRoundedRect(ctx, px, py, p.w, p.h, 23);
        ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = "#f1f5f9";
        ctx.fillText(p.text, px + 20, py + 31);
      }
    } else if (block.kind === "groups") {
      let gy = y + 66;
      for (const g of block.groups) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 25px Inter, system-ui, sans-serif";
        ctx.fillText(g.title, pad + innerPad, gy + 22);
        gy += 36;

        ctx.font = "600 24px Inter, system-ui, sans-serif";
        for (const p of g.layout.pills) {
          const px = pad + innerPad + p.x;
          const py = gy + p.y;
          drawRoundedRect(ctx, px, py, p.w, p.h, 23);
          ctx.fillStyle = isViolet
            ? "rgba(168, 85, 247, 0.16)"
            : "rgba(16, 185, 129, 0.15)";
          ctx.fill();
          ctx.strokeStyle = isViolet
            ? "rgba(192, 132, 252, 0.35)"
            : "rgba(52, 211, 153, 0.35)";
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = "#f8fafc";
          ctx.fillText(p.text, px + 20, py + 31);
        }
        gy += g.layout.height + 20;
      }
    } else if (block.kind === "tips") {
      let ty = y + 68;
      ctx.fillStyle = "#fef3c7";
      ctx.font = "500 24px Inter, system-ui, sans-serif";
      for (const lines of block.wrappedTips) {
        for (const line of lines) {
          ctx.fillText(line, pad + innerPad, ty);
          ty += 34;
        }
        ty += 12;
      }
    }

    y += block.blockHeight + 22;
  }

  // Footer: Clause 0
  const footerY = totalHeight - 160;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(pad, footerY);
  ctx.lineTo(width - pad, footerY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "700 24px Inter, system-ui, sans-serif";
  const clauseLines = wrapText(ctx, t.card.clause_0, contentWidth);
  clauseLines.forEach((line, i) => {
    ctx.fillText(line, pad, footerY + 42 + i * 32);
  });

  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 20px Inter, system-ui, sans-serif";
  ctx.fillText(
    `greenlight-play · ${t.card.footer_debrief}`,
    pad,
    totalHeight - 54
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to generate PNG blob"));
    }, "image/png");
  });
}

export async function shareOrDownloadCardPng(
  state: CardState,
  lang: Lang,
  forceDownload = false
): Promise<"shared" | "downloaded"> {
  const blob = await renderCardToPngBlob(state, lang);
  const file = new File([blob], "greenlight-play-card.png", {
    type: "image/png",
  });

  if (
    !forceDownload &&
    typeof navigator !== "undefined" &&
    "share" in navigator &&
    "canShare" in navigator &&
    navigator.canShare({ files: [file] })
  ) {
    await navigator.share({
      title: "GreenLight Play",
      files: [file],
    });
    return "shared";
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "greenlight-play-card.png";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "downloaded";
}
