import { MotionConfig } from 'framer-motion'
import { BrowserRouter } from 'react-router-dom'
import AuthProvider from './context/AuthProvider'
import ConfirmProvider from './context/ConfirmProvider'
import ToastProvider from './context/ToastProvider'
import AppRoutes from './routes/AppRoutes'

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <ConfirmProvider>
          <AuthProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </AuthProvider>
        </ConfirmProvider>
      </ToastProvider>
    </MotionConfig>
  )
}

export default App