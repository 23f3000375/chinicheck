"use client";

import React, { useMemo, useState } from "react";
import { Camera, Loader2, SlidersHorizontal } from "lucide-react";
import { SnackItem } from "@/data/snacks";
import { TeaspoonVisualizer } from "./TeaspoonVisualizer";

export function LabelScanner() {
  const [productName, setProductName] = useState("Custom Packaged Snack");
  const [sugarPer100g, setSugarPer100g] = useState(28);
  const [packGrams, setPackGrams] = useState(100);
  const [ingredientsRaw, setIngredientsRaw] = useState(
    "Wheat Flour, Sugar, Palm Oil, Liquid Glucose, Maltodextrin, Cocoa Solids"
  );
  const [scanning, setScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState<string>("");

  const customSnack: SnackItem = useMemo(() => {
    const parsedIngredients = ingredientsRaw
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      id: "custom-decoded-snack",
      name: productName.trim() || "Custom Packaged Snack",
      brand: "Custom Label",
      category: "Spreads, Sauces & Treats",
      servingSizeGrams: Math.min(packGrams, 30),
      fullPackGrams: Math.max(1, packGrams),
      sugarPer100g: Math.max(0, sugarPer100g),
      isHealthTrap: false,
      ingredients: parsedIngredients.length > 0 ? parsedIngredients : ["No ingredients entered"],
      hotTake:
        sugarPer100g >= 25
          ? "More than 1/4th of this product by weight is straight sugar."
          : "Moderate sugar density—always check serving size vs what you actually eat.",
      betterSwap: "Whole fruit, roasted makhana, nuts, or plain unsweetened curd.",
    };
  }, [productName, sugarPer100g, packGrams, ingredientsRaw]);

  const parseOcrTextLocally = (text: string): boolean => {
    const sugarMatch = text.match(/(?:total\s*sugars?|added\s*sugars?|sugars?)\D{0,18}(\d+(?:\.\d+)?)\s*g/i);
    const weightMatch = text.match(/(?:net\s*(?:wt|weight|qty)|pack)\D{0,15}(\d+(?:\.\d+)?)\s*(?:g|ml)/i);
    const ingMatch = text.match(/ingredients\s*[:\-]\s*([^\n]{10,280})/i);

    let extractedValidSugar = false;
    if (sugarMatch) {
      const parsedSugar = parseFloat(sugarMatch[1]);
      if (Number.isFinite(parsedSugar) && parsedSugar >= 0 && parsedSugar <= 100) {
        setSugarPer100g(parsedSugar);
        extractedValidSugar = true;
      }
    }
    if (weightMatch) {
      const parsedWt = parseFloat(weightMatch[1]);
      if (Number.isFinite(parsedWt) && parsedWt >= 10 && parsedWt <= 1000) {
        setPackGrams(parsedWt);
      }
    }
    if (ingMatch) setIngredientsRaw(ingMatch[1]);
    return extractedValidSugar;
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanning(true);
    setScanStatus("Uploading label to AI decoder...");

    try {
      const form = new FormData();
      form.append("file", file);
      const resp = await fetch("/api/scan-label", { method: "POST", body: form });
      const json = await resp.json();

      if (json.ok && json.data) {
        const aiSugar = Number(json.data.sugarPer100g);
        const aiPack = Number(json.data.packGrams);
        if (Number.isFinite(aiSugar) && aiSugar >= 0 && aiSugar <= 100) {
          setProductName(json.data.productName || "Scanned Snack");
          setSugarPer100g(aiSugar);
          setPackGrams(
            Number.isFinite(aiPack) && aiPack >= 5 && aiPack <= 2000 ? aiPack : 100
          );
          if (json.data.ingredientsText) setIngredientsRaw(json.data.ingredientsText);
          setScanStatus("Decoded with Gemini Vision! Fine-tune sliders below if needed.");
          setScanning(false);
          return;
        }
      }

      setScanStatus("Running offline browser OCR (Tesseract.js)...");
      const Tesseract = (await import("tesseract.js")).default;
      const {
        data: { text },
      } = await Tesseract.recognize(file, "eng");
      const ok = parseOcrTextLocally(text);
      if (ok) {
        setScanStatus("Browser OCR complete! Verify & adjust extracted values below.");
      } else {
        setScanStatus("Glossy wrapper tripped the camera — slide to confirm");
      }
    } catch {
      setScanStatus("Glossy wrapper tripped the camera — slide to confirm");
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border-2 border-[#111111] bg-white p-5 shadow-[4px_4px_0px_#111111]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg border-2 border-[#111111] bg-[#C8FF00]">
              <SlidersHorizontal size={16} className="text-[#111111]" />
            </span>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#111111]">
                Scan Label / Custom Sugar Decoder
              </h2>
              <p className="text-xs text-[#555555]">
                Upload a nutrition label photo or slide to decode any snack in real time
              </p>
            </div>
          </div>

          <label className="px-3.5 py-2 rounded-lg border-2 border-[#111111] bg-[#FF66C4] text-[#111111] text-xs font-bold inline-flex items-center gap-1.5 shadow-[3px_3px_0px_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer">
            {scanning ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
            {scanning ? "Scanning..." : "Scan Label Photo"}
            <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} />
          </label>
        </div>

        {scanStatus && (
          <div className="mb-4 px-3 py-2 rounded-lg border-2 border-[#111111] bg-[#FAF7F0] font-mono text-xs font-bold text-[#111111]">
            {scanStatus}
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1" htmlFor="customName">
              Snack Name
            </label>
            <input
              id="customName"
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border-2 border-[#111111] bg-[#FAF7F0] text-sm font-bold"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1" htmlFor="customSugar">
              Sugar per 100g: <span className="text-[#FF3B30]">{sugarPer100g}g</span>
            </label>
            <input
              id="customSugar"
              type="range"
              min={0}
              max={95}
              step={0.5}
              value={sugarPer100g}
              onChange={(e) => setSugarPer100g(Number(e.target.value))}
              className="w-full accent-[#111111] cursor-pointer mt-2"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase mb-1" htmlFor="customWeight">
              Pack Weight: <span className="text-[#111111]">{packGrams}g</span>
            </label>
            <input
              id="customWeight"
              type="range"
              min={10}
              max={500}
              step={5}
              value={packGrams}
              onChange={(e) => setPackGrams(Number(e.target.value))}
              className="w-full accent-[#111111] cursor-pointer mt-2"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="block font-mono text-[11px] font-bold uppercase mb-1" htmlFor="customIng">
            Ingredients Text (Optional — exposes hidden aliases)
          </label>
          <textarea
            id="customIng"
            rows={2}
            value={ingredientsRaw}
            onChange={(e) => setIngredientsRaw(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border-2 border-[#111111] bg-[#FAF7F0] font-mono text-xs"
          />
        </div>
      </div>

      <TeaspoonVisualizer snack={customSnack} />
    </div>
  );
}
