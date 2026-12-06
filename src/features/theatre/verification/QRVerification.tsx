
import { useState } from 'react'
import {
  QrCode,
  ScanLine,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Ticket,
  X,
  UserCheck,
  ShieldCheck,
} from 'lucide-react'

type TicketStatus =
  | 'confirmed'
  | 'checked_in'
  | 'cancelled'
  | 'refunded'

interface Booking {
  id: string
  customer: string
  movie: string
  screen: string
  showTime: string
  seats: string[]
  status: TicketStatus
}

interface CheckIn {
  id: string
  movie: string
  guests: number
  time: string
}

const initialBookings: Booking[] = [
  {
    id: 'CB-261119-0842',
    customer: 'Ananya Rao',
    movie: 'Dune: Part Two',
    screen: 'Screen 01 · IMAX',
    showTime: '4:45 PM',
    seats: ['E7', 'E8'],
    status: 'confirmed',
  },
  {
    id: 'CB-261119-0841',
    customer: 'Rohan Kapoor',
    movie: 'Interstellar',
    screen: 'Screen 02 · Atmos',
    showTime: '5:30 PM',
    seats: ['D4', 'D5', 'D6'],
    status: 'confirmed',
  },
  {
    id: 'CB-261119-0840',
    customer: 'Neha Nair',
    movie: 'The Batman',
    screen: 'Screen 03',
    showTime: '6:15 PM',
    seats: ['F9', 'F10'],
    status: 'checked_in',
  },
  {
    id: 'CB-261119-0834',
    customer: 'Aditya Shah',
    movie: 'Dune: Part Two',
    screen: 'Screen 01 · IMAX',
    showTime: '4:45 PM',
    seats: ['J6', 'J7', 'J8'],
    status: 'checked_in',
  },
  {
    id: 'CB-261119-0829',
    customer: 'Meera Iyer',
    movie: 'Interstellar',
    screen: 'Screen 02 · Atmos',
    showTime: '5:30 PM',
    seats: ['C1', 'C2'],
    status: 'checked_in',
  },
  {
    id: 'CB-261119-0838',
    customer: 'Kabir Mehta',
    movie: 'Interstellar',
    screen: 'Screen 02 · Atmos',
    showTime: '5:30 PM',
    seats: ['C1', 'C2'],
    status: 'refunded',
  },
  {
    id: 'CB-261119-0835',
    customer: 'Priya Sharma',
    movie: 'Dune: Part Two',
    screen: 'Screen 01 · IMAX',
    showTime: '4:45 PM',
    seats: ['B8', 'B9'],
    status: 'cancelled',
  },
]

const initialCheckIns: CheckIn[] = [
  {
    id: 'CB-261119-0840',
    movie: 'The Batman',
    guests: 2,
    time: 'Just now',
  },
  {
    id: 'CB-261119-0834',
    movie: 'Dune: Part Two',
    guests: 3,
    time: '2 min ago',
  },
  {
    id: 'CB-261119-0829',
    movie: 'Interstellar',
    guests: 2,
    time: '4 min ago',
  },
]

type VerificationResult =
  | { type: 'success'; message: string; booking: Booking }
  | { type: 'error'; message: string; booking?: Booking }
  | null

export default function QRVerification() {
  const [bookings, setBookings] = useState(initialBookings)
  const [recentCheckIns, setRecentCheckIns] = useState(initialCheckIns)

  const [bookingId, setBookingId] = useState('')
  const [result, setResult] = useState<VerificationResult>(null)
  const [scanning, setScanning] = useState(false)

  const verifyTicket = (id: string) => {
    const normalizedId = id.trim().toUpperCase()

    if (!normalizedId) {
      setResult({
        type: 'error',
        message: 'Please enter a booking ID.',
      })
      return
    }

    const booking = bookings.find(
      item => item.id.toUpperCase() === normalizedId
    )

    if (!booking) {
      setResult({
        type: 'error',
        message: 'Booking not found. Please check the booking ID.',
      })
      return
    }

    if (booking.status === 'checked_in') {
      setResult({
        type: 'error',
        message: 'This ticket has already been used for entry.',
        booking,
      })
      return
    }

    if (booking.status === 'cancelled') {
      setResult({
        type: 'error',
        message: 'This booking has been cancelled. Entry denied.',
        booking,
      })
      return
    }

    if (booking.status === 'refunded') {
      setResult({
        type: 'error',
        message: 'This ticket has been refunded. Entry denied.',
        booking,
      })
      return
    }

    // Mark booking as checked in
    setBookings(current =>
      current.map(item =>
        item.id === booking.id
          ? { ...item, status: 'checked_in' }
          : item
      )
    )

    // Add to recent check-ins
    setRecentCheckIns(current => [
      {
        id: booking.id,
        movie: booking.movie,
        guests: booking.seats.length,
        time: 'Just now',
      },
      ...current,
    ].slice(0, 5))

    setResult({
      type: 'success',
      message: 'Ticket verified successfully. Entry permitted.',
      booking: { ...booking, status: 'checked_in' },
    })

    setBookingId('')
  }

  const handleDemoScan = () => {
    setScanning(true)
    setResult(null)

    // Simulate a QR scanner reading a demo ticket
    window.setTimeout(() => {
      setScanning(false)
      verifyTicket('CB-261119-0842')
    }, 700)
  }

  const closeResult = () => setResult(null)

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            QR Ticket Verification
          </h1>

          <p className="text-[11px] text-cine-muted mt-2">
            A smooth arrival. One scan at a time.
          </p>
        </div>

        <span className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 rounded-md px-3 py-1.5 text-[9px]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          Gate 01 online
        </span>
      </div>

      {/* Main workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.85fr)] gap-4">

        {/* QR Scanner panel */}
        <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-5">

          <h2 className="text-[13px] font-semibold">
            Scan a ticket
          </h2>

          <p className="text-[10px] text-cine-muted mt-2">
            Position the guest's QR code inside the frame.
          </p>

          {/* Scanner frame */}
          <div className="max-w-[365px] mx-auto mt-8">

            <div className="relative aspect-square max-h-[260px] bg-[#101014] border border-cine-border rounded-xl flex flex-col items-center justify-center overflow-hidden">

              {/* Scanner corner indicators */}
              <div className="absolute inset-0 pointer-events-none p-5">
                <div className="w-full h-full relative">
                  <span className="absolute top-0 left-0 w-8 h-8 border-t-[5px] border-l-[5px] border-gray-400 rounded-tl-md" />
                  <span className="absolute top-0 right-0 w-8 h-8 border-t-[5px] border-r-[5px] border-gray-400 rounded-tr-md" />
                  <span className="absolute bottom-0 left-0 w-8 h-8 border-b-[5px] border-l-[5px] border-gray-400 rounded-bl-md" />
                  <span className="absolute bottom-0 right-0 w-8 h-8 border-b-[5px] border-r-[5px] border-gray-400 rounded-br-md" />
                </div>
              </div>

              <div className="flex flex-col items-center gap-4">
                {scanning ? (
                  <ScanLine
                    size={65}
                    strokeWidth={1.5}
                    className="text-cine-primary animate-pulse"
                  />
                ) : (
                  <QrCode
                    size={65}
                    strokeWidth={1.5}
                    className="text-gray-400"
                  />
                )}

                <p className="text-[10px] text-cine-muted">
                  {scanning ? 'Reading demo ticket...' : 'Camera is ready'}
                </p>
              </div>

              {scanning && (
                <div className="absolute left-[15%] right-[15%] h-[2px] bg-cine-primary top-1/2 shadow-[0_0_12px_rgba(255,0,70,0.8)] animate-pulse" />
              )}
            </div>

            {/* Demo scan button */}
            <button
              onClick={handleDemoScan}
              disabled={scanning}
              className="w-full mt-5 bg-cine-primary hover:bg-[#d90040] disabled:opacity-50 rounded-lg py-3 text-[10px] font-semibold transition-colors"
            >
              {scanning ? 'Scanning...' : 'Scan demo ticket'}
            </button>

            <p className="text-[9px] text-cine-muted text-center mt-5">
              or enter a booking ID manually
            </p>
          </div>
        </div>

        {/* Right panels */}
        <div className="space-y-4">

          {/* Manual verification */}
          <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-5">

            <h2 className="text-[13px] font-semibold">
              Verify by booking ID
            </h2>

            <p className="text-[10px] text-cine-muted mt-2">
              A backup for when a screen won't scan.
            </p>

            <form
              onSubmit={event => {
                event.preventDefault()
                verifyTicket(bookingId)
              }}
              className="mt-5 space-y-3"
            >
              <input
                value={bookingId}
                onChange={event => setBookingId(event.target.value)}
                placeholder="CB-261119-0842"
                className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-3 text-[10px] outline-none focus:border-cine-primary"
              />

              <button
                type="submit"
                className="w-full bg-cine-primary hover:bg-[#d90040] rounded-lg py-3 text-[10px] font-semibold transition-colors"
              >
                Verify ticket
              </button>
            </form>

            <p className="text-[9px] text-cine-muted mt-5">
              Only tickets for this theatre can be verified.
            </p>
          </div>

          {/* Recent check-ins */}
          <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-5">

            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[13px] font-semibold">
                Recent check-ins
              </h2>

              <span className="text-[9px] text-cine-muted">
                {recentCheckIns.length} entries
              </span>
            </div>

            <div className="space-y-5">
              {recentCheckIns.length === 0 ? (
                <p className="text-[10px] text-cine-muted text-center py-4">
                  No check-ins yet.
                </p>
              ) : (
                recentCheckIns.map((item, index) => (
                  <div
                    key={`${item.id}-${index}`}
                    className="flex justify-between items-center gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-medium">
                        {item.id}
                      </p>

                      <p className="text-[9px] text-cine-muted mt-1 truncate">
                        {item.movie} · {item.guests} guests
                      </p>
                    </div>

                    <span className="text-[8px] text-cine-muted whitespace-nowrap">
                      {item.time}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Verification result */}
      {result && (
        <div
          className={`rounded-xl border p-4 ${
            result.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : 'bg-red-500/10 border-red-500/30'
          }`}
        >
          <div className="flex justify-between items-start gap-3">

            <div className="flex items-start gap-3">
              {result.type === 'success' ? (
                <CheckCircle2
                  size={21}
                  className="text-emerald-400 shrink-0"
                />
              ) : (
                <AlertTriangle
                  size={21}
                  className="text-red-400 shrink-0"
                />
              )}

              <div>
                <p className={`text-[11px] font-semibold ${
                  result.type === 'success'
                    ? 'text-emerald-400'
                    : 'text-red-400'
                }`}>
                  {result.type === 'success'
                    ? 'Ticket verified'
                    : 'Verification failed'}
                </p>

                <p className="text-[10px] text-cine-muted mt-1">
                  {result.message}
                </p>

                {result.booking && (
                  <div className="mt-3 space-y-1">
                    <p className="text-[10px] font-medium text-white">
                      {result.booking.customer} · {result.booking.movie}
                    </p>

                    <p className="text-[9px] text-cine-muted">
                      {result.booking.id} · {result.booking.screen}
                    </p>

                    <p className="text-[9px] text-cine-muted">
                      {result.booking.seats.length} guests · Seats: {result.booking.seats.join(', ')}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={closeResult}
              className="text-cine-muted hover:text-white"
              aria-label="Close result"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Bottom information */}
      <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck size={16} className="text-cine-muted mt-0.5 shrink-0" />

          <div>
            <h3 className="text-[11px] font-medium">
              One ticket. One entry.
            </h3>

            <p className="text-[10px] text-cine-muted mt-2">
              Already-used and cancelled tickets are flagged automatically
              to help your team keep the queue moving.
            </p>
          </div>
        </div>
      </div>

    </div>
  )
}
