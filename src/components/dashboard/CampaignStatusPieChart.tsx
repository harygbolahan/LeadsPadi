import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"
import { mockStatusBreakdown } from "@/lib/mockData"
import { PieChart as PieChartIcon } from "lucide-react"

const STATUS_COLORS: Record<string, string> = {
  running: "#3B82F6",
  pending: "#F59E0B",
  completed: "#22C55E",
  draft: "#94A3B8",
}

const STATUS_LABELS: Record<string, string> = {
  running: "Running",
  pending: "Pending",
  completed: "Completed",
  draft: "Draft",
}

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{ name: string; value: number; payload: { status: string } }>
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  const { status } = payload[0].payload
  return (
    <div className="bg-card/95 backdrop-blur-md border border-border/80 rounded-2xl p-3 shadow-lg text-xs space-y-1">
      <p className="font-extrabold text-foreground">{STATUS_LABELS[status]}</p>
      <p className="text-muted-foreground font-semibold">{payload[0].value} campaigns active</p>
    </div>
  )
}

export function CampaignStatusPieChart() {
  const data = mockStatusBreakdown.map((d) => ({
    ...d,
    name: STATUS_LABELS[d.status],
    color: STATUS_COLORS[d.status] ?? "#6D28D9",
  }))

  const total = data.reduce((sum, d) => sum + d.count, 0)
  const completedCount = data.find((d) => d.status === "completed")?.count || 0
  const completionPercentage = total > 0 ? Math.round((completedCount / total) * 100) : 0

  return (
    <div className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm flex flex-col justify-between h-full space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2">
        <div>
          <h3 className="text-base font-black text-foreground tracking-tight">Campaign Status</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{total} total campaigns tracked</p>
        </div>
        <div className="w-8 h-8 rounded-xl bg-brand-surface text-primary flex items-center justify-center">
          <PieChartIcon className="w-4 h-4" />
        </div>
      </div>

      {/* Donut Chart with Center Text Overlay */}
      <div className="relative flex items-center justify-center my-2">
        <ResponsiveContainer width="100%" height={170}>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={78}
              paddingAngle={4}
              strokeWidth={0}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Donut Center Overlay Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span className="text-xl font-black text-foreground tracking-tight">{total}</span>
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Campaigns</span>
        </div>
      </div>

      {/* Status Breakdown Legend */}
      <div className="space-y-2 pt-2 border-t border-border/60">
        {data.map((item) => {
          const pct = total > 0 ? Math.round((item.count / total) * 100) : 0
          return (
            <div key={item.status} className="flex items-center justify-between text-xs p-1.5 rounded-xl hover:bg-muted/40 transition-colors">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                <span className="text-muted-foreground font-semibold">{item.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-foreground">{item.count}</span>
                <span className="text-[10px] font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md min-w-[32px] text-center">
                  {pct}%
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
