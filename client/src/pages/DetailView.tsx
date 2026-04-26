import { useState } from 'react'
import type { Release } from '../types'
import { api } from '../api'
import { isoToDateInput } from '../utils'
import { PageLayout } from '../components/PageLayout'
import { ChevronRightIcon, TrashIcon, CheckIcon } from '../components/Icons'

export function DetailView({
  release,
  onBack,
  onUpdate,
  onDelete,
}: {
  release: Release
  onBack: () => void
  onUpdate: (r: Release) => void
  onDelete: (id: number) => void
}) {
  const [notes, setNotes] = useState(release.additionalInfo ?? '')
  const [steps, setSteps] = useState(release.steps)
  const [saving, setSaving] = useState(false)
  const [togglingStep, setTogglingStep] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  async function handleToggle(stepKey: string, checked: boolean) {
    setTogglingStep(stepKey)
    try {
      const updated = await api.toggleStep(release.id, stepKey, checked)
      setSteps(updated.steps)
      onUpdate(updated)
    } catch {
    } finally {
      setTogglingStep(null)
    }
  }

  async function handleSave() {
    setSaving(true)
    setSaveError(null)
    try {
      const updated = await api.updateRelease(release.id, notes)
      onUpdate(updated)
    } catch {
      setSaveError('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    onDelete(release.id)
  }

  return (
    <PageLayout>
      <div className="w-full max-w-xl bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <div className="flex items-center gap-1.5 text-xs">
            <button
              id="back-btn"
              onClick={onBack}
              className="text-indigo-600 hover:underline font-medium"
            >
              All releases
            </button>
            <ChevronRightIcon />
            <span className="text-gray-700 font-medium">{release.name}</span>
          </div>
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                id="cancel-delete-btn"
                onClick={() => setConfirmDelete(false)}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                Cancel
              </button>
              <button
                id="confirm-delete-btn"
                onClick={handleDelete}
                className="flex items-center gap-1 rounded bg-red-500 hover:bg-red-600 text-white text-xs font-medium px-2.5 py-1.5 transition-colors"
              >
                Delete <TrashIcon />
              </button>
            </div>
          ) : (
            <button
              id="delete-release-btn"
              onClick={() => setConfirmDelete(true)}
              className="flex items-center gap-1 rounded border border-red-200 text-red-500 hover:bg-red-50 text-xs font-medium px-2.5 py-1.5 transition-colors"
            >
              Delete <TrashIcon />
            </button>
          )}
        </div>

        <div className="px-4 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-xs font-medium text-gray-500 mb-1">Release</span>
              <p className="w-full rounded border border-gray-100 bg-gray-50 px-2.5 py-1.5 text-sm text-gray-800">{release.name}</p>
            </div>
            <div>
              <span className="block text-xs font-medium text-gray-500 mb-1">Date</span>
              <p className="w-full rounded border border-gray-100 bg-gray-50 px-2.5 py-1.5 text-sm text-gray-800">{isoToDateInput(release.dueDate)}</p>
            </div>
          </div>

          <div className="space-y-2">
            {steps.map(step => (
              <label
                key={step.id}
                htmlFor={`step-${step.id}`}
                className="flex items-center gap-2.5 cursor-pointer select-none group"
              >
                <input
                  id={`step-${step.id}`}
                  type="checkbox"
                  checked={step.completed}
                  disabled={togglingStep === step.stepKey}
                  onChange={e => handleToggle(step.stepKey, e.target.checked)}
                  className="size-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer disabled:opacity-50"
                />
                <span
                  className={`text-sm transition-colors ${
                    step.completed
                      ? 'line-through text-gray-400'
                      : 'text-gray-700 group-hover:text-gray-900'
                  }`}
                >
                  {step.label}
                </span>
              </label>
            ))}
          </div>

          <div className="border-t border-gray-100" />

          <div>
            <label htmlFor="release-notes" className="block text-xs font-semibold text-gray-600 mb-1.5">
              Additional remarks / tasks
            </label>
            <textarea
              id="release-notes"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={5}
              placeholder="Please enter any other important notes for this release"
              className="w-full rounded border border-gray-200 px-2.5 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-300 transition resize-none bg-gray-50"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5">
            {saveError && <p className="text-xs text-red-500">{saveError}</p>}
            <button
              id="save-btn"
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 rounded bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold px-3.5 py-2 transition-colors"
            >
              {saving ? 'Saving…' : (
                <>Save <CheckIcon /></>
              )}
            </button>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
