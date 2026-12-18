import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute, PublicRoute } from '../components/auth/ProtectedRoute'
import { AppLayout } from '../components/layout/AppLayout'
import { RouteLoading } from '../components/layout/RouteLoading'

const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage').then(module => ({ default: module.DashboardPage })))
const OpenMindBotPage = lazy(() => import('../pages/openmind-bot/OpenMindBotPage').then(module => ({ default: module.OpenMindBotPage })))
const CampaignsPage = lazy(() => import('../pages/campaigns/CampaignsPage').then(module => ({ default: module.CampaignsPage })))
const AnalyticsPage = lazy(() => import('../pages/analytics/AnalyticsPage').then(module => ({ default: module.AnalyticsPage })))
const SettingsPage = lazy(() => import('../pages/settings/SettingsPage').then(module => ({ default: module.SettingsPage })))
const AuthPage = lazy(() => import('../pages/auth/AuthPage').then(module => ({ default: module.AuthPage })))
const WorkspaceSetupPage = lazy(() => import('../pages/auth/WorkspaceSetupPage').then(module => ({ default: module.WorkspaceSetupPage })))

function withRouteFallback(element: ReactNode) {
  return <Suspense fallback={<RouteLoading />}>{element}</Suspense>
}

export const router = createBrowserRouter([
  { path: '/sign-in', element: <PublicRoute>{withRouteFallback(<AuthPage mode="sign-in" />)}</PublicRoute> },
  { path: '/sign-up', element: <PublicRoute>{withRouteFallback(<AuthPage mode="sign-up" />)}</PublicRoute> },
  { path: '/forgot-password', element: <PublicRoute>{withRouteFallback(<AuthPage mode="reset-password" />)}</PublicRoute> },
  { path: '/workspace-setup', element: <ProtectedRoute allowWorkspaceSetup>{withRouteFallback(<WorkspaceSetupPage />)}</ProtectedRoute> },
  {
    path: '/',
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { index: true, element: withRouteFallback(<DashboardPage />) },
      { path: 'openmind-bot', element: withRouteFallback(<OpenMindBotPage />) },
      { path: 'campaigns', element: withRouteFallback(<CampaignsPage />) },
      { path: 'analytics', element: withRouteFallback(<AnalyticsPage />) },
      { path: 'settings', element: withRouteFallback(<SettingsPage />) },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
