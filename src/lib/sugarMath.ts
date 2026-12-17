export const GRAMS_PER_TSP = 4;
export const WHO_DAILY_LIMIT_GRAMS = 25;
export const WHO_DAILY_LIMIT_TSP = WHO_DAILY_LIMIT_GRAMS / GRAMS_PER_TSP; // 6.25 tsp

export type VerdictId = "CHILL" | "LOWKEY_SUS" | "WILDIN" | "SUGAR_SPEEDRUN";

export interface SugarVerdict {
  id: VerdictId;
  label: string;
  tagline: string;
  bgHex: string;
  textHex: string;
  isDanger: boolean;
}

export interface SugarBreakdown {
  grams: number;
  teaspoons: number;
  cubes: number;
  whoPercent: number;
  verdict: SugarVerdict;
}

export function getSugarVerdict(whoPercent: number): SugarVerdict {
  if (whoPercent <= 25) {
    return {
      id: "CHILL",
      label: "CHILL",
      tagline: "Actually reasonable. Rare W for packaged food.",
      bgHex: "#C8FF00",
      textHex: "#111111",
      isDanger: false,
    };
  }
  if (whoPercent <= 60) {
    return {
      id: "LOWKEY_SUS",
      label: "LOWKEY SUS",
      tagline: "Sneaky sugar creep. Watch the rest of your day.",
      bgHex: "#FFB800",
      textHex: "#111111",
      isDanger: false,
    };
  }
  if (whoPercent < 100) {
    return {
      id: "WILDIN",
      label: "WILDIN'",
      tagline: "Bro this is basically dessert wearing a snack disguise.",
      bgHex: "#FF7A00",
      textHex: "#111111",
      isDanger: false,
    };
  }
  return {
    id: "SUGAR_SPEEDRUN",
    label: "SUGAR SPEEDRUN",
    tagline: "Cleared 100%+ of your WHO daily sugar limit in one go.",
    bgHex: "#FF3B30",
    textHex: "#FFFFFF",
    isDanger: true,
  };
}

export function calculateSugarBreakdown(sugarPer100g: number, weightGrams: number): SugarBreakdown {
  const safeSugar = Math.max(0, Number.isFinite(sugarPer100g) ? sugarPer100g : 0);
  const safeWeight = Math.max(0, Number.isFinite(weightGrams) ? weightGrams : 0);

  const grams = Number(((safeSugar * safeWeight) / 100).toFixed(1));
  const teaspoons = Number((grams / GRAMS_PER_TSP).toFixed(2));
  const cubes = Math.max(0, Math.round(teaspoons));
  const whoPercent = Math.round((grams / WHO_DAILY_LIMIT_GRAMS) * 100);
  const verdict = getSugarVerdict(whoPercent);

  return {
    grams,
    teaspoons,
    cubes,
    whoPercent,
    verdict,
  };
}
