import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { ThemeProvider } from "./components/ui/theme-provider"
import { Toaster } from "./components/ui/toaster"
import { AuthProvider } from "./contexts/AuthContext"
import { PermissionsProvider } from "./contexts/PermissionsContext"
import { Login } from "./pages/Login"
import { Register } from "./pages/Register"
import { ProtectedRoute } from "./components/ProtectedRoute.tsx"
import { PermissionProtectedRoute } from "./components/PermissionProtectedRoute"
import { Layout } from "./components/Layout"
import { BlankPage } from "./pages/BlankPage"
import { Dashboard } from "./pages/Dashboard"
import Orders from "./pages/Orders"
import { Clients } from "./pages/Clients"
import { Contractors } from "./pages/Contractors"
import { ContractorRates } from "./pages/ContractorRates"
import Documents from "./pages/Documents"
import { Reports } from "./pages/Reports"
import { Settings } from "./pages/Settings"
import { PublicQuoteForm } from "./pages/PublicQuoteForm"
import { ClientPortal } from "./pages/ClientPortal.tsx"
import { ContractorPortal } from "./pages/ContractorPortal.tsx"
import { DocumentTranslation } from "./pages/DocumentTranslation"
import { PERMISSIONS } from "./utils/permissions"

function App() {
  console.log('[APP] App component rendering...');

  return (
    <AuthProvider>
      <PermissionsProvider>
        <ThemeProvider defaultTheme="light" storageKey="ui-theme">
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/quote" element={<PublicQuoteForm />} />
              <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                <Route index element={<Dashboard />} />
                <Route path="orders" element={
                  <PermissionProtectedRoute requiredPermissions={[PERMISSIONS.ORDERS_VIEW_ALL]}>
                    <Orders />
                  </PermissionProtectedRoute>
                } />
                <Route path="clients" element={
                  <PermissionProtectedRoute requiredPermissions={[PERMISSIONS.CLIENTS_VIEW]}>
                    <Clients />
                  </PermissionProtectedRoute>
                } />
                <Route path="contractors" element={
                  <PermissionProtectedRoute requiredPermissions={[PERMISSIONS.CONTRACTORS_VIEW]}>
                    <Contractors />
                  </PermissionProtectedRoute>
                } />
                <Route path="contractors/:contractorId/rates" element={
                  <PermissionProtectedRoute requiredPermissions={[PERMISSIONS.CONTRACTORS_VIEW]}>
                    <ContractorRates />
                  </PermissionProtectedRoute>
                } />
                <Route path="documents" element={
                  <PermissionProtectedRoute requiredPermissions={[PERMISSIONS.DOCUMENTS_VIEW_ALL, PERMISSIONS.DOCUMENTS_VIEW_OWN]}>
                    <Documents />
                  </PermissionProtectedRoute>
                } />
                <Route path="reports" element={
                  <PermissionProtectedRoute requiredPermissions={[PERMISSIONS.REPORTS_VIEW_REVENUE, PERMISSIONS.REPORTS_VIEW_CONTRACTOR, PERMISSIONS.REPORTS_VIEW_CLIENT]}>
                    <Reports />
                  </PermissionProtectedRoute>
                } />
                <Route path="settings" element={
                  <PermissionProtectedRoute requiredPermissions={[PERMISSIONS.SETTINGS_VIEW]}>
                    <Settings />
                  </PermissionProtectedRoute>
                } />
                <Route path="client-portal" element={
                  <PermissionProtectedRoute requiredPermissions={[PERMISSIONS.ORDERS_VIEW_OWN]}>
                    <ClientPortal />
                  </PermissionProtectedRoute>
                } />
                <Route path="contractor-portal" element={
                  <PermissionProtectedRoute requiredPermissions={[PERMISSIONS.ORDERS_VIEW_OWN]}>
                    <ContractorPortal />
                  </PermissionProtectedRoute>
                } />
                <Route path="translate" element={
                  <PermissionProtectedRoute requiredPermissions={[PERMISSIONS.DOCUMENTS_VIEW_ALL]}>
                    <DocumentTranslation />
                  </PermissionProtectedRoute>
                } />
              </Route>
              <Route path="*" element={<BlankPage />} />
            </Routes>
          </Router>
          <Toaster />
        </ThemeProvider>
      </PermissionsProvider>
    </AuthProvider>
  )
}

export default App