
const shows = [
  {
    movie: 'Dune: Part Two',
    screen: 'Screen 01 · IMAX',
    time: '4:45 PM',
    seats: '142 / 180',
    revenue: '₹53,960',
    status: 'Filling fast',
  },
  {
    movie: 'Interstellar',
    screen: 'Screen 02 · Atmos',
    time: '5:30 PM',
    seats: '86 / 150',
    revenue: '₹32,680',
    status: 'On sale',
  },
  {
    movie: 'The Batman',
    screen: 'Screen 03',
    time: '6:15 PM',
    seats: '64 / 120',
    revenue: '₹24,320',
    status: 'On sale',
  },
]

export default function TodaysShows() {
  return (
    <div className="bg-cine-card border border-cine-border rounded-xl overflow-hidden">

      <div className="px-5 py-4 flex justify-between items-center">
        <h3 className="text-[13px] font-semibold">
          Today's shows
        </h3>

        <button className="text-[10px] text-cine-muted hover:text-white">
          View all →
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left whitespace-nowrap">

          <thead className="bg-[#222229] text-cine-muted text-[9px] uppercase">
            <tr>
              <th className="px-5 py-3 font-medium">Movie</th>
              <th className="px-5 py-3 font-medium">Screen</th>
              <th className="px-5 py-3 font-medium">Showtime</th>
              <th className="px-5 py-3 font-medium">Seats booked</th>
              <th className="px-5 py-3 font-medium">Revenue</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-cine-border">
            {shows.map((show) => (
              <tr
                key={`${show.movie}-${show.time}`}
                className="hover:bg-[#222229]/60 transition-colors"
              >
                <td className="px-5 py-4 text-[10px] font-medium">
                  {show.movie}
                </td>

                <td className="px-5 py-4 text-[10px] text-cine-muted">
                  {show.screen}
                </td>

                <td className="px-5 py-4 text-[10px] text-cine-muted">
                  {show.time}
                </td>

                <td className="px-5 py-4 text-[10px] text-cine-muted">
                  {show.seats}
                </td>

                <td className="px-5 py-4 text-[10px] text-cine-muted">
                  {show.revenue}
                </td>

                <td className="px-5 py-4">
                  <span className={`px-3 py-1.5 rounded-md text-[9px] ${
                    show.status === 'Filling fast'
                      ? 'bg-[#45351b] text-[#e5bb65]'
                      : 'bg-[#15392f] text-[#53d9ac]'
                  }`}>
                    {show.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>

      <div className="px-5 py-3 border-t border-cine-border flex justify-between text-[9px] text-cine-muted">
        <span>Showing 3 of 18 shows</span>
        <div className="flex gap-4">
          <span>‹</span>
          <span className="text-white">1</span>
          <span>2</span>
          <span>3</span>
          <span>›</span>
        </div>
      </div>

    </div>
  )
}
