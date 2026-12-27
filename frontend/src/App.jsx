import { useState } from 'react'
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  BrainCircuit,
  ScanSearch
} from 'lucide-react'
import DashboardLayout from './components/DashboardLayout'
import AttackAnalyticsPage from './pages/AttackAnalyticsPage'
import ModelPerformancePage from './pages/ModelPerformancePage'
import OverviewPage from './pages/OverviewPage'
import TrafficPredictionPage from './pages/TrafficPredictionPage'

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Attack Analytics', icon: ChartNoAxesCombined },
  { name: 'Model Performance', icon: BrainCircuit },
  { name: 'Traffic Prediction', icon: ScanSearch },
]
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
        : <TrafficPredictionPage />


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