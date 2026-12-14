import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/Layout'
import { DetailLayout } from './components/DetailLayout'
import { OrganizacoesPage } from './pages/OrganizacoesPage'
import { OrganizacaoDetailPage } from './pages/OrganizacaoDetailPage'
import { AcessosPage } from './pages/AcessosPage'
import { HomePage } from './pages/HomePage'
import { ComponentesPage } from './pages/ComponentesPage'
import { ComponentesProvider } from './context/ComponentesContext'
import { UsersProvider } from './context/UsersContext'
import { AuthProvider } from './context/AuthContext'
import { GruposPage } from './pages/GruposPage'
import { UsuariosPage } from './pages/UsuariosPage'
import { ContasPage } from './pages/ContasPage'
import SchemaVisualizerPage from './pages/SchemaVisualizerPage'
import CanvasPermissoesPage from './pages/CanvasPermissoesPage'
import CanvasOrgPage from './pages/CanvasOrgPage'
import { InstanciaPage } from './pages/InstanciaPage'
import { ProvisionamentoPage } from './pages/ProvisionamentoPage'
import { AuditoriaPage } from './pages/AuditoriaPage'
import { FigmaCaptureSession } from './components/FigmaCaptureSession'

export default function App() {
  return (
    <AuthProvider>
    <UsersProvider>
    <ComponentesProvider>
    <BrowserRouter>
      <FigmaCaptureSession />
      <Routes>
        <Route path="/home" element={<HomePage />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/home" replace />} />
          <Route path="organizacoes" element={<OrganizacoesPage />} />
          <Route path="acessos"      element={<AcessosPage />} />
          <Route path="componentes"  element={<ComponentesPage />} />
          <Route path="grupos"       element={<GruposPage />} />
          <Route path="usuarios"     element={<UsuariosPage />} />
          <Route path="contas"       element={<ContasPage />} />
          <Route path="schema"       element={<SchemaVisualizerPage />} />
          <Route path="canvas"       element={<CanvasPermissoesPage />} />
          <Route path="canvas-org"   element={<CanvasOrgPage />} />
          <Route path="auditoria"    element={<AuditoriaPage />} />
        </Route>
        <Route path="/instancia/:id" element={<InstanciaPage />} />
        <Route path="/organizacoes/:id" element={<DetailLayout />}>
          <Route index element={<OrganizacaoDetailPage />} />
        </Route>
        <Route path="/contas/:id/provisionamento" element={<DetailLayout />}>
          <Route index element={<ProvisionamentoPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </ComponentesProvider>
    </UsersProvider>
    </AuthProvider>
  )
}
