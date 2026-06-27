import { useRef, useState, useEffect, useCallback } from "react";
import { BotMessageSquare, X, Minus, GripHorizontal } from "lucide-react";
import { AgentPanel } from "@/components/agent-panel";

const MIN_W = 280;
const MIN_H = 320;
const DEFAULT_W = 380;
const DEFAULT_H = 560;

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function defaultPos(w: number, h: number) {
  const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  return {
    x: clamp(vw - w - 24, 0, vw - w),
    y: clamp(vh - h - 24, 0, vh - h),
  };
}

interface FloatingAgentProps {
  open: boolean;
  onClose: () => void;
}

export function FloatingAgent({ open, onClose }: FloatingAgentProps) {
  const [size, setSize] = useState({ w: DEFAULT_W, h: DEFAULT_H });
  const [pos, setPos] = useState(() => defaultPos(DEFAULT_W, DEFAULT_H));
  const [minimised, setMinimised] = useState(false);

  const dragState = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const resizeState = useRef<{
    startX: number; startY: number;
    origW: number; origH: number;
    origX: number; origY: number;
    dir: string;
  } | null>(null);
  const sizeRef = useRef(size);
  const posRef = useRef(pos);
  sizeRef.current = size;
  posRef.current = pos;
  const frameRef = useRef<number | null>(null);

  const onDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragState.current = {
      startX: e.clientX, startY: e.clientY,
      origX: posRef.current.x, origY: posRef.current.y,
    };
  }, []);

  const onResizeStart = useCallback((e: React.MouseEvent, dir: string) => {
    e.preventDefault();
    e.stopPropagation();
    resizeState.current = {
      startX: e.clientX, startY: e.clientY,
      origW: sizeRef.current.w, origH: sizeRef.current.h,
      origX: posRef.current.x, origY: posRef.current.y,
      dir,
    };
  }, []);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!dragState.current && !resizeState.current) return;
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        if (dragState.current) {
          const dx = e.clientX - dragState.current.startX;
          const dy = e.clientY - dragState.current.startY;
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          setPos({
            x: clamp(dragState.current.origX + dx, 0, vw - sizeRef.current.w),
            y: clamp(dragState.current.origY + dy, 0, vh - 40),
          });
        }

        if (resizeState.current) {
          const { startX, startY, origW, origH, origX, origY, dir } = resizeState.current;
          const dx = e.clientX - startX;
          const dy = e.clientY - startY;
          const vw = window.innerWidth;
          const vh = window.innerHeight;

          let newW = origW;
          let newH = origH;
          let newX = origX;
          let newY = origY;

          if (dir.includes("e")) newW = clamp(origW + dx, MIN_W, vw - origX);
          if (dir.includes("s")) newH = clamp(origH + dy, MIN_H, vh - origY);
          if (dir.includes("w")) {
            newW = clamp(origW - dx, MIN_W, origX + origW);
            newX = origX + origW - newW;
          }
          if (dir.includes("n")) {
            newH = clamp(origH - dy, MIN_H, origY + origH);
            newY = origY + origH - newH;
          }

          setSize({ w: newW, h: newH });
          setPos({ x: newX, y: newY });
        }
      });
    };

    const onMouseUp = () => {
      dragState.current = null;
      resizeState.current = null;
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed z-50 flex flex-col rounded-xl border bg-background shadow-2xl overflow-hidden"
      style={{
        left: pos.x,
        top: pos.y,
        width: size.w,
        height: minimised ? 40 : size.h,
      }}
    >
      {/* Title bar — drag handle */}
      <div
        onMouseDown={onDragStart}
        className="flex items-center gap-2 px-3 h-10 shrink-0 bg-primary text-primary-foreground cursor-grab active:cursor-grabbing select-none rounded-t-xl"
      >
        <BotMessageSquare className="h-4 w-4 shrink-0" />
        <span className="text-sm font-medium flex-1">PayFlow Assistant</span>
        <GripHorizontal className="h-4 w-4 opacity-40" />
        <button
          onMouseDown={(e) => e.stopPropagation()}
          onClick={() => setMinimised((m) => !m)}
          className="p-0.5 rounded hover:bg-white/20 transition-colors"
          aria-label={minimised ? "Expand" : "Minimise"}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button
          onMouseDown={(e) => e.stopPropagation()}
          onClick={onClose}
          className="p-0.5 rounded hover:bg-white/20 transition-colors"
          aria-label="Close"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* iframe content */}
      {!minimised && (
        <div className="flex-1 overflow-hidden">
          <AgentPanel />
        </div>
      )}

      {/* Resize handles — only when not minimised */}
      {!minimised && (
        <>
          <div onMouseDown={(e) => onResizeStart(e, "e")}  className="absolute right-0 top-10 bottom-3 w-1.5 cursor-ew-resize" />
          <div onMouseDown={(e) => onResizeStart(e, "w")}  className="absolute left-0  top-10 bottom-3 w-1.5 cursor-ew-resize" />
          <div onMouseDown={(e) => onResizeStart(e, "s")}  className="absolute bottom-0 left-3 right-3 h-1.5 cursor-ns-resize" />
          <div onMouseDown={(e) => onResizeStart(e, "se")} className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize" />
          <div onMouseDown={(e) => onResizeStart(e, "sw")} className="absolute bottom-0 left-0  w-4 h-4 cursor-sw-resize" />
          <div onMouseDown={(e) => onResizeStart(e, "ne")} className="absolute top-10  right-0 w-4 h-4 cursor-ne-resize" />
          <div onMouseDown={(e) => onResizeStart(e, "nw")} className="absolute top-10  left-0  w-4 h-4 cursor-nw-resize" />
        </>
      )}
    </div>
  );
}
