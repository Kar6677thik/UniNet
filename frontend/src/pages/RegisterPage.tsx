import type { FormEvent } from 'react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import axios from 'axios'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const initialState = {
  firstName: '',
  lastName: '',
  displayName: '',
  email: '',
  password: '',
}

type RegisterState = typeof initialState

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterState>(initialState)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const { login } = useAuth()

  const canSubmit = useMemo(() => {
    return Object.values(form).every((value) => value.trim().length > 0)
  }, [form])

  const handleChange = (field: keyof RegisterState) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit || loading) return
    setError(null)
    setLoading(true)

    try {
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        displayName: form.displayName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      }
      const response = await api.post('/auth/register', payload)
      login({
        token: response.data.token,
        userId: response.data.userId,
        displayName: response.data.displayName,
      })
      navigate('/', { replace: true })
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setError(String(err.response.data.message))
      } else {
        setError('We could not complete your registration. Please try again.')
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
          <h1>Create your UniNet account</h1>
          <p>Collaborate with peers, join clubs, and stay connected with campus life.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-grid">
            <label>
              <span>First name</span>
              <input
                type="text"
                autoComplete="given-name"
                required
                value={form.firstName}
                onChange={(e) => handleChange('firstName')(e.target.value)}
                placeholder="Saanvi"
              />
            </label>
            <label>
              <span>Last name</span>
              <input
                type="text"
                autoComplete="family-name"
                required
                value={form.lastName}
                onChange={(e) => handleChange('lastName')(e.target.value)}
                placeholder="Naidu"
              />
            </label>
          </div>

          <label>
            <span>Display name</span>
            <input
              type="text"
              required
              value={form.displayName}
              onChange={(e) => handleChange('displayName')(e.target.value)}
              placeholder="Saanvi N."
            />
          </label>

          <label>
            <span>Institutional email</span>
            <input
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => handleChange('email')(e.target.value)}
              placeholder="you@iare.ac.in"
            />
          </label>

          <label>
            <span>Password</span>
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => handleChange('password')(e.target.value)}
              placeholder="At least 8 characters"
            />
          </label>

          {error && <div className="auth-error">{error}</div>}

          <button className="button-primary auth-submit" type="submit" disabled={!canSubmit || loading}>
            <UserPlus size={18} />
            <span>{loading ? 'Creating account...' : 'Create account'}</span>
          </button>
        </form>

        <div className="auth-footer">
          <span>Already have an account?</span>
          <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  )
}
