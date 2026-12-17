"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Camera, Loader2, Search, Sparkles, Swords, Utensils } from "lucide-react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { HomemadeBuilder } from "@/components/HomemadeBuilder";
import { LabelScanner } from "@/components/LabelScanner";
import { TeaspoonSvg } from "@/components/SugarIcons";
import { TeaspoonVisualizer } from "@/components/TeaspoonVisualizer";
import { VsBattle } from "@/components/VsBattle";
import { SNACKS, SnackCategory, SnackItem, TRENDING_SNACK_IDS } from "@/data/snacks";
import { calculateSugarBreakdown } from "@/lib/sugarMath";

type TabMode = "decode" | "homemade" | "battle" | "scan";

const CATEGORIES: Array<"All" | SnackCategory> = [
  "All",
  "Biscuits & Cookies",
  "Health Drinks & Cereals",
  "Juices & Beverages",
  "Spreads, Sauces & Treats",
  "Ice Creams & Frozen",
  "Cafés & Street Drinks",
  "Indian Sweets & Mithai",
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabMode>("decode");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | SnackCategory>("All");
  const [selectedId, setSelectedId] = useState<string>("bournvita");
  const [apiResults, setApiResults] = useState<SnackItem[]>([]);
  const [apiLoading, setApiLoading] = useState(false);

  const filteredLocalSnacks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SNACKS.filter((s) => {
      const catOk = category === "All" || s.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.brand.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.ingredients.some((i) => i.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || filteredLocalSnacks.length >= 3) {
      setApiResults([]);
      setApiLoading(false);
      return;
    }

    let cancelled = false;
    setApiLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search-food?q=${encodeURIComponent(trimmed)}`);
        const json = await res.json();
        if (!cancelled && Array.isArray(json?.items)) {
          setApiResults(json.items);
        }
      } catch {
        if (!cancelled) setApiResults([]);
      } finally {
        if (!cancelled) setApiLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, filteredLocalSnacks.length]);

  const filteredSnacks = useMemo(() => {
    if (apiResults.length === 0) return filteredLocalSnacks;
    const seen = new Set(filteredLocalSnacks.map((s) => s.id));
    return [...filteredLocalSnacks, ...apiResults.filter((a) => !seen.has(a.id))];
  }, [filteredLocalSnacks, apiResults]);

  const activeSnack = useMemo(
    () =>
      SNACKS.find((s) => s.id === selectedId) ||
      apiResults.find((s) => s.id === selectedId) ||
      filteredSnacks[0] ||
      SNACKS[0],
    [selectedId, apiResults, filteredSnacks]
  );

  const trendingSnacks = useMemo(
    () => TRENDING_SNACK_IDS.map((id) => SNACKS.find((s) => s.id === id)).filter((x): x is NonNullable<typeof x> => Boolean(x)),
    []
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Neo-Brutalist Sticky Header */}
      <header className="sticky top-0 z-40 border-b-2 border-[#111111] bg-[#FAF7F0]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl border-2 border-[#111111] bg-[#C8FF00] shadow-[3px_3px_0px_#111111]">
              <TeaspoonSvg className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111111] leading-none">
                  ChiniCheck
                </h1>
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md border-2 border-[#111111] bg-[#FF66C4] text-[#111111]">
                  sugar.veervikram.in
                </span>
              </div>
              <p className="text-[11.5px] font-medium text-[#444444] mt-0.5">
                Decode hidden sugar in Indian packaged snacks (1 tsp = 4g)
              </p>
            </div>
          </div>

          {/* 4 Mode Switcher Tabs */}
          <nav className="flex items-center gap-2 flex-wrap" aria-label="ChiniCheck Modes">
            <button
              type="button"
              onClick={() => setActiveTab("decode")}
              className={`px-3.5 py-2 rounded-xl border-2 border-[#111111] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[3px_3px_0px_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer ${
                activeTab === "decode" ? "bg-[#C8FF00] text-[#111111]" : "bg-white text-[#111111]"
              }`}
            >
              <Sparkles size={14} />
              Decode Snack
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("homemade")}
              className={`px-3.5 py-2 rounded-xl border-2 border-[#111111] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[3px_3px_0px_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer ${
                activeTab === "homemade" ? "bg-[#FF66C4] text-[#111111]" : "bg-white text-[#111111]"
              }`}
            >
              <Utensils size={14} />
              Build My Day / Homemade
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("battle")}
              className={`px-3.5 py-2 rounded-xl border-2 border-[#111111] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[3px_3px_0px_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer ${
                activeTab === "battle" ? "bg-[#FFB800] text-[#111111]" : "bg-white text-[#111111]"
              }`}
            >
              <Swords size={14} />
              VS Battle
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("scan")}
              className={`px-3.5 py-2 rounded-xl border-2 border-[#111111] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[3px_3px_0px_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer ${
                activeTab === "scan" ? "bg-[#FF66C4] text-[#111111]" : "bg-white text-[#111111]"
              }`}
            >
              <Camera size={14} />
              Scan / Custom
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8">
        <ErrorBoundary>
          {activeTab === "decode" && (
          <div className="space-y-6">
            {/* Search & Quick Picks */}
            <section className="rounded-xl border-2 border-[#111111] bg-white p-4 sm:p-5 shadow-[4px_4px_0px_#111111]">
              <div className="relative">
                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#111111]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Bournvita, Parle-G, Real Juice, Sting, Ketchup..."
                  aria-label="Search Indian packaged snacks"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-[#111111] bg-[#FAF7F0] text-sm sm:text-base font-bold text-[#111111] placeholder:text-[#666666] focus:outline-none focus:bg-white"
                />
              </div>

              {/* Trending Quick-Pick Chips */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-bold uppercase text-[#555555]">Trending:</span>
                {trendingSnacks.map((t) => {
                  const selected = activeSnack.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(t.id);
                        setQuery("");
                        setCategory("All");
                      }}
                      className={`px-2.5 py-1 rounded-lg border-2 border-[#111111] text-xs font-bold cursor-pointer transition-all shadow-[2px_2px_0px_#111111] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none ${
                        selected ? "bg-[#C8FF00]" : "bg-[#FAF7F0] hover:bg-white"
                      }`}
                    >
                      {t.name.split(" ")[0]} {t.isHealthTrap ? "⚠️" : ""}
                    </button>
                  );
                })}
              </div>

              {/* Category Filter Pills */}
              <div className="mt-3 pt-3 border-t-2 border-dashed border-[#111111]/20 flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-1 rounded-full border-2 border-[#111111] text-xs font-bold cursor-pointer transition-colors ${
                        active ? "bg-[#111111] text-[#C8FF00]" : "bg-white text-[#111111] hover:bg-[#FAF7F0]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Desktop Bento: Snack Picker + Teaspoon Visualizer */}
            <div className="grid lg:grid-cols-[340px_minmax(0,1fr)] gap-6 items-start">
              {/* Snack List */}
              <aside className="rounded-xl border-2 border-[#111111] bg-white p-3.5 shadow-[4px_4px_0px_#111111] lg:max-h-[780px] lg:overflow-y-auto">
                <div className="flex items-center justify-between px-1 pb-2.5 mb-2 border-b-2 border-[#111111]">
                  <span className="font-mono text-xs font-extrabold uppercase flex items-center gap-1.5">
                    Indian Snacks ({filteredSnacks.length})
                    {apiLoading && <Loader2 size={12} className="animate-spin" />}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-[#555555]">FULL PACK</span>
                </div>

                {filteredSnacks.length === 0 ? (
                  <p className="text-xs text-[#555555] p-4 text-center">
                    No snacks matched &quot;{query}&quot;. Try &quot;Scan / Custom&quot; tab to decode any label!
                  </p>
                ) : (
                  <div className="space-y-2">
                    {filteredSnacks.map((item) => {
                      const calc = calculateSugarBreakdown(item.sugarPer100g, item.fullPackGrams);
                      const isSelected = activeSnack.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          className={`w-full text-left p-3 rounded-xl border-2 border-[#111111] transition-all cursor-pointer flex items-center justify-between gap-2 ${
                            isSelected
                              ? "bg-[#C8FF00] shadow-[3px_3px_0px_#111111]"
                              : "bg-[#FAF7F0] hover:bg-white"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-xs sm:text-sm text-[#111111] truncate">{item.name}</div>
                            <div className="font-mono text-[10.5px] text-[#444444]">
                              {item.brand} · {item.fullPackGrams}g {item.isHealthTrap ? "· Health Trap" : ""}
                            </div>
                          </div>
                          <span
                            className="font-mono text-xs font-extrabold px-2 py-0.5 rounded border-2 border-[#111111] shrink-0"
                            style={{ backgroundColor: calc.verdict.bgHex, color: calc.verdict.textHex }}
                          >
                            {calc.teaspoons} tsp
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </aside>

              {/* Hero Visualizer */}
              <section>
                <TeaspoonVisualizer snack={activeSnack} />
              </section>
            </div>
          </div>
        )}

        {activeTab === "homemade" && <HomemadeBuilder />}
        {activeTab === "battle" && <VsBattle />}
        {activeTab === "scan" && <LabelScanner />}
        </ErrorBoundary>
      </main>

      <footer className="border-t-2 border-[#111111] bg-white py-5 px-4 text-center font-mono text-xs text-[#444444]">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>ChiniCheck</strong> · Built by{" "}
            <a href="https://veervikram.in" target="_blank" rel="noreferrer" className="underline font-bold text-[#111111]">
              Veer Vikram Singh
            </a>
          </span>
          <span>1 tsp = 4g sugar · WHO Adult Limit = 25g (6.25 tsp) / day</span>
        </div>
      </footer>
    </div>
  );
}
