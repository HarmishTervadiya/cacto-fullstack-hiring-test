import { useState } from 'react'
import type { Release } from '../types'
import { EyeIcon, TrashIcon } from './Icons'
import { StatusBadge } from './StatusBadge'
import { formatDate } from '../utils'

export function ReleaseRow({
  release,
  isLast,
  onView,
  onDelete,
}: {
  release: Release
  isLast: boolean
  onView: (r: Release) => void
  onDelete: (id: number) => void
}) {
  const [confirm, setConfirm] = useState(false)

  return (
    <tr className={`hover:bg-gray-50/70 transition-colors ${!isLast ? 'border-b border-gray-100' : ''}`}>
      <td className="px-4 py-2.5 text-sm text-gray-800 font-medium">{release.name}</td>
      <td className="px-4 py-2.5 text-sm text-gray-500">{formatDate(release.dueDate)}</td>
      <td className="px-4 py-2.5">
        <StatusBadge status={(release.status ?? 'planned') as 'planned' | 'ongoing' | 'done'} />
      </td>
      <td className="px-4 py-2.5">
        <div className="flex items-center gap-2 justify-end">
          <button
            id={`view-${release.id}`}
            onClick={() => onView(release)}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-indigo-600 transition-colors"
          >
            View <EyeIcon />
          </button>
          {confirm ? (
            <>
              <button
                id={`cancel-del-${release.id}`}
                onClick={() => setConfirm(false)}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                Cancel
              </button>
              <button
                id={`confirm-del-${release.id}`}
                onClick={() => onDelete(release.id)}
                className="text-xs text-red-500 hover:text-red-700 font-medium"
              >
                Confirm
              </button>
            </>
          ) : (
            <button
              id={`delete-${release.id}`}
              onClick={() => setConfirm(true)}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500 transition-colors"
            >
              Delete <TrashIcon />
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}
