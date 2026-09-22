import { ConfigProvider, Layout } from 'antd';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header/Header';
import Sidebar from './components/Sidebar/Sidebar';
import BottomNav from './components/BottomNav/BottomNav';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Installation from './pages/Installation/Installation';
import AlertsPage from './pages/Alerts/AlertsPage';
import OcppAlertsPage from './pages/Alerts/OcppAlertsPage';
import ChargingSessionsPage from './pages/ChargingSessions';
import ChargingStationsPage from './pages/ChargingStations';
import AddChargingStationPage from './pages/ChargingStations/AddChargingStationPage';
import ChargingStationDetail from './pages/ChargingStations/ChargingStationDetail';
import NewChargingStationDetail from './pages/ChargingStations/NewChargingStationDetail';
import Clients, { ClientDetail } from './pages/Clients';
import Inventory from './pages/Inventory';
import SpareManagementPage from './pages/SpareManagement/SpareManagementPage';
import MasterDataPage from './pages/MasterData/MasterDataPage';
import EmailTemplateEditor from './pages/MasterData/EmailTemplateEditor';
import SettingsPage from './pages/Settings/SettingsPage';
import TemplateBuilderPage from './pages/TemplateBuilder';
import RoleManagement from './pages/RoleManagement';
import RoleDetail from './pages/RoleManagement/RoleDetail';
import PreventiveMaintenance from './pages/PreventiveMaintenance';
import PartnersPage from './pages/Partners/PartnersPage';
import PartnerDetailsPage from './pages/Partners/PartnerDetailsPage';
import ReactiveMaintenancePage from './pages/ReactiveMaintenance';
import ActivityModalDemo from './components/ActivityModal/ActivityModalDemo';
import { ChargePointsPage } from './pages/ChargePoints';
import ChargePointDetailNew from './pages/ChargePoints/ChargePointDetailNew';
import ClientOperatedSerial from './pages/ClientSerial/ClientOperatedSerial';
import NotificationsPage from './pages/Notifications/NotificationsPage';
import PoggioRuscoDetail from './pages/ProjectDetail/PoggioRuscoDetail';
import { colors } from './styles/theme';
import './App.css';

const { Content } = Layout;

// Apply theme colors to root element
const rootStyle = {
  '--status-completed-background': colors.status.completed.background,
  '--status-completed-text': colors.status.completed.text,
  '--status-on-track-background': colors.status['on-track'].background,
  '--status-on-track-text': colors.status['on-track'].text,
  '--status-at-risk-background': colors.status['at-risk'].background,
  '--status-at-risk-text': colors.status['at-risk'].text,
  '--status-delayed-background': colors.status.delayed.background,
  '--status-delayed-text': colors.status.delayed.text,
  '--status-na-background': colors.status.na.background,
  '--status-na-text': colors.status.na.text,
} as React.CSSProperties;


// ProtectedRoute wrapper to check authentication
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

const App = () => {

  return (
    <ConfigProvider
      form={{
        requiredMark: (label, info) => (
          <>
            {label}
            {info.required && <span style={{ color: '#ff4d4f', fontFamily: 'SimSun, sans-serif', marginLeft: 4 }}>*</span>}
          </>
        )
      }}
      theme={{
        token: {
          colorPrimary: colors.primary.main,
          borderRadius: 8,
          fontFamily: 'IBM Plex Sans, -apple-system, BlinkMacSystemFont, sans-serif',
          fontFamilyCode: 'IBM Plex Mono, monospace',
        },
        components: {
          Button: {
            primaryColor: colors.primary.main,
            colorPrimary: colors.primary.main,
            colorPrimaryHover: colors.primary.hover,
            colorPrimaryActive: colors.primary.active,
          },
          Input: {
            activeBorderColor: colors.primary.main,
          },
          Switch: {
            trackHeight: 16,
            trackMinWidth: 28,
            handleSize: 12,
          },
        },
      }}
    >
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={
            <ProtectedRoute>
              <Layout className="app-layout" style={rootStyle}>
              <Sidebar />
              <Layout className="main-layout">
                <Header />
                <Content className="app-content">
                  <Routes>
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/installation" element={<Installation />} />
                    <Route path="/installation/project/:projectId" element={<Installation />} />
                    <Route path="/clients" element={<Clients />} />
                    <Route path="/clients/:clientId" element={<ClientDetail />} />
                    <Route path="/inventory" element={<Inventory />} />
                    <Route path="/spare-management" element={<SpareManagementPage />} />
                    <Route path="/master-data" element={<MasterDataPage />} />
                    <Route path="/master-data/email-template-editor" element={<EmailTemplateEditor />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="/template-builder" element={<TemplateBuilderPage />} />

                    <Route path="/role-management" element={<RoleManagement />} />
                    <Route path="/role-management/:id" element={<RoleDetail />} />
                    <Route path="/partners" element={<PartnersPage />} />
                    <Route path="/partners/:partnerId" element={<PartnerDetailsPage />} />
                    <Route path="/preventive-maintenance" element={<PreventiveMaintenance />} />
                    <Route path="/reactive-maintenance" element={<ReactiveMaintenancePage />} />
                    <Route path="/alerts" element={<AlertsPage />} />
                    <Route path="/notifications" element={<NotificationsPage />} />
                    <Route path="/alerts/ocpp" element={<OcppAlertsPage />} />
                    <Route path="/charging-sessions" element={<ChargingSessionsPage />} />
                    <Route path="/charging-stations" element={<ChargingStationsPage />} />
                    <Route path="/charging-stations/add" element={<AddChargingStationPage />} />
                    <Route path="/charging-stations/:stationId" element={<ChargingStationDetail />} />
                    <Route path="/charging-stations/new/:stationId" element={<NewChargingStationDetail />} />
                    <Route path="/charge-points" element={<ChargePointsPage />} />
                    <Route path="/charge-points/:cpid" element={<ChargePointDetailNew />} />
                    <Route path="/serial-numbers/:serialNumber" element={<ChargePointDetailNew />} />
                    <Route path="/client-operated/:serialNumber" element={<ClientOperatedSerial />} />
                    <Route path="/poggio-rusco" element={<PoggioRuscoDetail />} />
                    <Route path="/activity-demo" element={<ActivityModalDemo />} />
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                  </Routes>
                </Content>
                <BottomNav />
              </Layout>
            </Layout>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </ConfigProvider>
  );
};

export default App;
