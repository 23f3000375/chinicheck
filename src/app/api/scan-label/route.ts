import { NextRequest, NextResponse } from "next/server";

interface ScanResult {
  productName: string;
  sugarPer100g: number;
  packGrams: number;
  ingredientsText: string;
}

const PROMPT = `You are an Indian packaged food nutrition label decoder.
Extract ONLY valid JSON with keys:
- "productName": string (short snack name or "Scanned Packaged Snack")
- "sugarPer100g": number (grams of total or added sugars per 100g/100ml; if given per serving, convert to per 100g; default 15 if unreadable)
- "packGrams": number (net weight in grams/ml; default 100 if unreadable)
- "ingredientsText": string (comma-separated ingredients list if visible, else "")
Return JSON only.`;

async function tryGemini(apiKey: string, base64Data: string, mimeType: string): Promise<ScanResult | null> {
  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: PROMPT }, { inlineData: { mimeType, data: base64Data } }],
          },
        ],
        generationConfig: { temperature: 0, responseMimeType: "application/json" },
      }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const txt = (json?.candidates?.[0]?.content?.parts || []).map((p: { text?: string }) => p.text || "").join("");
    const parsed = JSON.parse(txt);
    return {
      productName: String(parsed.productName || "Scanned Packaged Snack"),
      sugarPer100g: Math.max(0, Number(parsed.sugarPer100g) || 0),
      packGrams: Math.max(1, Number(parsed.packGrams) || 100),
      ingredientsText: String(parsed.ingredientsText || ""),
    };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ ok: false, fallback: "client_ocr", error: "No image file provided." }, { status: 400 });
    }

    const keys = [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_BACKUP].filter(
      (k): k is string => Boolean(k && k.trim())
    );
    if (keys.length === 0) {
      return NextResponse.json({ ok: false, fallback: "client_ocr" });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64Data = buffer.toString("base64");
    const mimeType = file.type || "image/jpeg";

    for (const key of keys) {
      const result = await tryGemini(key, base64Data, mimeType);
      if (result) {
        return NextResponse.json({ ok: true, provider: "gemini", data: result });
      }
    }

    return NextResponse.json({ ok: false, fallback: "client_ocr" });
  } catch {
    return NextResponse.json({ ok: false, fallback: "client_ocr" });
  }
}
