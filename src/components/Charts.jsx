import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

// Common Options for clean UI
const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            position: 'top',
            labels: {
                usePointStyle: true,
                padding: 20
            }
        },
        tooltip: {
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            titleColor: '#1e293b',
            bodyColor: '#475569',
            borderColor: '#e2e8f0',
            borderWidth: 1,
            padding: 10,
            displayColors: true,
            boxPadding: 4
        }
    },
    scales: {
        x: {
            grid: {
                display: false
            },
            ticks: {
                color: '#64748b'
            }
        },
        y: {
            grid: {
                color: '#f1f5f9',
                borderDash: [5, 5]
            },
            ticks: {
                color: '#64748b'
            },
            border: {
                display: false
            }
        }
    }
};

export const TrendLineChart = ({ data, title }) => {
    const options = {
        ...commonOptions,
        plugins: {
            ...commonOptions.plugins,
            title: {
                display: !!title,
                text: title,
            },
        },
    };

    return <Line data={data} options={options} />;
};

export const CasesBarChart = ({ data, title }) => {
    const options = {
        ...commonOptions,
        plugins: {
            ...commonOptions.plugins,
            title: {
                display: !!title,
                text: title,
            },
        },
    };

    return <Bar data={data} options={options} />;
};

export const DistributionDoughnutChart = ({ data, title }) => {
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    generateLabels: (chart) => {
                        const data = chart.data;
                        if (data.labels.length && data.datasets.length) {
                            const total = data.datasets[0].data.reduce((a, b) => a + b, 0);
                            return data.labels.map((label, i) => {
                                const meta = chart.getDatasetMeta(0);
                                const style = meta.controller.getStyle(i);
                                const value = data.datasets[0].data[i];
                                const percentage = total > 0 ? Math.round((value / total) * 100) + '%' : '0%';

                                return {
                                    text: `${label} (${percentage})`,
                                    fillStyle: style.backgroundColor,
                                    strokeStyle: style.borderColor,
                                    lineWidth: style.borderWidth,
                                    hidden: isNaN(data.datasets[0].data[i]) || meta.data[i].hidden,
                                    index: i
                                };
                            });
                        }
                        return [];
                    }
                }
            },
            title: {
                display: !!title,
                text: title,
            },
            tooltip: {
                callbacks: {
                    label: function (context) {
                        let label = context.label || '';
                        if (label) {
                            label += ': ';
                        }
                        const value = context.raw;
                        const total = context.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
                        const percentage = total > 0 ? Math.round((value / total) * 100) + '%' : '0%';
                        return label + value + ' (' + percentage + ')';
                    }
                }
            }
        },
    };

    return <Doughnut data={data} options={options} />;
};
