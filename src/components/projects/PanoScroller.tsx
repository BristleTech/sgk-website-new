"use client";

/**
 * 360° PANORAMA STRIP: a wide photo inside a box you can drag (or scroll)
 * sideways to look around. Client Component: it follows the pointer.
 */

import Image from "next/image";
import { useRef } from "react";

export function PanoScroller({ src, caption }: { src: string; caption: string }) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);

  return (
    <div
      ref={box}
      tabIndex={0}
      aria-label={`${caption}. Drag or scroll sideways to look around.`}
      className="scrollbar-none h-full cursor-grab overflow-x-auto active:cursor-grabbing"
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse" || !box.current) return; // touch scrolls natively
        drag.current = { x: e.clientX, left: box.current.scrollLeft };
      }}
      onPointerMove={(e) => {
        if (drag.current && box.current) box.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
    >
      {/* 1920 × 360 strip shown at the box height, so it runs wider than the box. */}
      <Image src={src} alt="" width={1920} height={360} draggable={false} sizes="1200px" className="block h-full w-auto max-w-none select-none" />
    </div>
  );
}
