
import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabaseClient'

const inputClass =
  'w-full bg-cine-bg border border-cine-border rounded-lg px-4 py-3 text-sm outline-none focus:border-[#F50046] transition-colors'

const labelClass = 'block text-sm mb-2'

const amenitiesList = [
  'Parking',
  'Food Court',
  'Dolby Atmos',
  '3D Projection',
  'Recliner Seats',
  'Wheelchair Access',
]

interface TheatreForm {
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
}

const initialForm: TheatreForm = {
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
}

export default function TheatreRegistration() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState<TheatreForm>(initialForm)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const updateField = <K extends keyof TheatreForm>(
    field: K,
    value: TheatreForm[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const toggleAmenity = (amenity: string) => {
    const updated = form.amenities.includes(amenity)
      ? form.amenities.filter((item) => item !== amenity)
      : [...form.amenities, amenity]

    updateField('amenities', updated)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!user) {
      setError('Please sign in before registering your theatre.')
      return
    }

    if (!/^[a-zA-Z0-9-]+$/.test(form.theatreCode.trim())) {
      setError(
        'Theatre code can contain only letters, numbers and hyphens.'
      )
      return
    }

    if (form.openingTime === form.closingTime) {
      setError('Opening and closing times cannot be the same.')
      return
    }

    setLoading(true)

    try {
      const slug = form.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')

      if (!slug) {
        setError('Please enter a valid theatre name.')
        return
      }

      const { data, error: rpcError } = await supabase.rpc(
        'submit_theatre_registration',
        {
          p_name: form.name.trim(),
          p_slug: slug,
          p_theatre_code: form.theatreCode.trim().toUpperCase(),
          p_address: form.address.trim(),
          p_city: form.city.trim(),
          p_locality: form.locality.trim() || null,
          p_contact_number: form.contactNumber.trim() || null,
          p_support_email: form.supportEmail.trim() || null,
          p_about: form.about.trim() || null,
          p_amenities: form.amenities,
          p_operating_hours: {
            opening: form.openingTime,
            closing: form.closingTime,
          },
        }
      )

      if (rpcError) {
        setError(rpcError.message)
        return
      }

      if (!data) {
        setError(
          'Theatre registration could not be confirmed. Please try again.'
        )
        return
      }

      setSubmitted(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-cine-bg flex items-center justify-center">
        <p className="text-cine-muted text-sm">Checking your session...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-cine-bg flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-cine-card border border-cine-border rounded-2xl p-8 text-center">
          <h1 className="text-3xl font-bold mb-2">
            cine<span className="text-[#F50046]">.</span>
          </h1>

          <h2 className="text-xl font-semibold mt-7 mb-3">
            Sign in required
          </h2>

          <p className="text-cine-muted text-sm mb-6">
            Verify your email and sign in before registering your theatre.
          </p>

          <button
            onClick={() => navigate('/login')}
            className="w-full bg-[#F50046] hover:bg-[#D9003D] rounded-lg py-3 text-white font-medium"
          >
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-cine-bg flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-cine-card border border-cine-border rounded-2xl p-8">

          <div className="mb-8">
            <h1 className="text-3xl font-bold">
              cine<span className="text-[#F50046]">.</span>
            </h1>

            <p className="text-cine-muted text-xs mt-2 tracking-wide">
              CINEBOOK THEATRE WORKSPACE
            </p>
          </div>

          <div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center mb-5">
            <span className="text-yellow-400 text-2xl">✓</span>
          </div>

          <h2 className="text-2xl font-semibold mb-3">
            Registration submitted
          </h2>

          <p className="text-cine-muted text-sm mb-6">
            Your theatre registration has been submitted successfully.
            Our team will review the information before activating your
            theatre workspace.
          </p>

          <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4 mb-6">
            <p className="text-yellow-400 text-sm font-medium">
              Pending approval
            </p>
            <p className="text-cine-muted text-xs mt-1">
              You will receive dashboard access after approval.
            </p>
          </div>

          <p className="text-cine-muted text-xs">
            Signed in as {user.email}
          </p>

        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cine-bg flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-2xl bg-cine-card border border-cine-border rounded-2xl p-8">

        {/* Brand */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            cine<span className="text-[#F50046]">.</span>
          </h1>

          <p className="text-cine-muted text-xs mt-2 tracking-wide">
            CINEBOOK THEATRE WORKSPACE
          </p>
        </div>

        {/* Heading */}
        <h2 className="text-2xl font-semibold mb-2">
          Register your theatre
        </h2>

        <p className="text-cine-muted text-sm mb-7">
          Enter your cinema details to apply for a CineBook theatre account.
        </p>

        <form onSubmit={handleSubmit} className="space-y-7">

          {/* Basic Information */}
          <section className="space-y-4">
            <h3 className="text-sm font-semibold">
              Basic information
            </h3>

            <div>
              <label className={labelClass}>Theatre name *</label>
              <input
                type="text"
                className={inputClass}
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. CineBook Cinemas"
                required
                maxLength={120}
              />
            </div>

            <div>
              <label className={labelClass}>Theatre code *</label>
              <input
                type="text"
                className={inputClass}
                value={form.theatreCode}
                onChange={(e) =>
                  updateField('theatreCode', e.target.value)
                }
                placeholder="e.g. CINE-MNP-01"
                required
                maxLength={30}
              />
              <p className="text-cine-muted text-xs mt-2">
                Use a unique code to identify your cinema location.
              </p>
            </div>

            <div>
              <label className={labelClass}>About your theatre</label>
              <textarea
                className={inputClass}
                rows={3}
                value={form.about}
                onChange={(e) => updateField('about', e.target.value)}
                placeholder="Briefly describe your cinema..."
                maxLength={1000}
              />
            </div>
          </section>

          {/* Location */}
          <section className="space-y-4">
            <h3 className="text-sm font-semibold">
              Location information
            </h3>

            <div>
              <label className={labelClass}>Full address *</label>
              <textarea
                className={inputClass}
                rows={2}
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Building, street, landmark and postal code"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>City *</label>
                <input
                  type="text"
                  className={inputClass}
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="City"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Locality</label>
                <input
                  type="text"
                  className={inputClass}
                  value={form.locality}
                  onChange={(e) => updateField('locality', e.target.value)}
                  placeholder="Area or locality"
                />
              </div>
            </div>
          </section>

          {/* Contact */}
          <section className="space-y-4">
            <h3 className="text-sm font-semibold">
              Contact information
            </h3>

            <div>
              <label className={labelClass}>Contact number</label>
              <input
                type="tel"
                className={inputClass}
                value={form.contactNumber}
                onChange={(e) =>
                  updateField('contactNumber', e.target.value)
                }
                placeholder="Theatre contact number"
                autoComplete="tel"
              />
            </div>

            <div>
              <label className={labelClass}>Support email</label>
              <input
                type="email"
                className={inputClass}
                value={form.supportEmail}
                onChange={(e) =>
                  updateField('supportEmail', e.target.value)
                }
                placeholder="support@example.com"
              />
            </div>
          </section>

          {/* Amenities */}
          <section className="space-y-4">
            <h3 className="text-sm font-semibold">
              Theatre amenities
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {amenitiesList.map((amenity) => (
                <label
                  key={amenity}
                  className="flex items-center gap-3 text-sm text-cine-muted cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={form.amenities.includes(amenity)}
                    onChange={() => toggleAmenity(amenity)}
                    className="accent-[#F50046] w-4 h-4"
                  />
                  {amenity}
                </label>
              ))}
            </div>
          </section>

          {/* Operating Hours */}
          <section className="space-y-4">
            <h3 className="text-sm font-semibold">
              Operating hours
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Opening time *</label>
                <input
                  type="time"
                  className={inputClass}
                  value={form.openingTime}
                  onChange={(e) =>
                    updateField('openingTime', e.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Closing time *</label>
                <input
                  type="time"
                  className={inputClass}
                  value={form.closingTime}
                  onChange={(e) =>
                    updateField('closingTime', e.target.value)
                  }
                  required
                />
              </div>
            </div>
          </section>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#F50046] hover:bg-[#D9003D] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg py-3 text-white font-medium transition-colors"
          >
            {loading ? 'Submitting...' : 'Submit Theatre for Approval'}
          </button>

          <p className="text-center text-xs text-cine-muted">
            Logged in as {user.email}
          </p>

        </form>
      </div>
    </div>
  )
}
