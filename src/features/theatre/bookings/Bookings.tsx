
import { useMemo, useState } from 'react'
import {
  Search,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Ticket,
  Users,
  Clock,
  RefreshCcw,
  Filter,
  X,
} from 'lucide-react'

type BookingStatus =
  | 'Confirmed'
  | 'Checked in'
  | 'Refunded'
  | 'Pending'
  | 'Cancelled'

type BookingSource = 'Online' | 'Counter'

interface Booking {
  id: string
  customer: string
  movie: string
  screen: string
  showTime: string
  seats: string[]
  amount: number
  status: BookingStatus
  source: BookingSource
  date: string
}

const TODAY = '2026-11-19'

const initialBookings: Booking[] = [
  {
    id: 'CB-261119-0842',
    customer: 'Ananya Rao',
    movie: 'Dune: Part Two',
    screen: 'Screen 01 · IMAX',
    showTime: '4:45 PM',
    seats: ['E7', 'E8'],
    amount: 760,
    status: 'Confirmed',
    source: 'Online',
    date: TODAY,
  },
  {
    id: 'CB-261119-0841',
    customer: 'Rohan Kapoor',
    movie: 'Interstellar',
    screen: 'Screen 02 · Atmos',
    showTime: '5:30 PM',
    seats: ['D4', 'D5', 'D6'],
    amount: 1140,
    status: 'Confirmed',
    source: 'Online',
    date: TODAY,
  },
  {
    id: 'CB-261119-0840',
    customer: 'Neha Nair',
    movie: 'The Batman',
    screen: 'Screen 03',
    showTime: '6:15 PM',
    seats: ['F9', 'F10'],
    amount: 760,
    status: 'Checked in',
    source: 'Counter',
    date: TODAY,
  },
  {
    id: 'CB-261119-0839',
    customer: 'Aditya Shah',
    movie: 'Dune: Part Two',
    screen: 'Screen 01 · IMAX',
    showTime: '4:45 PM',
    seats: ['J6', 'J7'],
    amount: 1100,
    status: 'Confirmed',
    source: 'Online',
    date: TODAY,
  },
  {
    id: 'CB-261119-0838',
    customer: 'Meera Iyer',
    movie: 'Interstellar',
    screen: 'Screen 02 · Atmos',
    showTime: '5:30 PM',
    seats: ['C1', 'C2'],
    amount: 760,
    status: 'Refunded',
    source: 'Online',
    date: TODAY,
  },
  {
    id: 'CB-261119-0837',
    customer: 'Arjun Malhotra',
    movie: 'Oppenheimer',
    screen: 'Screen 04',
    showTime: '7:00 PM',
    seats: ['A4', 'A5'],
    amount: 760,
    status: 'Pending',
    source: 'Counter',
    date: TODAY,
  },
  {
    id: 'CB-261119-0836',
    customer: 'Priya Sharma',
    movie: 'The Batman',
    screen: 'Screen 03',
    showTime: '6:15 PM',
    seats: ['G3', 'G4'],
    amount: 760,
    status: 'Checked in',
    source: 'Online',
    date: TODAY,
  },
  {
    id: 'CB-261119-0835',
    customer: 'Kabir Mehta',
    movie: 'Dune: Part Two',
    screen: 'Screen 01 · IMAX',
    showTime: '4:45 PM',
    seats: ['B8', 'B9'],
    amount: 760,
    status: 'Cancelled',
    source: 'Online',
    date: TODAY,
  },
]

const PAGE_SIZE = 5

const statusStyles: Record<BookingStatus, string> = {
  Confirmed: 'bg-emerald-500/15 text-emerald-400',
  'Checked in': 'bg-green-500/15 text-green-400',
  Refunded: 'bg-amber-500/15 text-amber-400',
  Pending: 'bg-blue-500/15 text-blue-400',
  Cancelled: 'bg-red-500/15 text-red-400',
}

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString('en-IN')}`

export default function Bookings() {
  const [bookings] = useState<Booking[]>(initialBookings)

  const [search, setSearch] = useState('')
  const [selectedDate, setSelectedDate] = useState(TODAY)
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedSource, setSelectedSource] = useState('all')

  const [showFilters, setShowFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)

  // Filter bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter(booking => {
      const query = search.toLowerCase().trim()

      const matchesSearch =
        !query ||
        booking.id.toLowerCase().includes(query) ||
        booking.customer.toLowerCase().includes(query) ||
        booking.movie.toLowerCase().includes(query)

      const matchesDate =
        selectedDate === 'all' || booking.date === selectedDate

      const matchesStatus =
        selectedStatus === 'all' ||
        booking.status === selectedStatus

      const matchesSource =
        selectedSource === 'all' ||
        booking.source === selectedSource

      return (
        matchesSearch &&
        matchesDate &&
        matchesStatus &&
        matchesSource
      )
    })
  }, [
    bookings,
    search,
    selectedDate,
    selectedStatus,
    selectedSource,
  ])

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredBookings.length / PAGE_SIZE)
  )

  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  const resetFilters = () => {
    setSearch('')
    setSelectedDate(TODAY)
    setSelectedStatus('all')
    setSelectedSource('all')
    setCurrentPage(1)
  }

  // Export filtered records
  const exportBookings = () => {
    const headers = [
      'Booking ID',
      'Customer',
      'Movie',
      'Screen',
      'Show Time',
      'Seats',
      'Amount',
      'Status',
      'Source',
      'Date',
    ]

    const rows = filteredBookings.map(booking => [
      booking.id,
      booking.customer,
      booking.movie,
      booking.screen,
      booking.showTime,
      booking.seats.join(', '),
      booking.amount,
      booking.status,
      booking.source,
      booking.date,
    ])

    const escapeCSV = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map(row => row.map(escapeCSV).join(',')),
    ].join('\n')

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'cinebook-bookings.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  const stats = [
    {
      label: 'Bookings today',
      value: '486',
      icon: Ticket,
    },
    {
      label: 'Tickets sold',
      value: '612',
      icon: Users,
    },
    {
      label: 'Checked in',
      value: '384',
      icon: Clock,
    },
    {
      label: 'Refund requests',
      value: '3',
      icon: RefreshCcw,
    },
  ]

  return (
    <div className="space-y-5">

      {/* Page header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            Bookings
          </h1>
          <p className="text-[11px] text-cine-muted mt-2">
            Every booking, from checkout to check-in.
          </p>
        </div>

        <button
          onClick={exportBookings}
          className="flex items-center justify-center gap-2 bg-cine-primary hover:bg-[#d90040] rounded-lg px-5 py-2.5 text-[10px] font-semibold transition-colors"
        >
          <Download size={13} />
          Export bookings
        </button>
      </div>

      {/* Statistics cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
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

              <h2 className="text-[21px] font-bold mt-2">
                {stat.value}
              </h2>
            </div>
          )
        })}
      </div>

      {/* Search and filters */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[minmax(180px,1.5fr)_minmax(130px,0.8fr)_minmax(130px,0.8fr)_minmax(100px,0.8fr)] gap-2">

          {/* Search */}
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-cine-muted"
            />

            <input
              type="text"
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search booking ID or customer..."
              className="w-full bg-cine-card border border-cine-border rounded-lg pl-9 pr-3 py-2.5 text-[10px] outline-none focus:border-cine-primary"
            />
          </div>

          {/* Date filter */}
          <div className="relative">
            <select
              value={selectedDate}
              onChange={e => {
                setSelectedDate(e.target.value)
                setCurrentPage(1)
              }}
              className="appearance-none w-full bg-cine-card border border-cine-border rounded-lg px-3 pr-8 py-2.5 text-[10px] outline-none focus:border-cine-primary"
            >
              <option value={TODAY}>Today · 19 Nov</option>
              <option value="2026-11-18">18 November 2026</option>
              <option value="2026-11-17">17 November 2026</option>
              <option value="all">All dates</option>
            </select>

            <ChevronDown
              size={12}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cine-muted pointer-events-none"
            />
          </div>

          {/* Status filter */}
          <div className="relative">
            <select
              value={selectedStatus}
              onChange={e => {
                setSelectedStatus(e.target.value)
                setCurrentPage(1)
              }}
              className="appearance-none w-full bg-cine-card border border-cine-border rounded-lg px-3 pr-8 py-2.5 text-[10px] outline-none focus:border-cine-primary"
            >
              <option value="all">All statuses</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Checked in">Checked in</option>
              <option value="Pending">Pending</option>
              <option value="Refunded">Refunded</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <ChevronDown
              size={12}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cine-muted pointer-events-none"
            />
          </div>

          {/* Additional filters */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center justify-center gap-2 border rounded-lg px-3 py-2.5 text-[10px] transition-colors ${
              showFilters
                ? 'bg-cine-primary/10 border-cine-primary text-white'
                : 'bg-cine-card border-cine-border hover:bg-cine-card-hover'
            }`}
          >
            <Filter size={12} />
            Filters
            <ChevronDown
              size={11}
              className={`transition-transform ${showFilters ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        {/* Advanced filter panel */}
        {showFilters && (
          <div className="bg-cine-card border border-cine-border rounded-lg p-4 flex flex-wrap items-end gap-4">
            <div className="space-y-2 min-w-[180px]">
              <label className="text-[9px] text-cine-muted">
                Booking source
              </label>

              <select
                value={selectedSource}
                onChange={e => {
                  setSelectedSource(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 text-[10px] outline-none"
              >
                <option value="all">All sources</option>
                <option value="Online">Online booking</option>
                <option value="Counter">Counter booking</option>
              </select>
            </div>

            <button
              onClick={resetFilters}
              className="flex items-center gap-2 text-[10px] text-cine-muted hover:text-white py-2.5"
            >
              <X size={12} />
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {/* Bookings table */}
      <div className="bg-cine-card border border-cine-border rounded-xl overflow-hidden">

        {/* Table heading */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-cine-border">
          <h2 className="text-[12px] font-semibold">
            Latest bookings
          </h2>

          <span className="text-[9px] text-cine-muted">
            {filteredBookings.length} bookings
          </span>
        </div>

        {/* Responsive table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">

            <thead>
              <tr className="bg-[#202027] text-[8px] text-cine-muted uppercase">
                <th className="font-medium px-4 py-3">Booking / Customer</th>
                <th className="font-medium px-4 py-3">Movie / Screen</th>
                <th className="font-medium px-4 py-3">Showtime</th>
                <th className="font-medium px-4 py-3">Seats</th>
                <th className="font-medium px-4 py-3">Amount</th>
                <th className="font-medium px-4 py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {paginatedBookings.map(booking => (
                <tr
                  key={booking.id}
                  className="border-t border-cine-border hover:bg-[#202027]/60 transition-colors"
                >
                  {/* Booking ID */}
                  <td className="px-4 py-3">
                    <p className="text-[10px] font-medium">
                      {booking.id}
                    </p>
                    <p className="text-[9px] text-cine-muted mt-1">
                      {booking.customer}
                    </p>
                  </td>

                  {/* Movie */}
                  <td className="px-4 py-3">
                    <p className="text-[10px] font-medium">
                      {booking.movie}
                    </p>
                    <p className="text-[8px] text-cine-muted mt-1">
                      {booking.screen}
                    </p>
                  </td>

                  {/* Showtime */}
                  <td className="px-4 py-3 text-[9px] whitespace-nowrap">
                    {booking.showTime}
                  </td>

                  {/* Seats */}
                  <td className="px-4 py-3 text-[9px] text-cine-muted">
                    {booking.seats.join(', ')}
                  </td>

                  {/* Amount */}
                  <td className="px-4 py-3 text-[9px] whitespace-nowrap">
                    {formatCurrency(booking.amount)}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-md px-2 py-1 text-[8px] font-medium whitespace-nowrap ${statusStyles[booking.status]}`}
                    >
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}

              {paginatedBookings.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Ticket
                      size={23}
                      className="mx-auto text-cine-muted mb-3"
                    />
                    <p className="text-[11px] font-medium">
                      No bookings found
                    </p>
                    <p className="text-[9px] text-cine-muted mt-1">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap justify-between items-center gap-3 px-4 py-3 border-t border-cine-border">

          <p className="text-[9px] text-cine-muted">
            Showing{' '}
            {filteredBookings.length === 0
              ? 0
              : (currentPage - 1) * PAGE_SIZE + 1}
            {'–'}
            {Math.min(currentPage * PAGE_SIZE, filteredBookings.length)}
            {' '}of {filteredBookings.length} bookings
          </p>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded hover:bg-[#303039] disabled:opacity-30"
              aria-label="Previous page"
            >
              <ChevronLeft size={13} />
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded text-[9px] transition-colors ${
                  currentPage === page
                    ? 'bg-cine-primary text-white'
                    : 'text-cine-muted hover:bg-[#303039]'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded hover:bg-[#303039] disabled:opacity-30"
              aria-label="Next page"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>

    </div>
  )
}
