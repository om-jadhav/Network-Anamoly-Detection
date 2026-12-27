import PropTypes from 'prop-types'
import { useEffect, useState } from 'react'

import {
  Shield,
  X,
  Zap,
} from 'lucide-react'
import { checkApi } from '../services/api'

const API_STATUS = {
  checking: { label: 'Checking', text: 'text-slate-400', dot: 'bg-slate-400' },
  online: { label: 'Connected', text: 'text-emerald-300', dot: 'bg-emerald-400' },
  offline: { label: 'Not connected', text: 'text-amber-300', dot: 'bg-amber-400' },
}

export default function Sidebar({
  navigation,
  activePage,
  setActivePage,
  sidebarOpen,
  setSidebarOpen,
}) {
  const [apiStatus, setApiStatus] = useState('checking')
  const status = API_STATUS[apiStatus]

  // Check on load, then every 10 seconds
  useEffect(() => {
    const check = () =>
      checkApi()
        .then((ok) => setApiStatus(ok ? 'online' : 'offline'))
        .catch(() => setApiStatus('offline'))

    check()
    const timer = setInterval(check, 10000)
    return () => clearInterval(timer)
  }, [])

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/[0.07] bg-[#0e151e] transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex h-[76px] items-center gap-3 border-b border-white/[0.07] px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-[#07120f]">
            <Shield size={22} strokeWidth={2.5} />
          </div>

          <div>
            <h2 className="text-sm font-semibold tracking-wide text-white">
              NEXUS<span className="text-emerald-400">SEC</span>
            </h2>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-slate-500">
              Network intelligence
            </p>
          </div>

          <button
            className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <div className="px-4 pt-7">
          <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = activePage === item.name

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActivePage(item.name)
                    setSidebarOpen(false)
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                    active
                      ? 'bg-emerald-400/[0.10] font-medium text-emerald-300'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>

                  {active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  )}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Bottom project information */}
        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-white/[0.07] bg-[#111b25] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
              <Zap size={15} className="text-emerald-400" />
              Model workspace
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              CIC-IDS2017 · Binary classification
            </p>

            <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
              <span className="text-[11px] text-slate-500">
                API connection
              </span>

              <span className={`flex items-center gap-1.5 text-[10px] ${status.text}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                {status.label}
              </span>
            </div>
          </div>

          {/* User information */}
          <div className="mt-4 flex items-center gap-3 px-2 py-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-slate-800 text-xs font-semibold text-white">
              NJ
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-200">
                Network Analyst
              </p>
              <p className="mt-1 text-[10px] text-slate-500">
                Project workspace
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

Sidebar.propTypes = {
  navigation: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      icon: PropTypes.elementType.isRequired,
    })
  ).isRequired,
  activePage: PropTypes.string.isRequired,
  setActivePage: PropTypes.func.isRequired,
  sidebarOpen: PropTypes.bool.isRequired,
  setSidebarOpen: PropTypes.func.isRequired,
}