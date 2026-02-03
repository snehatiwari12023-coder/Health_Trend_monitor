import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register'; // New Import
import DoctorDashboard from './pages/dashboard/DoctorDashboard';
import PatientDashboard from './pages/dashboard/PatientDashboard';
import DashboardLayout from './components/layout/DashboardLayout';

// Enhanced Protected Route
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return children;
};

// Layout Wrapper to access Context
const AppLayout = () => {
    const { user, logout } = useAuth();

    return (
        <DashboardLayout user={user} onLogout={logout}>
            <Routes>
                {/* Doctor Routes */}
                <Route path="/doctor" element={
                    <ProtectedRoute allowedRoles={['doctor']}>
                        <DoctorDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/doctor/report" element={<Navigate to="/doctor" />} />

                {/* Patient Routes */}
                <Route path="/patient" element={
                    <ProtectedRoute allowedRoles={['patient']}>
                        <PatientDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/patient/trends" element={<Navigate to="/patient" />} />
            </Routes>
        </DashboardLayout>
    );
};

function App() {
    return (
        <AuthProvider>
            <DataProvider>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Protected Routes Wrapper */}
                    <Route path="/*" element={<AppLayout />} />

                    {/* Default Redirect - Will be handled by ProtectedRoute/AuthContext logic usually,
                        but for root path we check inside */}
                    <Route path="/" element={<Navigate to="/login" replace />} />
                </Routes>
            </DataProvider>
        </AuthProvider>
    );
}

export default App;
