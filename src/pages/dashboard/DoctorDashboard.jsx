import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { TrendLineChart, DistributionDoughnutChart } from '../../components/Charts';
import { Plus, Send, AlertCircle, MapPin, Calendar } from 'lucide-react';

const initialData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    datasets: [
        {
            label: 'Flu Cases',
            data: [12, 19, 15, 25, 32],
            borderColor: '#059669',
            backgroundColor: 'rgba(5, 150, 105, 0.1)',
            fill: true,
            tension: 0.4,
        },
        {
            label: 'Covid Cases',
            data: [4, 3, 5, 8, 6],
            borderColor: '#4f46e5',
            backgroundColor: 'rgba(79, 70, 229, 0.1)',
            fill: true,
            tension: 0.4,
        }
    ],
};

const initialAgeStats = {
    'all': [15, 10, 45, 30], // Initial mock aggregate
    'flu': [5, 5, 20, 10],
    'covid': [2, 2, 15, 15],
    'dengue': [8, 3, 10, 5],
    'malaria': [0, 0, 0, 0]
};

const initialGenderStats = {
    'all': [45, 55], // Male, Female
    'flu': [20, 20],
    'covid': [15, 20],
    'dengue': [10, 15],
    'malaria': [0, 0]
};

const DoctorDashboard = () => {
    const { user } = useAuth();
    const { submitData } = useData();
    const [chartData, setChartData] = useState(initialData);

    // Store raw stats per disease
    const [ageStats, setAgeStats] = useState(initialAgeStats);
    const [genderStats, setGenderStats] = useState(initialGenderStats);
    const [diseaseFilter, setDiseaseFilter] = useState('all');

    const [insight, setInsight] = useState({
        probability: '12%',
        disease: 'Normal',
        recommendation: 'Routine monitoring. No immediate threats detected.'
    });
    const [formData, setFormData] = useState({
        disease: '',
        cases: '',
        date: new Date().toISOString().split('T')[0],
        ageGroup: 'adult',
        gender: 'all'
    });
    const [submitted, setSubmitted] = useState(false);

    // Derived state for the Chart
    const getAgeChartData = () => {
        const currentStats = ageStats[diseaseFilter] || [0, 0, 0, 0];
        return {
            labels: ['0-12 (Child)', '13-19 (Teen)', '20-60 (Adult)', '60+ (Senior)'],
            datasets: [{
                data: currentStats,
                backgroundColor: ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'],
                borderWidth: 0,
            }]
        };
    };

    const getGenderChartData = () => {
        const currentStats = genderStats[diseaseFilter] || [0, 0];
        return {
            labels: ['Male', 'Female'],
            datasets: [{
                data: currentStats,
                backgroundColor: ['#0ea5e9', '#ec4899'], // Sky Blue, Pink
                borderWidth: 0,
            }]
        };
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Push to Shared Context (This fixes the Patient Dashboard consistency)
        submitData({
            ...formData,
            cases: parseInt(formData.cases),
            area: user?.area || 'Area A' // Tag with doctor's area
        });

        // Update Chart Data locally for demo
        const newLabel = new Date(formData.date).toLocaleDateString('en-US', { weekday: 'short' });
        const newCases = parseInt(formData.cases);
        const diseaseType = formData.disease.toLowerCase();

        setChartData(prev => {
            // Deep clone datasets to avoid mutation
            const newData = { ...prev, datasets: prev.datasets.map(d => ({ ...d, data: [...d.data] })) };

            const labelIndex = newData.labels.indexOf(newLabel);
            const datasetIndex = newData.datasets.findIndex(d => d.label.toLowerCase().includes(diseaseType));

            if (labelIndex >= 0) {
                if (datasetIndex >= 0) {
                    newData.datasets[datasetIndex].data[labelIndex] = newCases;
                } else {
                    const newDataset = {
                        label: formData.disease,
                        data: new Array(newData.labels.length).fill(0),
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        fill: true,
                        tension: 0.4
                    };
                    newDataset.data[labelIndex] = newCases;
                    newData.datasets.push(newDataset);
                }
            } else {
                newData.labels = [...newData.labels, newLabel];
                if (datasetIndex >= 0) {
                    newData.datasets.forEach((d, idx) => {
                        if (idx === datasetIndex) d.data.push(newCases);
                        else d.data.push(0);
                    });
                } else {
                    newData.datasets.forEach(d => d.data.push(0));
                    const newDataset = {
                        label: formData.disease,
                        data: new Array(newData.labels.length - 1).fill(0).concat([newCases]),
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        fill: true,
                        tension: 0.4
                    };
                    newData.datasets.push(newDataset);
                }
            }
            return newData;
        });

        // Update Age Stats (Per Disease)
        setAgeStats(prev => {
            const newStats = { ...prev };
            const ageMap = { 'child': 0, 'teen': 1, 'adult': 2, 'senior': 3 };
            const idx = ageMap[formData.ageGroup];

            // Initialize if new disease
            if (!newStats[diseaseType]) newStats[diseaseType] = [0, 0, 0, 0];

            if (idx !== undefined) {
                // Update specific disease
                const specificArr = [...newStats[diseaseType]];
                specificArr[idx] += newCases;
                newStats[diseaseType] = specificArr;

                // Update 'all' aggregate
                const allArr = [...newStats['all']];
                allArr[idx] += newCases;
                newStats['all'] = allArr;
            }
            return newStats;
        });

        // Update Gender Stats (Per Disease)
        setGenderStats(prev => {
            const newStats = { ...prev };
            // Map gender to index: m=0, f=1. If 'all', split evenly? Simplified: assign to Male if 'all' or 'm' for demo, or ignore 'all'.
            // Better: just handle 'm' and 'f'.
            let idx = -1;
            if (formData.gender === 'm') idx = 0;
            else if (formData.gender === 'f') idx = 1;

            if (!newStats[diseaseType]) newStats[diseaseType] = [0, 0];

            if (idx !== undefined && idx >= 0) {
                const specificArr = [...newStats[diseaseType]];
                specificArr[idx] += newCases;
                newStats[diseaseType] = specificArr;

                const allArr = [...newStats['all']];
                allArr[idx] += newCases;
                newStats['all'] = allArr;
            }
            return newStats;
        });

        // AI Logic Simulation
        let newProb = Math.min(newCases * 2, 99) + '%';
        let newRec = '';
        if (newCases > 20) newRec = `Urgent: Initiate ${formData.disease} containment protocols immediately.`;
        else if (newCases > 10) newRec = `Warning: High transmission rate detected for ${formData.disease}. Advisory needed.`;
        else newRec = `Monitor ${formData.disease} trends closely for next 48 hours.`;

        setInsight({
            probability: newProb,
            disease: formData.disease,
            recommendation: newRec
        });

        console.log("Submitting data:", formData);

        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
        setFormData({ ...formData, cases: '' }); // Reset cases only
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">My Medical Station</h2>
                    <div className="flex items-center text-slate-500 mt-1">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span>Assigned Area: <span className="font-semibold text-slate-700">{user?.area || 'Area A'}</span></span>
                    </div>
                </div>
                <div className="text-right hidden sm:block">
                    <p className="text-sm text-slate-500">Today</p>
                    <p className="font-semibold text-slate-900">{new Date().toLocaleDateString()}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Chart */}
                <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-900">My Submitted Cases Trend</h3>
                        <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded">
                            Visible Only to You
                        </span>
                    </div>
                    <div className="h-80">
                        <TrendLineChart data={chartData} />
                    </div>
                </div>

                {/* Submission Form */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex items-center mb-6 text-indigo-600">
                        <Plus className="w-5 h-5 mr-2" />
                        <h3 className="text-lg font-bold text-slate-900">Submit Report</h3>
                    </div>

                    {submitted ? (
                        <div className="bg-green-50 text-green-700 p-4 rounded-lg text-center mb-4 border border-green-100">
                            <p className="font-semibold">Data Submitted!</p>
                            <p className="text-sm opacity-90">Thank you for updating the records.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Disease Type</label>
                                <select
                                    className="w-full rounded-lg border-slate-200 focus:ring-indigo-500"
                                    value={formData.disease}
                                    onChange={(e) => setFormData({ ...formData, disease: e.target.value })}
                                    required
                                >
                                    <option value="">Select Disease</option>
                                    <option value="flu">Seasonal Flu</option>
                                    <option value="dengue">Dengue</option>
                                    <option value="covid">Covid-19</option>
                                    <option value="malaria">Malaria</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Cases</label>
                                    <input
                                        type="number"
                                        className="w-full rounded-lg border-slate-200 focus:ring-indigo-500"
                                        value={formData.cases}
                                        onChange={(e) => setFormData({ ...formData, cases: e.target.value })}
                                        placeholder="0"
                                        required
                                        min="1"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                                    <input
                                        type="date"
                                        className="w-full rounded-lg border-slate-200 focus:ring-indigo-500"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Age Group</label>
                                    <select
                                        className="w-full rounded-lg border-slate-200 focus:ring-indigo-500"
                                        value={formData.ageGroup}
                                        onChange={(e) => setFormData({ ...formData, ageGroup: e.target.value })}
                                    >
                                        <option value="child">0-12</option>
                                        <option value="teen">13-19</option>
                                        <option value="adult">20-60</option>
                                        <option value="senior">60+</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                                    <select
                                        className="w-full rounded-lg border-slate-200 focus:ring-indigo-500"
                                        value={formData.gender}
                                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                    >
                                        <option value="all">All</option>
                                        <option value="m">Male</option>
                                        <option value="f">Female</option>
                                    </select>
                                </div>
                            </div>

                            <button type="submit" className="w-full py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 flex items-center justify-center transition-colors shadow-sm">
                                <Send className="w-4 h-4 mr-2" /> Submit Data
                            </button>
                        </form>
                    )}
                </div>
            </div>

            {/* Demographic Charts Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Age Distribution */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-900">Demographic (Age)</h3>
                        <select
                            className="text-sm border-slate-200 rounded-lg p-1.5 focus:ring-indigo-500"
                            value={diseaseFilter}
                            onChange={(e) => setDiseaseFilter(e.target.value)}
                        >
                            <option value="all">All Diseases</option>
                            <option value="flu">Flu</option>
                            <option value="covid">Covid</option>
                            <option value="dengue">Dengue</option>
                            <option value="malaria">Malaria</option>
                        </select>
                    </div>
                    <div className="flex-1 min-h-0">
                        <DistributionDoughnutChart data={getAgeChartData()} />
                    </div>
                </div>

                {/* Gender Distribution */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-900">Demographic (Gender)</h3>
                        <div className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
                            Filter applied by: <span className="font-semibold capitalize">{diseaseFilter}</span>
                        </div>
                    </div>
                    <div className="flex-1 min-h-0">
                        <DistributionDoughnutChart data={getGenderChartData()} />
                    </div>
                </div>
            </div>

            {/* AI Insight Row */}
            <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl flex items-start">
                <AlertCircle className="w-8 h-8 text-blue-600 mt-1 mr-4 flex-shrink-0" />
                <div>
                    <h4 className="text-lg font-bold text-blue-900 mb-1">AI Insight for {user?.name}</h4>
                    <p className="text-blue-800 text-base mb-2">Based on specific patient data, there is a <span className="font-bold">{insight.probability} probability</span> of a <span className="capitalize">{insight.disease}</span> outbreak in your assigned <u>{user?.area || 'Area A'}</u>.</p>
                    <div className="bg-white/50 inline-block px-3 py-1 rounded-md text-sm font-semibold text-blue-900">
                        Recommend: {insight.recommendation}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
