import { AnimatePresence, motion } from 'framer-motion'
import { useLocation, useOutlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

function AppShell() {
  const location = useLocation()
  const outlet = useOutlet()

  return (
    <div className="grid min-h-screen gap-[18px] p-[18px] min-[820px]:grid-cols-[250px_minmax(0,1fr)]">
      <Sidebar />

      <div className="flex min-w-0 flex-col gap-[18px]">
        <TopBar />

        <main className="flex-1 rounded-[28px] border border-white/55 bg-[linear-gradient(145deg,rgba(255,255,255,0.55),rgba(255,255,255,0.28))] p-7 shadow-[0_20px_50px_-24px_rgba(6,40,61,0.5)] backdrop-blur-[24px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

export default AppShell