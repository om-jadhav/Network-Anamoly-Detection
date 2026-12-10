import Sidebar from './Sidebar'
import Header from './Header'

export default function DashboardLayout({
  navigation,
  activePage,
  setActivePage,
  sidebarOpen,
  setSidebarOpen,
  searchTerm,
  setSearchTerm,
  children,
}) {
  return (
    <div className="min-h-screen bg-[#0b1118] text-white">
      <Sidebar
        navigation={navigation}
        activePage={activePage}
        setActivePage={setActivePage}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="lg:pl-[260px]">
        <Header
          activePage={activePage}
          setSidebarOpen={setSidebarOpen}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        <main className="p-4 sm:p-7 lg:p-9">
          {children}
        </main>
      </div>
    </div>
  )
}
