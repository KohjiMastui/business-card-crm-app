'use client'

import { useState, useEffect } from 'react'
import Layout from '@/components/Layout'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

interface RevenueData {
  totalRevenue: number
  monthlyRevenue: number
  annualRevenue: number
  oneTimeRevenue: number
  activeContracts: number
  avgDealSize: number
  revenueGrowth: number
}

interface Achievement {
  actual: number
  target: number
  rate: number
}

interface DashboardData {
  revenue: RevenueData
  recentWonDeals: {
    id: string
    title: string
    wonValue: number
    revenueType: string
    contractDuration?: number
    startDate: string
    company: string
    contact: string
  }[]
  monthlyTrend: {
    month: string
    revenue: number
    deals: number
    isProjected?: boolean
  }[]
  targets: {
    monthlyRevenue: number
    quarterlyRevenue: number
    yearlyRevenue: number
    monthlyDeals: number
    quarterlyDeals: number
    avgDealSize: number
  }
  achievements: {
    monthlyRevenue: Achievement
    quarterlyRevenue: Achievement
    monthlyDeals: Achievement
    quarterlyDeals: Achievement
    avgDealSize: Achievement
  }
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showTargetSettings, setShowTargetSettings] = useState(false)
  const [targetSettings, setTargetSettings] = useState({
    monthlyRevenue: 5000000,
    quarterlyRevenue: 15000000,
    yearlyRevenue: 60000000,
    monthlyDeals: 10,
    quarterlyDeals: 30,
    yearlyDeals: 120,
    avgDealSize: 500000
  })
  const [savingTargets, setSavingTargets] = useState(false)

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard')
      if (response.ok) {
        const dashboardData = await response.json()
        setData(dashboardData)
      } else {
        setError('ダッシュボードデータの取得に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  const fetchTargets = async () => {
    try {
      const response = await fetch('/api/targets')
      if (response.ok) {
        const targets = await response.json()
        setTargetSettings({
          monthlyRevenue: targets.monthlyRevenue,
          quarterlyRevenue: targets.quarterlyRevenue,
          yearlyRevenue: targets.yearlyRevenue,
          monthlyDeals: targets.monthlyDeals,
          quarterlyDeals: targets.quarterlyDeals,
          yearlyDeals: targets.yearlyDeals,
          avgDealSize: targets.avgDealSize
        })
      }
    } catch (error) {
      console.error('Failed to fetch targets:', error)
    }
  }

  const saveTargets = async () => {
    setSavingTargets(true)
    try {
      const response = await fetch('/api/targets', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(targetSettings),
      })

      if (response.ok) {
        setShowTargetSettings(false)
        // Refresh dashboard data to show updated achievement rates
        await fetchDashboardData()
        setError('')
      } else {
        const data = await response.json()
        setError(data.error || '目標の保存に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setSavingTargets(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
    fetchTargets()
  }, [])

  const formatCurrency = (value: number) => {
    return `¥${value.toLocaleString()}`
  }

  const getRevenueTypeLabel = (type: string) => {
    switch (type) {
      case 'one-time': return '単発'
      case 'monthly': return '月次'
      case 'annual': return '年次'
      default: return type
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">
              <div className="text-gray-500">読み込み中...</div>
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  if (error || !data) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">
              <div className="text-red-500 mb-4">{error}</div>
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="mb-8 sm:flex sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">ダッシュボード</h1>
              <p className="mt-1 text-sm text-gray-600">
                営業活動と収益の概要
              </p>
            </div>
            <div className="mt-4 sm:mt-0">
              <button
                onClick={() => setShowTargetSettings(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                目標設定
              </button>
            </div>
          </div>

          {/* Revenue Overview Cards */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">総売上</dt>
                      <dd className="text-lg font-medium text-gray-900">{formatCurrency(data.revenue.totalRevenue)}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">月次売上</dt>
                      <dd className="text-lg font-medium text-gray-900">{formatCurrency(data.revenue.monthlyRevenue)}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">アクティブ契約</dt>
                      <dd className="text-lg font-medium text-gray-900">{data.revenue.activeContracts}件</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">平均受注額</dt>
                      <dd className="text-lg font-medium text-gray-900">{formatCurrency(data.revenue.avgDealSize)}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Won Deals */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  最近の受注案件
                </h3>
                {data.recentWonDeals.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    受注案件がありません
                  </div>
                ) : (
                  <div className="space-y-4">
                    {data.recentWonDeals.map((deal) => (
                      <div key={deal.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="text-sm font-medium text-gray-900">{deal.title}</h4>
                            <p className="text-sm text-gray-600 mt-1">
                              {deal.company} - {deal.contact}
                            </p>
                            <div className="flex items-center mt-2 space-x-4">
                              <span className="text-lg font-semibold text-green-600">
                                {formatCurrency(deal.wonValue)}
                              </span>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {getRevenueTypeLabel(deal.revenueType)}
                              </span>
                              {deal.contractDuration && (
                                <span className="text-sm text-gray-500">
                                  {deal.contractDuration}ヶ月契約
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Revenue Breakdown */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  収益内訳
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-green-400 rounded mr-3"></div>
                      <span className="text-sm font-medium text-gray-900">単発収益</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(data.revenue.oneTimeRevenue)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-blue-400 rounded mr-3"></div>
                      <span className="text-sm font-medium text-gray-900">月次収益</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(data.revenue.monthlyRevenue)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-purple-400 rounded mr-3"></div>
                      <span className="text-sm font-medium text-gray-900">年次収益</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(data.revenue.annualRevenue)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Achievement Rate Cards */}
          <div className="mt-8">
            <h2 className="text-lg font-medium text-gray-900 mb-4">目標達成状況</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {/* Monthly Revenue Achievement */}
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-gray-900">月次売上</h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      data.achievements.monthlyRevenue.rate >= 120 ? 'bg-emerald-100 text-emerald-800' :
                      data.achievements.monthlyRevenue.rate >= 100 ? 'bg-green-100 text-green-800' :
                      data.achievements.monthlyRevenue.rate >= 80 ? 'bg-yellow-100 text-yellow-800' :
                      data.achievements.monthlyRevenue.rate >= 50 ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {data.achievements.monthlyRevenue.rate}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-500">実績</span>
                    <span className="text-sm font-semibold">{formatCurrency(data.achievements.monthlyRevenue.actual)}</span>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-gray-500">目標</span>
                    <span className="text-sm text-gray-600">{formatCurrency(data.achievements.monthlyRevenue.target)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div 
                      className={`h-3 rounded-full transition-all duration-500 ${
                        data.achievements.monthlyRevenue.rate >= 120 ? 'bg-emerald-600' :
                        data.achievements.monthlyRevenue.rate >= 100 ? 'bg-green-500' :
                        data.achievements.monthlyRevenue.rate >= 80 ? 'bg-yellow-500' :
                        data.achievements.monthlyRevenue.rate >= 50 ? 'bg-orange-500' :
                        'bg-red-500'
                      } ${data.achievements.monthlyRevenue.rate > 100 ? 'shadow-lg' : ''}`}
                      style={{ 
                        width: `${Math.min(data.achievements.monthlyRevenue.rate, 150)}%`,
                        background: data.achievements.monthlyRevenue.rate > 100 ? 
                          'linear-gradient(90deg, #10b981 0%, #059669 100%)' : undefined
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Monthly Deals Achievement */}
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-gray-900">月次受注件数</h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      data.achievements.monthlyDeals.rate >= 120 ? 'bg-blue-100 text-blue-800' :
                      data.achievements.monthlyDeals.rate >= 100 ? 'bg-blue-100 text-blue-700' :
                      data.achievements.monthlyDeals.rate >= 80 ? 'bg-yellow-100 text-yellow-800' :
                      data.achievements.monthlyDeals.rate >= 50 ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {data.achievements.monthlyDeals.rate}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-500">実績</span>
                    <span className="text-sm font-semibold">{data.achievements.monthlyDeals.actual}件</span>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-gray-500">目標</span>
                    <span className="text-sm text-gray-600">{data.achievements.monthlyDeals.target}件</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div 
                      className={`h-3 rounded-full transition-all duration-500 ${
                        data.achievements.monthlyDeals.rate >= 120 ? 'bg-blue-600' :
                        data.achievements.monthlyDeals.rate >= 100 ? 'bg-blue-500' :
                        data.achievements.monthlyDeals.rate >= 80 ? 'bg-yellow-500' :
                        data.achievements.monthlyDeals.rate >= 50 ? 'bg-orange-500' :
                        'bg-red-500'
                      } ${data.achievements.monthlyDeals.rate > 100 ? 'shadow-lg' : ''}`}
                      style={{ 
                        width: `${Math.min(data.achievements.monthlyDeals.rate, 150)}%`,
                        background: data.achievements.monthlyDeals.rate > 100 ? 
                          'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)' : undefined
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Average Deal Size Achievement */}
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-gray-900">平均受注額</h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      data.achievements.avgDealSize.rate >= 120 ? 'bg-purple-100 text-purple-800' :
                      data.achievements.avgDealSize.rate >= 100 ? 'bg-purple-100 text-purple-700' :
                      data.achievements.avgDealSize.rate >= 80 ? 'bg-yellow-100 text-yellow-800' :
                      data.achievements.avgDealSize.rate >= 50 ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {data.achievements.avgDealSize.rate}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-500">実績</span>
                    <span className="text-sm font-semibold">{formatCurrency(data.achievements.avgDealSize.actual)}</span>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-gray-500">目標</span>
                    <span className="text-sm text-gray-600">{formatCurrency(data.achievements.avgDealSize.target)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div 
                      className={`h-3 rounded-full transition-all duration-500 ${
                        data.achievements.avgDealSize.rate >= 120 ? 'bg-purple-600' :
                        data.achievements.avgDealSize.rate >= 100 ? 'bg-purple-500' :
                        data.achievements.avgDealSize.rate >= 80 ? 'bg-yellow-500' :
                        data.achievements.avgDealSize.rate >= 50 ? 'bg-orange-500' :
                        'bg-red-500'
                      } ${data.achievements.avgDealSize.rate > 100 ? 'shadow-lg' : ''}`}
                      style={{ 
                        width: `${Math.min(data.achievements.avgDealSize.rate, 150)}%`,
                        background: data.achievements.avgDealSize.rate > 100 ? 
                          'linear-gradient(90deg, #8b5cf6 0%, #7c3aed 100%)' : undefined
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Monthly Trend Line Chart */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  月次売上トレンド
                </h3>
                <div className="h-64">
                  <Line
                    data={{
                      labels: data.monthlyTrend.map(trend => trend.month),
                      datasets: [
                        {
                          label: '実績売上',
                          data: data.monthlyTrend.map(trend => trend.isProjected ? null : trend.revenue),
                          borderColor: 'rgb(59, 130, 246)',
                          backgroundColor: 'rgba(59, 130, 246, 0.1)',
                          tension: 0.4,
                          spanGaps: false,
                        },
                        {
                          label: '予測売上',
                          data: data.monthlyTrend.map(trend => trend.isProjected ? trend.revenue : null),
                          borderColor: 'rgb(156, 163, 175)',
                          backgroundColor: 'rgba(156, 163, 175, 0.1)',
                          borderDash: [5, 5],
                          tension: 0.4,
                          spanGaps: false,
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'top' as const,
                        },
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          ticks: {
                            callback: function(value) {
                              return '¥' + Number(value).toLocaleString()
                            }
                          }
                        },
                      },
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Achievement Doughnut Chart */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  目標達成率サマリー
                </h3>
                <div className="h-64">
                  <Doughnut
                    data={{
                      labels: ['月次売上', '月次受注', '平均受注額'],
                      datasets: [
                        {
                          data: [
                            data.achievements.monthlyRevenue.rate,
                            data.achievements.monthlyDeals.rate,
                            data.achievements.avgDealSize.rate,
                          ],
                          backgroundColor: [
                            data.achievements.monthlyRevenue.rate >= 120 ? '#059669' :
                            data.achievements.monthlyRevenue.rate >= 100 ? '#10b981' :
                            data.achievements.monthlyRevenue.rate >= 80 ? '#f59e0b' :
                            data.achievements.monthlyRevenue.rate >= 50 ? '#f97316' : '#ef4444',
                            data.achievements.monthlyDeals.rate >= 120 ? '#2563eb' :
                            data.achievements.monthlyDeals.rate >= 100 ? '#3b82f6' :
                            data.achievements.monthlyDeals.rate >= 80 ? '#f59e0b' :
                            data.achievements.monthlyDeals.rate >= 50 ? '#f97316' : '#ef4444',
                            data.achievements.avgDealSize.rate >= 120 ? '#7c3aed' :
                            data.achievements.avgDealSize.rate >= 100 ? '#8b5cf6' :
                            data.achievements.avgDealSize.rate >= 80 ? '#f59e0b' :
                            data.achievements.avgDealSize.rate >= 50 ? '#f97316' : '#ef4444',
                          ],
                          borderWidth: 2,
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'bottom' as const,
                        },
                        tooltip: {
                          callbacks: {
                            label: function(context) {
                              return context.label + ': ' + context.parsed + '%'
                            }
                          }
                        }
                      },
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Deals Bar Chart */}
          <div className="mt-8 bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                月次受注件数トレンド
              </h3>
              <div className="h-64">
                <Bar
                  data={{
                    labels: data.monthlyTrend.map(trend => trend.month),
                    datasets: [
                      {
                        label: '実績受注件数',
                        data: data.monthlyTrend.map(trend => trend.isProjected ? null : trend.deals),
                        backgroundColor: 'rgba(16, 185, 129, 0.8)',
                        borderColor: 'rgb(16, 185, 129)',
                        borderWidth: 1,
                      },
                      {
                        label: '予測受注件数',
                        data: data.monthlyTrend.map(trend => trend.isProjected ? trend.deals : null),
                        backgroundColor: 'rgba(156, 163, 175, 0.6)',
                        borderColor: 'rgb(156, 163, 175)',
                        borderWidth: 1,
                        borderSkipped: false,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'top' as const,
                      },
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          stepSize: 1,
                        },
                      },
                    },
                  }}
                />
              </div>
            </div>
          </div>

          {/* Target Settings Modal */}
          {showTargetSettings && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
              <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white">
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">目標設定</h3>
                    <button
                      onClick={() => setShowTargetSettings(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  
                  <div className="space-y-6">
                    {/* Revenue Targets */}
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-3">売上目標</h4>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">月次売上目標</label>
                          <input
                            type="number"
                            value={targetSettings.monthlyRevenue}
                            onChange={(e) => setTargetSettings({...targetSettings, monthlyRevenue: parseInt(e.target.value) || 0})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="5000000"
                          />
                          <p className="text-xs text-gray-500 mt-1">¥{targetSettings.monthlyRevenue.toLocaleString()}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">四半期売上目標</label>
                          <input
                            type="number"
                            value={targetSettings.quarterlyRevenue}
                            onChange={(e) => setTargetSettings({...targetSettings, quarterlyRevenue: parseInt(e.target.value) || 0})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="15000000"
                          />
                          <p className="text-xs text-gray-500 mt-1">¥{targetSettings.quarterlyRevenue.toLocaleString()}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">年次売上目標</label>
                          <input
                            type="number"
                            value={targetSettings.yearlyRevenue}
                            onChange={(e) => setTargetSettings({...targetSettings, yearlyRevenue: parseInt(e.target.value) || 0})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="60000000"
                          />
                          <p className="text-xs text-gray-500 mt-1">¥{targetSettings.yearlyRevenue.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>

                    {/* Deal Count Targets */}
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-3">受注件数目標</h4>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">月次受注件数目標</label>
                          <input
                            type="number"
                            value={targetSettings.monthlyDeals}
                            onChange={(e) => setTargetSettings({...targetSettings, monthlyDeals: parseInt(e.target.value) || 0})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="10"
                          />
                          <p className="text-xs text-gray-500 mt-1">{targetSettings.monthlyDeals}件</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">四半期受注件数目標</label>
                          <input
                            type="number"
                            value={targetSettings.quarterlyDeals}
                            onChange={(e) => setTargetSettings({...targetSettings, quarterlyDeals: parseInt(e.target.value) || 0})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="30"
                          />
                          <p className="text-xs text-gray-500 mt-1">{targetSettings.quarterlyDeals}件</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">年次受注件数目標</label>
                          <input
                            type="number"
                            value={targetSettings.yearlyDeals}
                            onChange={(e) => setTargetSettings({...targetSettings, yearlyDeals: parseInt(e.target.value) || 0})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="120"
                          />
                          <p className="text-xs text-gray-500 mt-1">{targetSettings.yearlyDeals}件</p>
                        </div>
                      </div>
                    </div>

                    {/* Average Deal Size Target */}
                    <div>
                      <h4 className="text-md font-medium text-gray-900 mb-3">平均受注額目標</h4>
                      <div className="max-w-sm">
                        <input
                          type="number"
                          value={targetSettings.avgDealSize}
                          onChange={(e) => setTargetSettings({...targetSettings, avgDealSize: parseInt(e.target.value) || 0})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                          placeholder="500000"
                        />
                        <p className="text-xs text-gray-500 mt-1">¥{targetSettings.avgDealSize.toLocaleString()}</p>
                      </div>
                    </div>

                    {/* Error display */}
                    {error && (
                      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                        {error}
                      </div>
                    )}
                  </div>

                  {/* Modal Actions */}
                  <div className="mt-8 flex justify-end space-x-3">
                    <button
                      onClick={() => setShowTargetSettings(false)}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                    >
                      キャンセル
                    </button>
                    <button
                      onClick={saveTargets}
                      disabled={savingTargets}
                      className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {savingTargets ? '保存中...' : '保存'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}