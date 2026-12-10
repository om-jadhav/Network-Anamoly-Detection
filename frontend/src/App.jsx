import { useState } from 'react'
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  BrainCircuit,
  ScanSearch,
  Clock3
} from 'lucide-react'
import DashboardLayout from './components/DashboardLayout'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import AttackAnalyticsPage from './pages/AttackAnalyticsPage'
import ModelPerformancePage from './pages/ModelPerformancePage'
import OverviewPage from './pages/OverviewPage'

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Attack Analytics', icon: ChartNoAxesCombined },
  { name: 'Model Performance', icon: BrainCircuit },
  { name: 'Traffic Prediction', icon: ScanSearch },
]
function PlaceholderPage({ page }) {
  const details = {
    'Attack Analytics': {
      icon: ChartNoAxesCombined,
      title: 'Attack Analytics',
      description: 'Explore attack categories and their historical detection performance.',
    },
    'Model Performance': {
      icon: BrainCircuit,
      title: 'Model Performance',
      description: 'Review the trained model’s evaluation metrics and classification results.',
    },
    'Traffic Prediction': {
      icon: ScanSearch,
      title: 'Traffic Prediction',
      description: 'Prepare a network-flow feature submission interface for the FastAPI model endpoint.',
    },
  }

  const item = details[page] ?? details['Attack Analytics']
  const Icon = item.icon

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.06] text-emerald-300">
          <Icon size={28} />
        </div>
        <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-emerald-400">
          Dashboard module
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-white">{item.title}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">{item.description}</p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#101720] px-4 py-3 text-xs text-slate-400">
          <Clock3 size={15} />
          Detailed module coming next
        </div>
      </div>
    </div>
  )
}


export default function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const pageContent = activePage === 'Overview'
    ? <OverviewPage />
    : activePage === 'Model Performance'
      ? <ModelPerformancePage />
      : activePage === 'Attack Analytics'
        ? <AttackAnalyticsPage />
        : <PlaceholderPage page={activePage} />


  return (
    <DashboardLayout
      navigation={navigation}
      activePage={activePage}
      setActivePage={setActivePage}
      sidebarOpen={sidebarOpen}
      setSidebarOpen={setSidebarOpen}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
    >
      {searchTerm.trim() ? (
        <div className="mb-5 rounded-xl border border-white/[0.08] bg-[#101720] p-4 text-sm text-slate-400">
          Search is a UI placeholder. Backend search will be added later.
        </div>
      ) : null}

      {pageContent}

      <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-white/[0.07] py-5 text-xs text-slate-600 sm:flex-row">
        <span>NEXUSSEC · Network Anomaly Detection</span>
        <span>Research prototype · CIC-IDS2017 evaluation</span>
      </footer>
    </DashboardLayout>
  )

}