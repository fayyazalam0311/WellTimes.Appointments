import type { Slot } from '../types/api'

type SlotCardProps = {
  slot: Slot
}

function SlotCard({ slot }: SlotCardProps) {
  const start = new Date(slot.startTimeUtc)
  const end = new Date(slot.endTimeUtc)

  return (
    <div style={{ border: '1px solid #cbd2d9', borderRadius: 8, padding: 12, marginBottom: 12 }}>
      <strong>{slot.doctorName}</strong>
      <p>
        {start.toLocaleString()} to {end.toLocaleTimeString()}
      </p>
      <p>{slot.isBooked ? 'Booked' : 'Available'}</p>
    </div>
  )
}

export default SlotCard