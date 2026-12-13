import yaml from "js-yaml";
import rawEs from "../locales/es.yaml?raw";
import rawEn from "../locales/en.yaml?raw";

export type Lang = "es" | "en";

export interface LocaleData {
  app: {
    name: string;
    tagline: string;
    privacy_headline: string;
    privacy_sub: string;
    footer_line: string;
  };
  nav: {
    menu: string;
    play: string;
    education: string;
    how_to: string;
    debrief: string;
    donate: string;
  };
  start: {
    badge: string;
    title: string;
    subtitle: string;
    chat_3: string;
    chat_4: string;
    cta: string;
  };
  toy_options: Record<string, { title: string; desc: string }>;
  zones: Record<string, string>;
  special_actors: Record<string, string>;
  give_tools: Record<string, string>;
  give_tool_prompts: Record<string, string>;
  flow: {
    step_0_kicker: string;
    step_0_title: string;
    step_0_sub: string;
    nickname_placeholder: string;
    emoji_pick_label: string;
    step_toys_kicker: string;
    step_toys_title: string;
    step_toys_sub: string;
    step_1a_kicker: string;
    step_1a_title: string;
    step_1a_sub: string;
    step_1b_kicker: string;
    step_1b_title: string;
    step_1b_sub: string;
    select_all: string;
    clear_all: string;
    step_2a_badge: string;
    step_2a_title: string;
    step_2a_sub: string;
    step_2b_badge: string;
    step_2b_title: string;
    step_2b_sub: string;
    protection_toggle: string;
    protection_badge: string;
    protection_default_hint: string;
    step_stopword_kicker: string;
    step_stopword_title: string;
    step_stopword_sub: string;
    stopword_default: string;
    stopword_mandatory_badge: string;
    stopword_custom_label: string;
    stopword_custom_placeholder: string;
    step_protection_title: string;
    step_protection_sub: string;
    protection_yes: string;
    protection_no: string;
    step_marks_title: string;
    step_marks_sub: string;
    step_media_title: string;
    step_media_sub: string;
    media_own_phone_tip: string;
    step_restraints_title: string;
    step_restraints_sub: string;
    restraints_safety_tip: string;
    step_care_title: string;
    step_care_sub: string;
    step_care_kicker: string;
    btn_next: string;
    btn_finish: string;
    btn_back: string;
    btn_undo: string;
    btn_skip_zone: string;
    btn_yes: string;
    btn_no: string;
    empty_zones_hint: string;
  };
  limits: {
    marks: Record<
      "soft_hidden" | "soft_visible" | "lasting_hidden" | "lasting_visible",
      string
    >;
    media: Record<"photos" | "videos", string>;
    restraints: Record<"hands_arms" | "legs_feet", string>;
    card_protection_prefix: string;
    card_restraints_prefix: string;
    card_no_marks: string;
    card_no_media: string;
  };
  care_rules: Record<string, { text: string; yes: string; no: string }>;
  safety_tips: Record<string, string>;
  card: {
    title: string;
    subtitle: string;
    stopword_label: string;
    section_toys: string;
    section_receive: string;
    section_give: string;
    section_care: string;
    section_tips: string;
    empty_state: string;
    clause_0: string;
    footer_debrief: string;
    btn_share_png: string;
    btn_download_png: string;
    btn_copy_link: string;
    copied: string;
    btn_edit: string;
    btn_new: string;
  };
  education: {
    title: string;
    subtitle: string;
    ssc_title: string;
    ssc_body: string;
    fries_title: string;
    fries_items: string[];
    timeline_title: string;
    before_title: string;
    before_desc: string;
    during_title: string;
    during_desc: string;
    after_title: string;
    after_desc: string;
  };
  how_to: {
    title: string;
    subtitle: string;
    privacy_title: string;
    privacy_body: string;
    links_title: string;
    links_steps: string[];
  };
  debrief: {
    title: string;
    subtitle: string;
    q1_label: string;
    q1_placeholder: string;
    q2_label: string;
    q2_placeholder: string;
    q3_label: string;
    q3_options: string[];
    btn_copy_debrief: string;
    copied: string;
    donate_kicker: string;
    donate_title: string;
    donate_body: string;
    donate_cta: string;
  };
  donate_modal: {
    title: string;
    body: string;
    close: string;
  };
}

const LOCALES: Record<Lang, LocaleData> = {
  es: yaml.load(rawEs) as LocaleData,
  en: yaml.load(rawEn) as LocaleData,
};

export function detectInitialLang(): Lang {
  return "es";
}

export function getLocale(lang: Lang): LocaleData {
  return LOCALES[lang];
}

export function interpolate(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in vars ? String(vars[key]) : `{${key}}`
  );
}
