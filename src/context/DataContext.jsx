import { createContext, useContext, useState } from 'react';

const DataContext = createContext();

export const useData = () => {
    return useContext(DataContext);
};

export const DataProvider = ({ children }) => {
    // Shared database of all submissions
    // Each record: { disease, cases, date, area, ageGroup, gender }
    const [submissions, setSubmissions] = useState([
        // Initial mock data to make it look active
        { disease: 'Flu', cases: 5, date: '2023-10-01', area: 'Area A', ageGroup: 'child', gender: 'm' },
        { disease: 'Covid', cases: 8, date: '2023-10-02', area: 'Area A', ageGroup: 'adult', gender: 'f' }
    ]);

    const submitData = (newData) => {
        setSubmissions(prev => [...prev, newData]);
    };

    const getRiskLevel = (area) => {
        // Calculate total cases for the specific area
        const areaCases = submissions
            .filter(s => s.area === area) // In real app, match area
            .reduce((acc, curr) => acc + curr.cases, 0);

        if (areaCases > 50) return { level: 'High Risk', color: 'bg-red-500', text: 'text-red-100' };
        if (areaCases > 20) return { level: 'Moderate Risk', color: 'bg-amber-500', text: 'text-amber-100' };
        return { level: 'Low Risk', color: 'bg-emerald-500', text: 'text-emerald-100' };
    };

    const getCommunityTrendData = () => {
        // Aggregate cases by date for the Patient Line Chart
        // Simplified: just map the last few submissions or mock logic based on total length
        const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
        const data = [10, 15, 8, 20, submissions.length * 5]; // Dynamic based on count

        return {
            labels,
            datasets: [{
                label: 'Community Health Index',
                data,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.4
            }]
        };
    };

    const getAreaDetails = (area) => {
        const areaCases = submissions.filter(s => s.area === area);
        const stats = {};

        // Count cases per disease
        areaCases.forEach(curr => {
            const disease = curr.disease || 'Unknown';
            stats[disease] = (stats[disease] || 0) + curr.cases;
        });

        // Convert to sorted array
        // Expected: [{ name: 'Covid', count: 50 }, { name: 'Flu', count: 5 }]
        return Object.entries(stats)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count);
    };

    const value = {
        submissions,
        submitData,
        getRiskLevel,
        getCommunityTrendData,
        getAreaDetails
    };

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
};
