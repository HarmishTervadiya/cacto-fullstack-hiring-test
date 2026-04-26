import type { ReactNode } from 'react'

export function PageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <div className="h-6 bg-gray-700" />
      <div className="flex-1 flex flex-col items-center px-4 pb-16">
        <div className="text-center mt-10 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">ReleaseCheck</h1>
          <p className="text-sm text-gray-500 mt-1">Your all-in-one release checklist tool</p>
        </div>
        {children}
      </div>
    </div>
  )
}
