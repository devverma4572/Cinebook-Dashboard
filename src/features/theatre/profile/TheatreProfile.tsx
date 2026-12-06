
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Check, Save } from 'lucide-react'
import { useAuth } from '../../../contexts/AuthContext'
import { supabase } from '../../../lib/supabaseClient'

const amenitiesList = [
  'Parking',
  'Food Court',
  'Dolby Atmos',
  '3D Projection',
  'Recliner Seats',
  'Wheelchair Access',
]

interface TheatreForm {
  id: string
  name: string
  theatreCode: string
  address: string
  city: string
  locality: string
  contactNumber: string
  supportEmail: string
  about: string
  amenities: string[]
  openingTime: string
  closingTime: string
  approvalStatus: string
}

const initialForm: TheatreForm = {
  id: '',
  name: '',
  theatreCode: '',
  address: '',
  city: '',
  locality: '',
  contactNumber: '',
  supportEmail: '',
  about: '',
  amenities: [],
  openingTime: '09:00',
  closingTime: '23:00',
  approvalStatus: 'pending',
}

export default function TheatreProfile() {
  const { user } = useAuth()

  const [theatre, setTheatre] = useState<TheatreForm>(initialForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const inputClass =
    'w-full bg-[#222229] border border-[#2b2b33] rounded-lg px-3 py-2.5 text-[11px] text-white outline-none focus:border-cine-primary transition-colors'

  const labelClass = 'block text-[10px] text-cine-muted mb-2'

  const updateField = <K extends keyof TheatreForm>(
    field: K,
    value: TheatreForm[K]
  ) => {
    setTheatre((prev) => ({ ...prev, [field]: value }))
    setSaved(false)
  }

  const loadTheatre = useCallback(async () => {
    if (!user) {
      setError('Please sign in to view your theatre profile.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      // Find the signed-in user's active theatre membership.
      const { data: membership, error: membershipError } = await supabase
        .from('theatre_members')
        .select('theatre_id')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .in('role', ['owner', 'admin', 'manager'])
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle()

      if (membershipError) throw membershipError

      if (!membership) {
        setError('No active theatre membership was found for your account.')
        return
      }

      // Fetch the actual theatre record.
      const { data, error: theatreError } = await supabase
        .from('theatres')
        .select(
          'id, name, theatre_code, address, city, locality, contact_number, support_email, about, amenities, operating_hours, approval_status'
        )
        .eq('id', membership.theatre_id)
        .single()

      if (theatreError) throw theatreError

      const hours = data.operating_hours ?? {}

      setTheatre({
        id: data.id,
        name: data.name ?? '',
        theatreCode: data.theatre_code ?? '',
        address: data.address ?? '',
        city: data.city ?? '',
        locality: data.locality ?? '',
        contactNumber: data.contact_number ?? '',
        supportEmail: data.support_email ?? '',
        about: data.about ?? '',
        amenities: data.amenities ?? [],
        openingTime: hours.opening ?? '09:00',
        closingTime: hours.closing ?? '23:00',
        approvalStatus: data.approval_status ?? 'pending',
      })
    } catch (err) {
      console.error('Error loading theatre profile:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load theatre profile.'
      )
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadTheatre()
  }, [loadTheatre])

  const toggleAmenity = (amenity: string) => {
    const updated = theatre.amenities.includes(amenity)
      ? theatre.amenities.filter((item) => item !== amenity)
      : [...theatre.amenities, amenity]

    updateField('amenities', updated)
  }

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSaved(false)

    if (!theatre.id) {
      setError('Theatre information is not loaded.')
      return
    }

    if (!/^[a-zA-Z0-9-]+$/.test(theatre.theatreCode.trim())) {
      setError('Theatre code can contain only letters, numbers and hyphens.')
      return
    }

    if (theatre.openingTime === theatre.closingTime) {
      setError('Opening and closing times cannot be the same.')
      return
    }

    const slug = theatre.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')

    if (!slug) {
      setError('Please enter a valid theatre name.')
      return
    }

    setSaving(true)

    try {
      const { error: updateError } = await supabase
        .from('theatres')
        .update({
          name: theatre.name.trim(),
          slug,
          theatre_code: theatre.theatreCode.trim().toUpperCase(),
          address: theatre.address.trim(),
          city: theatre.city.trim(),
          locality: theatre.locality.trim() || null,
          contact_number: theatre.contactNumber.trim() || null,
          support_email: theatre.supportEmail.trim() || null,
          about: theatre.about.trim() || null,
          amenities: theatre.amenities,
          operating_hours: {
            opening: theatre.openingTime,
            closing: theatre.closingTime,
          },
          updated_at: new Date().toISOString(),
        })
        .eq('id', theatre.id)

      if (updateError) throw updateError

      setSaved(true)
    } catch (err) {
      console.error('Error saving theatre profile:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save theatre changes.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-cine-muted text-sm">
          Loading theatre profile...
        </p>
      </div>
    )
  }

  if (error && !theatre.id) {
    return (
      <div className="bg-cine-card border border-cine-border rounded-xl p-6">
        <p className="text-red-400 text-sm">{error}</p>
        <button
          onClick={loadTheatre}
          className="mt-4 bg-cine-primary rounded-lg px-4 py-2 text-xs"
        >
          Try again
        </button>
      </div>
    )
  }

  const statusStyles: Record<string, string> = {
    approved: 'bg-[#15392f] text-[#53d9ac]',
    pending: 'bg-yellow-500/10 text-yellow-400',
    rejected: 'bg-red-500/10 text-red-400',
  }

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            Theatre Profile
          </h1>
          <p className="text-[11px] text-cine-muted mt-2">
            Your cinema's details, all in one place.
          </p>
        </div>

        <button
          type="submit"
          form="theatre-profile-form"
          disabled={saving}
          className="bg-cine-primary hover:bg-[#d90040] disabled:opacity-50 px-5 py-2.5 rounded-lg flex items-center gap-2 text-[10px] font-semibold transition-colors"
        >
          <Save size={13} />
          {saving ? 'Saving...' : saved ? 'Saved' : 'Save changes'}
        </button>
      </div>

      {/* Theatre identity card */}
      <div className="bg-cine-card border border-cine-border rounded-xl px-5 py-5 flex justify-between items-start gap-4">
        <div>
          <h2 className="text-[15px] font-semibold">
            {theatre.name}
          </h2>

          <p className="text-[10px] text-cine-muted mt-2">
            {[theatre.locality, theatre.city].filter(Boolean).join(', ')}
            <span className="mx-2">·</span>
            Theatre ID: {theatre.id.slice(0, 8).toUpperCase()}
          </p>
        </div>

        <span
          className={`rounded-md px-3 py-1 text-[9px] font-medium capitalize ${
            statusStyles[theatre.approvalStatus] ??
            'bg-gray-500/10 text-gray-400'
          }`}
        >
          {theatre.approvalStatus}
        </span>
      </div>

      {/* Main content */}
      <form
        id="theatre-profile-form"
        onSubmit={handleSave}
        className="grid grid-cols-1 xl:grid-cols-[1.8fr_0.9fr] gap-4"
      >
        {/* Theatre information */}
        <div className="bg-cine-card border border-cine-border rounded-xl p-5">
          <h3 className="text-[12px] font-semibold mb-6">
            Theatre information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-5">
            <div>
              <label className={labelClass}>Theatre name *</label>
              <input
                required
                maxLength={120}
                className={inputClass}
                value={theatre.name}
                onChange={(e) => updateField('name', e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Theatre code *</label>
              <input
                required
                maxLength={30}
                className={inputClass}
                value={theatre.theatreCode}
                onChange={(e) =>
                  updateField('theatreCode', e.target.value)
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>About the theatre</label>
              <textarea
                rows={4}
                maxLength={1000}
                className={`${inputClass} resize-none`}
                value={theatre.about}
                onChange={(e) => updateField('about', e.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Full address *</label>
              <textarea
                required
                rows={2}
                className={`${inputClass} resize-none`}
                value={theatre.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Building, street, landmark and postal code"
              />
            </div>

            <div>
              <label className={labelClass}>City *</label>
              <input
                required
                className={inputClass}
                value={theatre.city}
                onChange={(e) => updateField('city', e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Locality</label>
              <input
                className={inputClass}
                value={theatre.locality}
                onChange={(e) => updateField('locality', e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Contact number</label>
              <input
                type="tel"
                autoComplete="tel"
                className={inputClass}
                value={theatre.contactNumber}
                onChange={(e) =>
                  updateField('contactNumber', e.target.value)
                }
              />
            </div>

            <div>
              <label className={labelClass}>Support email</label>
              <input
                type="email"
                className={inputClass}
                value={theatre.supportEmail}
                onChange={(e) =>
                  updateField('supportEmail', e.target.value)
                }
              />
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="bg-cine-card border border-cine-border rounded-xl p-5 space-y-6">
          {/* Amenities */}
          <div>
            <h3 className="text-[12px] font-semibold mb-5">
              Theatre amenities
            </h3>

            <div className="space-y-4">
              {amenitiesList.map((amenity) => (
                <label
                  key={amenity}
                  className="flex items-center gap-2 text-[10px] text-gray-300 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={theatre.amenities.includes(amenity)}
                    onChange={() => toggleAmenity(amenity)}
                    className="accent-[#F50046] w-4 h-4"
                  />
                  {amenity}
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-cine-border" />

          {/* Operating hours */}
          <div>
            <h3 className="text-[12px] font-semibold mb-4">
              Operating hours
            </h3>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Opening time</label>
                <input
                  type="time"
                  required
                  className={inputClass}
                  value={theatre.openingTime}
                  onChange={(e) =>
                    updateField('openingTime', e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Closing time</label>
                <input
                  type="time"
                  required
                  className={inputClass}
                  value={theatre.closingTime}
                  onChange={(e) =>
                    updateField('closingTime', e.target.value)
                  }
                />
              </div>
            </div>
          </div>

          <div className="border-t border-cine-border" />

          <p className="text-[9px] leading-relaxed text-cine-muted">
            Profile updates are saved to your theatre record. Changes to
            your public theatre listing may require admin review.
          </p>
        </div>
      </form>

      {/* Save feedback */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
          <p className="text-red-400 text-[11px]">{error}</p>
        </div>
      )}

      {saved && (
        <div className="text-[11px] text-cine-success flex items-center gap-2">
          <Check size={14} />
          Theatre profile updated successfully.
        </div>
      )}
    </div>
  )
}
