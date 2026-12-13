import yaml from "js-yaml";
import rawSchema from "../content/questionnaire.v1.yaml?raw";

export type ActorKind = "body" | "fluid" | "toy" | "sensation";

export interface ToyOptionConfig {
  id: string;
  enables_zone_toys: boolean;
  safety_tip?: string;
}

export interface SpecialActorConfig {
  id: string;
  kind: Exclude<ActorKind, "body">;
  requires_toy?: string;
  safety_tip?: string;
}

export interface ZoneConfig {
  id: string;
  receivable: boolean;
  allowed_body_actors: string[];
  allowed_special_actors: string[];
  protection_actors: string[];
  default_protected_actors: string[];
  actor_safety_tips: Record<string, string>;
}

export interface GiveToolConfig {
  id: string;
  requires_my_zone?: string;
  requires_toy?: string;
  safety_tip?: string;
  allowed_targets: string[];
  target_safety_tips: Record<string, string>;
}

export interface CareRuleConfig {
  id: string;
}

export interface DonationConfig {
  paypal_handle: string;
  paypal_url: string;
  suggested_amounts: number[];
}

export interface QuestionnaireConfig {
  version: number;
  donation: DonationConfig;
  random_emojis: string[];
  toy_options: ToyOptionConfig[];
  special_actors: SpecialActorConfig[];
  zones: ZoneConfig[];
  give_tools: GiveToolConfig[];
  care_rules: CareRuleConfig[];
  safety_tips: string[];
}

export const QUESTIONNAIRE: QuestionnaireConfig = yaml.load(
  rawSchema
) as QuestionnaireConfig;

export const ZONE_MAP: Record<string, ZoneConfig> = Object.fromEntries(
  QUESTIONNAIRE.zones.map((z) => [z.id, z])
);

export const SPECIAL_ACTOR_MAP: Record<string, SpecialActorConfig> =
  Object.fromEntries(QUESTIONNAIRE.special_actors.map((a) => [a.id, a]));

export const GIVE_TOOL_MAP: Record<string, GiveToolConfig> = Object.fromEntries(
  QUESTIONNAIRE.give_tools.map((g) => [g.id, g])
);

export const TOY_OPTION_MAP: Record<string, ToyOptionConfig> =
  Object.fromEntries(QUESTIONNAIRE.toy_options.map((t) => [t.id, t]));
