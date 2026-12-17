"use client";

import React from "react";

export function TeaspoonSvg({ className = "w-7 h-7", fill = "#FFFFFF" }: { className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <ellipse cx="12" cy="11" rx="8.5" ry="5.5" fill={fill} stroke="#111111" strokeWidth="2.2" />
      <path
        d="M19.5 13.5L32.5 26.5C33.5 27.5 33.5 29.2 32.5 30.2C31.5 31.2 29.8 31.2 28.8 30.2L15.8 17.2"
        fill="#E5E0D5"
        stroke="#111111"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse cx="12" cy="10.8" rx="4.8" ry="2.6" fill="#FAF7F0" stroke="#111111" strokeWidth="1.4" />
    </svg>
  );
}

export function SugarCubeSvg({ className = "w-6 h-6", fill = "#FFFFFF" }: { className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <polygon points="16,3 28,9.5 16,16 4,9.5" fill={fill} stroke="#111111" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="4,9.5 16,16 16,29 4,22.5" fill="#F1ECE1" stroke="#111111" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="28,9.5 16,16 16,29 28,22.5" fill="#E3DDD0" stroke="#111111" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
