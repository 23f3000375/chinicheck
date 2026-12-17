import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TeaspoonSvg } from "@/components/SugarIcons";
import { VsBattle } from "@/components/VsBattle";

export default function ComparePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b-2 border-[#111111] bg-[#FAF7F0] py-3 px-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl border-2 border-[#111111] bg-[#C8FF00] shadow-[3px_3px_0px_#111111]">
              <TeaspoonSvg className="w-5 h-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-[#111111]">ChiniCheck</span>
          </Link>

          <Link
            href="/"
            className="px-3.5 py-2 rounded-xl border-2 border-[#111111] bg-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[3px_3px_0px_#111111]"
          >
            <ArrowLeft size={14} />
            Back to Decoder
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        <VsBattle />
      </main>
    </div>
  );
}
