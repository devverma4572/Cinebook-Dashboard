
const screens = [
  { name: 'Screen 01 · IMAX', occupancy: 84 },
  { name: 'Screen 02 · Dolby Atmos', occupancy: 72 },
  { name: 'Screen 03 · Standard', occupancy: 65 },
  { name: 'Screen 04 · Standard', occupancy: 51 },
]

export default function OccupancyChart() {
  return (
    <div className="bg-cine-card border border-cine-border rounded-xl p-5">

      <h3 className="text-[13px] font-semibold">
        Occupancy by screen
      </h3>

      <p className="text-[10px] text-cine-muted mt-1">
        612 of 900 seats booked today
      </p>

      <div className="space-y-5 mt-6">
        {screens.map((screen) => (
          <div key={screen.name}>

            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px]">
                {screen.name}
              </span>

              <span className="text-[9px] text-cine-muted">
                {screen.occupancy}%
              </span>
            </div>

            <div className="h-[4px] rounded-full bg-[#303039] overflow-hidden">
              <div
                className="h-full bg-cine-primary rounded-full"
                style={{ width: `${screen.occupancy}%` }}
              />
            </div>

          </div>
        ))}
      </div>

    </div>
  )
}
