
import {
  LayoutDashboard,
  Menu,
  Search,
  Bell,
  ChevronDown,
} from 'lucide-react'

export default function Header({
  activePage,
  setSidebarOpen,
  searchTerm,
  setSearchTerm,
}) {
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

      <div className="flex items-center gap-3">
        <label className="hidden items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2 md:flex">
          <Search size={15} className="text-slate-500" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search dashboard..."
            className="w-36 bg-transparent text-xs text-white outline-none placeholder:text-slate-600"
          />
          <kbd className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-slate-500">
            /
          </kbd>
        </label>

        <button
          className="relative rounded-xl border border-white/[0.08] p-2.5 text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
          aria-label="Notifications"
          title="Notifications are not connected"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </button>

        <button className="hidden items-center gap-2 rounded-xl border border-white/[0.08] px-3 py-2 text-xs text-slate-300 sm:flex">
          CIC-IDS2017
          <ChevronDown size={14} />
        </button>
      </div>
    </header>
  )
}
