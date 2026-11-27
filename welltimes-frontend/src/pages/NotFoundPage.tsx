import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'

function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" subtitle="The page you asked for does not exist." />
      <Link
        to="/dashboard"
        className="inline-flex items-center rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-navy"
      >
        Back to dashboard
      </Link>
    </>
  )
}

export default NotFoundPage