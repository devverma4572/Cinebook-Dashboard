
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-cine-bg flex">

      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">

        <Topbar />

        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <Outlet />
        </main>

      </div>
    </div>
  )
}
