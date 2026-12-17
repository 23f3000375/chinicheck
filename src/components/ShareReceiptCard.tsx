"use client";

import React, { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Check, Copy, Download, Receipt } from "lucide-react";
import { SugarBreakdown } from "@/lib/sugarMath";
import { SugarCubeSvg, TeaspoonSvg } from "./SugarIcons";

interface ShareReceiptCardProps {
  productName: string;
  brand: string;
  weightGrams: number;
  modeLabel: string;
  breakdown: SugarBreakdown;
}

export function ShareReceiptCard({
  productName,
  brand,
  weightGrams,
  modeLabel,
  breakdown,
}: ShareReceiptCardProps) {
  const receiptRef = useRef<HTMLDivElement | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleDownloadPng = async () => {
    if (!receiptRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(receiptRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#FAF7F0",
      });
      const link = document.createElement("a");
      const slug = productName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      link.download = `chinicheck-${slug || "receipt"}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyText = async () => {
    const shareText = `🍬 Just decoded ${productName} (${weightGrams}g) on ChiniCheck!\n🥄 ${breakdown.teaspoons} teaspoons (${breakdown.grams}g sugar) = ${breakdown.whoPercent}% of WHO daily limit.\nVerdict: ${breakdown.verdict.label}\n\nCheck your snacks 👉 https://sugar.veervikram.in`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const cubeDisplayCount = Math.min(18, Math.max(1, breakdown.cubes));

  return (
    <div className="rounded-xl border-2 border-[#111111] bg-white p-4 sm:p-5 shadow-[4px_4px_0px_#111111]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg border-2 border-[#111111] bg-[#C8FF00]">
            <Receipt size={15} className="text-[#111111]" />
          </span>
          <div>
            <h3 className="font-bold text-sm sm:text-base text-[#111111]">Receipt of Shame (Share Card)</h3>
            <p className="text-xs text-[#555555]">1-click PNG story card for Instagram / X</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloading}
            className="px-3.5 py-2 rounded-lg border-2 border-[#111111] bg-[#C8FF00] text-[#111111] font-bold text-xs inline-flex items-center gap-1.5 shadow-[3px_3px_0px_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer disabled:opacity-60"
          >
            <Download size={14} />
            {downloading ? "Rendering PNG..." : "Download Story Card"}
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            className="px-3.5 py-2 rounded-lg border-2 border-[#111111] bg-[#FAF7F0] text-[#111111] font-bold text-xs inline-flex items-center gap-1.5 shadow-[3px_3px_0px_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied!" : "Copy Share Text"}
          </button>
        </div>
      </div>

      {/* Exportable Receipt Card */}
      <div className="flex justify-center">
        <div
          ref={receiptRef}
          className="w-full max-w-[380px] rounded-xl border-2 border-[#111111] bg-[#FAF7F0] p-5 text-[#111111] shadow-[4px_4px_0px_#111111]"
        >
          <div className="flex items-center justify-between border-b-2 border-dashed border-[#111111] pb-3">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#555555]">
                CHINICHECK RECEIPT
              </div>
              <div className="font-bold text-base leading-tight mt-0.5">{productName}</div>
              <div className="font-mono text-xs text-[#444444]">
                {brand} · {weightGrams}g ({modeLabel})
              </div>
            </div>
            <span
              className="px-2.5 py-1 rounded-md border-2 border-[#111111] font-mono text-xs font-extrabold uppercase shrink-0"
              style={{ backgroundColor: breakdown.verdict.bgHex, color: breakdown.verdict.textHex }}
            >
              {breakdown.verdict.label}
            </span>
          </div>

          <div className="py-4 text-center border-b-2 border-dashed border-[#111111]">
            <div className="flex items-center justify-center gap-2">
              <TeaspoonSvg className="w-8 h-8" />
              <span className="font-mono text-4xl font-extrabold tracking-tight">{breakdown.teaspoons}</span>
              <span className="text-sm font-bold uppercase">tsp</span>
            </div>
            <div className="font-mono text-xs text-[#444444] mt-1">
              {breakdown.grams}g sugar · {breakdown.whoPercent}% of WHO daily limit (25g)
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1 mt-3">
              {Array.from({ length: cubeDisplayCount }).map((_, idx) => (
                <SugarCubeSvg key={idx} className="w-5 h-5" />
              ))}
              {breakdown.cubes > 18 && (
                <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded border border-[#111111] bg-white">
                  +{breakdown.cubes - 18}
                </span>
              )}
            </div>
          </div>

          <div className="pt-3 flex items-center justify-between font-mono text-[10px] font-bold text-[#333333]">
            <span>1 TSP = 4G SUGAR</span>
            <span className="px-2 py-0.5 rounded bg-[#111111] text-[#C8FF00]">
              Decoded on sugar.veervikram.in
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
