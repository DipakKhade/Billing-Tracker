import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import BillForm from './components/billform'
import Appbar from './components/appbar'
import { Toaster } from 'sonner'
import SummaryReport from './components/summaryreport'
import Login from './pages/login'
import Approval from './pages/approval'
import { AuthProvider } from './context/auth'
import ProtectedRoute from './components/protectedroute'

function App() {

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-100">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/*"
              element={
                <>
                  <Appbar />
                  <Toaster />
                  <Routes>
                    <Route
                      path="/"
                      element={
                        <ProtectedRoute allowedRoles={["clerk"]}>
                          <BillForm />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/summary"
                      element={
                        <ProtectedRoute allowedRoles={["clerk", "local", "district", "state"]}>
                          <SummaryReport />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/approval"
                      element={
                        <ProtectedRoute allowedRoles={["local", "district", "state"]}>
                          <Approval />
                        </ProtectedRoute>
                      }
                    />
                  </Routes>
                </>
              }
            />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
