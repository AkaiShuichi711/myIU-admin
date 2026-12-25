import { useEffect, useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api/client'
import { ApiResponse, AuthResponse } from '../types'

// Same backdrop photo as the myIU Portal sign-in page — ties the Admin
// console visually to the rest of the myIU family while the card itself
// stays in the app's own navy/blue palette (see index.css: #0068FF, #163878).
const BACKGROUND_IMAGE = '/assets/images/loginbg.png'

export default function LoginPage() {
  const [apiStatus, setApiStatus] = useState<'connecting' | 'ready' | 'unavailable'>('connecting')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const controller = new AbortController()

    fetch(`${import.meta.env.VITE_API_URL}/actuator/health`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) {
          throw new Error(`Health check failed with status ${response.status}`)
        }

        const health: { status?: string } = await response.json()
        if (health.status !== 'UP') {
          throw new Error('Admin API is not ready')
        }

        setApiStatus('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setApiStatus('unavailable')
        }
      })

    return () => controller.abort()
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post<ApiResponse<AuthResponse>>('/auth/login', { email, password })
      const { token, name, email: adminEmail } = res.data.data
      login(token, { name, email: adminEmail })
      navigate('/users')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden p-4">
      {/* Full-page background photo */}
      <div className="fixed inset-0 z-0">
        <img src={BACKGROUND_IMAGE} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[#050B24]/45" />
      </div>

      <div className="relative z-10 w-full max-w-[380px]">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-7 justify-center">
          <div
            className="w-11 h-11 flex items-center justify-center text-white font-black text-base shrink-0 rounded-[10px] shadow-lg"
            style={{ background: 'linear-gradient(135deg,#0068FF,#2F398E)' }}
          >
            IU
          </div>
          <div>
            <p className="text-white font-bold text-[16px] leading-none">{import.meta.env.VITE_APP_NAME}</p>
            <p className="text-white/55 text-[11px] mt-1">International University</p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-[16px] bg-white/95 backdrop-blur-2xl px-8 py-9 shadow-[0_30px_80px_-20px_rgba(2,6,23,0.55)] ring-1 ring-black/[0.04]">
          <h1 className="text-[19px] font-semibold tracking-tight text-slate-900 mb-1">Sign in</h1>
          <p className="text-slate-500 text-[13px] mb-6">Administrator access only</p>

          {error && (
            <div className="mb-5 alert-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[12.5px] font-medium text-slate-600 mb-1.5">
                Email
              </label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@iu.edu.vn"
                required
                autoFocus
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-slate-600 mb-1.5">
                Password
              </label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            {apiStatus !== 'ready' && (
              <p className="text-xs text-amber-700" aria-live="polite">
                {apiStatus === 'connecting'
                  ? 'Connecting to the server. The first connection after inactivity may take longer.'
                  : 'The server is not responding yet. You can still try signing in.'}
              </p>
            )}
            <div className="pt-1">
              <button
                type="submit"
                className="w-full btn-primary text-sm font-semibold py-2.5"
                disabled={loading}
              >
                {loading ? (apiStatus === 'connecting' ? 'Starting server…' : 'Signing in…') : 'Sign in'}
              </button>
            </div>
          </form>
        </div>

        <p className="text-center text-[11.5px] text-white/45 mt-6">
          {import.meta.env.VITE_APP_NAME} — Admin console
        </p>
      </div>
    </div>
  )
}
