import LinkButton from '../components/LinkButton'
import PageHeader from '../components/PageHeader'
import { useAuth } from '../context/useAuth'
import { formatLongDate, getFirstName, getGreeting } from '../utils/format'
import AdminDashboard from './dashboards/AdminDashboard'
import DoctorDashboard from './dashboards/DoctorDashboard'
import PatientDashboard from './dashboards/PatientDashboard'

function DashboardPage() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <>
      <PageHeader
        title={`${getGreeting()}, ${getFirstName(user.fullName)}`}
        subtitle={formatLongDate()}
        actions={
          <>
            {user.role === 'Patient' && <LinkButton to="/slots">Book a slot</LinkButton>}
            {user.role === 'Doctor' && <LinkButton to="/slots/new">Create slot</LinkButton>}
            {user.role === 'Admin' && <LinkButton to="/doctors">Add a doctor</LinkButton>}
          </>
        }
      />

      {user.role === 'Patient' && <PatientDashboard />}
      {user.role === 'Doctor' && <DoctorDashboard />}
      {user.role === 'Admin' && <AdminDashboard />}
    </>
  )
}

export default DashboardPage