import {
  GIVE_TOOL_MAP,
  QUESTIONNAIRE,
  SPECIAL_ACTOR_MAP,
  TOY_OPTION_MAP,
  ZONE_MAP,
  type ActorKind,
} from "./schema";

export interface ReceiveActorOption {
  actorId: string;
  kind: ActorKind;
  askProtection: boolean;
  defaultProtected: boolean;
  safetyTip?: string;
}

export interface ReceiveScreen {
  zoneId: string;
  actors: ReceiveActorOption[];
}

export interface GiveToolScreen {
  toolId: string;
  targets: string[];
}

export interface ZoneSelection {
  actors: string[];
  protectedActors: string[];
}

export type ProtectionZoneKey = "vagina" | "anus" | "mouth";
export type MarkLimitKey =
  | "soft_hidden"
  | "soft_visible"
  | "lasting_hidden"
  | "lasting_visible";
export type MediaLimitKey = "photos" | "videos";
export type RestraintLimitKey = "hands_arms" | "legs_feet";

export interface LimitsState {
  protection: Record<ProtectionZoneKey, boolean>;
  marks: Record<MarkLimitKey, boolean>;
  media: Record<MediaLimitKey, boolean>;
  restraints: Record<RestraintLimitKey, boolean>;
}

export function createDefaultLimitsState(): LimitsState {
  return {
    protection: {
      vagina: true,
      anus: true,
      mouth: false,
    },
    marks: {
      soft_hidden: true,
      soft_visible: false,
      lasting_hidden: false,
      lasting_visible: false,
    },
    media: {
      photos: false,
      videos: false,
    },
    restraints: {
      hands_arms: false,
      legs_feet: false,
    },
  };
}

export function getRelevantProtectionZones(state: CardState): ProtectionZoneKey[] {
  const allZones = new Set([...state.myZones, ...state.theirZones]);
  const order: ProtectionZoneKey[] = ["vagina", "anus", "mouth"];
  return order.filter((z) => allZones.has(z));
}

export interface CardState {
  version: number;
  nickname: string;
  fallbackEmoji: string;
  customStopWord: string;
  toys: string[];
  myZones: string[];
  theirZones: string[];
  receive: Record<string, ZoneSelection>;
  giveTools: Record<string, string[]>; // toolId -> target zoneIds
  limits: LimitsState;
  care: string[];
}

export function pickRandomEmoji(): string {
  const pool = QUESTIONNAIRE.random_emojis;
  return pool[Math.floor(Math.random() * pool.length)] ?? "🦊";
}

export function createInitialCardState(): CardState {
  return {
    version: QUESTIONNAIRE.version,
    nickname: "",
    fallbackEmoji: pickRandomEmoji(),
    customStopWord: "",
    toys: [],
    myZones: ["mouth", "neck", "hands"],
    theirZones: ["mouth", "neck", "hands"],
    receive: {},
    giveTools: {},
    limits: createDefaultLimitsState(),
    care: [],
  };
}

export function getDisplayIdentity(state: CardState): string {
  const trimmed = state.nickname.trim();
  return trimmed.length > 0 ? trimmed : state.fallbackEmoji;
}

/**
 * Step 2.1 (Receive — On MY body):
 * Builds one screen per receivable zone in myZones.
 * Filters body actors by theirZones and only includes toys if enabled in Step 2.
 */
export function buildReceiveScreens(
  myZones: string[],
  theirZones: string[],
  enabledToys: string[] = []
): ReceiveScreen[] {
  const theirSet = new Set(theirZones);
  const toySet = new Set(enabledToys);
  const screens: ReceiveScreen[] = [];

  for (const zoneId of myZones) {
    const zone = ZONE_MAP[zoneId];
    if (!zone || !zone.receivable) continue;

    const actors: ReceiveActorOption[] = [];

    for (const actorZoneId of zone.allowed_body_actors) {
      if (!theirSet.has(actorZoneId)) continue;
      if (!ZONE_MAP[actorZoneId]) continue;
      actors.push({
        actorId: actorZoneId,
        kind: "body",
        askProtection: zone.protection_actors.includes(actorZoneId),
        defaultProtected: zone.default_protected_actors.includes(actorZoneId),
        safetyTip: zone.actor_safety_tips[actorZoneId],
      });
    }

    for (const specialId of zone.allowed_special_actors) {
      const special = SPECIAL_ACTOR_MAP[specialId];
      if (!special) continue;
      if (special.requires_toy && !toySet.has(special.requires_toy)) continue;
      actors.push({
        actorId: specialId,
        kind: special.kind,
        askProtection: zone.protection_actors.includes(specialId),
        defaultProtected: zone.default_protected_actors.includes(specialId),
        safetyTip: zone.actor_safety_tips[specialId] ?? special.safety_tip,
      });
    }

    if (actors.length > 0) {
      screens.push({ zoneId: zone.id, actors });
    }
  }

  return screens;
}

/**
 * Step 2.2 (Give — With MY tools):
 * Crystal-clear, zero-duplication Give flow:
 * Asks where to use active tools (my hands, my saliva, my climax fluids,
 * gentle bites, light spanking, and toys if enabled) on their selected zones.
 */
export function buildGiveToolScreens(
  myZones: string[],
  theirZones: string[],
  enabledToys: string[] = []
): GiveToolScreen[] {
  const mySet = new Set(myZones);
  const theirSet = new Set(theirZones);
  const toySet = new Set(enabledToys);
  const screens: GiveToolScreen[] = [];

  for (const tool of QUESTIONNAIRE.give_tools) {
    if (tool.requires_my_zone && !mySet.has(tool.requires_my_zone)) continue;
    if (tool.requires_toy && !toySet.has(tool.requires_toy)) continue;

    const targets = tool.allowed_targets.filter((z) => theirSet.has(z));
    if (targets.length > 0) {
      screens.push({ toolId: tool.id, targets });
    }
  }

  return screens;
}

/**
 * Collects all unique contextual SSC safety tips triggered by the user's YES answers.
 */
export function computeActiveSafetyTips(state: CardState): string[] {
  const tips = new Set<string>();

  for (const toyId of state.toys) {
    const tip = TOY_OPTION_MAP[toyId]?.safety_tip;
    if (tip) tips.add(tip);
  }

  if (state.limits.restraints.hands_arms || state.limits.restraints.legs_feet) {
    tips.add("tip_ropes_safety");
  }

  for (const [zoneId, selection] of Object.entries(state.receive)) {
    const zone = ZONE_MAP[zoneId];
    if (!zone) continue;
    for (const actorId of selection.actors) {
      const zoneTip = zone.actor_safety_tips[actorId];
      if (zoneTip) tips.add(zoneTip);
      const specialTip = SPECIAL_ACTOR_MAP[actorId]?.safety_tip;
      if (specialTip) tips.add(specialTip);
    }
  }

  for (const [toolId, targets] of Object.entries(state.giveTools)) {
    if (targets.length === 0) continue;
    const tool = GIVE_TOOL_MAP[toolId];
    if (!tool) continue;
    if (tool.safety_tip) tips.add(tool.safety_tip);
    for (const targetZoneId of targets) {
      const targetTip = tool.target_safety_tips[targetZoneId];
      if (targetTip) tips.add(targetTip);
    }
  }

  return Array.from(tips);
}
