import { getServiceById, getServicesByIds } from "@/content/services";
import type { CustomerSegmentId, Service } from "@/content/types";
import type { RecommendationType } from "@/lib/analytics/events";
import type { Answers } from "./questions";
import {
  deriveSegment,
  fallbackRule,
  recommendationCopy,
  recommendationRules,
  type RecommendationRule,
} from "./rules";

export interface Recommendation {
  type: RecommendationType;
  title: string;
  description: string;
  primary: Service | null;
  secondary: Service[];
  segment: CustomerSegmentId;
}

function matches(rule: RecommendationRule, answers: Answers): boolean {
  return (Object.keys(rule.when) as Array<keyof Answers>).every((question) => {
    const allowed = rule.when[question] as readonly string[] | undefined;
    return allowed === undefined || allowed.includes(answers[question]);
  });
}

/** Pure function: answers in, recommendation out. */
export function recommend(
  answers: Answers,
  rules: RecommendationRule[] = recommendationRules,
): Recommendation {
  const rule = rules.find((candidate) => matches(candidate, answers)) ?? fallbackRule;
  const copy = recommendationCopy[rule.type];
  return {
    type: rule.type,
    title: copy.title,
    description: copy.description,
    primary: rule.primary ? (getServiceById(rule.primary) ?? null) : null,
    secondary: getServicesByIds(rule.secondary),
    segment: deriveSegment(answers),
  };
}
