"use client";

import React from "react";

export function AuspiciousCloudIcon({ className = "h-4 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 22"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M8 17.5H27.5C30.8 17.5 33.5 15.1 33.5 12C33.5 9.1 31.1 6.7 28 6.6C26.9 3.4 23.8 1.2 20.1 1.2C16.2 1.2 12.9 3.8 12.1 7.4C11.6 7.2 11 7.1 10.4 7.1C6.8 7.1 4 9.7 4 12.9C4 15.5 5.8 17.5 8 17.5Z"
        fill="#A5EDF5"
        fillOpacity="0.65"
      />
      <path
        d="M7.5 17.5H26.5C29.5 17.5 32 15.3 32 12.4C32 9.8 29.8 7.7 27.1 7.6C26 4.7 23.2 2.8 19.9 2.8C16.5 2.8 13.7 5.1 13 8.3C12.5 8.1 11.9 8 11.2 8C8 8 5.5 10.2 5.5 13C5.5 15.5 6.4 17.5 7.5 17.5Z"
        stroke="#009BB2"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 13.5C16.5 12 18.7 11.8 19.8 13C20.8 14.1 19.8 15.5 18.2 15.5"
        stroke="#006D82"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CloudSectionTitle({
  title,
  enLabel,
  rightSlot
}: {
  title: string;
  enLabel?: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <AuspiciousCloudIcon />
        <h2 className="font-serif text-[17px] font-bold tracking-wide text-fujing-text">
          {title}
        </h2>
        {enLabel && (
          <span className="font-inter text-[10px] font-semibold tracking-widest text-brand-dark/75">
            {enLabel}
          </span>
        )}
      </div>
      {rightSlot}
    </div>
  );
}

/**
 * Delicate white-line oriental mountain ridge + pavilion + cloud silhouette
 * matching the signature Light Cyan gradient cards in the UI references.
 */
export function PavilionLandscapeOverlay({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 170"
      fill="none"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      {/* Distant misty ridges */}
      <path
        d="M0 124C58 92 104 88 164 114C224 140 278 68 346 84C380 92 402 108 420 98V170H0V124Z"
        fill="#FFFFFF"
        fillOpacity="0.22"
      />
      <path
        d="M0 144C76 112 142 126 210 108C278 90 330 124 420 96V170H0V144Z"
        fill="#FFFFFF"
        fillOpacity="0.30"
      />
      {/* White mountain line strokes */}
      <path
        d="M0 132C64 98 118 96 176 120C234 144 292 78 360 96C386 103 406 112 420 106"
        stroke="#FFFFFF"
        strokeOpacity="0.65"
        strokeWidth="1.4"
      />
      <path
        d="M180 156C240 124 304 116 368 132C390 138 408 134 420 128"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
      {/* Delicate White Oriental Pavilion Silhouette */}
      <g stroke="#FFFFFF" strokeOpacity="0.82" strokeWidth="1.4" fill="none">
        <path d="M324 102L346 88L368 102" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M329 102H363" />
        <path d="M333 108L346 100L359 108" strokeLinecap="round" />
        <path d="M336 108V125M346 108V125M356 108V125" />
        <path d="M328 125H364" strokeLinecap="round" />
      </g>
      {/* Floating white auspicious clouds */}
      <path
        d="M270 36C278 28 294 28 302 35C310 31 322 33 326 40C334 41 335 49 326 50H266C258 49 260 38 270 36Z"
        fill="#FFFFFF"
        fillOpacity="0.45"
      />
      <path
        d="M34 150C44 140 64 140 74 149C84 144 98 147 104 156H24C16 155 22 151 34 150Z"
        fill="#FFFFFF"
        fillOpacity="0.5"
      />
    </svg>
  );
}
