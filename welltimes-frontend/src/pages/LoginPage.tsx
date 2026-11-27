import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Lock, Mail } from 'lucide-react'
import Alert from '../components/Alert'
import AuthPreview from '../components/AuthPreview'
import Button from '../components/Button'
import Input from '../components/Input'
import Logo from '../components/Logo'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Enter your email and password to continue.')
      return
    }

    setError('The API is not connected yet. That comes in the next step.')
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <main className="flex flex-col bg-white px-6 py-8 sm:px-12">
        <Logo />

        <div className="flex flex-1 items-center">
          <div className="w-full max-w-sm">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Sign in</h1>
            <p className="mt-2 text-sm text-slate-500">
              Use the email and password you registered with.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {error && <Alert message={error} />}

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
                placeholder="Enter your password"
                icon={<Lock size={18} />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Button type="submit" className="w-full">
                Sign in
              </Button>
            </form>

            <p className="mt-8 text-sm text-slate-500">
              New to WellTimes?{' '}
              <span className="font-semibold text-brand-700">Create an account</span>
            </p>
          </div>
        </div>
      </main>

      <AuthPreview />
    </div>
  )
}

export default LoginPage