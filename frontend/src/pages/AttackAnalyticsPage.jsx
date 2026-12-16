import { Activity } from 'lucide-react'
import { useEffect, useState } from 'react'
import MetricCard from '../components/MetricCard'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'

function AttackAnalyticsPage() {
    const [analytics, setAnalytics] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const response = await fetch('http://127.0.0.1:8000/api/analytics')

                if (!response.ok) {
                    throw new Error('Failed to fetch analytics')
                }

                const data = await response.json()
                setAnalytics(data)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchAnalytics()
    }, [])
    const attackTypes = analytics
        ? Object.entries(analytics.attack_distribution)
            .filter(([name]) => name !== 'BENIGN')
            .map(([name, details]) => ({
                name,
                count: details.count,
                percentage: details.percentage
            }))
            .sort((a, b) => b.count - a.count)
        : []
    if (loading) {
        return <p className="text-slate-400">Loading analytics...</p>
    }

    if (error) {
        return <p className="text-rose-400">Error: {error}</p>
    }
    return (
        <div className="space-y-6">
            <div>
                <div className="flex items-center gap-3">
                    <Activity className="text-cyan-400" size={24} />
                    <h1 className="text-2xl font-semibold text-white">
                        Attack Analytics
                    </h1>
                </div>

                <p className="mt-2 text-sm text-slate-400">
                    Analyze network traffic patterns and attack distribution.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

                <div className="bg-[#111a24] border border-slate-800 rounded-xl p-5">
                    <p className="text-sm text-slate-400">Total Network Flows</p>
                    <h2 className="text-2xl font-semibold text-white mt-3">
                        {analytics.total_flows.toLocaleString('en-IN')}
                    </h2>
                </div>

                <div className="bg-[#111a24] border border-slate-800 rounded-xl p-5">
                    <p className="text-sm text-slate-400">Normal Traffic</p>
                    <h2 className="text-2xl font-semibold text-emerald-400 mt-3">
                        {analytics.binary_distribution['0'].count.toLocaleString('en-IN')}
                    </h2>
                    <p className="text-xs text-slate-500 mt-2">
                        {analytics.binary_distribution['0'].percentage}% of total traffic
                    </p>
                </div>

                <div className="bg-[#111a24] border border-slate-800 rounded-xl p-5">
                    <p className="text-sm text-slate-400">Attack Traffic</p>
                    <h2 className="text-2xl font-semibold text-rose-400 mt-3">
                        {analytics.binary_distribution['1'].count.toLocaleString('en-IN')}
                    </h2>
                    <p className="text-xs text-slate-500 mt-2">
                        {analytics.binary_distribution['1'].percentage}% of total traffic
                    </p>
                </div>

            </div>

            {/* Traffic Distribution */}
            <div className="bg-[#111a24] border border-slate-800 rounded-xl p-6 space-y-6">

                <div>
                    <h2 className="text-lg font-semibold text-white">
                        Traffic Distribution
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Normal vs malicious network traffic
                    </p>
                </div>

                {/* Distribution Bar */}
                <div>
                    <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                            className="bg-emerald-400 transition-all duration-700"
                            style={{
                                width: `${analytics.binary_distribution['0'].percentage}%`
                            }}
                        />

                        <div
                            className="bg-rose-400 transition-all duration-700"
                            style={{
                                width: `${analytics.binary_distribution['1'].percentage}%`
                            }}
                        />
                    </div>

                    <div className="flex justify-between text-xs text-slate-500 mt-2">
                        <span>0%</span>
                        <span>100%</span>
                    </div>
                </div>

                {/* Distribution Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div className="flex items-center justify-between p-4 rounded-lg bg-slate-900/60 border border-slate-800">
                        <div className="flex items-center gap-3">
                            <div className="w-3 h-3 rounded-full bg-emerald-400" />
                            <div>
                                <p className="text-sm font-medium text-white">
                                    Normal Traffic
                                </p>
                                <p className="text-xs text-slate-500 mt-1">
                                    {analytics.binary_distribution['0'].count.toLocaleString('en-IN')} flows
                                </p>
                            </div>
                        </div>

                        <span className="text-lg font-semibold text-emerald-400">
                            {analytics.binary_distribution['0'].percentage}%
                        </span>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg bg-slate-900/60 border border-slate-800">
                        <div className="flex items-center gap-3">
                            <div className="w-3 h-3 rounded-full bg-rose-400" />
                            <div>
                                <p className="text-sm font-medium text-white">
                                    Attack Traffic
                                </p>
                                <p className="text-xs text-slate-500 mt-1">
                                    {analytics.binary_distribution['1'].count.toLocaleString('en-IN')} flows
                                </p>
                            </div>
                        </div>

                        <span className="text-lg font-semibold text-rose-400">
                            {analytics.binary_distribution['1'].percentage}%
                        </span>
                    </div>

                </div>
            </div>
            {/* Attack Type Distribution */}
            <div className="bg-[#111a24] border border-slate-800 rounded-xl p-6 space-y-5">
                <div>
                    <h2 className="text-lg font-semibold text-white">
                        Attack Type Distribution
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Breakdown of detected attack categories in the CIC-IDS2017 dataset.
                    </p>
                </div>

                <div className="w-full h-[420px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={attackTypes}
                            layout="vertical"
                            margin={{ top: 5, right: 30, left: 25, bottom: 5 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#263445"
                                horizontal={false}
                            />

                            <XAxis
                                type="number"
                                stroke="#94a3b8"
                                tick={{ fill: '#94a3b8', fontSize: 11 }}
                            />

                            <YAxis
                                type="category"
                                dataKey="name"
                                width={155}
                                stroke="#94a3b8"
                                tick={{ fill: '#cbd5e1', fontSize: 11 }}
                            />

                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#111a24',
                                    border: '1px solid #334155',
                                    borderRadius: '8px',
                                    color: '#fff'
                                }}
                                formatter={(value, name, props) => [
                                    `${value.toLocaleString('en-IN')} flows (${props.payload.percentage}%)`,
                                    'Count'
                                ]}
                            />

                            <Bar
                                dataKey="count"
                                fill="#22d3ee"
                                radius={[0, 5, 5, 0]}
                                barSize={18}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Attack Category Details */}
            <div className="bg-[#111a24] border border-slate-800 rounded-xl p-6 space-y-5">
                <div>
                    <h2 className="text-lg font-semibold text-white">
                        Attack Category Details
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Detailed breakdown of malicious network traffic.
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="border-b border-slate-700 text-slate-400">
                                <th className="py-3 px-4 font-medium">Attack Category</th>
                                <th className="py-3 px-4 font-medium text-right">Flow Count</th>
                                <th className="py-3 px-4 font-medium text-right">Percentage</th>
                            </tr>
                        </thead>

                        <tbody>
                            {attackTypes.map((attack) => (
                                <tr
                                    key={attack.name}
                                    className="border-b border-slate-800 hover:bg-slate-800/40 transition-colors"
                                >
                                    <td className="py-3 px-4 text-slate-200">
                                        {attack.name}
                                    </td>

                                    <td className="py-3 px-4 text-right text-slate-300">
                                        {attack.count.toLocaleString('en-IN')}
                                    </td>

                                    <td className="py-3 px-4 text-right text-cyan-400">
                                        {attack.percentage.toFixed(2)}%
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>


        </div>
    )
}

export default AttackAnalyticsPage