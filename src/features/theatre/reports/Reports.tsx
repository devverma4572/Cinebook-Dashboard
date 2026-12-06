
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Download,
  TrendingUp,
  Ticket,
  Users,
  IndianRupee,
  ChevronDown,
  CalendarDays,
  ArrowUpRight,
  Film,
  BarChart3,
} from 'lucide-react'

interface DailyRevenue {
  day: string
  revenue: number
}

interface MovieRevenue {
  title: string
  revenue: number
}

interface ReportData {
  grossRevenue: number
  bookings: number
  ticketsSold: number
  averagePrice: number
  previousRevenue: number
  dailyRevenue: DailyRevenue[]
  movies: MovieRevenue[]
  insight: string
  insightDescription: string
}

const allScreensData: ReportData = {
  grossRevenue: 1216560,
  bookings: 2914,
  ticketsSold: 3867,
  averagePrice: 315,
  previousRevenue: 1089400,

  dailyRevenue: [
    { day: 'Wed', revenue: 125000 },
    { day: 'Thu', revenue: 145000 },
    { day: 'Fri', revenue: 128000 },
    { day: 'Sat', revenue: 185000 },
    { day: 'Sun', revenue: 235000 },
    { day: 'Mon', revenue: 215000 },
    { day: 'Tue', revenue: 232560 },
  ],

  movies: [
    { title: 'Dune: Part Two', revenue: 559618 },
    { title: 'Interstellar', revenue: 389299 },
    { title: 'The Batman', revenue: 267643 },
  ],

  insight: 'Dune is your strongest draw.',
  insightDescription:
    '46% of weekly revenue came from Dune: Part Two. Consider an extra evening show on Screen 01.',
}

const screenData: Record<string, ReportData> = {
  all: allScreensData,

  '1': {
    grossRevenue: 485600,
    bookings: 1120,
    ticketsSold: 1510,
    averagePrice: 322,
    previousRevenue: 432000,
    dailyRevenue: [
      { day: 'Wed', revenue: 48000 },
      { day: 'Thu', revenue: 55000 },
      { day: 'Fri', revenue: 52000 },
      { day: 'Sat', revenue: 78000 },
      { day: 'Sun', revenue: 96000 },
      { day: 'Mon', revenue: 79000 },
      { day: 'Tue', revenue: 77600 },
    ],
    movies: [
      { title: 'Dune: Part Two', revenue: 310000 },
      { title: 'Interstellar', revenue: 105600 },
      { title: 'The Batman', revenue: 70000 },
    ],
    insight: 'Screen 01 is your top revenue generator.',
    insightDescription:
      'IMAX screenings are contributing strongly to weekly revenue.',
  },

  '2': {
    grossRevenue: 325000,
    bookings: 780,
    ticketsSold: 1020,
    averagePrice: 319,
    previousRevenue: 298000,
    dailyRevenue: [
      { day: 'Wed', revenue: 32000 },
      { day: 'Thu', revenue: 38000 },
      { day: 'Fri', revenue: 35000 },
      { day: 'Sat', revenue: 48000 },
      { day: 'Sun', revenue: 62000 },
      { day: 'Mon', revenue: 54000 },
      { day: 'Tue', revenue: 56000 },
    ],
    movies: [
      { title: 'Interstellar', revenue: 195000 },
      { title: 'Dune: Part Two', revenue: 80000 },
      { title: 'The Batman', revenue: 50000 },
    ],
    insight: 'Screen 02 has consistent attendance.',
    insightDescription:
      'Your Dolby Atmos screenings are generating steady revenue throughout the week.',
  },

  '3': {
    grossRevenue: 245960,
    bookings: 580,
    ticketsSold: 760,
    averagePrice: 324,
    previousRevenue: 220000,
    dailyRevenue: [
      { day: 'Wed', revenue: 25000 },
      { day: 'Thu', revenue: 28000 },
      { day: 'Fri', revenue: 26000 },
      { day: 'Sat', revenue: 38000 },
      { day: 'Sun', revenue: 49000 },
      { day: 'Mon', revenue: 42000 },
      { day: 'Tue', revenue: 37960 },
    ],
    movies: [
      { title: 'The Batman', revenue: 147643 },
      { title: 'Dune: Part Two', revenue: 58317 },
      { title: 'Interstellar', revenue: 40000 },
    ],
    insight: 'The Batman is leading on Screen 03.',
    insightDescription:
      'Consider maintaining evening screenings based on this movie’s performance.',
  },

  '4': {
    grossRevenue: 160000,
    bookings: 434,
    ticketsSold: 577,
    averagePrice: 277,
    previousRevenue: 139400,
    dailyRevenue: [
      { day: 'Wed', revenue: 20000 },
      { day: 'Thu', revenue: 24000 },
      { day: 'Fri', revenue: 15000 },
      { day: 'Sat', revenue: 21000 },
      { day: 'Sun', revenue: 28000 },
      { day: 'Mon', revenue: 40000 },
      { day: 'Tue', revenue: 12000 },
    ],
    movies: [
      { title: 'Dune: Part Two', revenue: 111301 },
      { title: 'Interstellar', revenue: 48899 },
    ],
    insight: 'Screen 04 has room to grow.',
    insightDescription:
      'Review show timings and movie allocation to improve screen utilization.',
  },
}

const formatCurrency = (value: number) =>
  `₹${value.toLocaleString('en-IN')}`

const formatCompact = (value: number) => {
  if (value >= 100000) {
    return `${(value / 100000).toFixed(1)}L`
  }

  if (value >= 1000) {
    return `${(value / 1000).toFixed(0)}k`
  }

  return String(value)
}

export default function Reports() {
  const navigate = useNavigate()

  const [selectedRange, setSelectedRange] = useState('7')
  const [selectedScreen, setSelectedScreen] = useState('all')

  const data = screenData[selectedScreen]

  const revenueGrowth = (
    ((data.grossRevenue - data.previousRevenue) /
      data.previousRevenue) *
    100
  ).toFixed(1)

  const maxRevenue = Math.max(
    ...data.dailyRevenue.map(item => item.revenue)
  )

  const totalMovieRevenue = data.movies.reduce(
    (sum, movie) => sum + movie.revenue,
    0
  )

  const stats = [
    {
      label: 'Gross revenue',
      value: formatCurrency(data.grossRevenue),
      icon: IndianRupee,
    },
    {
      label: 'Bookings',
      value: data.bookings.toLocaleString('en-IN'),
      icon: Ticket,
    },
    {
      label: 'Tickets sold',
      value: data.ticketsSold.toLocaleString('en-IN'),
      icon: Users,
    },
    {
      label: 'Average ticket price',
      value: formatCurrency(data.averagePrice),
      icon: BarChart3,
    },
  ]

  const chartData = useMemo(() => {
    if (selectedRange === '7') {
      return data.dailyRevenue
    }

    if (selectedRange === '30') {
      return data.dailyRevenue.map((item, index) => ({
        ...item,
        day: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7'][index],
        revenue: Math.round(item.revenue * 3.5),
      }))
    }

    return data.dailyRevenue.map((item, index) => ({
      ...item,
      day: ['1–4', '5–8', '9–12', '13–16', '17–20', '21–24', '25–31'][index],
      revenue: Math.round(item.revenue * 1.8),
    }))
  }, [data, selectedRange])

  const exportReport = () => {
    const headers = ['Metric', 'Value']

    const rows = [
      ['Gross revenue', data.grossRevenue],
      ['Bookings', data.bookings],
      ['Tickets sold', data.ticketsSold],
      ['Average ticket price', data.averagePrice],
      ['Previous period revenue', data.previousRevenue],
      ...data.dailyRevenue.map(item => [
        `Revenue - ${item.day}`,
        item.revenue,
      ]),
      ...data.movies.map(movie => [
        `Movie - ${movie.title}`,
        movie.revenue,
      ]),
    ]

    const csv = [
      headers.join(','),
      ...rows.map(row =>
        row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'cinebook-performance-report.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            Reports
          </h1>

          <p className="text-[11px] text-cine-muted mt-2">
            Turn cinema performance into your next move.
          </p>
        </div>

        <button
          onClick={exportReport}
          className="flex items-center justify-center gap-2 bg-cine-primary hover:bg-[#d90040] rounded-lg px-5 py-2.5 text-[10px] font-semibold transition-colors"
        >
          <Download size={13} />
          Export report
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">

        <div className="relative w-full sm:w-[245px]">
          <select
            value={selectedRange}
            onChange={e => setSelectedRange(e.target.value)}
            className="appearance-none w-full bg-cine-card border border-cine-border rounded-lg px-3 py-2.5 pr-9 text-[10px] outline-none focus:border-cine-primary"
          >
            <option value="7">Last 7 days · 11–17 Nov</option>
            <option value="30">Last 30 days</option>
            <option value="month">This month</option>
          </select>

          <ChevronDown
            size={13}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-cine-muted pointer-events-none"
          />
        </div>

        <div className="relative w-full sm:w-[175px]">
          <select
            value={selectedScreen}
            onChange={e => setSelectedScreen(e.target.value)}
            className="appearance-none w-full bg-cine-card border border-cine-border rounded-lg px-3 py-2.5 pr-9 text-[10px] outline-none focus:border-cine-primary"
          >
            <option value="all">All screens</option>
            <option value="1">Screen 01</option>
            <option value="2">Screen 02</option>
            <option value="3">Screen 03</option>
            <option value="4">Screen 04</option>
          </select>

          <ChevronDown
            size={13}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-cine-muted pointer-events-none"
          />
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {stats.map(stat => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className="bg-cine-card border border-cine-border rounded-xl p-4"
            >
              <div className="flex justify-between items-center">
                <p className="text-[9px] text-cine-muted">
                  {stat.label}
                </p>

                <Icon size={14} className="text-cine-muted" />
              </div>

              <h2 className="text-[21px] font-bold mt-3 tracking-tight">
                {stat.value}
              </h2>
            </div>
          )
        })}
      </div>

      {/* Analytics section */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.7fr)_minmax(260px,0.9fr)] gap-4">

        {/* Revenue overview */}
        <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-5">

          <div className="flex justify-between items-start gap-3">
            <div>
              <h2 className="text-[12px] font-semibold">
                Revenue overview
              </h2>

              <p className="text-[9px] text-cine-muted mt-1">
                {selectedRange === '7'
                  ? 'Daily ticket revenue · 11–17 Nov 2026'
                  : selectedRange === '30'
                    ? 'Weekly revenue · Last 30 days'
                    : 'Revenue breakdown · This month'}
              </p>
            </div>

            <span className="text-[8px] bg-[#222229] border border-cine-border rounded-md px-2.5 py-1.5 text-cine-muted">
              {selectedRange === '7'
                ? 'Last 7 days'
                : selectedRange === '30'
                  ? 'Last 30 days'
                  : 'This month'}
            </span>
          </div>

          {/* Revenue amount */}
          <div className="flex flex-wrap items-center gap-4 mt-5">
            <h2 className="text-[22px] font-bold tracking-tight">
              {formatCurrency(data.grossRevenue)}
            </h2>

            <span className="flex items-center gap-1 text-[9px] text-emerald-400">
              <TrendingUp size={12} />
              +{revenueGrowth}% vs last period
            </span>
          </div>

          {/* Bar chart */}
          <div className="mt-6">

            <div className="flex h-[165px]">

              {/* Y-axis */}
              <div className="w-9 shrink-0 flex flex-col justify-between pb-6 text-[8px] text-cine-muted">
                <span>{formatCompact(maxRevenue)}</span>
                <span>{formatCompact(maxRevenue / 2)}</span>
                <span>0</span>
              </div>

              {/* Chart */}
              <div className="flex-1 relative flex items-end justify-around gap-2 border-b border-cine-border pb-0">

                {/* Grid lines */}
                <div className="absolute left-0 right-0 top-0 border-t border-cine-border/50" />
                <div className="absolute left-0 right-0 top-1/2 border-t border-cine-border/50" />

                {chartData.map((item, index) => {
                  const height = Math.max(
                    (item.revenue / maxRevenue) * 100,
                    4
                  )

                  const isLast = index === chartData.length - 1

                  return (
                    <div
                      key={item.day}
                      className="relative z-10 h-full flex-1 flex flex-col justify-end items-center group min-w-0"
                    >
                      {/* Tooltip */}
                      <div className="absolute bottom-[calc(100%+4px)] opacity-0 group-hover:opacity-100 pointer-events-none bg-[#303039] border border-cine-border rounded-md px-2 py-1 text-[8px] whitespace-nowrap transition-opacity z-20">
                        {formatCurrency(item.revenue)}
                      </div>

                      {/* Bar */}
                      <div
                        className={`w-full max-w-[29px] rounded-t-[5px] transition-all duration-300 relative ${
                          isLast
                            ? 'bg-cine-primary'
                            : 'bg-[#25252d]'
                        }`}
                        style={{ height: `${height}%` }}
                      >
                        <div
                          className={`absolute top-0 left-0 right-0 h-[3px] rounded-t-full ${
                            isLast
                              ? 'bg-cine-primary'
                              : 'bg-cine-primary'
                          }`}
                        />
                      </div>

                      {/* X label */}
                      <span className={`absolute -bottom-6 text-[8px] truncate max-w-full ${
                        isLast ? 'text-white font-medium' : 'text-cine-muted'
                      }`}>
                        {item.day}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Revenue by movie */}
        <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-5">

          <div className="flex items-center justify-between">
            <h2 className="text-[12px] font-semibold">
              Revenue by movie
            </h2>

            <Film size={15} className="text-cine-muted" />
          </div>

          <div className="space-y-6 mt-7">
            {data.movies.map(movie => {
              const percentage = totalMovieRevenue > 0
                ? (movie.revenue / totalMovieRevenue) * 100
                : 0

              return (
                <div key={movie.title}>
                  <div className="flex justify-between items-center gap-2 mb-2">
                    <span className="text-[10px] truncate">
                      {movie.title}
                    </span>

                    <span className="text-[8px] text-cine-muted whitespace-nowrap">
                      {formatCurrency(movie.revenue)}
                    </span>
                  </div>

                  <div className="h-[5px] bg-[#292832] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cine-primary rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="border-t border-cine-border mt-6 pt-4 flex justify-between">
            <span className="text-[9px] text-cine-muted">
              Total movie revenue
            </span>

            <span className="text-[10px] font-semibold">
              {formatCurrency(totalMovieRevenue)}
            </span>
          </div>
        </div>
      </div>

      {/* Weekly insight */}
      <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-5">

        <div className="flex flex-wrap items-center justify-between gap-5">

          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 rounded-md px-2.5 py-1 text-[8px] font-medium">
              <ArrowUpRight size={11} />
              Weekly insight
            </span>

            <h2 className="text-[17px] sm:text-[19px] font-bold mt-4">
              {data.insight}
            </h2>

            <p className="text-[10px] text-cine-muted mt-2 leading-relaxed">
              {data.insightDescription}
            </p>
          </div>

          <button
            onClick={() => navigate('/shows')}
            className="shrink-0 bg-[#222229] hover:bg-[#303039] border border-cine-border rounded-lg px-5 py-3 text-[9px] font-medium transition-colors"
          >
            Open schedule
          </button>
        </div>
      </div>

    </div>
  )
}
