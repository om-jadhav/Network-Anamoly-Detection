
import { useEffect, useState } from 'react'
import {
  Activity,
  Shield,
  Network,
  ShieldAlert,
  BrainCircuit,
  RefreshCw,
} from 'lucide-react'

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

const API_BASE = 'http://127.0.0.1:8000'

const COLORS = {
  normal: '#22d3a6',
  attack: '#f87171',
}

function MetricCard({ title, value, subtitle, icon: Icon, accent }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{title}</p>
        <div className={`rounded-lg p-2 ${accent}`}>
          <Icon size={19} />
        </div>
      </div>

      <h2 className="mt-4 text-2xl font-semibold text-white">
        {value}
      </h2>

      <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
    </div>
  )
}

function SectionHeading({ title, description }) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <p className="mt-1 text-sm text-gray-400">{description}</p>
    </div>
  )
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString('en-IN')
}

export default function OverviewPage() {
  const [analytics, setAnalytics] = useState(null)
  const [performance, setPerformance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchDashboardData() {
    try {
      setLoading(true)
      setError('')

      const [analyticsResponse, performanceResponse] =
        await Promise.all([
          fetch(`${API_BASE}/api/analytics`),
          fetch(`${API_BASE}/api/model-performance`),
        ])

      if (!analyticsResponse.ok || !performanceResponse.ok) {
        throw new Error('Unable to fetch dashboard data from the API.')
      }

      const analyticsData = await analyticsResponse.json()
      const performanceData = await performanceResponse.json()

      setAnalytics(analyticsData)
      setPerformance(performanceData)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-cyan-400" size={28} />
          <p className="mt-3 text-sm text-gray-400">
            Loading dashboard data...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-8 text-center">
        <ShieldAlert className="mx-auto text-red-400" size={32} />
        <p className="mt-3 text-white">Dashboard data unavailable</p>
        <p className="mt-2 text-sm text-gray-400">{error}</p>

        <button
          onClick={fetchDashboardData}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-black"
        >
          <RefreshCw size={15} />
          Retry
        </button>
      </div>
    )
  }

  const totalFlows = analytics.total_flows

  const normalTraffic = analytics.binary_distribution['0']
  const attackTraffic = analytics.binary_distribution['1']

  const trafficDistribution = [
    {
      name: 'Normal',
      value: normalTraffic.count,
      color: COLORS.normal,
    },
    {
      name: 'Attack',
      value: attackTraffic.count,
      color: COLORS.attack,
    },
  ]

  const attackTypes = Object.entries(analytics.attack_distribution)
    .filter(([name]) => name !== 'BENIGN')
    .map(([name, data]) => ({
      name,
      count: data.count,
      percentage: data.percentage,
    }))
    .sort((a, b) => b.count - a.count)

  const topAttacks = attackTypes.slice(0, 7)

  const metrics = performance.metrics

  return (
    <div className="space-y-6">

      {/* Page Introduction */}
      <div>
        <h1 className="text-2xl font-semibold text-white">
          Security Overview
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Network traffic statistics and AI model performance.
        </p>
      </div>

      {/* Dataset Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <MetricCard
          title="Total Network Flows"
          value={formatNumber(totalFlows)}
          subtitle="Flows in the analyzed dataset"
          icon={Network}
          accent="bg-cyan-500/10 text-cyan-400"
        />

        <MetricCard
          title="Normal Traffic"
          value={formatNumber(normalTraffic.count)}
          subtitle={`${normalTraffic.percentage}% of total traffic`}
          icon={Shield}
          accent="bg-emerald-500/10 text-emerald-400"
        />

        <MetricCard
          title="Malicious Traffic"
          value={formatNumber(attackTraffic.count)}
          subtitle={`${attackTraffic.percentage}% of total traffic`}
          icon={ShieldAlert}
          accent="bg-red-500/10 text-red-400"
        />

        <MetricCard
          title="Model Accuracy"
          value={`${metrics.accuracy}%`}
          subtitle="Held-out test evaluation"
          icon={BrainCircuit}
          accent="bg-purple-500/10 text-purple-400"
        />

      </div>

      {/* Traffic Distribution and Model Performance */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <SectionHeading
            title="Traffic Distribution"
            description="Normal and malicious traffic across the dataset."
          />

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={trafficDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={4}
                >
                  {trafficDistribution.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) => formatNumber(value)}
                  contentStyle={{
                    backgroundColor: '#111827',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-center gap-6">
            {trafficDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-gray-400">
                  {item.name}: {(
                    (item.value / totalFlows) * 100
                  ).toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <SectionHeading
            title="Model Performance"
            description="Performance metrics from held-out test evaluation."
          />

          <div className="space-y-6 pt-3">
            {[
              { name: 'Precision', value: metrics.precision },
              { name: 'Recall', value: metrics.recall },
              { name: 'F1 Score', value: metrics.f1_score },
              { name: 'Accuracy', value: metrics.accuracy },
            ].map((item) => (
              <div key={item.name}>
                <div className="mb-2 flex justify-between">
                  <span className="text-sm text-gray-400">{item.name}</span>
                  <span className="text-sm font-medium text-white">
                    {item.value}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-gray-700">
                  <div
                    className="h-full rounded-full bg-cyan-400"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 border-t border-white/10 pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">False Positive Rate</span>
              <span className="font-medium text-white">
                {metrics.false_positive_rate}%
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Attack Distribution */}
      <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
        <SectionHeading
          title="Top Attack Categories"
          description="Most frequently occurring attack categories in the dataset."
        />

        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topAttacks}
              layout="vertical"
              margin={{ left: 20, right: 25, top: 5, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#374151"
                horizontal={false}
              />

              <XAxis
                type="number"
                stroke="#9ca3af"
                tickFormatter={formatNumber}
              />

              <YAxis
                type="category"
                dataKey="name"
                width={155}
                stroke="#9ca3af"
                tick={{ fontSize: 11 }}
              />

              <Tooltip
                formatter={(value) => formatNumber(value)}
                contentStyle={{
                  backgroundColor: '#111827',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#fff',
                }}
              />

              <Bar
                dataKey="count"
                fill="#f87171"
                radius={[0, 5, 5, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Attack Category Details */}
      <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
        <SectionHeading
          title="Attack Category Details"
          description={`${attackTypes.length} attack categories found in the dataset.`}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-gray-400">
                <th className="py-3 pr-4">Attack Category</th>
                <th className="py-3 pr-4">Flow Count</th>
                <th className="py-3 pr-4">Percentage</th>
              </tr>
            </thead>

            <tbody>
              {attackTypes.map((attack) => (
                <tr
                  key={attack.name}
                  className="border-b border-white/5 text-gray-300"
                >
                  <td className="py-3 pr-4">{attack.name}</td>
                  <td className="py-3 pr-4">
                    {formatNumber(attack.count)}
                  </td>
                  <td className="py-3 pr-4">{attack.percentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}
