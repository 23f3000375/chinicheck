"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Flame, ShieldAlert, Sparkles } from "lucide-react";
import { SnackItem } from "@/data/snacks";
import { calculateSugarBreakdown } from "@/lib/sugarMath";
import { AliasXRay } from "./AliasXRay";
import { ShareReceiptCard } from "./ShareReceiptCard";
import { SugarCubeSvg, TeaspoonSvg } from "./SugarIcons";

interface TeaspoonVisualizerProps {
  snack: SnackItem;
}

export function TeaspoonVisualizer({ snack }: TeaspoonVisualizerProps) {
  const [packMode, setPackMode] = useState<"serving" | "full">("full");
  const [reaction, setReaction] = useState<"mind_blown" | "knew_it" | null>(null);
  const [counts, setCounts] = useState<{ mind_blown: number; knew_it: number }>({ mind_blown: 142, knew_it: 89 });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`chinicheck_react_${snack.id}`);
      if (saved === "mind_blown" || saved === "knew_it") {
        setReaction(saved);
      } else {
        setReaction(null);
      }
      const rawCounts = localStorage.getItem(`chinicheck_counts_${snack.id}`);
      if (rawCounts) {
        setCounts(JSON.parse(rawCounts));
      } else {
        const seed = snack.id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
        setCounts({ mind_blown: 60 + (seed % 140), knew_it: 35 + (seed % 90) });
      }
    } catch {
      // Ignore storage errors
    }
  }, [snack.id]);

  const handleReact = (kind: "mind_blown" | "knew_it") => {
    if (reaction === kind) return;
    const next = { ...counts };
    if (reaction) next[reaction] = Math.max(0, next[reaction] - 1);
    next[kind] += 1;
    setReaction(kind);
    setCounts(next);
    try {
      localStorage.setItem(`chinicheck_react_${snack.id}`, kind);
      localStorage.setItem(`chinicheck_counts_${snack.id}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const activeGrams = packMode === "serving" ? snack.servingSizeGrams : snack.fullPackGrams;
  const breakdown = calculateSugarBreakdown(snack.sugarPer100g, activeGrams);
  const barWidth = Math.min(100, breakdown.whoPercent);
  const visualSpoonCount = Math.min(20, Math.max(1, Math.round(breakdown.teaspoons)));

  const inferredSource =
    snack.sugarSource ||
    (snack.ingredients.some((i) => /milk|curd|fruit|coconut|banana/i.test(i)) &&
    snack.ingredients.some((i) => /sugar|glucose|syrup|sucrose|fructose/i.test(i))
      ? "mixed"
      : snack.ingredients.some((i) => /coconut water|100%.*fruit/i.test(i))
        ? "natural"
        : "added");

  const sourceBadge =
    inferredSource === "natural"
      ? {
          label: "NATURALLY OCCURRING SUGAR",
          bg: "#C8FF00",
          note:
            snack.sugarNote ||
            "Naturally occurring fruit/milk sugar (fructose/lactose) — distinct from refined added sucrose.",
        }
      : inferredSource === "mixed"
        ? {
            label: "NATURAL + ADDED SUGAR",
            bg: "#FFB800",
            note:
              snack.sugarNote ||
              "Combines natural milk lactose / fruit fructose with added cane sugar or syrups.",
          }
        : {
            label: "ADDED SUGAR",
            bg: "#FF66C4",
            note:
              snack.sugarNote ||
              "Primarily added refined sugar / syrups (sucrose, liquid glucose, maltodextrin).",
          };

  return (
    <div className="space-y-5">
      {/* Main Visualizer Card */}
      <motion.div
        key={`${snack.id}-${packMode}`}
        animate={
          breakdown.verdict.isDanger
            ? { x: [0, -4, 4, -3, 3, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.35 }}
        className="rounded-xl border-2 border-[#111111] bg-white p-5 sm:p-6 shadow-[4px_4px_0px_#111111]"
      >
        {/* Product Header + Badges */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b-2 border-[#111111]">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-md border-2 border-[#111111] bg-[#FAF7F0]">
                {snack.brand} · {snack.category}
              </span>
              {snack.isHealthTrap && (
                <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-md border-2 border-[#111111] bg-[#FF66C4] text-[#111111] inline-flex items-center gap-1">
                  <ShieldAlert size={12} />
                  Health-Wash Alert
                </span>
              )}
              <span
                className="font-mono text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-md border-2 border-[#111111] text-[#111111]"
                style={{ backgroundColor: sourceBadge.bg }}
              >
                {sourceBadge.label}
              </span>
              {snack.isLiveApi && (
                <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-md border-2 border-[#111111] bg-[#C8FF00] text-[#111111]">
                  Live Open Food Facts
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111]">
              {snack.name}
            </h2>
            <p className="text-[11.5px] font-medium text-[#444444] mt-1">
              {sourceBadge.note}
            </p>
          </div>

          <div
            className="px-3.5 py-2 rounded-xl border-2 border-[#111111] shadow-[3px_3px_0px_#111111] text-center"
            style={{ backgroundColor: breakdown.verdict.bgHex, color: breakdown.verdict.textHex }}
          >
            <div className="font-mono text-[10px] font-bold uppercase opacity-80">Verdict</div>
            <div className="font-extrabold text-sm sm:text-base tracking-tight">{breakdown.verdict.label}</div>
          </div>
        </div>

        {/* Serving Size Reality Toggle */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="font-mono text-xs font-bold uppercase text-[#444444]">
            Serving Reality Toggle:
          </span>
          <div className="inline-grid grid-cols-2 p-1 rounded-xl border-2 border-[#111111] bg-[#FAF7F0] gap-1">
            <button
              type="button"
              onClick={() => setPackMode("serving")}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                packMode === "serving"
                  ? "bg-[#111111] text-[#C8FF00]"
                  : "text-[#111111] hover:bg-white"
              }`}
            >
              Brand Claims ({snack.servingSizeGrams}g)
            </button>
            <button
              type="button"
              onClick={() => setPackMode("full")}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                packMode === "full"
                  ? "bg-[#111111] text-[#C8FF00]"
                  : "text-[#111111] hover:bg-white"
              }`}
            >
              Full Pack ({snack.fullPackGrams}g)
            </button>
          </div>
        </div>

        {/* Big Math Hero + Animated Falling Teaspoons */}
        <div className="mt-5 rounded-xl border-2 border-[#111111] bg-[#FAF7F0] p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-4xl sm:text-5xl font-extrabold text-[#111111]">
                {breakdown.teaspoons}
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-[#111111]">teaspoons</span>
            </div>
            <div className="font-mono text-xs sm:text-sm font-bold px-3 py-1 rounded-lg border-2 border-[#111111] bg-white">
              {breakdown.grams}g sugar ({snack.sugarPer100g}g / 100g)
            </div>
          </div>

          {/* Animated Teaspoon & Sugar Cube Pile */}
          <div className="flex flex-wrap items-center gap-2 min-h-[48px] py-2">
            {Array.from({ length: visualSpoonCount }).map((_, i) => (
              <motion.div
                key={`${snack.id}-${packMode}-${i}`}
                initial={{ opacity: 0, y: -22, scale: 0.7 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 20,
                  delay: Math.min(i * 0.035, 0.45),
                }}
                className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-lg border border-[#111111]/20 bg-white"
                title="1 teaspoon = 4g sugar"
              >
                <TeaspoonSvg className="w-6 h-6" />
                <SugarCubeSvg className="w-4 h-4" />
              </motion.div>
            ))}
            {breakdown.teaspoons > 20 && (
              <span className="font-mono text-xs font-extrabold px-2.5 py-1.5 rounded-lg border-2 border-[#111111] bg-[#FF3B30] text-white">
                +{Number((breakdown.teaspoons - 20).toFixed(1))} more tsp!
              </span>
            )}
          </div>
          <p className="font-mono text-[11px] text-[#555555] mt-2">
            Math: {breakdown.grams}g ÷ 4g per tsp = {breakdown.teaspoons} teaspoons
          </p>
        </div>

        {/* WHO Daily Limit Meter */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-bold mb-1.5">
            <span className="font-mono uppercase text-[#111111]">WHO Daily Added Sugar Limit (25g / 6.25 tsp)</span>
            <span className="font-mono text-sm font-extrabold text-[#111111]">{breakdown.whoPercent}%</span>
          </div>
          <div className="w-full h-6 rounded-lg border-2 border-[#111111] bg-[#FAF7F0] overflow-hidden p-0.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${barWidth}%` }}
              transition={{ type: "spring", stiffness: 140, damping: 18 }}
              className="h-full rounded-sm border-r-2 border-[#111111]"
              style={{ backgroundColor: breakdown.verdict.bgHex }}
            />
          </div>
          <p className="text-xs font-medium text-[#333333] mt-1.5">{breakdown.verdict.tagline}</p>
        </div>

        {/* Hot Take + Better Swap */}
        <div className="grid sm:grid-cols-2 gap-3 mt-5">
          <div className="rounded-xl border-2 border-[#111111] bg-[#FFF4CC] p-3.5">
            <div className="font-mono text-[11px] font-bold uppercase flex items-center gap-1.5 text-[#111111] mb-1">
              <Flame size={14} /> ChiniCheck Roast
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#111111]">{snack.hotTake}</p>
          </div>

          <div className="rounded-xl border-2 border-[#111111] bg-[#E9FF99] p-3.5">
            <div className="font-mono text-[11px] font-bold uppercase flex items-center gap-1.5 text-[#111111] mb-1">
              <Sparkles size={14} /> Better Indian Swap
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#111111]">{snack.betterSwap}</p>
          </div>
        </div>
      </motion.div>

      {/* Hidden Sugar Alias X-Ray */}
      <AliasXRay ingredients={snack.ingredients} />

      {/* Shareable Receipt of Shame */}
      <ShareReceiptCard
        productName={snack.name}
        brand={snack.brand}
        weightGrams={activeGrams}
        modeLabel={packMode === "serving" ? "1 Serving" : "Full Pack"}
        breakdown={breakdown}
      />

      {/* Lightweight Validation Widget */}
      <div className="rounded-xl border-2 border-[#111111] bg-white p-4 shadow-[4px_4px_0px_#111111] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-bold text-sm text-[#111111]">Did this sugar count shock you?</div>
          <div className="text-xs text-[#555555]">Tap to react (saved locally on your device)</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleReact("mind_blown")}
            className={`px-3 py-1.5 rounded-lg border-2 border-[#111111] text-xs font-bold inline-flex items-center gap-1.5 shadow-[2px_2px_0px_#111111] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none cursor-pointer ${
              reaction === "mind_blown" ? "bg-[#C8FF00]" : "bg-[#FAF7F0]"
            }`}
          >
            🤯 Mind Blown <span className="font-mono">({counts.mind_blown})</span>
          </button>
          <button
            type="button"
            onClick={() => handleReact("knew_it")}
            className={`px-3 py-1.5 rounded-lg border-2 border-[#111111] text-xs font-bold inline-flex items-center gap-1.5 shadow-[2px_2px_0px_#111111] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none cursor-pointer ${
              reaction === "knew_it" ? "bg-[#FFB800]" : "bg-[#FAF7F0]"
            }`}
          >
            😅 Knew It <span className="font-mono">({counts.knew_it})</span>
          </button>
        </div>
      </div>
    </div>
  );
}
