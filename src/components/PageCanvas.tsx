import React, { useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ImageOff } from "lucide-react";
import { Edition, MagazinePage, PageBlock } from "../types/magazine";
import { getPaperDimensionsMm } from "../utils/pdfExport";

interface PageCanvasProps {
  page: MagazinePage;
  edition: Edition;
  scale?: number;
  interactive?: boolean;
  selectedBlockId?: string | null;
  showGuides?: boolean;
  showGrid?: boolean;
  snapToGrid?: boolean;
  onSelectBlock?: (blockId: string) => void;
  onMoveBlock?: (blockId: string, x: number, y: number) => void;
  onResizeBlock?: (blockId: string, w: number, h: number) => void;
  canvasRef?: (el: HTMLDivElement | null) => void;
}

const SafeImg: React.FC<{ src?: string; alt: string; className?: string }> = ({
  src,
  alt,
  className = "",
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full bg-slate-100 border border-slate-200 flex flex-col items-center justify-center p-2 text-slate-400">
        <ImageOff className="w-5 h-5 mb-1" />
        <span className="text-[10px] text-center truncate max-w-full">{alt || "Slot Foto"}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};

export const PageCanvas: React.FC<PageCanvasProps> = ({
  page,
  edition,
  scale = 1,
  interactive = false,
  selectedBlockId,
  showGuides = false,
  showGrid = false,
  snapToGrid = false,
  onSelectBlock,
  onMoveBlock,
  onResizeBlock,
  canvasRef,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{
    mode: "move" | "resize";
    blockId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const dimsMm = getPaperDimensionsMm(edition);
  // Base pixel ratio ~ 3.1px per mm (A4 = 651 x 921 logical px before CSS scale)
  const baseWidth = Math.round(dimsMm.width * 3.1);
  const baseHeight = Math.round(dimsMm.height * 3.1);

  const snapValue = (val: number) =>
    snapToGrid ? Math.round(val / 2.5) * 2.5 : Math.round(val * 10) / 10;

  const handlePointerDown = (e: React.PointerEvent, block: PageBlock, mode: "move" | "resize" = "move") => {
    if (!interactive) return;
    e.stopPropagation();
    onSelectBlock?.(block.id);
    if (mode === "move" && !onMoveBlock) return;
    if (mode === "resize" && !onResizeBlock) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragState.current = {
      mode,
      blockId: block.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: block.x,
      origY: block.y,
      origW: block.w,
      origH: block.h,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const dxPct = ((e.clientX - dragState.current.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - dragState.current.startY) / rect.height) * 100;
    if (dragState.current.mode === "move" && onMoveBlock) {
      const nextX = Math.max(0, Math.min(95, snapValue(dragState.current.origX + dxPct)));
      const nextY = Math.max(0, Math.min(95, snapValue(dragState.current.origY + dyPct)));
      onMoveBlock(dragState.current.blockId, nextX, nextY);
    } else if (dragState.current.mode === "resize" && onResizeBlock) {
      const nextW = Math.max(5, Math.min(100 - dragState.current.origX, snapValue(dragState.current.origW + dxPct)));
      const nextH = Math.max(4, Math.min(100 - dragState.current.origY, snapValue(dragState.current.origH + dyPct)));
      onResizeBlock(dragState.current.blockId, nextW, nextH);
    }
  };

  const handlePointerUp = () => {
    dragState.current = null;
  };

  const isBW = edition.colorMode === "bw";
  const marginPctX = ((edition.marginMm ?? 15) / dimsMm.width) * 100;
  const marginPctY = ((edition.marginMm ?? 15) / dimsMm.height) * 100;
  const bleedPct = ((edition.bleedMm ?? 3) / dimsMm.width) * 100;

  return (
    <div
      style={{
        width: `${Math.round(baseWidth * scale)}px`,
        height: `${Math.round(baseHeight * scale)}px`,
      }}
      className="relative shrink-0"
    >
      <div
        ref={(el) => {
          containerRef.current = el;
          canvasRef?.(el);
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{
          width: `${baseWidth}px`,
          height: `${baseHeight}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          backgroundColor: page.backgroundColor || "#FFFFFF",
          filter: isBW ? "grayscale(100%)" : undefined,
        }}
        className="relative overflow-hidden border border-slate-300 shadow-sm select-none"
      >
        {/* Optional DTP Column & Baseline Grid Overlay */}
        {showGrid && (
          <div
            className="absolute inset-0 pointer-events-none z-35 opacity-35"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(14, 165, 233, 0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(14, 165, 233, 0.22) 1px, transparent 1px)",
              backgroundSize: "8.3333% 24px",
            }}
          />
        )}

        {/* Optional Header Strip */}
        {edition.showHeaderFooter !== false &&
          page.layoutType !== "cover-front" &&
          page.layoutType !== "cover-back" && (
            <div
              className="absolute top-3 left-7 right-7 flex items-center justify-between text-[10px] text-slate-400 border-b border-slate-200/80 pb-1.5 z-10 pointer-events-none"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              <span className="truncate max-w-[70%]">{page.headerText || edition.magazineName}</span>
              <span className="font-mono tabular-nums">HAL {String(page.pageNumber).padStart(2, "0")}</span>
            </div>
          )}

        {/* Blocks */}
        {page.blocks.map((block) => {
          const isSelected = interactive && selectedBlockId === block.id;
          const fontFamilyStyle =
            block.fontFamily === "display"
              ? "var(--font-display)"
              : block.fontFamily === "mono"
                ? "var(--font-mono)"
                : "var(--font-sans)";

          return (
            <div
              key={block.id}
              onPointerDown={(e) => handlePointerDown(e, block, "move")}
              style={{
                left: `${block.x}%`,
                top: `${block.y}%`,
                width: `${block.w}%`,
                height: `${block.h}%`,
                fontFamily: fontFamilyStyle,
              }}
              className={`absolute ${
                interactive ? "cursor-move" : ""
              } ${
                isSelected
                  ? "ring-2 ring-sky-600 ring-offset-1 z-30"
                  : interactive
                    ? "hover:ring-1 hover:ring-slate-400/70 z-20"
                    : "z-10"
              }`}
            >
              {isSelected && onResizeBlock && (
                <div
                  onPointerDown={(e) => handlePointerDown(e, block, "resize")}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  title="Seret untuk mengubah ukuran elemen"
                  className="absolute -right-1.5 -bottom-1.5 w-3.5 h-3.5 bg-sky-600 border-2 border-white rounded-xs shadow cursor-nwse-resize z-40"
                />
              )}
              {block.type === "ornament" && (
                <div
                  className="w-full h-full"
                  style={{
                    backgroundColor: block.bgColor || page.accentColor || "#1E40AF",
                    borderRadius: block.shapeStyle === "circle-frame" ? "9999px" : "2px",
                  }}
                />
              )}

              {block.type === "heading" && (
                <div
                  className="w-full h-full overflow-hidden font-semibold leading-tight"
                  style={{
                    color: block.color || "#0F172A",
                    fontSize: `${block.fontSize || 22}px`,
                    textAlign: block.align || "left",
                  }}
                >
                  {block.content}
                </div>
              )}

              {block.type === "subheading" && (
                <div
                  className="w-full h-full overflow-hidden font-semibold tracking-wider uppercase"
                  style={{
                    color: block.color || page.accentColor || "#1E40AF",
                    fontSize: `${block.fontSize || 11}px`,
                    textAlign: block.align || "left",
                  }}
                >
                  {block.content}
                </div>
              )}

              {block.type === "text" && (
                <div
                  className="w-full h-full overflow-hidden leading-relaxed whitespace-pre-line"
                  style={{
                    color: block.color || "#1E293B",
                    fontSize: `${block.fontSize || 11}px`,
                    textAlign: block.align || "left",
                    columnCount: block.columns || 1,
                    columnGap: "18px",
                  }}
                >
                  {block.content}
                </div>
              )}

              {block.type === "quote" && (
                <div
                  className="w-full h-full p-3.5 border border-slate-200 flex items-center overflow-hidden italic leading-relaxed whitespace-pre-line"
                  style={{
                    color: block.color || "#0F172A",
                    backgroundColor: block.bgColor || "#F8FAFC",
                    fontSize: `${block.fontSize || 12}px`,
                    textAlign: block.align || "left",
                  }}
                >
                  {block.content}
                </div>
              )}

              {block.type === "fact-box" && (
                <div
                  className="w-full h-full p-3.5 border border-slate-200 rounded-md overflow-hidden leading-relaxed whitespace-pre-line"
                  style={{
                    color: block.color || "#0F172A",
                    backgroundColor: block.bgColor || "#F1F5F9",
                    fontSize: `${block.fontSize || 10}px`,
                    textAlign: block.align || "left",
                  }}
                >
                  {block.content}
                </div>
              )}

              {block.type === "toc-list" && (
                <div className="w-full h-full overflow-hidden space-y-1.5">
                  {block.content.split("\n").map((line, idx) => {
                    const parts = line.split("|");
                    const num = parts[0]?.trim();
                    const title = parts[1]?.trim() || line;
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between border-b border-slate-200 pb-1 text-[11px]"
                        style={{ color: block.color || "#1E293B" }}
                      >
                        <span className="font-medium truncate pr-2">{title}</span>
                        {parts.length > 1 && (
                          <span className="font-mono tabular-nums text-slate-500 shrink-0">
                            {num}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {block.type === "image" && (
                <div className="w-full h-full flex flex-col">
                  <div className="flex-1 min-h-0 overflow-hidden rounded-sm">
                    <SafeImg src={block.imageUrl} alt={block.caption || "Foto Majalah"} />
                  </div>
                  {block.caption && (
                    <p className="text-[9px] text-slate-500 italic mt-1 truncate shrink-0">
                      {block.caption}
                    </p>
                  )}
                </div>
              )}

              {block.type === "qr-block" && (
                <div
                  className="w-full h-full p-2.5 rounded-md flex flex-col items-center justify-center text-center"
                  style={{ backgroundColor: block.bgColor || "#FFFFFF" }}
                >
                  <QRCodeSVG
                    value={block.content || "https://sekolah.edu"}
                    size={86}
                    level="M"
                  />
                  {block.caption && (
                    <p className="text-[9px] font-medium text-slate-800 mt-1.5 leading-tight">
                      {block.caption}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Footer & Auto Page Number */}
        {edition.showHeaderFooter !== false &&
          page.layoutType !== "cover-front" &&
          page.layoutType !== "cover-back" && (
            <div
              className="absolute bottom-3 left-7 right-7 flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-200/80 pt-1.5 z-10 pointer-events-none"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              <span className="truncate max-w-[75%]">
                {page.footerText || edition.schoolName}
              </span>
              {page.showPageNumber !== false && (
                <span className="font-mono tabular-nums font-semibold text-slate-600">
                  {page.pageNumber}
                </span>
              )}
            </div>
          )}

        {/* Print Bleed & Safe Area Visual Guides */}
        {showGuides && (
          <>
            <div
              className="absolute inset-0 border border-dashed border-rose-400/70 pointer-events-none z-40"
              style={{ margin: `${bleedPct}%` }}
              title="Batas Bleed Cetak"
            />
            <div
              className="absolute inset-0 border border-dashed border-sky-500/70 pointer-events-none z-40"
              style={{ top: `${marginPctY}%`, bottom: `${marginPctY}%`, left: `${marginPctX}%`, right: `${marginPctX}%` }}
              title="Area Aman Margin"
            />
          </>
        )}
      </div>
    </div>
  );
};
