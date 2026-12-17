export interface SugarAliasInfo {
  canonical: string;
  patterns: string[];
  whatItIs: string;
  whyBrandsUseIt: string;
  sneakLevel: "HIGH" | "MEDIUM" | "OBVIOUS";
}

export const SUGAR_ALIASES: SugarAliasInfo[] = [
  {
    canonical: "Maltodextrin",
    patterns: ["maltodextrin"],
    whatItIs: "Ultra-processed starch powder with a glycemic index higher than table sugar (GI ~105–110).",
    whyBrandsUseIt: "Spikes blood glucose fast while legally letting brands claim 'lower added sugar' on labels.",
    sneakLevel: "HIGH",
  },
  {
    canonical: "Liquid Glucose / Glucose Syrup",
    patterns: ["liquid glucose", "glucose syrup"],
    whatItIs: "Concentrated sugar syrup made by breaking down corn or wheat starch.",
    whyBrandsUseIt: "Adds cheap glossy sweetness and chewiness while splitting 'Sugar' across multiple ingredient lines.",
    sneakLevel: "HIGH",
  },
  {
    canonical: "Invert Sugar Syrup",
    patterns: ["invert sugar", "invert syrup", "inverted sugar"],
    whatItIs: "Liquid mixture of glucose and fructose created by splitting sucrose with acid or enzymes.",
    whyBrandsUseIt: "Sweeter than regular sugar, keeps biscuits soft, and hides total sugar down the ingredient list.",
    sneakLevel: "HIGH",
  },
  {
    canonical: "High Fructose Corn Syrup (HFCS)",
    patterns: ["high fructose corn syrup", "hfcs", "corn syrup"],
    whatItIs: "Industrial corn-derived syrup chemically converted to have high fructose.",
    whyBrandsUseIt: "Dirt-cheap liquid sweetener that hits liver fat metabolism hard.",
    sneakLevel: "HIGH",
  },
  {
    canonical: "Dextrose",
    patterns: ["dextrose"],
    whatItIs: "Pure glucose powder chemically identical to blood sugar.",
    whyBrandsUseIt: "Sounds like a clinical/sports electrolyte ingredient instead of plain sugar.",
    sneakLevel: "HIGH",
  },
  {
    canonical: "Concentrated Fruit Juice",
    patterns: ["concentrated fruit juice", "fruit juice concentrate", "apple juice concentrate", "mango pulp concentrate", "reconstituted"],
    whatItIs: "Fruit stripped of water and fiber, leaving mostly concentrated free fructose.",
    whyBrandsUseIt: "Lets tetra-pack juices say 'Made with Real Fruit' or 'No Added Sugar' while packing soda-level sugar.",
    sneakLevel: "HIGH",
  },
  {
    canonical: "Caramel / Caramelized Sugar",
    patterns: ["caramel", "caramelized sugar", "burnt sugar"],
    whatItIs: "Heated sugar syrup used for dark brown color and roasted flavor.",
    whyBrandsUseIt: "Gives 'malt/chocolate' vibes while adding extra sugar.",
    sneakLevel: "MEDIUM",
  },
  {
    canonical: "Jaggery Powder / Honey / Date Syrup",
    patterns: ["jaggery", "gur", "honey", "date syrup", "coconut sugar"],
    whatItIs: "Unrefined sugars that still spike blood glucose almost identically to white sugar.",
    whyBrandsUseIt: "Health-washing! Lets 'healthy' bars and biscuits claim 'Refined Sugar Free' while still being ~30% sugar.",
    sneakLevel: "MEDIUM",
  },
  {
    canonical: "Sucrose / Cane Sugar / Sugar",
    patterns: ["sucrose", "cane sugar", "refined sugar", "sugar", "maltose", "fructose"],
    whatItIs: "Classic table sugar or pure simple sugars.",
    whyBrandsUseIt: "Often split into 3–4 separate names (Sugar + Invert Syrup + Liquid Glucose) so none appears #1 on the label.",
    sneakLevel: "OBVIOUS",
  },
];

export function matchSugarAlias(ingredient: string): SugarAliasInfo | null {
  const low = ingredient.toLowerCase();
  for (const alias of SUGAR_ALIASES) {
    if (alias.patterns.some((p) => low.includes(p))) {
      return alias;
    }
  }
  return null;
}

export function extractAliasesFromText(rawText: string): SugarAliasInfo[] {
  const low = rawText.toLowerCase();
  const seen = new Set<string>();
  const found: SugarAliasInfo[] = [];
  for (const alias of SUGAR_ALIASES) {
    if (!seen.has(alias.canonical) && alias.patterns.some((p) => low.includes(p))) {
      seen.add(alias.canonical);
      found.push(alias);
    }
  }
  return found;
}
