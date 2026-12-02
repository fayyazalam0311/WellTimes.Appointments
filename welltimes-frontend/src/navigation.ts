import {
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  ClipboardList,
  Clock,
  Layers,
  LayoutDashboard,
  UserPlus,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Role } from './types/api'

export type NavItem = {
  label: string
  path: string
  icon: LucideIcon
}

export const navigationByRole: Record<Role, NavItem[]> = {
  Patient: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Open Slots', path: '/slots', icon: Clock },
    { label: 'My Appointments', path: '/appointments', icon: CalendarCheck },
    { label: 'Membership', path: '/membership', icon: BadgeCheck },
  ],
  Doctor: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Create Slot', path: '/slots/new', icon: CalendarPlus },
    { label: 'My Slots', path: '/my-slots', icon: CalendarClock },
    { label: 'Bookings', path: '/bookings', icon: ClipboardList },
  ],
  Admin: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Doctors', path: '/doctors', icon: UserPlus },
    { label: 'Plans', path: '/membership-plans', icon: Layers },
    { label: 'Memberships', path: '/memberships', icon: Users },
  ],
}

export const portalLabel: Record<Role, string> = {
  Patient: 'Patient Portal',
  Doctor: 'Doctor Portal',
  Admin: 'Admin Portal',
}