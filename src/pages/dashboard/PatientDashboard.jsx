import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { TrendLineChart } from '../../components/Charts';
import { ShieldCheck, Calendar, Activity, Info } from 'lucide-react';

const PatientDashboard = () => {
    const { user } = useAuth();
    const { getRiskLevel, getCommunityTrendData, getAreaDetails } = useData();

    // Dynamically calculate risk for the logged-in patient's area
    const risk = getRiskLevel(user?.area || 'Area A');
    const trendData = getCommunityTrendData();
    const areaDiseases = getAreaDetails(user?.area || 'Area A');

    return (
        <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in duration-500">
            <div className={`bg-gradient-to-r ${risk.level === 'High Risk' ? 'from-red-500 to-rose-600' : risk.level === 'Moderate Risk' ? 'from-amber-500 to-orange-600' : 'from-emerald-500 to-teal-600'} rounded-2xl p-8 text-white shadow-lg relative overflow-hidden transition-colors duration-500`}>
                <div className="relative z-10">
                    <h2 className="text-3xl font-bold mb-2">Hello, {user?.name || 'Patient'}</h2>
                    <p className="opacity-90">
                        Your area <span className="font-semibold text-white">({user?.area || 'Area A'})</span> is currently marked as:
                        <span className="ml-2 font-bold bg-white/20 px-3 py-1 rounded-full text-sm backdrop-blur-sm border border-white/20 uppercase tracking-wide">
                            {risk.level}
                        </span>
                    </p>
                    {/* Dynamic Threat Analysis */}
                    {areaDiseases.length > 0 && (
                        <div className="mt-4 bg-black/20 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                            <p className="text-sm font-medium mb-2 opacity-90">Primary Health Threats in your Area:</p>
                            <div className="flex flex-wrap gap-2">
                                {areaDiseases.slice(0, 3).map((d, i) => ( // Top 3
                                    <span key={i} className={`flex items-center px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${d.count > 20 ? 'bg-white text-red-600' : 'bg-white/20 text-white'}`}>
                                        <Activity className="w-3 h-3 mr-1" />
                                        {d.name}: {d.count > 20 ? 'HIGH SURGE' : d.count > 10 ? 'Mod. Rise' : 'Low'}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                {/* Decorative circles */}
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center">
                            <Activity className="w-5 h-5 mr-2 text-emerald-600" />
                            Aggregated Community Trends
                        </h3>
                        <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 border border-slate-200 px-2 py-0.5 rounded-full">
                            Anonymized Data
                        </span>
                    </div>
                    <div className="h-64">
                        <TrendLineChart data={trendData} />
                    </div>
                    <p className="text-xs text-center text-slate-400 mt-4 bg-slate-50 py-2 rounded-lg">
                        Lower score indicates better community health status
                    </p>
                    {/* Disease Breakdown List */}
                    <div className="mt-4 border-t border-slate-100 pt-4">
                        <h4 className="text-sm font-semibold text-slate-700 mb-3">Reported Cases Breakdown</h4>
                        <div className="space-y-2">
                            {areaDiseases.map((d, i) => (
                                <div key={i} className="flex justify-between items-center text-sm">
                                    <span className="capitalize text-slate-600">{d.name}</span>
                                    <div className="flex-1 mx-4 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full ${d.count > 20 ? 'bg-red-500' : d.count > 10 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                                            style={{ width: `${Math.min(d.count, 100)}%` }}
                                        />
                                    </div>
                                    <span className={`font-mono font-bold ${d.count > 20 ? 'text-red-500' : 'text-slate-500'}`}>
                                        {d.count > 50 ? 'Severe' : d.count > 20 ? 'High' : 'Low'}
                                    </span>
                                </div>
                            ))}
                            {areaDiseases.length === 0 && <p className="text-slate-400 text-xs italic">No reports filed yet.</p>}
                        </div>
                    </div>
                </div>

                {/* Alerts & Tips */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                            <ShieldCheck className="w-5 h-5 mr-2 text-blue-600" />
                            Preventive Tips for {user?.area}
                        </h3>
                        <ul className="space-y-3">
                            {[
                                { text: 'Boil water before drinking (Water quality alert)', priority: 'high' },
                                { text: 'Use mosquito repellent (Dengue season)', priority: 'med' },
                                { text: 'Wear masks in crowded markets', priority: 'low' }
                            ].map((tip, i) => (
                                <li key={i} className="flex items-start text-slate-600 text-sm p-2 rounded hover:bg-slate-50">
                                    <div className={`w-2 h-2 mt-1.5 rounded-full mr-3 flex-shrink-0 ${tip.priority === 'high' ? 'bg-red-500' : tip.priority === 'med' ? 'bg-amber-500' : 'bg-blue-400'
                                        }`} />
                                    <span>{tip.text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 relative overflow-hidden">
                        <div className="relative z-10">
                            <h3 className="text-lg font-bold text-indigo-900 mb-2 flex items-center">
                                <Calendar className="w-5 h-5 mr-2" />
                                Next Vaccination Camp
                            </h3>
                            <p className="text-indigo-700 text-sm mb-4">Community Center, {user?.area}</p>
                            <p className="text-xs text-indigo-600/80 mb-4">Date: 15th Oct | 10:00 AM - 4:00 PM</p>
                            <button className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
                                Set Reminder
                            </button>
                        </div>
                        <Info className="absolute -bottom-4 -right-4 w-24 h-24 text-indigo-100 transform rotate-12" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientDashboard;
