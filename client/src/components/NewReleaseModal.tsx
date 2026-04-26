import { useState } from 'react'
import type { Release } from '../types'
import { api } from '../api'
import { CloseIcon } from './Icons'

export function NewReleaseModal({
  onClose,
  onCreate,
}: {
  onClose: () => void
  onCreate: (r: Release) => void
}) {
  const [name, setName] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !dueDate) return
    setLoading(true)
    setError(null)
    try {
      const r = await api.createRelease({ name: name.trim(), dueDate })
      onCreate(r)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create release')
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-sm bg-white rounded-lg shadow-lg border border-gray-200 mx-4">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-800">New release</h2>
          <button
            id="modal-close-btn"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <CloseIcon />
          </button>
        </div>

        <form id="new-release-form" onSubmit={handleSubmit} className="px-5 py-4 space-y-3">
          <div>
            <label htmlFor="release-name" className="block text-xs font-medium text-gray-600 mb-1">
              Release name <span className="text-red-400">*</span>
            </label>
            <input
              id="release-name"
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Version 1.0.1"
              required
              className="w-full rounded border border-gray-200 px-2.5 py-1.5 text-sm text-gray-800 placeholder:text-gray-400 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-300 transition"
            />
          </div>
          <div>
            <label htmlFor="release-due-date" className="block text-xs font-medium text-gray-600 mb-1">
              Date <span className="text-red-400">*</span>
            </label>
            <input
              id="release-due-date"
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              required
              className="w-full rounded border border-gray-200 px-2.5 py-1.5 text-sm text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-300 transition"
            />
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              id="modal-cancel-btn"
              onClick={onClose}
              className="flex-1 rounded border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              id="modal-submit-btn"
              type="submit"
              disabled={loading}
              className="flex-1 rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
            >
              {loading ? 'Creating…' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
