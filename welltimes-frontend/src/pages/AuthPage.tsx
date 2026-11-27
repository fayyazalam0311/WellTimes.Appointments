import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { motion } from 'framer-motion'
import { Lock, Mail, User } from 'lucide-react'
import { ApiError } from '../api/http'
import Alert from '../components/Alert'
import Button from '../components/Button'
import Input from '../components/Input'
import Logo from '../components/Logo'
import { useAuth } from '../context/useAuth'

type Mode = 'login' | 'register'

function AuthPage() {
  const { login, register } = useAuth()

  const [mode, setMode] = useState<Mode>('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isLogin = mode === 'login'

  function switchMode() {
    setMode(isLogin ? 'register' : 'login')
    setError('')
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!isLogin && !fullName.trim()) {
      setError('Enter your full name.')
      return
    }

    if (!email.trim() || !password) {
      setError('Enter your email and password to continue.')
      return
    }

    if (!isLogin && password.length < 8) {
      setError('Use a password with at least 8 characters.')
      return
    }

    setSubmitting(true)

    try {
      if (isLogin) {
        await login(email.trim(), password)
      } else {
        await register(fullName.trim(), email.trim(), password)
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-card w-full max-w-[420px] bg-white/80 p-8"
      >
        <Logo />

        <h1 className="mt-8 text-[28px] font-extrabold tracking-tight text-ink">
          {isLogin ? 'Sign in' : 'Create your account'}
        </h1>
        <p className="mt-1.5 text-sm text-soft">
          {isLogin
            ? 'Use the email and password you registered with.'
            : 'Patients can book appointments right after signing up.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {error && <Alert message={error} />}

          {!isLogin && (
            <Input
              label="Full name"
              placeholder="Your full name"
              icon={<User size={18} />}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          )}

          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            icon={<Mail size={18} />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            placeholder={isLogin ? 'Enter your password' : 'At least 8 characters'}
            icon={<Lock size={18} />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Please wait...' : isLogin ? 'Sign in' : 'Create account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-soft">
          {isLogin ? 'New to WellTimes? ' : 'Already have an account? '}
          <button
            type="button"
            onClick={switchMode}
            className="font-bold text-sea underline-offset-4 hover:underline"
          >
            {isLogin ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </motion.div>
    </main>
  )
}

export default AuthPage