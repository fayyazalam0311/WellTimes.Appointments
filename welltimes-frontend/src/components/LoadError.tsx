import Alert from './Alert'
import Button from './Button'

type LoadErrorProps = {
  message: string
  onRetry: () => void
}

function LoadError({ message, onRetry }: LoadErrorProps) {
  return (
    <div className="mb-4 space-y-3">
      <Alert message={message} />
      <Button variant="ghost" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

export default LoadError