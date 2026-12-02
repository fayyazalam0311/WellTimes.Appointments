type EmailLinkProps = {
  email: string | null
  fallback?: string
}

function EmailLink({ email, fallback = 'Email not available' }: EmailLinkProps) {
  if (!email) {
    return <p className="text-sm text-soft">{fallback}</p>
  }

  return (
    <p className="text-sm">
      <a
        href={`mailto:${email}`}
        className="break-all font-semibold text-sea underline-offset-4 hover:underline"
      >
        {email}
      </a>
    </p>
  )
}

export default EmailLink