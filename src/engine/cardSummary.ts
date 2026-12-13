import { getLocale, type Lang } from "./i18n";
import {
  computeActiveSafetyTips,
  getDisplayIdentity,
  getRelevantProtectionZones,
  type CardState,
  type MarkLimitKey,
  type RestraintLimitKey,
} from "./questionnaire";

export interface CardReceiveActorItem {
  actorId: string;
  label: string;
  isProtected: boolean;
}

export interface CardReceiveGroup {
  zoneId: string;
  zoneLabel: string;
  actors: CardReceiveActorItem[];
}

export interface CardGiveGroup {
  toolId: string;
  toolLabel: string;
  targets: Array<{ zoneId: string; label: string }>;
}

export interface CardLimitBadge {
  key: string;
  kind: "protection" | "mark_yes" | "mark_no" | "media_no" | "media_photo" | "media_video" | "restraints" | "care";
  iconId?: string;
  label: string;
  pngLabel: string;
}

export interface CardSummary {
  identity: string;
  stopWord: string;
  toys: Array<{ id: string; label: string }>;
  receiveGroups: CardReceiveGroup[];
  giveGroups: CardGiveGroup[];
  limitBadges: CardLimitBadge[];
  tips: Array<{ id: string; text: string }>;
}

const MARK_ORDER: MarkLimitKey[] = [
  "soft_hidden",
  "soft_visible",
  "lasting_hidden",
  "lasting_visible",
];

const RESTRAINT_ORDER: RestraintLimitKey[] = ["hands_arms", "legs_feet"];

/**
 * Single source of truth for rendering a CardState in both the web UI
 * (GreenLightCardView) and the Canvas PNG exporter (cardRenderer).
 * Also lays the groundwork for future partner-match & suggestion views.
 */
export function buildCardSummary(state: CardState, lang: Lang): CardSummary {
  const t = getLocale(lang);

  const identity = getDisplayIdentity(state);
  const stopWord = state.customStopWord.trim()
    ? `${t.flow.stopword_default} / ${state.customStopWord.trim()}`
    : t.flow.stopword_default;

  const toys = state.toys
    .map((id) => ({ id, label: t.toy_options[id]?.title ?? id }))
    .filter((item) => Boolean(item.label));

  const receiveGroups: CardReceiveGroup[] = Object.entries(state.receive)
    .filter(([, sel]) => sel.actors.length > 0)
    .map(([zoneId, sel]) => ({
      zoneId,
      zoneLabel: t.zones[zoneId] ?? zoneId,
      actors: sel.actors.map((actorId) => ({
        actorId,
        label: t.zones[actorId] ?? t.special_actors[actorId] ?? actorId,
        isProtected: sel.protectedActors.includes(actorId),
      })),
    }));

  const giveGroups: CardGiveGroup[] = Object.entries(state.giveTools)
    .filter(([, targets]) => targets.length > 0)
    .map(([toolId, targets]) => ({
      toolId,
      toolLabel: t.give_tools[toolId] ?? toolId,
      targets: targets.map((zoneId) => ({
        zoneId,
        label: t.zones[zoneId] ?? zoneId,
      })),
    }));

  const limitBadges: CardLimitBadge[] = [];

  const protectedZones = getRelevantProtectionZones(state).filter(
    (z) => state.limits.protection[z]
  );
  if (protectedZones.length > 0) {
    const joined = protectedZones.map((z) => t.zones[z] ?? z).join(", ");
    const label = `${t.limits.card_protection_prefix}: ${joined}`;
    limitBadges.push({
      key: "protection",
      kind: "protection",
      label,
      pngLabel: `🛡️ ${label}`,
    });
  }

  const activeMarks = MARK_ORDER.filter((k) => state.limits.marks[k]);
  if (activeMarks.length > 0) {
    for (const k of activeMarks) {
      const label = t.limits.marks[k];
      limitBadges.push({
        key: `mark-${k}`,
        kind: "mark_yes",
        label,
        pngLabel: label,
      });
    }
  } else {
    limitBadges.push({
      key: "mark-none",
      kind: "mark_no",
      label: t.limits.card_no_marks,
      pngLabel: t.limits.card_no_marks,
    });
  }

  if (!state.limits.media.photos && !state.limits.media.videos) {
    limitBadges.push({
      key: "media-none",
      kind: "media_no",
      label: t.limits.card_no_media,
      pngLabel: t.limits.card_no_media,
    });
  } else {
    if (state.limits.media.photos) {
      limitBadges.push({
        key: "media-photos",
        kind: "media_photo",
        label: t.limits.media.photos,
        pngLabel: t.limits.media.photos,
      });
    }
    if (state.limits.media.videos) {
      limitBadges.push({
        key: "media-videos",
        kind: "media_video",
        label: t.limits.media.videos,
        pngLabel: t.limits.media.videos,
      });
    }
  }

  const activeRestraints = RESTRAINT_ORDER.filter(
    (k) => state.limits.restraints[k]
  );
  if (activeRestraints.length > 0) {
    const joined = activeRestraints
      .map((k) => t.limits.restraints[k])
      .join(", ");
    const label = `${t.limits.card_restraints_prefix}: ${joined}`;
    limitBadges.push({
      key: "restraints",
      kind: "restraints",
      iconId: "toys_ropes",
      label,
      pngLabel: `🪢 ${label}`,
    });
  }

  for (const id of state.care) {
    const label = t.care_rules[id]?.text;
    if (!label) continue;
    limitBadges.push({
      key: `care-${id}`,
      kind: "care",
      iconId: id,
      label,
      pngLabel: label,
    });
  }

  const tips = computeActiveSafetyTips(state)
    .map((id) => ({ id, text: t.safety_tips[id] }))
    .filter((item): item is { id: string; text: string } => Boolean(item.text));

  return {
    identity,
    stopWord,
    toys,
    receiveGroups,
    giveGroups,
    limitBadges,
    tips,
  };
}
