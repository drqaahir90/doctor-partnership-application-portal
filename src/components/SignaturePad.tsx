import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";

export interface SignaturePadHandle {
  clear: () => void;
  isEmpty: () => boolean;
  toDataURL: () => string;
}

interface Props {
  height?: number;
  onChange?: (dataUrl: string, empty: boolean) => void;
}

export const SignaturePad = forwardRef<SignaturePadHandle, Props>(
  function SignaturePad({ height = 180, onChange }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const drawing = useRef(false);
    const empty = useRef(true);
    const last = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const resize = () => {
        const ratio = window.devicePixelRatio || 1;
        const w = canvas.clientWidth;
        const h = height;
        canvas.width = w * ratio;
        canvas.height = h * ratio;
        const ctx = canvas.getContext("2d")!;
        ctx.scale(ratio, ratio);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = "#0b2545";
      };
      resize();
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }, [height]);

    function pos(e: PointerEvent | React.PointerEvent) {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      return {
        x: (e as PointerEvent).clientX - rect.left,
        y: (e as PointerEvent).clientY - rect.top,
      };
    }

    function start(e: React.PointerEvent) {
      e.preventDefault();
      drawing.current = true;
      last.current = pos(e);
      (e.target as Element).setPointerCapture(e.pointerId);
    }
    function move(e: React.PointerEvent) {
      if (!drawing.current) return;
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;
      const p = pos(e);
      ctx.beginPath();
      if (last.current) ctx.moveTo(last.current.x, last.current.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last.current = p;
      empty.current = false;
    }
    function end() {
      if (drawing.current) {
        drawing.current = false;
        last.current = null;
        if (onChange && canvasRef.current) {
          onChange(canvasRef.current.toDataURL("image/png"), empty.current);
        }
      }
    }

    useImperativeHandle(ref, () => ({
      clear() {
        const canvas = canvasRef.current!;
        const ctx = canvas.getContext("2d")!;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        empty.current = true;
        if (onChange) onChange("", true);
      },
      isEmpty() {
        return empty.current;
      },
      toDataURL() {
        return canvasRef.current ? canvasRef.current.toDataURL("image/png") : "";
      },
    }));

    return (
      <canvas
        ref={canvasRef}
        className="sig-canvas"
        style={{ height }}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerLeave={end}
        onPointerCancel={end}
      />
    );
  }
);
