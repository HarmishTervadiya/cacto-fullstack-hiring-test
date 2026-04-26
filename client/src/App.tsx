import { useState, useEffect, useCallback } from 'react'
import { api } from './api'
import type { Release } from './types'
import { PageLayout } from './components/PageLayout'
import { NewReleaseModal } from './components/NewReleaseModal'
import { ListView } from './pages/ListView'
import { DetailView } from './pages/DetailView'

type View = { type: 'list' } | { type: 'detail'; release: Release }

export default function App() {
  const [releases, setReleases] = useState<Release[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<View>({ type: 'list' })
  const [showModal, setShowModal] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const loadReleases = useCallback(async () => {
    setLoading(true)
    setFetchError(null)
    try {
      const data = await api.getReleases()
      setReleases(data)
    } catch (e: unknown) {
      setFetchError(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadReleases() }, [loadReleases])

  function handleCreate(r: Release) {
    setReleases(prev => [r, ...prev])
    setShowModal(false)
  }

  function handleUpdate(updated: Release) {
    setReleases(prev => prev.map(r => r.id === updated.id ? updated : r))
    if (view.type === 'detail' && view.release.id === updated.id) {
      setView({ type: 'detail', release: updated })
    }
  }

  async function handleDelete(id: number) {
    try {
      await api.deleteRelease(id)
    } catch {
      // already deleted or failed silently
    }
    setReleases(prev => prev.filter(r => r.id !== id))
    setView({ type: 'list' })
  }

  if (loading) {
    return (
      <PageLayout>
        <div className="w-full max-w-xl bg-white rounded-lg border border-gray-200 shadow-sm p-12 flex flex-col items-center gap-3">
          <div className="size-6 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
          <p className="text-sm text-gray-400">Loading releases…</p>
        </div>
      </PageLayout>
    )
  }

  if (fetchError) {
    return (
      <PageLayout>
        <div className="w-full max-w-xl bg-white rounded-lg border border-gray-200 shadow-sm p-8 text-center">
          <p className="text-sm text-red-500 mb-4">{fetchError}</p>
          <button
            onClick={loadReleases}
            className="rounded bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </PageLayout>
    )
  }

  return (
    <>
      {view.type === 'list' ? (
        <ListView
          releases={releases}
          onView={r => setView({ type: 'detail', release: r })}
          onDelete={handleDelete}
          onNew={() => setShowModal(true)}
        />
      ) : (
        <DetailView
          release={view.release}
          onBack={() => setView({ type: 'list' })}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}
      {showModal && (
        <NewReleaseModal
          onClose={() => setShowModal(false)}
          onCreate={handleCreate}
        />
      )}
    </>
  )
}
