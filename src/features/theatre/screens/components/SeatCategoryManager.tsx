
import { useState } from 'react'
import { Plus, Trash2, Pencil, Check, X } from 'lucide-react'

import type { SeatCategory } from './Seat'

interface Props {
  categories: SeatCategory[]
  onAdd: (category: Omit<SeatCategory, 'id'>) => void
  onUpdate: (category: SeatCategory) => void
  onDelete: (id: string) => void
}

const emptyForm = {
  name: '',
  price: '250',
  color: '#754052',
}

export default function SeatCategoryManager({
  categories,
  onAdd,
  onUpdate,
  onDelete,
}: Props) {
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)

  const editingCategory = categories.find(
    category => category.id === editingId
  )

  const handleSubmit = () => {
    const name = form.name.trim()
    const price = Number(form.price)

    if (!name || !Number.isFinite(price) || price < 0) return

    if (editingId) {
      if (editingCategory) {
        onUpdate({
          ...editingCategory,
          name,
          price,
          color: form.color,
        })
      }
    } else {
      onAdd({
        name,
        price,
        color: form.color,
      })
    }

    setForm(emptyForm)
    setEditingId(null)
  }

  const handleEdit = (category: SeatCategory) => {
    setEditingId(category.id)

    setForm({
      name: category.name,
      price: String(category.price),
      color: category.color,
    })
  }

  const handleCancel = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  return (
    <div className="space-y-4">

      <div className="flex items-center justify-between">
        <h3 className="text-[12px] font-semibold">
          Seat categories
        </h3>

        <span className="text-[9px] text-cine-muted">
          {categories.length} categories
        </span>
      </div>

      {/* Existing categories */}
      <div className="space-y-2">
        {categories.map(category => (
          <div
            key={category.id}
            className="flex items-center justify-between gap-2 bg-[#222229] border border-cine-border rounded-lg p-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-4 h-4 rounded border border-white/20 shrink-0"
                style={{ backgroundColor: category.color }}
              />

              <div className="min-w-0">
                <p className="text-[10px] font-medium truncate">
                  {category.name}
                </p>

                <p className="text-[9px] text-cine-muted">
                  ₹{category.price}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleEdit(category)}
                className="p-2 text-cine-muted hover:text-white"
                title="Edit category"
              >
                <Pencil size={12} />
              </button>

              <button
                type="button"
                onClick={() => onDelete(category.id)}
                className="p-2 text-cine-muted hover:text-red-400"
                title="Delete category"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / edit form */}
      <div className="border-t border-cine-border pt-4 space-y-3">

        <p className="text-[11px] font-medium">
          {editingId ? 'Edit category' : 'Create new category'}
        </p>

        <div className="space-y-1">
          <label className="text-[9px] text-cine-muted">
            Category name
          </label>

          <input
            value={form.name}
            onChange={e =>
              setForm(current => ({
                ...current,
                name: e.target.value,
              }))
            }
            placeholder="e.g. Diamond"
            maxLength={40}
            className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 text-[10px] outline-none focus:border-cine-primary"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] text-cine-muted">
            Default ticket price (₹)
          </label>

          <input
            type="number"
            min="0"
            step="1"
            value={form.price}
            onChange={e =>
              setForm(current => ({
                ...current,
                price: e.target.value,
              }))
            }
            className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 text-[10px] outline-none focus:border-cine-primary"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] text-cine-muted">
            Category color
          </label>

          <div className="flex items-center gap-3 bg-[#222229] border border-cine-border rounded-lg px-3 py-2">
            <input
              type="color"
              value={form.color}
              onChange={e =>
                setForm(current => ({
                  ...current,
                  color: e.target.value,
                }))
              }
              className="w-8 h-8 bg-transparent cursor-pointer"
            />

            <span className="text-[10px] text-cine-muted">
              {form.color.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={
              !form.name.trim() ||
              !Number.isFinite(Number(form.price)) ||
              Number(form.price) < 0
            }
            onClick={handleSubmit}
            className="flex-1 flex items-center justify-center gap-2 bg-cine-primary hover:bg-[#d90040] disabled:opacity-40 rounded-lg py-2.5 text-[10px] font-semibold"
          >
            {editingId ? <Check size={13} /> : <Plus size={13} />}
            {editingId ? 'Update category' : 'Add category'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={handleCancel}
              className="px-3 border border-cine-border rounded-lg"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
