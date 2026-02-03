import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, Settings, LogOut } from 'lucide-react';

const DashboardLayout = ({ children, user, onLogout }) => {
    const location = useLocation();

    const getNavLinks = () => {
        switch (user?.role) {
            case 'doctor':
                return [
                    { name: 'My Dashboard', path: '/doctor', icon: LayoutDashboard },
                    { name: 'Report Disease', path: '/doctor/report', icon: FileText },
                ];
            case 'patient':
                return [
                    { name: 'Health Trends', path: '/patient', icon: LayoutDashboard },
                ];
            default:
                return [];
        }
    };

    return (
        <div className="flex h-screen bg-slate-50">
            {/* Sidebar */}
            <div className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col">
                <div className="p-6 border-b border-slate-200">
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        HealthMonitor AI
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">Trend Monitoring System</p>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    {getNavLinks().map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${location.pathname === link.path
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                        >
                            <link.icon className="w-5 h-5 mr-3" />
                            {link.name}
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t border-slate-200">
                    <div className="flex items-center mb-4 px-4">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold mr-3">
                            {user?.name?.[0] || 'U'}
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-900">{user?.name}</p>
                            <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
                        </div>
                    </div>
                    <button
                        onClick={onLogout}
                        className="w-full flex items-center px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                        <LogOut className="w-5 h-5 mr-3" />
                        Sign Out
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Mobile Header (simplified) */}
                <header className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between">
                    <h1 className="font-bold text-lg">HealthMonitor AI</h1>
                    <button onClick={onLogout} className="text-slate-600">
                        <LogOut className="w-5 h-5" />
                    </button>
                </header>

                <main className="flex-1 overflow-auto p-6 md:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
