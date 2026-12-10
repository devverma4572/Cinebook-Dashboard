
import { useEffect, useState } from 'react'
import { Armchair } from 'lucide-react'

import type {
  SeatCategory,
  SeatData,
  SeatStatus,
} from './Seat'

interface Props {
  categories: SeatCategory[]
  selectedSeats: SeatData[]
  onApply: (
    categoryId: string,
    status: SeatStatus,
    price: number
  ) => void
}

export default function ScreenSettings({
  categories,
  selectedSeats,
  onApply,
}: Props) {
  const [categoryId, setCategoryId] = useState('')
  const [status, setStatus] = useState<SeatStatus>('available')
  const [price, setPrice] = useState(250)

  useEffect(() => {
    if (!selectedSeats.length) return

    const first = selectedSeats[0]

    setCategoryId(first.categoryId)
    setStatus(first.status)
    setPrice(first.price)
  }, [selectedSeats])

  const handleCategoryChange = (id: string) => {
    setCategoryId(id)

    const category = categories.find(item => item.id === id)

    if (category) {
      setPrice(category.price)
    }
  }

  return (
    <div className="space-y-5">

      <div>
        <h3 className="text-[12px] font-semibold">
          Seat properties
        </h3>

        <p className="text-[9px] text-cine-muted mt-1">
          Customize individual seats.
        </p>
      </div>

      {selectedSeats.length === 0 ? (
        <div className="py-8 text-center">
          <Armchair
            size={25}
            className="mx-auto text-cine-muted mb-3"
          />

          <p className="text-[10px] text-cine-muted">
            Select seats from the seating arrangement.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-[#222229] border border-cine-border rounded-lg p-3">
            <p className="text-[9px] text-cine-muted">
              Selected seats ({selectedSeats.length})
            </p>

            <p className="text-[11px] mt-2 break-words">
              {selectedSeats.map(seat => seat.id).join(', ')}
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] text-cine-muted">
              Category
            </label>

            <select
              value={categoryId}
              onChange={e => handleCategoryChange(e.target.value)}
              className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 text-[10px]"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] text-cine-muted">
              Individual ticket price (₹)
            </label>

            <input
              type="number"
              min="0"
              value={price}
              onChange={e => setPrice(Number(e.target.value))}
              className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 text-[11px]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] text-cine-muted">
              Availability
            </label>

            <select
              value={status}
              onChange={e =>
                setStatus(e.target.value as SeatStatus)
              }
              className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 text-[10px]"
            >
              <option value="available">Available</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => onApply(categoryId, status, price)}
            disabled={!categoryId || !Number.isFinite(price) || price < 0}
            className="w-full bg-cine-primary hover:bg-[#d90040] disabled:opacity-40 rounded-lg py-3 text-[10px] font-semibold"
          >
            Apply to selected seats
          </button>
        </>
      )}
    </div>
  )
}
