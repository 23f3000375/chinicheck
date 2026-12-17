"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { toPng } from "html-to-image";
import { Download, Minus, Plus, RotateCcw, Utensils } from "lucide-react";
import {
  GRAMS_PER_TSP,
  WHO_DAILY_LIMIT_GRAMS,
  getSugarVerdict,
} from "@/lib/sugarMath";
import { TeaspoonSvg } from "./SugarIcons";

interface HomemadeItem {
  id: string;
  name: string;
  unitLabel: string;
  sugarGrams: number;
  sugarNote: string;
  accentHex: string;
}

const HOMEMADE_ITEMS: HomemadeItem[] = [
  {
    id: "filter-coffee",
    name: "Filter Coffee",
    unitLabel: "1 tumbler",
    sugarGrams: 6,
    sugarNote: "1.5 tsp sugar + milk lactose",
    accentHex: "#FFB800",
  },
  {
    id: "curd-sugar",
    name: "Curd with Sugar (Dahi Cheeni)",
    unitLabel: "1 bowl",
    sugarGrams: 10,
    sugarNote: "2 tsp sugar + curd lactose",
    accentHex: "#C8FF00",
  },
  {
    id: "ice-cream-scoop",
    name: "Vanilla / Chocolate Ice Cream",
    unitLabel: "1 scoop",
    sugarGrams: 14,
    sugarNote: "Added cane sugar + dairy",
    accentHex: "#FF66C4",
  },
  {
    id: "gulab-jamun",
    name: "Gulab Jamun",
    unitLabel: "1 piece",
    sugarGrams: 17,
    sugarNote: "Khoya + chashni syrup",
    accentHex: "#FF3B30",
  },
  {
    id: "jalebi",
    name: "Hot Jalebi",
    unitLabel: "1 piece",
    sugarGrams: 15,
    sugarNote: "Maida spiral + sugar syrup",
    accentHex: "#FF7A00",
  },
  {
    id: "barfi",
    name: "Kaju Katli / Barfi",
    unitLabel: "1 piece",
    sugarGrams: 10,
    sugarNote: "Cashew/khoya + sugar",
    accentHex: "#FFB800",
  },
  {
    id: "mango-shake",
    name: "Homemade Lassi / Mango Shake",
    unitLabel: "1 glass",
    sugarGrams: 22,
    sugarNote: "Fruit/milk + added sugar",
    accentHex: "#FF7A00",
  },
  {
    id: "rooh-afza",
    name: "Rooh Afza Sharbat",
    unitLabel: "1 glass",
    sugarGrams: 24,
    sugarNote: "Concentrated invert sugar syrup",
    accentHex: "#FF3B30",
  },
  {
    id: "kheer-halwa",
    name: "Kheer / Gajar Halwa",
    unitLabel: "1 bowl",
    sugarGrams: 26,
    sugarNote: "Milk + condensed/cane sugar",
    accentHex: "#FF3B30",
  },
];

export function HomemadeBuilder() {
  const [chaiCups, setChaiCups] = useState<number>(2);
  const [chaiTspPerCup, setChaiTspPerCup] = useState<1 | 2 | 3>(2);
  const [counts, setCounts] = useState<Record<string, number>>({
    "gulab-jamun": 1,
  });
  const [downloading, setDownloading] = useState(false);
  const receiptRef = useRef<HTMLDivElement | null>(null);

  const adjustCount = (id: string, delta: number) => {
    setCounts((prev) => {
      const nextVal = Math.max(0, Math.min(12, (prev[id] ?? 0) + delta));
      return { ...prev, [id]: nextVal };
    });
  };

  const resetAll = () => {
    setChaiCups(0);
    setCounts({});
  };

  const plateSummary = useMemo(() => {
    const entries: Array<{
      id: string;
      name: string;
      qtyLabel: string;
      grams: number;
      accentHex: string;
    }> = [];

    if (chaiCups > 0) {
      const chaiGrams = chaiCups * chaiTspPerCup * GRAMS_PER_TSP;
      entries.push({
        id: "morning-chai",
        name: `Morning Chai (${chaiTspPerCup} tsp/cup)`,
        qtyLabel: `${chaiCups} cup${chaiCups > 1 ? "s" : ""}`,
        grams: chaiGrams,
        accentHex: "#FFB800",
      });
    }

    for (const item of HOMEMADE_ITEMS) {
      const qty = counts[item.id] ?? 0;
      if (qty > 0) {
        entries.push({
          id: item.id,
          name: item.name,
          qtyLabel: `${qty}×`,
          grams: qty * item.sugarGrams,
          accentHex: item.accentHex,
        });
      }
    }

    const totalGrams = entries.reduce((sum, e) => sum + e.grams, 0);
    const totalTsp = Number((totalGrams / GRAMS_PER_TSP).toFixed(1));
    const whoPercent = Math.round((totalGrams / WHO_DAILY_LIMIT_GRAMS) * 100);
    const verdict = getSugarVerdict(whoPercent);

    return { entries, totalGrams, totalTsp, whoPercent, verdict };
  }, [chaiCups, chaiTspPerCup, counts]);

  const handleDownloadReceipt = async () => {
    if (!receiptRef.current) return;
    setDownloading(true);
    try {
      const url = await toPng(receiptRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const a = document.createElement("a");
      a.href = url;
      a.download = "chinicheck-daily-sugar-receipt.png";
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-xl border-2 border-[#111111] bg-white p-5 sm:p-6 shadow-[4px_4px_0px_#111111]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl border-2 border-[#111111] bg-[#FF66C4] shadow-[2px_2px_0px_#111111]">
              <Utensils size={18} className="text-[#111111]" />
            </span>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111111]">
                Build My Day / Homemade Sugar Plate
              </h2>
              <p className="text-xs text-[#555555]">
                Tap + / − to stack everyday Indian items that don&apos;t have barcodes
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetAll}
            className="px-3 py-1.5 rounded-lg border-2 border-[#111111] bg-[#FAF7F0] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#FFB800] cursor-pointer"
          >
            <RotateCcw size={13} />
            Reset Plate
          </button>
        </div>

        {/* Live Daily Sugar Meter */}
        <motion.div
          animate={
            plateSummary.verdict.isDanger ? { x: [0, -3, 3, -2, 2, 0] } : { x: 0 }
          }
          transition={{ duration: 0.3 }}
          className="rounded-xl border-2 border-[#111111] bg-[#FAF7F0] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl border-2 border-[#111111] bg-[#C8FF00] flex items-center justify-center shadow-[2px_2px_0px_#111111]">
                <TeaspoonSvg className="w-7 h-7" />
              </div>
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#111111]">
                  {plateSummary.totalGrams}g{" "}
                  <span className="text-base sm:text-lg text-[#555555]">
                    = {plateSummary.totalTsp} tsp
                  </span>
                </div>
                <p className="text-xs font-medium text-[#444444]">
                  WHO Daily Added Sugar Limit: 25g (6.25 tsp)
                </p>
              </div>
            </div>

            <div
              className="px-3.5 py-2 rounded-xl border-2 border-[#111111] shadow-[3px_3px_0px_#111111] text-center"
              style={{
                backgroundColor: plateSummary.verdict.bgHex,
                color: plateSummary.verdict.textHex,
              }}
            >
              <div className="font-mono text-[10px] font-bold uppercase opacity-80">
                {plateSummary.whoPercent}% of WHO Limit
              </div>
              <div className="font-extrabold text-sm">
                {plateSummary.verdict.label}
              </div>
            </div>
          </div>

          {/* Stacked Proportion Bar */}
          <div className="h-5 w-full rounded-lg border-2 border-[#111111] bg-white overflow-hidden flex">
            {plateSummary.entries.map((entry) => {
              const pct =
                plateSummary.totalGrams > 0
                  ? Math.max(
                      4,
                      (entry.grams /
                        Math.max(WHO_DAILY_LIMIT_GRAMS, plateSummary.totalGrams)) *
                        100
                    )
                  : 0;
              return (
                <div
                  key={entry.id}
                  title={`${entry.name}: ${entry.grams}g`}
                  className="h-full border-r border-[#111111] last:border-none transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: entry.accentHex }}
                />
              );
            })}
          </div>

          {plateSummary.entries.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {plateSummary.entries.map((e) => (
                <span
                  key={e.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#111111] bg-white font-mono text-[11px] font-bold text-[#111111]"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-[#111111]"
                    style={{ backgroundColor: e.accentHex }}
                  />
                  {e.qtyLabel} {e.name}: {e.grams}g
                </span>
              ))}
            </div>
          ) : (
            <p className="font-mono text-xs text-[#666666]">
              Tap + on any item below to start stacking your daily sugar plate.
            </p>
          )}
        </motion.div>
      </div>

      {/* Interactive Item Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Special Card: Morning Chai with 1 / 2 / 3 tsp selector */}
        <div className="rounded-xl border-2 border-[#111111] bg-white p-4 shadow-[4px_4px_0px_#111111] flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-base text-[#111111]">
                  Morning / Tapri Chai
                </h3>
                <p className="text-xs text-[#555555]">
                  1 cup · {chaiTspPerCup * GRAMS_PER_TSP}g added sugar
                </p>
              </div>
              <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded-md border-2 border-[#111111] bg-[#FFB800]">
                {chaiCups * chaiTspPerCup * GRAMS_PER_TSP}g
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5">
              {([1, 2, 3] as const).map((tsp) => (
                <button
                  key={tsp}
                  type="button"
                  onClick={() => setChaiTspPerCup(tsp)}
                  className={`flex-1 py-1 rounded-lg border-2 border-[#111111] font-mono text-[11px] font-bold cursor-pointer transition ${
                    chaiTspPerCup === tsp
                      ? "bg-[#C8FF00] text-[#111111]"
                      : "bg-[#FAF7F0] text-[#444444]"
                  }`}
                >
                  {tsp} tsp
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t-2 border-[#111111]/10">
            <button
              type="button"
              aria-label="Decrease Morning Chai"
              onClick={() => setChaiCups((c) => Math.max(0, c - 1))}
              className="w-9 h-9 rounded-lg border-2 border-[#111111] bg-[#FAF7F0] flex items-center justify-center hover:bg-[#FFB800] active:translate-y-[1px] cursor-pointer"
            >
              <Minus size={16} />
            </button>
            <span className="font-mono text-base font-extrabold">
              {chaiCups} cup{chaiCups === 1 ? "" : "s"}
            </span>
            <button
              type="button"
              aria-label="Increase Morning Chai"
              onClick={() => setChaiCups((c) => Math.min(10, c + 1))}
              className="w-9 h-9 rounded-lg border-2 border-[#111111] bg-[#C8FF00] flex items-center justify-center hover:bg-[#b5eb00] active:translate-y-[1px] cursor-pointer"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        {HOMEMADE_ITEMS.map((item) => {
          const qty = counts[item.id] ?? 0;
          return (
            <div
              key={item.id}
              className="rounded-xl border-2 border-[#111111] bg-white p-4 shadow-[4px_4px_0px_#111111] flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-extrabold text-base text-[#111111]">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#555555]">
                    {item.unitLabel} · {item.sugarGrams}g ({(item.sugarGrams / GRAMS_PER_TSP).toFixed(1)} tsp)
                  </p>
                  <p className="text-[11px] font-mono text-[#666666] mt-0.5">
                    {item.sugarNote}
                  </p>
                </div>
                <span
                  className="font-mono text-xs font-extrabold px-2 py-0.5 rounded-md border-2 border-[#111111] shrink-0"
                  style={{ backgroundColor: qty > 0 ? item.accentHex : "#FAF7F0" }}
                >
                  {qty * item.sugarGrams}g
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t-2 border-[#111111]/10">
                <button
                  type="button"
                  aria-label={`Decrease ${item.name}`}
                  onClick={() => adjustCount(item.id, -1)}
                  className="w-9 h-9 rounded-lg border-2 border-[#111111] bg-[#FAF7F0] flex items-center justify-center hover:bg-[#FFB800] active:translate-y-[1px] cursor-pointer"
                >
                  <Minus size={16} />
                </button>
                <span className="font-mono text-base font-extrabold">{qty}</span>
                <button
                  type="button"
                  aria-label={`Increase ${item.name}`}
                  onClick={() => adjustCount(item.id, 1)}
                  className="w-9 h-9 rounded-lg border-2 border-[#111111] bg-[#C8FF00] flex items-center justify-center hover:bg-[#b5eb00] active:translate-y-[1px] cursor-pointer"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Downloadable Daily Sugar Receipt */}
      <div className="rounded-xl border-2 border-[#111111] bg-white p-5 shadow-[4px_4px_0px_#111111] flex flex-col md:flex-row items-center justify-between gap-5">
        <div
          ref={receiptRef}
          className="w-full max-w-sm rounded-xl border-2 border-[#111111] bg-[#FAF7F0] p-4 space-y-2.5 font-mono"
        >
          <div className="flex items-center justify-between border-b-2 border-dashed border-[#111111] pb-2">
            <span className="font-extrabold text-sm">CHINICHECK DAILY PLATE</span>
            <span
              className="px-2 py-0.5 rounded border border-[#111111] text-[10px] font-bold"
              style={{
                backgroundColor: plateSummary.verdict.bgHex,
                color: plateSummary.verdict.textHex,
              }}
            >
              {plateSummary.verdict.label}
            </span>
          </div>

          <div className="text-2xl font-extrabold text-[#111111]">
            {plateSummary.totalGrams}g ({plateSummary.totalTsp} tsp)
          </div>
          <div className="text-[11px] text-[#444444]">
            {plateSummary.whoPercent}% of WHO 25g/day limit
          </div>

          <div className="space-y-1 border-t border-dashed border-[#111111] pt-2 text-[11px]">
            {plateSummary.entries.length > 0 ? (
              plateSummary.entries.map((e) => (
                <div key={e.id} className="flex justify-between gap-2">
                  <span className="truncate">
                    {e.qtyLabel} {e.name}
                  </span>
                  <span className="font-bold shrink-0">{e.grams}g</span>
                </div>
              ))
            ) : (
              <div>No items stacked yet</div>
            )}
          </div>

          <div className="border-t-2 border-dashed border-[#111111] pt-2 text-[10px] font-bold text-[#333333]">
            Decoded on sugar.veervikram.in
          </div>
        </div>

        <div className="flex-1 space-y-3 text-center md:text-left">
          <h3 className="text-lg font-extrabold text-[#111111]">
            Share Your Daily Homemade Sugar Receipt
          </h3>
          <p className="text-xs text-[#444444]">
            Chai + one mithai + evening cold drink adds up faster than any packaged chocolate bar.
          </p>
          <button
            type="button"
            onClick={handleDownloadReceipt}
            disabled={downloading}
            className="px-4 py-2.5 rounded-xl border-2 border-[#111111] bg-[#C8FF00] text-[#111111] text-xs font-extrabold inline-flex items-center gap-2 shadow-[3px_3px_0px_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer disabled:opacity-60"
          >
            <Download size={15} />
            {downloading ? "Rendering PNG..." : "Download My Daily Sugar Receipt"}
          </button>
        </div>
      </div>
    </div>
  );
}
