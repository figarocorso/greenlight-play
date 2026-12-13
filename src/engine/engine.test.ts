import { describe, expect, it } from "vitest";
import { decodeCardFromHash, encodeCardToHash } from "./codec";
import { getLocale } from "./i18n";
import {
  buildGiveToolScreens,
  buildReceiveScreens,
  computeActiveSafetyTips,
  createInitialCardState,
  getDisplayIdentity,
} from "./questionnaire";
import { QUESTIONNAIRE } from "./schema";

describe("YAML schema & EN/ES i18n completeness", () => {
  it("has both ES and EN translations for every zone, toy, special actor, give tool, care rule, and safety tip", () => {
    for (const lang of ["es", "en"] as const) {
      const t = getLocale(lang);
      for (const toy of QUESTIONNAIRE.toy_options) {
        expect(t.toy_options[toy.id]?.title).toBeTruthy();
        expect(t.toy_options[toy.id]?.desc).toBeTruthy();
      }
      for (const z of QUESTIONNAIRE.zones) {
        expect(t.zones[z.id], `Missing ${lang} zone: ${z.id}`).toBeTruthy();
      }
      for (const a of QUESTIONNAIRE.special_actors) {
        expect(
          t.special_actors[a.id],
          `Missing ${lang} special actor: ${a.id}`
        ).toBeTruthy();
      }
      for (const g of QUESTIONNAIRE.give_tools) {
        expect(
          t.give_tools[g.id],
          `Missing ${lang} give tool: ${g.id}`
        ).toBeTruthy();
      }
      for (const c of QUESTIONNAIRE.care_rules) {
        expect(t.care_rules[c.id]?.text).toBeTruthy();
        expect(t.care_rules[c.id]?.yes).toBeTruthy();
        expect(t.care_rules[c.id]?.no).toBeTruthy();
      }
      for (const tip of QUESTIONNAIRE.safety_tips) {
        expect(t.safety_tips[tip], `Missing ${lang} tip: ${tip}`).toBeTruthy();
      }
    }
  });
});

describe("Dynamic questionnaire, default protection & give tools", () => {
  it("defaults protection ON for penis/vagina and penis/anus", () => {
    const receive = buildReceiveScreens(
      ["penis", "vagina", "anus"],
      ["penis", "vagina", "anus", "mouth"]
    );

    const penisVagina = receive
      .find((s) => s.zoneId === "penis")
      ?.actors.find((a) => a.actorId === "vagina");
    const penisAnus = receive
      .find((s) => s.zoneId === "penis")
      ?.actors.find((a) => a.actorId === "anus");
    const vaginaPenis = receive
      .find((s) => s.zoneId === "vagina")
      ?.actors.find((a) => a.actorId === "penis");
    const anusPenis = receive
      .find((s) => s.zoneId === "anus")
      ?.actors.find((a) => a.actorId === "penis");

    expect(penisVagina?.defaultProtected).toBe(true);
    expect(penisAnus?.defaultProtected).toBe(true);
    expect(vaginaPenis?.defaultProtected).toBe(true);
    expect(anusPenis?.defaultProtected).toBe(true);
  });

  it("includes climax_fluids and spanking on clitoris & vagina, and penis/vagina/clitoris/spanking on feet", () => {
    const receive = buildReceiveScreens(
      ["neck", "clitoris", "vagina", "feet"],
      ["penis", "vagina", "clitoris", "mouth"]
    );

    const neckActors = receive.find((s) => s.zoneId === "neck")!.actors.map((a) => a.actorId);
    const clitActors = receive.find((s) => s.zoneId === "clitoris")!.actors.map((a) => a.actorId);
    const vaginaActors = receive.find((s) => s.zoneId === "vagina")!.actors.map((a) => a.actorId);
    const feetActors = receive.find((s) => s.zoneId === "feet")!.actors.map((a) => a.actorId);

    expect(neckActors).toContain("climax_fluids");
    expect(clitActors).toEqual(expect.arrayContaining(["spanking", "climax_fluids"]));
    expect(vaginaActors).toEqual(expect.arrayContaining(["spanking", "climax_fluids"]));
    expect(feetActors).toEqual(expect.arrayContaining(["penis", "vagina", "clitoris", "spanking"]));
  });

  it("only includes toys in zones and give tools when toys_dildos is enabled", () => {
    const withoutToys = buildReceiveScreens(["vagina"], ["hands"], []);
    const withToys = buildReceiveScreens(["vagina"], ["hands"], ["toys_dildos"]);
    expect(withoutToys[0].actors.map((a) => a.actorId)).not.toContain("toys");
    expect(withToys[0].actors.map((a) => a.actorId)).toContain("toys");

    const giveNoToys = buildGiveToolScreens(["hands"], ["vagina"], []);
    const giveWithToys = buildGiveToolScreens(["hands"], ["vagina"], ["toys_dildos"]);
    expect(giveNoToys.map((s) => s.toolId)).not.toContain("toys");
    expect(giveWithToys.map((s) => s.toolId)).toContain("toys");
  });

  it("computes contextual SSC safety tips from toys, receive, and give tools", () => {
    const state = createInitialCardState();
    state.toys = ["toys_ropes", "toys_blindfold"];
    state.receive = {
      neck: { actors: ["light_pressure"], protectedActors: [] },
    };
    state.giveTools = {
      spanking: ["back_butt"],
      hands: ["anus"],
    };

    const tips = computeActiveSafetyTips(state);
    expect(tips).toContain("tip_ropes_safety");
    expect(tips).toContain("tip_sensory");
    expect(tips).toContain("tip_neck_safety");
    expect(tips).toContain("tip_impact_safety");
    expect(tips).toContain("tip_anal_lube");
  });

  it("falls back to random emoji when nickname is empty", () => {
    const state = createInitialCardState();
    state.nickname = "   ";
    state.fallbackEmoji = "🦊";
    expect(getDisplayIdentity(state)).toBe("🦊");

    state.nickname = "Alex";
    expect(getDisplayIdentity(state)).toBe("Alex");
  });
});

describe("#v1 URL fragment codec", () => {
  it("encodes and decodes a full CardState losslessly", () => {
    const original = createInitialCardState();
    original.nickname = "";
    original.fallbackEmoji = "🐙";
    original.customStopWord = "Piña";
    original.toys = ["toys_dildos", "toys_ropes"];
    original.myZones = ["mouth", "neck", "penis", "hands"];
    original.theirZones = ["mouth", "vagina", "hands"];
    original.receive = {
      penis: {
        actors: ["vagina"],
        protectedActors: ["vagina"],
      },
    };
    original.giveTools = {
      hands: ["vagina", "mouth"],
      climax_fluids: ["neck"],
    };
    original.care = ["care_no_marks", "care_privacy_cameras"];

    const hash = encodeCardToHash(original);
    expect(hash.startsWith("#v1.")).toBe(true);

    const decoded = decodeCardFromHash(hash);
    expect(decoded).not.toBeNull();
    expect(decoded?.fallbackEmoji).toBe("🐙");
    expect(decoded?.customStopWord).toBe("Piña");
    expect(decoded?.toys).toEqual(original.toys);
    expect(decoded?.receive).toEqual(original.receive);
    expect(decoded?.giveTools).toEqual(original.giveTools);
    expect(decoded?.care).toEqual(original.care);
  });

  it("returns null on invalid hash", () => {
    expect(decodeCardFromHash("")).toBeNull();
    expect(decodeCardFromHash("#v2.invalid")).toBeNull();
    expect(decodeCardFromHash("#v1.not-valid-base64!!!")).toBeNull();
  });
});
