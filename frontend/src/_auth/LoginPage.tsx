import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api/client'
import { ApiResponse, AuthResponse } from '../types'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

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
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: '#F4F6F8' }}
    >
      {/* Subtle top accent bar */}
      <div
        className="fixed top-0 left-0 right-0 h-[3px]"
        style={{ background: '#0068FF' }}
      />

      <div className="w-full max-w-[360px]">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div
            className="w-10 h-10 flex items-center justify-center text-white font-black text-base shrink-0"
            style={{ background: '#0068FF', borderRadius: '8px' }}
          >
            IU
          </div>
          <div>
            <p className="text-slate-900 font-bold text-[15px] leading-none">{import.meta.env.VITE_APP_NAME}</p>
            <p className="text-slate-400 text-[11px] mt-0.5">International University</p>
          </div>
        </div>

        {/* Card */}
        <div
          className="bg-white border p-8"
          style={{ borderColor: '#E0E4EB', borderRadius: '12px' }}
        >
          <h1 className="text-lg font-semibold text-slate-900 mb-0.5">Sign in</h1>
          <p className="text-slate-400 text-[13px] mb-6">Administrator access only</p>

          {error && (
            <div className="mb-5 alert-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[12.5px] font-medium text-slate-600 mb-1">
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
              <label className="block text-[12.5px] font-medium text-slate-600 mb-1">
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
            <div className="pt-1">
              <button
                type="submit"
                className="w-full btn-primary text-sm font-semibold py-2.5"
                disabled={loading}
              >
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </div>
          </form>
        </div>

        <p className="text-center text-[11px] text-slate-400 mt-5">
          {import.meta.env.VITE_APP_NAME} — Admin console
        </p>
      </div>
    </div>
  )
}
