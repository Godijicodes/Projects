import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from '@/components/layout/AppShell'
import Landing from '@/pages/Landing'
import Dashboard from '@/pages/Dashboard'
import Parcels from '@/pages/Parcels'
import Documents from '@/pages/Documents'
import Risk from '@/pages/Risk'
import Compensation from '@/pages/Compensation'
import Hearings from '@/pages/Hearings'
import Audit from '@/pages/Audit'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<AppShell />}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="parcels" element={<Parcels />} />
          <Route path="documents" element={<Documents />} />
          <Route path="risk" element={<Risk />} />
          <Route path="compensation" element={<Compensation />} />
          <Route path="hearings" element={<Hearings />} />
          <Route path="audit" element={<Audit />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
