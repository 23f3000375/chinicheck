"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Eye, X } from "lucide-react";
import { matchSugarAlias, SugarAliasInfo } from "@/lib/aliases";

export function AliasXRay({ ingredients }: { ingredients: string[] }) {
  const [selectedAlias, setSelectedAlias] = useState<{ ingredient: string; info: SugarAliasInfo } | null>(null);

  const aliasCount = ingredients.filter((ing) => matchSugarAlias(ing) !== null).length;

  return (
    <div className="rounded-xl border-2 border-[#111111] bg-white p-4 sm:p-5 shadow-[4px_4px_0px_#111111]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg border-2 border-[#111111] bg-[#FF66C4]">
            <Eye size={15} className="text-[#111111]" />
          </span>
          <div>
            <h3 className="font-bold text-sm sm:text-base tracking-tight text-[#111111]">
              Hidden Sugar Alias X-Ray
            </h3>
            <p className="text-xs text-[#555555]">Tap any highlighted pink/red pill to expose the disguise</p>
          </div>
        </div>
        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full border-2 border-[#111111] bg-[#FAF7F0]">
          {aliasCount} {aliasCount === 1 ? "alias" : "aliases"} found
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {ingredients.map((ing, idx) => {
          const alias = matchSugarAlias(ing);
          const isSelected = selectedAlias?.ingredient === ing;
          if (!alias) {
            return (
              <span
                key={`${ing}-${idx}`}
                className="px-2.5 py-1 rounded-lg border-2 border-[#111111]/25 bg-[#FAF7F0] text-xs font-medium text-[#333333]"
              >
                {ing}
              </span>
            );
          }

          const pillBg = alias.sneakLevel === "HIGH" ? "bg-[#FF3B30] text-white" : "bg-[#FF66C4] text-[#111111]";
          return (
            <button
              key={`${ing}-${idx}`}
              type="button"
              onClick={() => setSelectedAlias(isSelected ? null : { ingredient: ing, info: alias })}
              className={`px-3 py-1 rounded-lg border-2 border-[#111111] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-transform active:translate-x-[1px] active:translate-y-[1px] shadow-[2px_2px_0px_#111111] active:shadow-none ${pillBg}`}
            >
              <AlertTriangle size={12} />
              {ing}
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {selectedAlias && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="mt-4 rounded-xl border-2 border-[#111111] bg-[#FFF4CC] p-3.5 shadow-[3px_3px_0px_#111111]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded border border-[#111111] bg-[#FF66C4] text-[#111111]">
                    {selectedAlias.info.sneakLevel} SNEAK
                  </span>
                  <span className="font-bold text-sm text-[#111111]">{selectedAlias.info.canonical}</span>
                </div>
                <p className="text-xs text-[#111111] mt-2">
                  <strong>What it is:</strong> {selectedAlias.info.whatItIs}
                </p>
                <p className="text-xs text-[#333333] mt-1">
                  <strong>Why brands use it:</strong> {selectedAlias.info.whyBrandsUseIt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlias(null)}
                aria-label="Close alias explanation"
                className="p-1 rounded-md border border-[#111111] bg-white hover:bg-[#FAF7F0] cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
