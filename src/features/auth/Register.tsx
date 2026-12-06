
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setError('')
    setMessage('')

    // Validate password
    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const { error: signupError } = await signUp(
        fullName.trim(),
        email.trim(),
        password
      )

      if (signupError) {
        setError(signupError.message)
        return
      }

      setMessage(
        'Account created successfully! Please check your email and click the confirmation link. After verifying your email, sign in to register your theatre.'
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create your account. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cine-bg flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-md bg-cine-card border border-cine-border rounded-2xl p-8">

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
          Create your account
        </h2>

        <p className="text-cine-muted text-sm mb-7">
          Create your owner account to register your cinema on CineBook.
        </p>

        {/* Registration Form */}
        <form onSubmit={handleRegister} className="space-y-5">

          {/* Full Name */}
          <div>
            <label className="block text-sm mb-2">
              Full name
            </label>

            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              required
              autoComplete="name"
              maxLength={100}
              className="w-full bg-cine-bg border border-cine-border rounded-lg px-4 py-3 text-sm outline-none focus:border-[#F50046] transition-colors"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm mb-2">
              Email address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="w-full bg-cine-bg border border-cine-border rounded-lg px-4 py-3 text-sm outline-none focus:border-[#F50046] transition-colors"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm mb-2">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full bg-cine-bg border border-cine-border rounded-lg px-4 py-3 text-sm outline-none focus:border-[#F50046] transition-colors"
            />

            <p className="text-cine-muted text-xs mt-2">
              Password must be at least 8 characters.
            </p>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm mb-2">
              Confirm password
            </label>

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              required
              autoComplete="new-password"
              className="w-full bg-cine-bg border border-cine-border rounded-lg px-4 py-3 text-sm outline-none focus:border-[#F50046] transition-colors"
            />
          </div>

          {/* Success Message */}
          {message && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
              <p className="text-green-400 text-sm font-medium mb-1">
                Registration successful!
              </p>

              <p className="text-green-400/80 text-xs leading-relaxed">
                {message}
              </p>

              <button
                type="button"
                onClick={() => navigate('/login')}
                className="mt-3 text-sm text-[#F50046] font-medium hover:text-[#D9003D]"
              >
                Go to Login →
              </button>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              <p className="text-red-400 text-sm">
                {error}
              </p>
            </div>
          )}

          {/* Submit Button */}
          {!message && (
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#F50046] hover:bg-[#D9003D] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg py-3 text-white font-medium transition-colors duration-200"
            >
              {loading ? 'Creating account...' : 'Create Owner Account'}
            </button>
          )}

        </form>

        {/* Login Link */}
        <p className="text-center text-sm text-cine-muted mt-7">
          Already have an account?{' '}

          <Link
            to="/login"
            className="text-[#F50046] hover:text-[#D9003D] font-medium transition-colors"
          >
            Sign In
          </Link>
        </p>

      </div>
    </div>
  )
}
