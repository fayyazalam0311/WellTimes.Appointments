import Button from '../components/Button'
import Logo from '../components/Logo'
import { useAuth } from '../context/useAuth'

function WelcomePage() {
  const { user, logout } = useAuth()

  if (!user) return null

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="glass-card w-full max-w-[420px] bg-white/80 p-8">
        <Logo />
        <h1 className="mt-8 text-[28px] font-extrabold tracking-tight text-ink">
          Welcome, {user.fullName}
        </h1>
        <p className="mt-1.5 text-sm text-soft">
          You are signed in as {user.role} ({user.email}).
        </p>
        <Button variant="ghost" className="mt-6" onClick={logout}>
          Sign out
        </Button>
      </div>
    </main>
  )
}

export default WelcomePage