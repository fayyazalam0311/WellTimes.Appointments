type EmptyStateProps = {
  message: string
}

function EmptyState({ message }: EmptyStateProps) {
  return (
    <div className="glass-card">
      <p role="status" className="py-8 text-center text-sm text-soft">
        {message}
      </p>
    </div>
  )
}

export default EmptyState