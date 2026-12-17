import { NextRequest, NextResponse } from "next/server";
import type { SnackItem } from "@/data/snacks";

function parseWeightGrams(raw: unknown, fallback: number): number {
  if (typeof raw !== "string") return fallback;
  const match = raw.match(/(\d+(?:\.\d+)?)\s*(g|gm|grams|ml|l|kg)/i);
  if (!match) return fallback;
  let val = parseFloat(match[1]);
  const unit = match[2].toLowerCase();
  if (unit === "kg" || unit === "l") val *= 1000;
  if (!Number.isFinite(val) || val <= 0 || val > 5000) return fallback;
  return Math.round(val);
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  if (q.length < 2) {
    return NextResponse.json(
      { ok: true, items: [] },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    );
  }

  const url = `https://in.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
    q
  )}&json=1&page_size=12&fields=code,product_name,brands,nutriments,ingredients_text,serving_size,quantity`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "ChiniCheck/2.0 (https://sugar.veervikram.in)",
      },
    });
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, items: [], fallback: true },
        {
          headers: {
            "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
          },
        }
      );
    }

    const data = await res.json();
    const rawProducts = Array.isArray(data?.products) ? data.products : [];

    const items: SnackItem[] = [];
    for (let i = 0; i < rawProducts.length; i++) {
      const p = rawProducts[i];
      const name = typeof p?.product_name === "string" ? p.product_name.trim() : "";
      if (!name) continue;

      const rawSugar = Number(p?.nutriments?.sugars_100g);
      // Reject missing or impossible sugar values (> 100g per 100g or < 0)
      if (!Number.isFinite(rawSugar) || rawSugar < 0 || rawSugar > 100) continue;

      const brand =
        typeof p?.brands === "string" && p.brands.trim()
          ? p.brands.split(",")[0].trim()
          : "Open Food Facts";

      const servingSizeGrams = parseWeightGrams(p?.serving_size, 30);
      const fullPackGrams = parseWeightGrams(p?.quantity, 100);
      const ingredientsRaw =
        typeof p?.ingredients_text === "string" && p.ingredients_text.trim()
          ? p.ingredients_text
              .split(/[,;]+/)
              .map((s: string) => s.trim())
              .filter(Boolean)
              .slice(0, 12)
          : ["Ingredients not listed on Open Food Facts"];

      items.push({
        id: `off-${p?.code || i}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24)}`,
        name,
        brand,
        category: "Spreads, Sauces & Treats",
        servingSizeGrams,
        fullPackGrams,
        sugarPer100g: Number(rawSugar.toFixed(1)),
        isHealthTrap: false,
        sugarSource: "mixed",
        sugarNote:
          "Live Open Food Facts India label data (includes total sugars reported on pack).",
        ingredients: ingredientsRaw,
        hotTake:
          rawSugar >= 25
            ? `At ${rawSugar.toFixed(1)}g per 100g, over a quarter of this product is sugar.`
            : `Contains ${rawSugar.toFixed(1)}g sugar per 100g — check how much of the ${fullPackGrams}g pack you finish.`,
        betterSwap:
          "Swap for roasted makhana, unsweetened nuts, or plain curd with fresh fruit — saves 3–6 tsp.",
        isLiveApi: true,
      });
    }

    return NextResponse.json(
      { ok: true, items: items.slice(0, 8) },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { ok: false, items: [], fallback: true },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600",
        },
      }
    );
  }
}
