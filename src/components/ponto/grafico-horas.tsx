import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  LabelList,
} from "recharts";
import { minutosParaHoras } from "@/lib/ponto";
import {
  COR_CUMPRIDO,
  COR_EXTRAS,
  COR_FALTANDO,
  horasGrafico as h,
  saldoTexto,
  type FatiasHoras,
} from "@/lib/ponto-grafico";
import { cn } from "@/lib/utils";

type Fatia = { chave: string; nome: string; valor: number; cor: string };

/** Pizza das horas do mês: cumpridas, faltando e extras, com o saldo no meio. */
export function PizzaHoras({
  fatias,
  titulo,
  rodape,
  tamanho = 180,
}: {
  fatias: FatiasHoras;
  titulo?: string;
  rodape?: React.ReactNode;
  tamanho?: number;
}) {
  const dados: Fatia[] = [
    { chave: "cumprido", nome: "Horas cumpridas", valor: fatias.cumprido, cor: COR_CUMPRIDO },
    { chave: "faltando", nome: "Faltando (desconta)", valor: fatias.faltando, cor: COR_FALTANDO },
    { chave: "extras", nome: "Horas extras (sobrando)", valor: fatias.extras, cor: COR_EXTRAS },
  ];
  const visiveis = dados.filter((d) => d.valor > 0);
  const vazio = !visiveis.length;
  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center">
      <div className="relative shrink-0" style={{ width: tamanho, height: tamanho }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={vazio ? [{ nome: "Sem horas", valor: 1, cor: COR_CUMPRIDO }] : visiveis}
              dataKey="valor"
              nameKey="nome"
              innerRadius="58%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              stroke="#ffffff"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {(vazio ? [{ cor: COR_CUMPRIDO }] : visiveis).map((d, i) => (
                <Cell key={i} fill={d.cor} />
              ))}
            </Pie>
            {!vazio && (
              <Tooltip
                formatter={(v: number, nome: string) => [minutosParaHoras(v), nome]}
                contentStyle={{ borderRadius: 8, fontSize: 12 }}
              />
            )}
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-semibold uppercase text-slate-500">
            {titulo ?? "Saldo do mês"}
          </span>
          <span
            className={cn(
              "text-xl font-black tabular-nums",
              fatias.saldo > 0
                ? "text-blue-700"
                : fatias.saldo < 0
                  ? "text-rose-700"
                  : "text-slate-600",
            )}
          >
            {saldoTexto(fatias.saldo)}
          </span>
        </div>
      </div>
      <div className="w-full min-w-0 space-y-1.5 text-sm">
        {dados.map((d) => (
          <div key={d.chave} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-slate-700">
              <span
                className="h-3 w-3 shrink-0 rounded-sm border border-slate-300"
                style={{ background: d.cor }}
              />
              {d.nome}
            </span>
            <span className="font-bold tabular-nums text-slate-900">{h(d.valor)}</span>
          </div>
        ))}
        {fatias.compensado > 0 && (
          <p className="text-xs text-slate-500">
            {h(fatias.compensado)} de atraso já compensados (ficou depois do horário).
          </p>
        )}
        {rodape}
      </div>
    </div>
  );
}

/** Rótulo do saldo na ponta da barra: à direita das positivas, à esquerda das negativas. */
function RotuloBarra(props: {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  height?: number | string;
  value?: number | string;
}) {
  const x = Number(props.x ?? 0);
  const w = Number(props.width ?? 0);
  const y = Number(props.y ?? 0) + Number(props.height ?? 0) / 2;
  const texto = String(props.value ?? "");
  const negativo = texto.startsWith("−");
  const esquerda = Math.min(x, x + w);
  const direita = Math.max(x, x + w);
  // Barra comprida: o rótulo vai dentro da barra, na ponta, em branco.
  const dentro = Math.abs(w) > 64;
  const px = negativo ? (dentro ? esquerda + 6 : esquerda - 6) : dentro ? direita - 6 : direita + 6;
  const ancora = negativo === dentro ? "start" : "end";
  return (
    <text
      x={px}
      y={y}
      dy="0.35em"
      textAnchor={ancora}
      fontSize={11}
      fontWeight={700}
      fill={dentro ? "#ffffff" : "#0f172a"}
    >
      {texto}
    </text>
  );
}

export type BarraPessoa = { id: string; nome: string; saldo: number };

/** Saldo do mês por pessoa, em barras para os dois lados (como o gráfico do Pontomais). */
export function BarrasSaldo({
  pessoas,
  onSelecionar,
}: {
  pessoas: BarraPessoa[];
  onSelecionar?: (id: string) => void;
}) {
  const dados = [...pessoas]
    .sort((a, b) => a.saldo - b.saldo)
    .map((p) => ({ ...p, horas: p.saldo / 60, rotulo: saldoTexto(p.saldo) }));
  if (!dados.length) return null;
  const total = pessoas.reduce((s, p) => s + p.saldo, 0);
  const max = Math.max(...pessoas.map((p) => p.saldo));
  const min = Math.min(...pessoas.map((p) => p.saldo));
  // Folga de 35% nas pontas para o rótulo caber fora da barra.
  const limite = Math.max(1, Math.ceil((Math.max(Math.abs(max), Math.abs(min)) * 1.35) / 60));
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-center">
        <div>
          <p
            className={cn(
              "text-xl font-black tabular-nums",
              total > 0 ? "text-blue-700" : total < 0 ? "text-rose-700" : "text-slate-600",
            )}
          >
            {saldoTexto(total)}
          </p>
          <p className="text-[11px] text-slate-500">Total da equipe</p>
        </div>
        <div>
          <p className="text-base font-bold tabular-nums text-slate-800">{saldoTexto(max)}</p>
          <p className="text-[11px] text-slate-500">Maior</p>
        </div>
        <div>
          <p className="text-base font-bold tabular-nums text-slate-800">{saldoTexto(min)}</p>
          <p className="text-[11px] text-slate-500">Menor</p>
        </div>
      </div>
      <div style={{ height: Math.max(120, dados.length * 34 + 30) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={dados}
            layout="vertical"
            margin={{ top: 4, right: 16, bottom: 4, left: 4 }}
          >
            <XAxis
              type="number"
              domain={[-limite, limite]}
              ticks={[-limite, 0, limite]}
              tickFormatter={(v: number) => `${v}h`}
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="nome"
              width={104}
              tickFormatter={(n: string) => (n.length > 16 ? `${n.slice(0, 15)}…` : n)}
              tick={{ fontSize: 12, fill: "#334155" }}
              axisLine={false}
              tickLine={false}
            />
            <ReferenceLine x={0} stroke="#94a3b8" />
            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              formatter={(_v: number, _n: string, item: { payload?: { rotulo?: string } }) => [
                item.payload?.rotulo ?? "",
                "Saldo do mês",
              ]}
              contentStyle={{ borderRadius: 8, fontSize: 12 }}
            />
            <Bar
              dataKey="horas"
              radius={4}
              maxBarSize={20}
              isAnimationActive={false}
              onClick={(d: { id?: string }) => d.id && onSelecionar?.(d.id)}
              className={onSelecionar ? "cursor-pointer" : undefined}
            >
              {dados.map((d) => (
                <Cell key={d.id} fill={d.saldo >= 0 ? COR_EXTRAS : COR_FALTANDO} />
              ))}
              <LabelList dataKey="rotulo" content={RotuloBarra} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
