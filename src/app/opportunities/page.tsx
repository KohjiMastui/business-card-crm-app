'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Layout from '@/components/Layout'

interface Opportunity {
  id: string
  title: string
  value: number
  status: string
  closeDate: string
  notes: string
  createdAt: string
  wonValue?: number
  revenueType?: string
  contractDuration?: number
  startDate?: string
  endDate?: string
  wonAt?: string
  _count?: {
    proposals: number
  }
  contact: {
    id: string
    firstName: string
    lastName: string
    position: string
    company: {
      name: string
    }
  }
  user: {
    firstName: string
    lastName: string
    email: string
  }
}

interface OpportunitiesResponse {
  opportunities: Opportunity[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const [error, setError] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortOrder, setSortOrder] = useState('desc')
  const [companies, setCompanies] = useState<{id: string, name: string}[]>([])
  const [users, setUsers] = useState<{id: string, firstName: string, lastName: string}[]>([])
  const [filters, setFilters] = useState({
    company: '',
    contact: '',
    minValue: '',
    maxValue: '',
    closeDateFrom: '',
    closeDateTo: '',
    user: '',
    valueRange: '',
    companyId: '',
    userId: ''
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  })

  // 商談タイプの定義
  const dealTypes = [
    'AIエージェント開発',
    'AI研修',
    '新規事業',
    'M&A',
    'その他'
  ]

  // 商談名からタグを生成する関数
  const generateTags = (title: string): string[] => {
    const parts = title.split(' + ').map(part => part.trim())
    const tags: string[] = []
    
    parts.forEach(part => {
      if (dealTypes.includes(part)) {
        tags.push(part)
      } else if (part.length > 0) {
        // カスタムタグとして追加（長すぎる場合は短縮）
        tags.push(part.length > 15 ? `${part.substring(0, 12)}...` : part)
      }
    })
    
    return tags.length > 0 ? tags : ['その他']
  }

  // タグのスタイルを決める関数
  const getTagStyle = (tag: string): string => {
    const tagStyleMap: { [key: string]: string } = {
      'AIエージェント開発': 'bg-blue-100 text-blue-800 border-blue-200',
      'AI研修': 'bg-green-100 text-green-800 border-green-200',
      '新規事業': 'bg-purple-100 text-purple-800 border-purple-200',
      'M&A': 'bg-red-100 text-red-800 border-red-200',
      'その他': 'bg-gray-100 text-gray-800 border-gray-200'
    }
    
    return tagStyleMap[tag] || 'bg-orange-100 text-orange-800 border-orange-200'
  }

  const fetchOpportunities = async (page = 1, status = statusFilter, filterParams = filters, sort = sortBy, order = sortOrder) => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
        sortBy: sort,
        sortOrder: order
      })
      if (status && status !== 'all') {
        params.set('status', status)
      }
      if (filterParams.company) {
        params.set('company', filterParams.company)
      }
      if (filterParams.contact) {
        params.set('contact', filterParams.contact)
      }
      if (filterParams.minValue) {
        params.set('minValue', filterParams.minValue)
      }
      if (filterParams.maxValue) {
        params.set('maxValue', filterParams.maxValue)
      }
      if (filterParams.closeDateFrom) {
        params.set('closeDateFrom', filterParams.closeDateFrom)
      }
      if (filterParams.closeDateTo) {
        params.set('closeDateTo', filterParams.closeDateTo)
      }
      if (filterParams.user) {
        params.set('user', filterParams.user)
      }
      if (filterParams.companyId) {
        params.set('companyId', filterParams.companyId)
      }
      if (filterParams.userId) {
        params.set('userId', filterParams.userId)
      }
      if (filterParams.valueRange) {
        params.set('valueRange', filterParams.valueRange)
      }

      const response = await fetch(`/api/opportunities?${params}`)
      if (response.ok) {
        const data: OpportunitiesResponse = await response.json()
        setOpportunities(data.opportunities)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('Failed to fetch opportunities:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCompaniesAndUsers = async () => {
    try {
      const [companiesRes, usersRes] = await Promise.all([
        fetch('/api/companies?limit=1000'),
        fetch('/api/users')
      ])
      
      if (companiesRes.ok) {
        const companiesData = await companiesRes.json()
        setCompanies(companiesData.companies || [])
      }
      
      if (usersRes.ok) {
        const usersData = await usersRes.json()
        setUsers(usersData.users || [])
      }
    } catch (error) {
      console.error('Failed to fetch filter options:', error)
    }
  }

  useEffect(() => {
    fetchOpportunities()
    fetchCompaniesAndUsers()
  }, [])

  const handleStatusFilter = (status: string) => {
    setStatusFilter(status)
    setLoading(true)
    fetchOpportunities(1, status, filters, sortBy, sortOrder)
  }

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
  }

  const handleSortChange = (field: string, order: string) => {
    setSortBy(field)
    setSortOrder(order)
    setLoading(true)
    fetchOpportunities(1, statusFilter, filters, field, order)
  }

  const applyFilters = () => {
    setLoading(true)
    fetchOpportunities(1, statusFilter, filters, sortBy, sortOrder)
  }

  const clearFilters = () => {
    const emptyFilters = {
      company: '',
      contact: '',
      minValue: '',
      maxValue: '',
      closeDateFrom: '',
      closeDateTo: '',
      user: '',
      valueRange: '',
      companyId: '',
      userId: ''
    }
    setFilters(emptyFilters)
    setStatusFilter('all')
    setSortBy('createdAt')
    setSortOrder('desc')
    setLoading(true)
    fetchOpportunities(1, 'all', emptyFilters, 'createdAt', 'desc')
  }

  const generateDemoOpportunities = async () => {
    setGenerating(true)
    setError('')

    try {
      const response = await fetch('/api/opportunities/generate-demo', {
        method: 'POST',
      })

      if (response.ok) {
        await fetchOpportunities() // Refresh the list
        setError('')
      } else {
        const data = await response.json()
        setError(data.error || 'デモ商談の生成に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setGenerating(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const statusMap: { [key: string]: { label: string; className: string } } = {
      'lead': { label: 'リード', className: 'bg-gray-100 text-gray-800' },
      'qualified': { label: '有望', className: 'bg-blue-100 text-blue-800' },
      'proposal': { label: '提案中', className: 'bg-yellow-100 text-yellow-800' },
      'negotiation': { label: '交渉中', className: 'bg-orange-100 text-orange-800' },
      'closed-won': { label: '受注', className: 'bg-green-100 text-green-800' },
      'closed-lost': { label: '失注', className: 'bg-red-100 text-red-800' },
    }
    const statusInfo = statusMap[status] || { label: status, className: 'bg-gray-100 text-gray-800' }
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.className}`}>
        {statusInfo.label}
      </span>
    )
  }

  const statusFilters = [
    { value: 'all', label: 'すべて' },
    { value: 'lead', label: 'リード' },
    { value: 'qualified', label: '有望' },
    { value: 'proposal', label: '提案中' },
    { value: 'negotiation', label: '交渉中' },
    { value: 'closed-won', label: '受注' },
    { value: 'closed-lost', label: '失注' },
  ]

  return (
    <Layout>
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="sm:flex sm:items-center sm:justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">商談管理</h1>
              <p className="mt-1 text-sm text-gray-600">
                営業案件の進捗を管理します。
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex space-x-3">
              <button
                onClick={generateDemoOpportunities}
                disabled={generating}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
              >
                {generating ? '生成中...' : 'デモ商談を生成'}
              </button>
              <Link
                href="/opportunities/new"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                新規商談作成
              </Link>
            </div>
          </div>

          {/* Status Filter and Sort */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2 items-center mb-4">
              {statusFilters.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => handleStatusFilter(filter.value)}
                  className={`px-3 py-2 text-sm font-medium rounded-md ${
                    statusFilter === filter.value
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="ml-4 px-3 py-2 text-sm font-medium rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                {showFilters ? '詳細フィルターを隠す' : '詳細フィルター'}
              </button>
            </div>

            {/* Sort Options */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-sm font-medium text-gray-700 mr-2">並び順:</span>
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-')
                  handleSortChange(field, order)
                }}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="createdAt-desc">作成日（新しい順）</option>
                <option value="createdAt-asc">作成日（古い順）</option>
                <option value="value-desc">金額（高い順）</option>
                <option value="value-asc">金額（安い順）</option>
                <option value="closeDate-asc">クローズ日（近い順）</option>
                <option value="closeDate-desc">クローズ日（遠い順）</option>
                <option value="title-asc">商談名（五十音順）</option>
                <option value="title-desc">商談名（逆順）</option>
              </select>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mb-6 bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Company Dropdown */}
                <div>
                  <label htmlFor="company-dropdown" className="block text-sm font-medium text-gray-700 mb-1">
                    会社選択
                  </label>
                  <select
                    id="company-dropdown"
                    value={filters.companyId}
                    onChange={(e) => handleFilterChange('companyId', e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    <option value="">すべての会社</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>
                        {company.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Company Search Input */}
                <div>
                  <label htmlFor="company-filter" className="block text-sm font-medium text-gray-700 mb-1">
                    会社名検索
                  </label>
                  <input
                    type="text"
                    id="company-filter"
                    value={filters.company}
                    onChange={(e) => handleFilterChange('company', e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="会社名で検索"
                  />
                </div>
                
                {/* Contact Name Search */}
                <div>
                  <label htmlFor="contact-filter" className="block text-sm font-medium text-gray-700 mb-1">
                    担当者名検索
                  </label>
                  <input
                    type="text"
                    id="contact-filter"
                    value={filters.contact}
                    onChange={(e) => handleFilterChange('contact', e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="担当者名で検索"
                  />
                </div>

                {/* User Dropdown */}
                <div>
                  <label htmlFor="user-dropdown" className="block text-sm font-medium text-gray-700 mb-1">
                    営業担当者選択
                  </label>
                  <select
                    id="user-dropdown"
                    value={filters.userId}
                    onChange={(e) => handleFilterChange('userId', e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    <option value="">すべての営業担当者</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.lastName} {user.firstName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Value Range Preset */}
                <div>
                  <label htmlFor="value-range" className="block text-sm font-medium text-gray-700 mb-1">
                    金額範囲
                  </label>
                  <select
                    id="value-range"
                    value={filters.valueRange}
                    onChange={(e) => handleFilterChange('valueRange', e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    <option value="">金額範囲を選択</option>
                    <option value="0-500000">〜50万円</option>
                    <option value="500000-1000000">50万円〜100万円</option>
                    <option value="1000000-3000000">100万円〜300万円</option>
                    <option value="3000000-5000000">300万円〜500万円</option>
                    <option value="5000000-10000000">500万円〜1,000万円</option>
                    <option value="10000000-999999999">1,000万円以上</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="min-value" className="block text-sm font-medium text-gray-700 mb-1">
                    最小金額（詳細指定）
                  </label>
                  <input
                    type="number"
                    id="min-value"
                    value={filters.minValue}
                    onChange={(e) => handleFilterChange('minValue', e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="最小金額"
                  />
                </div>

                <div>
                  <label htmlFor="max-value" className="block text-sm font-medium text-gray-700 mb-1">
                    最大金額（詳細指定）
                  </label>
                  <input
                    type="number"
                    id="max-value"
                    value={filters.maxValue}
                    onChange={(e) => handleFilterChange('maxValue', e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="最大金額"
                  />
                </div>

                <div>
                  <label htmlFor="close-date-from" className="block text-sm font-medium text-gray-700 mb-1">
                    クローズ日（開始）
                  </label>
                  <input
                    type="date"
                    id="close-date-from"
                    value={filters.closeDateFrom}
                    onChange={(e) => handleFilterChange('closeDateFrom', e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="close-date-to" className="block text-sm font-medium text-gray-700 mb-1">
                    クローズ日（終了）
                  </label>
                  <input
                    type="date"
                    id="close-date-to"
                    value={filters.closeDateTo}
                    onChange={(e) => handleFilterChange('closeDateTo', e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
              </div>

              <div className="mt-4 flex space-x-3">
                <button
                  onClick={applyFilters}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  フィルターを適用
                </button>
                <button
                  onClick={clearFilters}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                >
                  クリア
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Opportunities List */}
          <div className="bg-white shadow rounded-lg">
            {loading ? (
              <div className="p-6 text-center">
                <div className="text-gray-500">読み込み中...</div>
              </div>
            ) : opportunities.length === 0 ? (
              <div className="p-6 text-center">
                <div className="text-gray-500">商談が見つかりませんでした。</div>
                <Link
                  href="/opportunities/new"
                  className="mt-4 inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm"
                >
                  最初の商談を作成
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[150px]">
                        商談名
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[140px]">
                        タグ
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[160px]">
                        顧客
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[100px]">
                        金額
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[80px]">
                        ステータス
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[90px] hidden sm:table-cell">
                        クローズ予定
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[80px] hidden md:table-cell">
                        提案回数
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[80px] hidden lg:table-cell">
                        作成日
                      </th>
                      <th className="relative px-3 py-3 min-w-[60px]">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {opportunities.map((opportunity) => (
                      <tr key={opportunity.id} className="hover:bg-gray-50">
                        <td className="px-3 py-4">
                          <div className="text-sm font-medium text-gray-900 truncate max-w-[140px]">
                            {opportunity.title}
                          </div>
                          {opportunity.notes && (
                            <div className="text-xs text-gray-500 truncate max-w-[140px]">
                              {opportunity.notes}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-4">
                          <div className="flex flex-wrap gap-1 max-w-[130px]">
                            {generateTags(opportunity.title).map((tag, tagIndex) => (
                              <span
                                key={tagIndex}
                                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getTagStyle(tag)}`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-3 py-4">
                          <div className="text-sm font-medium text-gray-900 truncate max-w-[150px]">
                            {opportunity.contact.lastName} {opportunity.contact.firstName}
                          </div>
                          <div className="text-xs text-gray-500 truncate max-w-[150px]">
                            {opportunity.contact.company.name}
                          </div>
                        </td>
                        <td className="px-3 py-4 text-sm text-gray-500">
                          {opportunity.value ? `¥${(opportunity.value / 10000).toFixed(0)}万` : '-'}
                        </td>
                        <td className="px-3 py-4">
                          {getStatusBadge(opportunity.status)}
                        </td>
                        <td className="px-3 py-4 text-sm text-gray-500 hidden sm:table-cell">
                          {opportunity.closeDate 
                            ? new Date(opportunity.closeDate).toLocaleDateString('ja-JP', {
                                month: 'numeric',
                                day: 'numeric'
                              })
                            : '-'
                          }
                        </td>
                        <td className="px-3 py-4 hidden md:table-cell">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                            {opportunity._count?.proposals || 0}
                          </span>
                        </td>
                        <td className="px-3 py-4 text-sm text-gray-500 hidden lg:table-cell">
                          {new Date(opportunity.createdAt).toLocaleDateString('ja-JP', {
                            month: 'numeric',
                            day: 'numeric'
                          })}
                        </td>
                        <td className="px-3 py-4 text-right text-sm font-medium">
                          <Link
                            href={`/opportunities/${opportunity.id}`}
                            className="text-indigo-600 hover:text-indigo-900 text-xs px-2 py-1 border border-indigo-300 rounded hover:bg-indigo-50"
                          >
                            詳細
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} / {pagination.total} 件
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => fetchOpportunities(pagination.page - 1, statusFilter)}
                  disabled={pagination.page <= 1}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50"
                >
                  前へ
                </button>
                <button
                  onClick={() => fetchOpportunities(pagination.page + 1, statusFilter)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50"
                >
                  次へ
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}