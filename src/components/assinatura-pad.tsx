import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Eraser } from "lucide-react";
import { Button } from "@/components/ui/button";

export type AssinaturaPadHandle = { limpar: () => void; png: () => string | null; vazio: () => boolean };

/** Quadro para assinar com o dedo ou o mouse. Devolve a assinatura como PNG (data URL). */
export const AssinaturaPad = forwardRef<AssinaturaPadHandle, { onChange?: (temTraco: boolean) => void }>(function AssinaturaPad({ onChange }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const desenhando = useRef(false);
  const [tem, setTem] = useState(false);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    c.width = c.clientWidth * ratio;
    c.height = c.clientHeight * ratio;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0f172a";
  }, []);

  const ponto = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const limpar = () => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.restore();
    setTem(false);
    onChange?.(false);
  };
  useImperativeHandle(ref, () => ({
    limpar,
    vazio: () => !tem,
    png: () => (tem && canvas.current ? canvas.current.toDataURL("image/png") : null),
  }));

  return (
    <div className="space-y-2">
      <canvas
        ref={canvas}
        className="h-40 w-full touch-none rounded-md border-2 border-dashed border-slate-300 bg-white"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          desenhando.current = true;
          const ctx = canvas.current!.getContext("2d")!;
          const { x, y } = ponto(e);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 0.01, y + 0.01);
          ctx.stroke();
        }}
        onPointerMove={(e) => {
          if (!desenhando.current) return;
          const ctx = canvas.current!.getContext("2d")!;
          const { x, y } = ponto(e);
          ctx.lineTo(x, y);
          ctx.stroke();
          if (!tem) {
            setTem(true);
            onChange?.(true);
          }
        }}
        onPointerUp={() => {
          desenhando.current = false;
        }}
        onPointerCancel={() => {
          desenhando.current = false;
        }}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Assine com o dedo dentro do quadro.</span>
        <Button type="button" size="sm" variant="ghost" onClick={limpar}><Eraser className="mr-1 h-3.5 w-3.5" />Limpar</Button>
      </div>
    </div>
  );
});
