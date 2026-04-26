import type { Release } from '../types'
import { PageLayout } from '../components/PageLayout'
import { PlusIcon } from '../components/Icons'
import { ReleaseRow } from '../components/ReleaseRow'

export function ListView({
  releases,
  onView,
  onDelete,
  onNew,
}: {
  releases: Release[]
  onView: (r: Release) => void
  onDelete: (id: number) => void
  onNew: () => void
}) {
  return (
    <PageLayout>
      <div className="w-full max-w-xl bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <button
            className="text-xs font-medium text-indigo-600 hover:underline"
            onClick={() => {}}
          >
            All releases
          </button>
          <button
            id="new-release-btn"
            onClick={onNew}
            className="flex items-center gap-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium px-3 py-1.5 transition-colors"
          >
            New release <PlusIcon />
          </button>
        </div>

        {releases.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-gray-400">No releases yet. Create your first one!</p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="px-4 py-2.5 text-xs font-semibold text-gray-500">Release</th>
                <th className="px-4 py-2.5 text-xs font-semibold text-gray-500">Date</th>
                <th className="px-4 py-2.5 text-xs font-semibold text-gray-500">Status</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {releases.map((r, i) => (
                <ReleaseRow
                  key={r.id}
                  release={r}
                  isLast={i === releases.length - 1}
                  onView={onView}
                  onDelete={onDelete}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </PageLayout>
  )
}
