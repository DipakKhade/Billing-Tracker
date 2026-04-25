import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import BillForm from './components/billform'
import Appbar from './components/appbar'
import { Toaster } from 'sonner'
import SummaryReport from './components/summaryreport'

function App() {

  return (
  <>
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100">
        <Appbar/>
        <Toaster />
        <Routes>
          <Route path="/" element={<BillForm />} />
          <Route path="/summary" element={<SummaryReport />} />
        </Routes>
      </div>
    </BrowserRouter>
  </>
  )
}

export default App
