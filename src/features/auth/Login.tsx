
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function Login() {
  const { signIn, isPlatformAdmin } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      const { error: loginError } = await signIn(email, password)

      if (loginError) {
        setError(loginError.message)
        return
      }

      const isAdmin = await isPlatformAdmin()

      if (isAdmin) {
        navigate('/admin', { replace: true })
      } else {
        navigate('/theatres', { replace: true })
      }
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

  return (
    <div className="min-h-screen bg-cine-bg flex items-center justify-center p-4">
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
          Welcome back
        </h2>

        <p className="text-cine-muted text-sm mb-7">
          Sign in to manage your theatre.
        </p>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">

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

          <div>
            <label className="block text-sm mb-2">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              className="w-full bg-cine-bg border border-cine-border rounded-lg px-4 py-3 text-sm outline-none focus:border-[#F50046] transition-colors"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              <p className="text-red-400 text-sm">
                {error}
              </p>
            </div>
          )}


          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#F50046] hover:bg-[#D9003D] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg py-3 text-white font-medium transition-colors duration-200"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

        </form>

        {/* Register Link */}
        <p className="text-center text-sm text-cine-muted mt-7">
          Don't have an account?{' '}

          <Link
            to="/register"
            className="text-[#F50046] hover:text-[#D9003D] font-medium transition-colors"
          >
            Register
          </Link>
        </p>

      </div>
    </div>
  )
}
