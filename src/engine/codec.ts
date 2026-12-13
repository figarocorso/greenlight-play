import {
  createDefaultLimitsState,
  createInitialCardState,
  pickRandomEmoji,
  type CardState,
  type LimitsState,
  type ZoneSelection,
} from "./questionnaire";
import { QUESTIONNAIRE } from "./schema";

interface CompactPayloadV1 {
  v: 1;
  n?: string; // nickname
  e?: string; // fallback emoji
  s?: string; // custom stop word
  t?: string[]; // enabled toys/props
  mz: string[]; // my zones
  tz: string[]; // their zones
  r?: Record<string, [string[], string[]]>; // receive: zone -> [actors, protectedActors]
  gt?: Record<string, string[]>; // giveTools: toolId -> target zoneIds
  l?: Partial<LimitsState>; // limits (protection, marks, media)
  c?: string[]; // care rules
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function compactSelections(
  map: Record<string, ZoneSelection>
): Record<string, [string[], string[]]> | undefined {
  const out: Record<string, [string[], string[]]> = {};
  for (const [zoneId, sel] of Object.entries(map)) {
    if (sel.actors.length > 0) {
      out[zoneId] = [sel.actors, sel.protectedActors];
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function expandSelections(
  compact?: Record<string, [string[], string[]]>
): Record<string, ZoneSelection> {
  const out: Record<string, ZoneSelection> = {};
  if (!compact) return out;
  for (const [zoneId, tuple] of Object.entries(compact)) {
    if (!Array.isArray(tuple) || tuple.length < 2) continue;
    const [actors, protectedActors] = tuple;
    out[zoneId] = {
      actors: Array.isArray(actors) ? actors : [],
      protectedActors: Array.isArray(protectedActors) ? protectedActors : [],
    };
  }
  return out;
}

function compactGiveTools(
  map: Record<string, string[]>
): Record<string, string[]> | undefined {
  const out: Record<string, string[]> = {};
  for (const [toolId, targets] of Object.entries(map)) {
    if (targets.length > 0) out[toolId] = targets;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export function encodeCardToHash(state: CardState): string {
  const payload: CompactPayloadV1 = {
    v: 1,
    mz: state.myZones,
    tz: state.theirZones,
  };

  if (state.nickname.trim()) payload.n = state.nickname.trim().slice(0, 24);
  if (state.fallbackEmoji) payload.e = state.fallbackEmoji;
  if (state.customStopWord.trim())
    payload.s = state.customStopWord.trim().slice(0, 24);
  if (state.toys.length > 0) payload.t = state.toys;

  const r = compactSelections(state.receive);
  const gt = compactGiveTools(state.giveTools);
  if (r) payload.r = r;
  if (gt) payload.gt = gt;
  payload.l = state.limits;
  if (state.care.length > 0) payload.c = state.care;

  return `#v1.${toBase64Url(JSON.stringify(payload))}`;
}

export function decodeCardFromHash(hash: string): CardState | null {
  if (!hash || !hash.startsWith("#v1.")) return null;
  try {
    const raw = hash.slice(4);
    const parsed = JSON.parse(fromBase64Url(raw)) as CompactPayloadV1;
    if (!parsed || parsed.v !== 1) return null;

    const base = createInitialCardState();
    const defaultLimits = createDefaultLimitsState();
    const limits: LimitsState = {
      protection: {
        ...defaultLimits.protection,
        ...(parsed.l?.protection ?? {}),
      },
      marks: {
        ...defaultLimits.marks,
        ...(parsed.l?.marks ?? {}),
      },
      media: {
        ...defaultLimits.media,
        ...(parsed.l?.media ?? {}),
      },
      restraints: {
        ...defaultLimits.restraints,
        ...(parsed.l?.restraints ?? {}),
      },
    };
    return {
      ...base,
      version: QUESTIONNAIRE.version,
      nickname: typeof parsed.n === "string" ? parsed.n : "",
      fallbackEmoji:
        typeof parsed.e === "string" && parsed.e.length > 0
          ? parsed.e
          : pickRandomEmoji(),
      customStopWord: typeof parsed.s === "string" ? parsed.s : "",
      toys: Array.isArray(parsed.t) ? parsed.t : [],
      myZones: Array.isArray(parsed.mz) ? parsed.mz : [],
      theirZones: Array.isArray(parsed.tz) ? parsed.tz : [],
      receive: expandSelections(parsed.r),
      giveTools:
        parsed.gt && typeof parsed.gt === "object" ? parsed.gt : {},
      limits,
      care: Array.isArray(parsed.c) ? parsed.c : [],
    };
  } catch {
    return null;
  }
}
