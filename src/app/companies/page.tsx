'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Layout from '@/components/Layout'

interface Company {
  id: string
  name: string
  industry: string
  size: string
  website: string
  phone: string
  address: string
  createdAt: string
  contacts: {
    id: string
    firstName: string
    lastName: string
    position: string
  }[]
  _count: {
    contacts: number
  }
}

interface CompaniesResponse {
  companies: Company[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [selectedCompanies, setSelectedCompanies] = useState<Set<string>>(new Set())
  const [bulkDeleting, setBulkDeleting] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortOrder, setSortOrder] = useState('desc')
  const [researchingCompanies, setResearchingCompanies] = useState<Set<string>>(new Set())
  const [filters, setFilters] = useState({
    industry: '',
    size: '',
    hasWebsite: '',
    hasPhone: '',
    contactCountMin: '',
    contactCountMax: '',
    createdDateFrom: '',
    createdDateTo: ''
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  })

  const fetchCompanies = async (page = 1, searchTerm = search, filterParams = filters, sort = sortBy, order = sortOrder) => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
        sortBy: sort,
        sortOrder: order
      })
      if (searchTerm) {
        params.set('search', searchTerm)
      }
      if (filterParams.industry) {
        params.set('industry', filterParams.industry)
      }
      if (filterParams.size) {
        params.set('size', filterParams.size)
      }
      if (filterParams.hasWebsite) {
        params.set('hasWebsite', filterParams.hasWebsite)
      }
      if (filterParams.hasPhone) {
        params.set('hasPhone', filterParams.hasPhone)
      }
      if (filterParams.contactCountMin) {
        params.set('contactCountMin', filterParams.contactCountMin)
      }
      if (filterParams.contactCountMax) {
        params.set('contactCountMax', filterParams.contactCountMax)
      }
      if (filterParams.createdDateFrom) {
        params.set('createdDateFrom', filterParams.createdDateFrom)
      }
      if (filterParams.createdDateTo) {
        params.set('createdDateTo', filterParams.createdDateTo)
      }

      const response = await fetch(`/api/companies?${params}`)
      if (response.ok) {
        const data: CompaniesResponse = await response.json()
        setCompanies(data.companies)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('Failed to fetch companies:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    fetchCompanies(1, search, filters, sortBy, sortOrder)
  }

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
  }

  const handleSortChange = (field: string, order: string) => {
    setSortBy(field)
    setSortOrder(order)
    setLoading(true)
    fetchCompanies(1, search, filters, field, order)
  }

  const applyFilters = () => {
    setLoading(true)
    fetchCompanies(1, search, filters, sortBy, sortOrder)
  }

  const clearFilters = () => {
    const emptyFilters = {
      industry: '',
      size: '',
      hasWebsite: '',
      hasPhone: '',
      contactCountMin: '',
      contactCountMax: '',
      createdDateFrom: '',
      createdDateTo: ''
    }
    setFilters(emptyFilters)
    setSearch('')
    setSortBy('createdAt')
    setSortOrder('desc')
    setLoading(true)
    fetchCompanies(1, '', emptyFilters, 'createdAt', 'desc')
  }

  const generateDemoCompanies = async () => {
    setGenerating(true)
    setError('')

    try {
      const response = await fetch('/api/companies/generate-demo', {
        method: 'POST',
      })

      if (response.ok) {
        await fetchCompanies() // Refresh the list
        setError('')
      } else {
        const data = await response.json()
        setError(data.error || 'デモ企業の生成に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setGenerating(false)
    }
  }

  const handleCompanySelect = (companyId: string) => {
    const newSelected = new Set(selectedCompanies)
    if (newSelected.has(companyId)) {
      newSelected.delete(companyId)
    } else {
      newSelected.add(companyId)
    }
    setSelectedCompanies(newSelected)
  }

  const handleSelectAll = () => {
    if (selectedCompanies.size === companies.length) {
      setSelectedCompanies(new Set())
    } else {
      setSelectedCompanies(new Set(companies.map(company => company.id)))
    }
  }

  const handleBulkDelete = async () => {
    if (selectedCompanies.size === 0) return
    
    if (!confirm(`選択した${selectedCompanies.size}社を削除してもよろしいですか？\n関連する担当者、名刺、商談も全て削除されます。`)) {
      return
    }

    setBulkDeleting(true)
    setError('')

    try {
      const response = await fetch('/api/companies/bulk-delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ids: Array.from(selectedCompanies)
        }),
      })

      if (response.ok) {
        await fetchCompanies() // Refresh the list
        setSelectedCompanies(new Set()) // Clear selection
        setError('')
      } else {
        const data = await response.json()
        setError(data.error || '一括削除に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setBulkDeleting(false)
    }
  }

  const handleCompanyResearch = async (companyId: string) => {
    setResearchingCompanies(prev => new Set([...prev, companyId]))
    setError('')

    try {
      const response = await fetch(`/api/companies/${companyId}/research`, {
        method: 'POST',
      })

      if (response.ok) {
        const result = await response.json()
        setError('')
        // Redirect to company detail page to view research results
        window.location.href = `/companies/${companyId}`
      } else {
        const data = await response.json()
        setError(data.error || 'AI調査に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setResearchingCompanies(prev => {
        const newSet = new Set(prev)
        newSet.delete(companyId)
        return newSet
      })
    }
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="sm:flex sm:items-center sm:justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">顧客管理</h1>
              <p className="mt-1 text-sm text-gray-600">
                登録済みの顧客企業一覧を表示・管理します。
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex space-x-3">
              {selectedCompanies.size > 0 && (
                <button
                  onClick={handleBulkDelete}
                  disabled={bulkDeleting}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
                >
                  {bulkDeleting ? '削除中...' : `選択した${selectedCompanies.size}社を削除`}
                </button>
              )}
              <button
                onClick={generateDemoCompanies}
                disabled={generating}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
              >
                {generating ? '生成中...' : 'デモ顧客を生成'}
              </button>
              <Link
                href="/companies/new"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                新規顧客追加
              </Link>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="mb-6">
            <form onSubmit={handleSearch} className="flex gap-4 mb-4">
              <div className="flex-1">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="顧客企業名で検索..."
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm font-medium"
              >
                検索
              </button>
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 text-sm font-medium rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                {showFilters ? '詳細フィルターを隠す' : '詳細フィルター'}
              </button>
            </form>

            {/* Sort Options */}
            <div className="flex flex-wrap gap-2 items-center mb-4">
              <span className="text-sm font-medium text-gray-700 mr-2">並び順:</span>
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-')
                  handleSortChange(field, order)
                }}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="createdAt-desc">登録日（新しい順）</option>
                <option value="createdAt-asc">登録日（古い順）</option>
                <option value="name-asc">会社名（五十音順）</option>
                <option value="name-desc">会社名（逆順）</option>
                <option value="contactCount-desc">担当者数（多い順）</option>
                <option value="contactCount-asc">担当者数（少ない順）</option>
              </select>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="mb-4 bg-gray-50 p-4 rounded-lg">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label htmlFor="industry-filter" className="block text-sm font-medium text-gray-700 mb-1">
                      業界
                    </label>
                    <select
                      id="industry-filter"
                      value={filters.industry}
                      onChange={(e) => handleFilterChange('industry', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value="">すべての業界</option>
                      <option value="IT・ソフトウェア">IT・ソフトウェア</option>
                      <option value="製造業">製造業</option>
                      <option value="金融・保険">金融・保険</option>
                      <option value="建設・不動産">建設・不動産</option>
                      <option value="小売・流通">小売・流通</option>
                      <option value="医療・ヘルスケア">医療・ヘルスケア</option>
                      <option value="教育・研究">教育・研究</option>
                      <option value="サービス業">サービス業</option>
                      <option value="その他">その他</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="size-filter" className="block text-sm font-medium text-gray-700 mb-1">
                      会社規模
                    </label>
                    <select
                      id="size-filter"
                      value={filters.size}
                      onChange={(e) => handleFilterChange('size', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value="">すべての規模</option>
                      <option value="スタートアップ">スタートアップ（1-10名）</option>
                      <option value="小企業">小企業（11-50名）</option>
                      <option value="中企業">中企業（51-200名）</option>
                      <option value="大企業">大企業（201名以上）</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="website-filter" className="block text-sm font-medium text-gray-700 mb-1">
                      ウェブサイト
                    </label>
                    <select
                      id="website-filter"
                      value={filters.hasWebsite}
                      onChange={(e) => handleFilterChange('hasWebsite', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value="">すべて</option>
                      <option value="true">ウェブサイトあり</option>
                      <option value="false">ウェブサイトなし</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="phone-filter" className="block text-sm font-medium text-gray-700 mb-1">
                      電話番号
                    </label>
                    <select
                      id="phone-filter"
                      value={filters.hasPhone}
                      onChange={(e) => handleFilterChange('hasPhone', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value="">すべて</option>
                      <option value="true">電話番号あり</option>
                      <option value="false">電話番号なし</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-count-min" className="block text-sm font-medium text-gray-700 mb-1">
                      最小担当者数
                    </label>
                    <input
                      type="number"
                      id="contact-count-min"
                      value={filters.contactCountMin}
                      onChange={(e) => handleFilterChange('contactCountMin', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      placeholder="最小担当者数"
                      min="0"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-count-max" className="block text-sm font-medium text-gray-700 mb-1">
                      最大担当者数
                    </label>
                    <input
                      type="number"
                      id="contact-count-max"
                      value={filters.contactCountMax}
                      onChange={(e) => handleFilterChange('contactCountMax', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      placeholder="最大担当者数"
                      min="0"
                    />
                  </div>

                  <div>
                    <label htmlFor="created-date-from" className="block text-sm font-medium text-gray-700 mb-1">
                      登録日（開始）
                    </label>
                    <input
                      type="date"
                      id="created-date-from"
                      value={filters.createdDateFrom}
                      onChange={(e) => handleFilterChange('createdDateFrom', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="created-date-to" className="block text-sm font-medium text-gray-700 mb-1">
                      登録日（終了）
                    </label>
                    <input
                      type="date"
                      id="created-date-to"
                      value={filters.createdDateTo}
                      onChange={(e) => handleFilterChange('createdDateTo', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>
                </div>

                <div className="mt-4 flex space-x-3">
                  <button
                    type="button"
                    onClick={applyFilters}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    フィルターを適用
                  </button>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                  >
                    クリア
                  </button>
                </div>
              </div>
            )}
            
            {companies.length > 0 && (
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={selectedCompanies.size === companies.length && companies.length > 0}
                  onChange={handleSelectAll}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-600">
                  全選択 ({selectedCompanies.size}/{companies.length})
                </span>
              </div>
            )}
          </div>

          {error && (
            <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Companies List */}
          <div className="bg-white shadow rounded-lg">
            {loading ? (
              <div className="p-6 text-center">
                <div className="text-gray-500">読み込み中...</div>
              </div>
            ) : companies.length === 0 ? (
              <div className="p-6 text-center">
                <div className="text-gray-500">顧客企業が見つかりませんでした。</div>
                <Link
                  href="/companies/new"
                  className="mt-4 inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm"
                >
                  最初の顧客企業を追加
                </Link>
              </div>
            ) : (
              <div className="overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={selectedCompanies.size === companies.length && companies.length > 0}
                          onChange={handleSelectAll}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        顧客企業名
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        業界
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        規模
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        担当者数
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        登録日
                      </th>
                      <th className="relative px-6 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {companies.map((company) => (
                      <tr key={company.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={selectedCompanies.has(company.id)}
                            onChange={() => handleCompanySelect(company.id)}
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {company.name}
                            </div>
                            {company.website && (
                              <div className="text-sm text-gray-500">
                                <a
                                  href={company.website}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-indigo-600 hover:text-indigo-900"
                                >
                                  {company.website}
                                </a>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {company.industry || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {company.size || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {company._count.contacts}名
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(company.createdAt).toLocaleDateString('ja-JP')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex space-x-2">
                            <Link
                              href={`/companies/${company.id}`}
                              className="text-indigo-600 hover:text-indigo-900 text-xs px-2 py-1 border border-indigo-300 rounded hover:bg-indigo-50"
                            >
                              詳細
                            </Link>
                            <button
                              onClick={() => handleCompanyResearch(company.id)}
                              disabled={researchingCompanies.has(company.id)}
                              className="text-purple-600 hover:text-purple-900 text-xs px-2 py-1 border border-purple-300 rounded hover:bg-purple-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {researchingCompanies.has(company.id) ? 'AI調査中...' : 'AI調査'}
                            </button>
                          </div>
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
                  onClick={() => fetchCompanies(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50"
                >
                  前へ
                </button>
                <button
                  onClick={() => fetchCompanies(pagination.page + 1)}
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