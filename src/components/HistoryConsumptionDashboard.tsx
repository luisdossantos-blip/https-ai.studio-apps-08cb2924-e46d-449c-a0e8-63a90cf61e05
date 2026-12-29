import React, { useMemo, useState } from 'react';
import { GasOrder } from '../types/gas';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend
} from 'recharts';
import {
  Flame,
  TrendingUp,
  TrendingDown,
  Wallet,
  BarChart3,
  Activity,
  PackageCheck
} from 'lucide-react';

interface HistoryConsumptionDashboardProps {
  orders: GasOrder[];
}

interface MonthlyConsumptionPoint {
  key: string;
  monthShort: string;
  monthFull: string;
  kgConsumed: number;
  gasSpendKz: number;
  deliveryAndAccessoriesKz: number;
  totalSpentKz: number;
  ordersCount: number;
}

const BASELINE_HISTORICAL_MONTHS: MonthlyConsumptionPoint[] = [
  {
    key: '2026-05',
    monthShort: 'Mai',
    monthFull: 'Maio 2026',
    kgConsumed: 18,
    gasSpendKz: 4300,
    deliveryAndAccessoriesKz: 1000,
    totalSpentKz: 5300,
    ordersCount: 2
  },
  {
    key: '2026-06',
    monthShort: 'Jun',
    monthFull: 'Junho 2026',
    kgConsumed: 12,
    gasSpendKz: 2800,
    deliveryAndAccessoriesKz: 1000,
    totalSpentKz: 3800,
    ordersCount: 1
  },
  {
    key: '2026-07',
    monthShort: 'Jul',
    monthFull: 'Julho 2026',
    kgConsumed: 24,
    gasSpendKz: 5800,
    deliveryAndAccessoriesKz: 1200,
    totalSpentKz: 7000,
    ordersCount: 2
  },
  {
    key: '2026-08',
    monthShort: 'Ago',
    monthFull: 'Agosto 2026',
    kgConsumed: 18,
    gasSpendKz: 4500,
    deliveryAndAccessoriesKz: 2500,
    totalSpentKz: 7000,
    ordersCount: 2
  }
];

function resolveOrderMonthKey(createdAt: string): { key: string; monthShort: string; monthFull: string } {
  const lower = createdAt.toLowerCase();
  if (lower.includes('setembro') || lower.includes('set')) {
    return { key: '2026-09', monthShort: 'Set', monthFull: 'Setembro 2026' };
  }
  if (lower.includes('outubro') || lower.includes('out')) {
    return { key: '2026-10', monthShort: 'Out', monthFull: 'Outubro 2026' };
  }
  if (lower.includes('agosto') || lower.includes('ago')) {
    return { key: '2026-08', monthShort: 'Ago', monthFull: 'Agosto 2026' };
  }
  return { key: '2026-11', monthShort: 'Nov', monthFull: 'Novembro 2026' };
}

export const HistoryConsumptionDashboard: React.FC<HistoryConsumptionDashboardProps> = ({
  orders
}) => {
  const [periodFilter, setPeriodFilter] = useState<'3m' | '6m' | 'all'>('all');
  const [chartView, setChartView] = useState<'split' | 'combined'>('split');

  const monthlyData = useMemo(() => {
    const map = new Map<string, MonthlyConsumptionPoint>();

    for (const base of BASELINE_HISTORICAL_MONTHS) {
      map.set(base.key, { ...base });
    }

    // Ensure Sep, Oct, Nov buckets exist in chronological order
    const recentBuckets: Array<{ key: string; monthShort: string; monthFull: string }> = [
      { key: '2026-09', monthShort: 'Set', monthFull: 'Setembro 2026' },
      { key: '2026-10', monthShort: 'Out', monthFull: 'Outubro 2026' },
      { key: '2026-11', monthShort: 'Nov', monthFull: 'Novembro 2026' }
    ];
    for (const bucket of recentBuckets) {
      if (!map.has(bucket.key)) {
        map.set(bucket.key, {
          key: bucket.key,
          monthShort: bucket.monthShort,
          monthFull: bucket.monthFull,
          kgConsumed: 0,
          gasSpendKz: 0,
          deliveryAndAccessoriesKz: 0,
          totalSpentKz: 0,
          ordersCount: 0
        });
      }
    }

    for (const order of orders) {
      if (order.status === 'cancelled') continue;
      const bucket = resolveOrderMonthKey(order.createdAt);
      const existing = map.get(bucket.key) ?? {
        key: bucket.key,
        monthShort: bucket.monthShort,
        monthFull: bucket.monthFull,
        kgConsumed: 0,
        gasSpendKz: 0,
        deliveryAndAccessoriesKz: 0,
        totalSpentKz: 0,
        ordersCount: 0
      };

      const orderKg = order.items.reduce(
        (sum, item) => sum + item.product.weightKg * item.quantity,
        0
      );
      const orderGasSpend = order.items.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
      );
      const extrasSpend = Math.max(0, order.totalAmount - orderGasSpend);

      existing.kgConsumed += orderKg;
      existing.gasSpendKz += orderGasSpend;
      existing.deliveryAndAccessoriesKz += extrasSpend;
      existing.totalSpentKz += order.totalAmount;
      existing.ordersCount += 1;

      map.set(bucket.key, existing);
    }

    const sorted = Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
    if (periodFilter === '3m') return sorted.slice(-3);
    if (periodFilter === '6m') return sorted.slice(-6);
    return sorted;
  }, [orders, periodFilter]);

  const metrics = useMemo(() => {
    const totalKg = monthlyData.reduce((acc, m) => acc + m.kgConsumed, 0);
    const totalSpentKz = monthlyData.reduce((acc, m) => acc + m.totalSpentKz, 0);
    const totalOrders = monthlyData.reduce((acc, m) => acc + m.ordersCount, 0);
    const avgMonthlyKg = monthlyData.length > 0 ? totalKg / monthlyData.length : 0;
    const avgCostPerKg = totalKg > 0 ? Math.round(totalSpentKz / totalKg) : 0;

    const latest = monthlyData[monthlyData.length - 1];
    const previous = monthlyData[monthlyData.length - 2];
    const kgDeltaPct =
      latest && previous && previous.kgConsumed > 0
        ? Math.round(((latest.kgConsumed - previous.kgConsumed) / previous.kgConsumed) * 100)
        : 0;

    const peakMonth = monthlyData.reduce(
      (best, cur) => (cur.kgConsumed > best.kgConsumed ? cur : best),
      monthlyData[0] || { monthFull: '-', kgConsumed: 0 }
    );

    return {
      totalKg,
      totalSpentKz,
      totalOrders,
      avgMonthlyKg: Number(avgMonthlyKg.toFixed(1)),
      avgCostPerKg,
      kgDeltaPct,
      peakMonth
    };
  }, [monthlyData]);

  return (
    <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[11px] font-bold mb-1.5">
            <Activity className="w-3.5 h-3.5" />
            <span>Painel Analítico de Consumo Doméstico</span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            Dashboard de Consumo Mensal (Kg) & Gastos (Kz)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Acompanhe a evolução do seu consumo em quilogramas e o total investido ao longo dos meses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Period Filter */}
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs">
            {(
              [
                { id: '3m', label: '3 Meses' },
                { id: '6m', label: '6 Meses' },
                { id: 'all', label: 'Todo Período' }
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriodFilter(opt.id)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  periodFilter === opt.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Chart Layout Switcher */}
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs">
            <button
              type="button"
              onClick={() => setChartView('split')}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                chartView === 'split'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Separados</span>
            </button>
            <button
              type="button"
              onClick={() => setChartView('combined')}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                chartView === 'combined'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Tendência Combinada</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-200/70 dark:border-amber-800/50">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Consumo Total
            </span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-mono">
            {metrics.totalKg} <span className="text-sm font-bold text-amber-600 dark:text-amber-400">Kg</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Média: <strong>{metrics.avgMonthlyKg} Kg/mês</strong>
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-200/70 dark:border-emerald-800/50">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Total Gasto
            </span>
            <Wallet className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-mono">
            {metrics.totalSpentKz.toLocaleString('pt-AO')}{' '}
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Kz</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Custo médio: <strong>{metrics.avgCostPerKg.toLocaleString('pt-AO')} Kz/Kg</strong>
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Tendência Mensal
            </span>
            {metrics.kgDeltaPct <= 0 ? (
              <TrendingDown className="w-4 h-4 text-emerald-500" />
            ) : (
              <TrendingUp className="w-4 h-4 text-orange-500" />
            )}
          </div>
          <div
            className={`text-2xl font-black mt-1 font-mono ${
              metrics.kgDeltaPct <= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-orange-600 dark:text-orange-400'
            }`}
          >
            {metrics.kgDeltaPct > 0 ? `+${metrics.kgDeltaPct}%` : `${metrics.kgDeltaPct}%`}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Em relação ao mês anterior
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Pico de Consumo
            </span>
            <PackageCheck className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-lg font-black text-slate-900 dark:text-white mt-1.5 truncate">
            {metrics.peakMonth.monthFull}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {metrics.peakMonth.kgConsumed} Kg • {metrics.totalOrders} pedidos no período
          </p>
        </div>
      </div>

      {/* Recharts Visualizations */}
      {chartView === 'split' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Monthly Gas Consumption (Kg) */}
          <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  Consumo Mensal de Gás (Kg)
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Peso total das botijas consumidas vs. média mensal ({metrics.avgMonthlyKg} Kg)
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[11px] font-bold font-mono">
                Kg / Mês
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="kgGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis
                    dataKey="monthShort"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    unit="kg"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px'
                    }}
                    formatter={(value: unknown) => [`${Number(value)} Kg`, 'Consumo']}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.monthFull || String(_label)
                    }
                  />
                  <ReferenceLine
                    y={metrics.avgMonthlyKg}
                    stroke="#ea580c"
                    strokeDasharray="4 4"
                    label={{
                      value: `Média ${metrics.avgMonthlyKg}kg`,
                      position: 'insideTopRight',
                      fill: '#ea580c',
                      fontSize: 10
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="kgConsumed"
                    name="Consumo (Kg)"
                    stroke="#f59e0b"
                    strokeWidth={3}
                    fill="url(#kgGradient)"
                    activeDot={{ r: 6, fill: '#f59e0b', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Monthly Total Spend (Kz) */}
          <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  Total Gasto por Mês (Kz)
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Recarga de gás vs. entrega e acessórios de segurança
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold font-mono">
                AOA (Kz)
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis
                    dataKey="monthShort"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px'
                    }}
                    formatter={(value: unknown, name: unknown) => [
                      `${Number(value).toLocaleString('pt-AO')} Kz`,
                      String(name)
                    ]}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.monthFull || String(_label)
                    }
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="gasSpendKz"
                    name="Gás (Botijas)"
                    stackId="spend"
                    fill="#10b981"
                    radius={[0, 0, 4, 4]}
                  />
                  <Bar
                    dataKey="deliveryAndAccessoriesKz"
                    name="Entrega & Acessórios"
                    stackId="spend"
                    fill="#38bdf8"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        /* Combined Trend View: Dual-Axis ComposedChart (Kg vs Kz) */
        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Tendência Comparativa: Consumo (Kg) vs. Gasto Total (Kz)
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Correlação direta entre o volume de gás utilizado e a despesa mensal em Kwanzas
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis
                  dataKey="monthShort"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: '#f59e0b' }}
                  axisLine={false}
                  tickLine={false}
                  unit="kg"
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#10b981' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${Math.round(v / 1000)}k Kz`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px'
                  }}
                  formatter={(value: unknown, name: unknown) => {
                    const label = String(name);
                    if (label.includes('Kg')) return [`${Number(value)} Kg`, label];
                    return [`${Number(value).toLocaleString('pt-AO')} Kz`, label];
                  }}
                  labelFormatter={(_label, payload) =>
                    payload?.[0]?.payload?.monthFull || String(_label)
                  }
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar
                  yAxisId="left"
                  dataKey="kgConsumed"
                  name="Consumo (Kg)"
                  fill="#f59e0b"
                  radius={[6, 6, 0, 0]}
                  barSize={32}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="totalSpentKz"
                  name="Total Gasto (Kz)"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#10b981', strokeWidth: 2, stroke: '#ffffff' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
};
