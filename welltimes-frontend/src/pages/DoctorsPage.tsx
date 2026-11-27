import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Lock, Mail, User } from 'lucide-react'
import { createDoctor } from '../api/admin'
import Alert from '../components/Alert'
import Button from '../components/Button'
import Input from '../components/Input'
import PageHeader from '../components/PageHeader'
import { useToast } from '../context/useToast'

function DoctorsPage() {
  const { showToast, showError } = useToast()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!fullName.trim() || !email.trim() || !password) {
      setError('Enter the doctor\u2019s full name, email and a temporary password.')
      return
    }

    if (password.length < 8) {
      setError('Use a password with at least 8 characters.')
      return
    }

    setSubmitting(true)

    try {
      const doctor = await createDoctor({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      })
      showToast({ kind: 'success', message: `Doctor account created for ${doctor.fullName}.` })
      setFullName('')
      setEmail('')
      setPassword('')
    } catch (err) {
      showError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Doctors"
        subtitle="Create a doctor account. The doctor signs in with these details and can then publish slots."
      />

      <form onSubmit={handleSubmit} className="glass-card max-w-xl space-y-4">
        {error && <Alert message={error} />}

        <Input
          label="Full name"
          placeholder="Dr. Full Name"
          icon={<User size={18} />}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <Input
          label="Email"
          type="email"
          placeholder="doctor@example.com"
          icon={<Mail size={18} />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Temporary password"
          type="password"
          placeholder="At least 8 characters"
          icon={<Lock size={18} />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Button type="submit" disabled={submitting}>
          {submitting ? 'Creating...' : 'Create doctor account'}
        </Button>
      </form>
    </>
  )
}

export default DoctorsPage