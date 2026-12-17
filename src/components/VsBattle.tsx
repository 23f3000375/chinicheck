"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Swords } from "lucide-react";
import { SNACKS, VIRAL_MATCHUPS } from "@/data/snacks";
import { calculateSugarBreakdown } from "@/lib/sugarMath";
import { TeaspoonSvg } from "./SugarIcons";

export function VsBattle() {
  const [leftId, setLeftId] = useState<string>("bournvita");
  const [rightId, setRightId] = useState<string>("coca-cola");

  const leftSnack = SNACKS.find((s) => s.id === leftId) || SNACKS[0];
  const rightSnack = SNACKS.find((s) => s.id === rightId) || SNACKS[1];

  const leftCalc = calculateSugarBreakdown(leftSnack.sugarPer100g, leftSnack.fullPackGrams);
  const rightCalc = calculateSugarBreakdown(rightSnack.sugarPer100g, rightSnack.fullPackGrams);

  const leftPer100 = calculateSugarBreakdown(leftSnack.sugarPer100g, 100);
  const rightPer100 = calculateSugarBreakdown(rightSnack.sugarPer100g, 100);

  const maxTsp = Math.max(1, leftCalc.teaspoons, rightCalc.teaspoons);
  const heavier = leftCalc.grams >= rightCalc.grams ? leftSnack : rightSnack;
  const lighter = leftCalc.grams >= rightCalc.grams ? rightSnack : leftSnack;
  const diffTsp = Math.abs(leftCalc.teaspoons - rightCalc.teaspoons).toFixed(1);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border-2 border-[#111111] bg-white p-5 shadow-[4px_4px_0px_#111111]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg border-2 border-[#111111] bg-[#FFB800]">
              <Swords size={16} className="text-[#111111]" />
            </span>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#111111]">VS Snack Battle Mode</h2>
              <p className="text-xs text-[#555555]">Compare two snacks head-to-head (Full Pack vs Per 100g)</p>
            </div>
          </div>
        </div>

        {/* Viral Matchup Presets */}
        <div className="flex flex-wrap gap-2 mb-5">
          {VIRAL_MATCHUPS.map((m) => {
            const active = leftId === m.leftId && rightId === m.rightId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setLeftId(m.leftId);
                  setRightId(m.rightId);
                }}
                className={`px-3 py-1.5 rounded-lg border-2 border-[#111111] text-xs font-bold shadow-[2px_2px_0px_#111111] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none cursor-pointer ${
                  active ? "bg-[#C8FF00]" : "bg-[#FAF7F0] hover:bg-white"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Selectors */}
        <div className="grid sm:grid-cols-2 gap-4 mb-5">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1 text-[#111111]" htmlFor="vsLeft">
              Fighter A
            </label>
            <select
              id="vsLeft"
              value={leftId}
              onChange={(e) => setLeftId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border-2 border-[#111111] bg-[#FAF7F0] text-sm font-bold text-[#111111]"
            >
              {SNACKS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.fullPackGrams}g)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1 text-[#111111]" htmlFor="vsRight">
              Fighter B
            </label>
            <select
              id="vsRight"
              value={rightId}
              onChange={(e) => setRightId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border-2 border-[#111111] bg-[#FAF7F0] text-sm font-bold text-[#111111]"
            >
              {SNACKS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.fullPackGrams}g)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Side-by-Side Comparison Bars */}
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { snack: leftSnack, calc: leftCalc, per100: leftPer100 },
            { snack: rightSnack, calc: rightCalc, per100: rightPer100 },
          ].map(({ snack, calc, per100 }) => {
            const pctWidth = Math.max(8, Math.round((calc.teaspoons / maxTsp) * 100));
            return (
              <div key={snack.id} className="rounded-xl border-2 border-[#111111] bg-[#FAF7F0] p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase text-[#555555]">{snack.brand}</div>
                    <div className="font-extrabold text-base text-[#111111] leading-tight">{snack.name}</div>
                  </div>
                  <span
                    className="px-2 py-0.5 rounded border-2 border-[#111111] font-mono text-[10px] font-extrabold shrink-0"
                    style={{ backgroundColor: calc.verdict.bgHex, color: calc.verdict.textHex }}
                  >
                    {calc.verdict.label}
                  </span>
                </div>

                <div className="flex items-baseline gap-2 my-3">
                  <TeaspoonSvg className="w-6 h-6 self-center" />
                  <span className="font-mono text-3xl font-extrabold text-[#111111]">{calc.teaspoons}</span>
                  <span className="text-xs font-bold text-[#333333]">tsp / pack ({snack.fullPackGrams}g)</span>
                </div>

                <div className="w-full h-5 rounded-md border-2 border-[#111111] bg-white overflow-hidden p-0.5 mb-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pctWidth}%` }}
                    transition={{ type: "spring", stiffness: 150, damping: 18 }}
                    className="h-full rounded-xs"
                    style={{ backgroundColor: calc.verdict.bgHex }}
                  />
                </div>

                <div className="font-mono text-[11px] text-[#444444] flex justify-between">
                  <span>{calc.grams}g total sugar</span>
                  <span>{per100.teaspoons} tsp / 100g</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Plot Twist Verdict */}
        <div className="mt-5 rounded-xl border-2 border-[#111111] bg-[#FF66C4] p-4 shadow-[3px_3px_0px_#111111]">
          <div className="font-mono text-[11px] font-extrabold uppercase text-[#111111] mb-1">
            ⚡ Plot Twist Verdict
          </div>
          <p className="text-sm font-bold text-[#111111]">
            {leftCalc.grams === rightCalc.grams
              ? `Dead heat! Both ${leftSnack.name} and ${rightSnack.name} pack the exact same sugar (${leftCalc.teaspoons} tsp).`
              : `${heavier.name} (${heavier.fullPackGrams}g) has ${diffTsp} MORE teaspoons of sugar per pack than ${lighter.name} (${lighter.fullPackGrams}g)!${
                  heavier.isHealthTrap ? " And it's literally marketed as 'healthy' 💀" : ""
                }`}
          </p>
        </div>
      </div>
    </div>
  );
}
