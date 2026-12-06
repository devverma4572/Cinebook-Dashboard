
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,  
  CartesianGrid,
  ResponsiveContainer,
  Cell,
  Tooltip,
} from 'recharts'

const data = [
  { day: 'Wed', revenue: 125000 },
  { day: 'Thu', revenue: 145000 },
  { day: 'Fri', revenue: 130000 },
  { day: 'Sat', revenue: 175000 },
  { day: 'Sun', revenue: 235000 },
  { day: 'Mon', revenue: 205000 },
  { day: 'Tue', revenue: 255000 },
]

export default function RevenueChart() {
  return (
    <div className="bg-cine-card border border-cine-border rounded-xl p-5">

      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-[13px] font-semibold">
            Revenue   view
          </h3>
          <p className="text-[10px] text-cine-muted mt-1">
            Daily ticket revenue · 11–17 Nov 2026
          </p>
        </div>

        <select className="bg-[#222229] border border-cine-border rounded-md px-2 py-1.5 text-[10px] outline-none">
          <option>Last 7 days</option>
          <option>Last 30 days</option>
          <option>This month</option>
        </select>
      </div>

      <div className="flex items-center gap-4 mt-5 mb-3">
        <span className="text-[20px] font-bold">
          ₹2,32,560
        </span>

        <span className="text-[9px] text-cine-success">
          +11.8% vs last Tuesday
        </span>
      </div>

      <div className="h-[145px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 4, left: -20, bottom: 0 }}
          >
            <CartesianGrid
              stroke="#292930"
              vertical={false}
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#92929e', fontSize: 10 }}
            />

            <YAxis
              domain={[0, 300000]}
              ticks={[0, 125000, 250000]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#92929e', fontSize: 9 }}
              tickFormatter={(value) =>
                value === 0 ? '0' : `${value / 1000}k`
              }
            />

            <Tooltip
              cursor={{ fill: '#ffffff08' }}
              contentStyle={{
                background: '#222229',
                border: '1px solid #35353e',
                borderRadius: '8px',
                fontSize: '11px',
              }}
              formatter={(value) => [
                `₹${Number(value).toLocaleString('en-IN')}`,
                'Revenue',
              ]}
            />

            <Bar dataKey="revenue" radius={[4, 4, 4, 4]} barSize={25}>
              {data.map((entry, index) => (
                <Cell
                  key={entry.day}
                  fill={index === data.length - 1 ? '#f50046' : '#24242c'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  )
}
