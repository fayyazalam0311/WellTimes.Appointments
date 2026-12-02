import type { MembershipStatus } from '../types/api'
import Badge from './Badge'

const tones: Record<MembershipStatus, 'success' | 'neutral' | 'danger'> = {
  Active: 'success',
  Expired: 'neutral',
  Cancelled: 'danger',
}

type MembershipStatusBadgeProps = {
  status: MembershipStatus
}

function MembershipStatusBadge({ status }: MembershipStatusBadgeProps) {
  return <Badge tone={tones[status]}>{status}</Badge>
}

export default MembershipStatusBadge