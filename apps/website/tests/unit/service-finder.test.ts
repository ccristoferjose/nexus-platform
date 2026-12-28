import { describe, expect, it } from "vitest";
import { getServiceById } from "@/content/services";
import { isComplete, questions, type Answers } from "@/features/service-finder/questions";
import { recommend } from "@/features/service-finder/recommend";
import {
  recommendationCopy,
  recommendationRules,
} from "@/features/service-finder/rules";
import { RECOMMENDATION_TYPES } from "@/lib/analytics/events";

const base: Answers = {
  clientType: "individual",
  registration: "other_regime",
  activity: "services",
  need: "accounting",
  frequency: "recurring",
};

describe("recommend", () => {
  it.each<[string, Partial<Answers>, string, string | null]>([
    ["small taxpayer wanting bookkeeping", { registration: "small_taxpayer" }, "accounting_small_taxpayer", "contabilidad/pequenos-contribuyentes"],
    ["individual under another regime", {}, "accounting_individual", "contabilidad/personas-individuales"],
    ["company wanting bookkeeping", { clientType: "company" }, "accounting_corporate", "contabilidad/sociedades-anonimas"],
    ["financial guidance", { need: "financial" }, "financial_advisory", "asesoria/financiera"],
    ["tax guidance", { need: "tax", frequency: "one_time" }, "tax_advisory", "asesoria/tributaria"],
    ["unregistered individual needing a procedure", { need: "procedure", registration: "none" }, "administrative", "gestiones/inscripcion-pequenos-contribuyentes"],
    ["registered taxpayer needing a procedure", { need: "procedure" }, "administrative", "gestiones/actualizacion-nit"],
    ["company with an unlisted procedure", { need: "procedure", clientType: "company", registration: "unsure" }, "administrative", "gestiones/otros-tramites"],
    ["unregistered person wanting bookkeeping", { registration: "none" }, "administrative", "gestiones/inscripcion-pequenos-contribuyentes"],
    ["unsure of everything", { need: "unsure", registration: "unsure" }, "personalized_consultation", null],
  ])("%s", (_label, overrides, type, primary) => {
    const result = recommend({ ...base, ...overrides });
    expect(result.type).toBe(type);
    expect(result.primary?.id ?? null).toBe(primary);
  });

  it("never assigns a regime when the visitor is unsure of their registration", () => {
    const result = recommend({ ...base, registration: "unsure" });
    expect(result.type).toBe("personalized_consultation");
    expect(result.primary).toBeNull();
  });

  it("suggests recurring bookkeeping alongside recurring tax guidance", () => {
    const result = recommend({ ...base, need: "tax", clientType: "company" });
    expect(result.secondary.map((s) => s.id)).toContain("contabilidad/sociedades-anonimas");
  });

  it("derives a categorical segment for analytics", () => {
    expect(recommend({ ...base, clientType: "company" }).segment).toBe("sociedades_anonimas");
    expect(recommend({ ...base, registration: "small_taxpayer" }).segment).toBe("pequenos_contribuyentes");
    expect(recommend({ ...base, activity: "starting" }).segment).toBe("emprendedores");
    expect(recommend(base).segment).toBe("personas_individuales");
  });

  it("accepts replacement rules", () => {
    const result = recommend(base, [
      { when: {}, type: "tax_advisory", primary: "asesoria/tributaria", secondary: [] },
    ]);
    expect(result.type).toBe("tax_advisory");
  });

  it("returns a result for every possible combination of answers", () => {
    const combos = questions.reduce<Record<string, string>[]>(
      (acc, question) =>
        acc.flatMap((partial) =>
          question.options.map((option) => ({ ...partial, [question.id]: option.value })),
        ),
      [{}],
    );
    expect(combos.length).toBe(2 * 4 * 4 * 5 * 3);
    for (const combo of combos) {
      const result = recommend(combo as Answers);
      expect(RECOMMENDATION_TYPES).toContain(result.type);
      expect(result.title.length).toBeGreaterThan(0);
    }
  });
});

describe("rules configuration", () => {
  it("only references existing services", () => {
    for (const rule of recommendationRules) {
      if (rule.primary) expect(getServiceById(rule.primary), rule.primary).toBeDefined();
      for (const id of rule.secondary) expect(getServiceById(id), id).toBeDefined();
    }
  });

  it("has copy for every recommendation type", () => {
    for (const type of RECOMMENDATION_TYPES) expect(recommendationCopy[type]).toBeDefined();
  });

  it("only uses answer values that exist in the questionnaire", () => {
    const valid = Object.fromEntries(
      questions.map((q) => [q.id, q.options.map((o) => o.value as string)]),
    );
    for (const rule of recommendationRules) {
      for (const [question, values] of Object.entries(rule.when)) {
        for (const value of values) expect(valid[question], question).toContain(value);
      }
    }
  });
});

describe("isComplete", () => {
  it("requires every question to be answered", () => {
    expect(isComplete(base)).toBe(true);
    expect(isComplete({ clientType: "individual" })).toBe(false);
  });
});
