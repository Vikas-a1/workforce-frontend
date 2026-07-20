import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { PublicLayout } from './layouts/PublicLayout'
import { DashboardLayout } from './layouts/DashboardLayout'
import { ProtectedRoute } from './routes/ProtectedRoute'
import LandingPage from './pages/public/LandingPage'
import EmployeeListingPage from './pages/public/EmployeeListingPage'
import EmployeeDetailPage from './pages/public/EmployeeDetailPage'
import { AboutPage, ContactPage } from './pages/public/StaticPages'
import LoginPage from './pages/auth/LoginPage'
import RegisterEmployeePage from './pages/auth/RegisterEmployeePage'
import RegisterClientPage from './pages/auth/RegisterClientPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminEmployeesPage from './pages/admin/AdminEmployeesPage'
import AdminClientsPage from './pages/admin/AdminClientsPage'
import AdminBookingsPage from './pages/admin/AdminBookingsPage'
import NotificationsPage, { SettingsPage } from './pages/shared/NotificationsPage'
import EmployeeDashboard from './pages/employee/EmployeeDashboard'
import EmployeeJobsPage from './pages/employee/EmployeeJobsPage'
import EmployeeTeamPage from './pages/employee/EmployeeTeamPage'
import EmployeeDocumentsPage from './pages/employee/EmployeeDocumentsPage'
import EmployeeProfilePage from './pages/employee/EmployeeProfilePage'
import ClientDashboard from './pages/client/ClientDashboard'
import ClientBrowsePage from './pages/client/ClientBrowsePage'
import BookEmployeesPage from './pages/client/BookEmployeesPage'
import ClientBookingsPage from './pages/client/ClientBookingsPage'
import ClientInvoicesPage, { ClientProfilePage } from './pages/client/ClientInvoicesPage'

const qc = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route index element={<LandingPage />} />
                <Route path="employees" element={<EmployeeListingPage />} />
                <Route path="employees/:id" element={<EmployeeDetailPage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="register/employee" element={<RegisterEmployeePage />} />
                <Route path="register/client" element={<RegisterClientPage />} />
              </Route>

              <Route element={<ProtectedRoute roles={['admin']} />}>
                <Route path="/admin" element={<DashboardLayout role="admin" />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="employees" element={<AdminEmployeesPage />} />
                  <Route path="clients" element={<AdminClientsPage />} />
                  <Route path="bookings" element={<AdminBookingsPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute roles={['employee']} />}>
                <Route path="/employee" element={<DashboardLayout role="employee" />}>
                  <Route index element={<EmployeeDashboard />} />
                  <Route path="jobs" element={<EmployeeJobsPage />} />
                  <Route path="team" element={<EmployeeTeamPage />} />
                  <Route path="documents" element={<EmployeeDocumentsPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="profile" element={<EmployeeProfilePage />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute roles={['client']} />}>
                <Route path="/client" element={<DashboardLayout role="client" />}>
                  <Route index element={<ClientDashboard />} />
                  <Route path="browse" element={<ClientBrowsePage />} />
                  <Route path="book" element={<BookEmployeesPage />} />
                  <Route path="bookings" element={<ClientBookingsPage />} />
                  <Route path="invoices" element={<ClientInvoicesPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="profile" element={<ClientProfilePage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster position="top-right" />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
