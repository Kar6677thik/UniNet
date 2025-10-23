import type { FormEvent } from 'react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import axios from 'axios'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

type LoginState = {
  email: string
  password: string
}

type LocationState = {
  from?: { pathname: string }
}

export default function LoginPage() {
  const [form, setForm] = useState<LoginState>({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const handleChange = (key: keyof LoginState) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const response = await api.post('/auth/login', {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      })
      login({
        token: response.data.token,
        userId: response.data.userId,
        displayName: response.data.displayName,
      })
      const state = location.state as LocationState | null
      const redirectTo = state?.from?.pathname ?? '/'
      navigate(redirectTo, { replace: true })
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setError(String(err.response.data.message))
      } else {
        setError('Unable to sign in. Check your credentials and try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">UniNet</div>
          <h1>Welcome back</h1>
          <p>Sign in with your institutional email to access UniNet.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => handleChange('email')(event.target.value)}
              placeholder="you@iare.ac.in"
            />
          </label>

          <label>
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(event) => handleChange('password')(event.target.value)}
              placeholder="Enter your password"
            />
          </label>

          {error && <div className="auth-error">{error}</div>}

          <button className="button-primary auth-submit" type="submit" disabled={loading}>
            <LogIn size={18} />
            <span>{loading ? 'Signing in...' : 'Sign in'}</span>
          </button>
        </form>

        <div className="auth-footer">
          <span>New to UniNet?</span>
          <Link to="/register">Create an account</Link>
        </div>
      </div>
    </div>
  )
}
