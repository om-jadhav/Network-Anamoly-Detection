import PropTypes from 'prop-types'
import { LayoutDashboard, Menu } from 'lucide-react'

export default function Header({ activePage, setSidebarOpen }) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-4 border-b border-white/[0.07] bg-[#0b1118]/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-lg border border-white/10 p-2 text-slate-300 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={19} />
        </button>

        <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
          <LayoutDashboard size={15} />
          <span>Workspace</span>
          <span>/</span>
        </div>

        <span className="truncate text-sm font-medium text-white">
          {activePage}
        </span>
      </div>

      <span className="hidden rounded-xl border border-white/[0.08] px-3 py-2 text-xs text-slate-300 sm:block">
        CIC-IDS2017
      </span>
    </header>
  )
}

Header.propTypes = {
  activePage: PropTypes.string.isRequired,
  setSidebarOpen: PropTypes.func.isRequired,
}