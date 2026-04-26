type Status = 'planned' | 'ongoing' | 'done'

export function StatusBadge({ status }: { status: Status }) {
  const map: Record<Status, { label: string; cls: string }> = {
    done:    { label: 'Done',    cls: 'bg-green-100 text-green-700 border border-green-200' },
    ongoing: { label: 'Ongoing', cls: 'bg-orange-100 text-orange-700 border border-orange-200' },
    planned: { label: 'Planned', cls: 'bg-gray-100 text-gray-600 border border-gray-200' },
  }
  const cfg = map[status] ?? map.planned
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${cfg.cls}`}>
      {cfg.label}
    </span>
  )
}
