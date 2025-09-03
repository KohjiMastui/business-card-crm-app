'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Layout from '@/components/Layout'

interface Contact {
  id: string
  firstName: string
  lastName: string
  position: string
  company: {
    id: string
    name: string
  }
}

interface Proposal {
  id: string
  title: string
  content?: string
  sentDate: string
  status: string
  createdAt: string
}

interface Opportunity {
  id: string
  title: string
  value: number
  status: string
  closeDate: string
  notes: string
  contactId: string
  contact: Contact
  proposals?: Proposal[]
}

export default function EditOpportunityPage() {
  const params = useParams()
  const router = useRouter()
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null)
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showProposalForm, setShowProposalForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    value: '',
    status: 'lead',
    closeDate: '',
    notes: '',
    wonValue: '',
    revenueType: 'one-time',
    contractDuration: '',
    startDate: '',
    endDate: ''
  })
  const [selectedDealTypes, setSelectedDealTypes] = useState<string[]>([])
  const [customTitle, setCustomTitle] = useState('')
  const [proposalData, setProposalData] = useState({
    title: '',
    content: '',
    sentDate: ''
  })

  const statusOptions = [
    { value: 'lead', label: 'リード' },
    { value: 'qualified', label: '有望' },
    { value: 'proposal', label: '提案中' },
    { value: 'negotiation', label: '交渉中' },
    { value: 'closed-won', label: '受注' },
    { value: 'closed-lost', label: '失注' }
  ]

  const dealTypes = [
    'AIエージェント開発',
    'AI研修',
    '新規事業',
    'M&A',
    'その他'
  ]

  // 商談名を解析して、定義済みタイプとカスタム部分に分割する
  const parseTitle = (title: string) => {
    const parts = title.split(' + ').map(part => part.trim())
    const types: string[] = []
    let custom = ''
    
    parts.forEach(part => {
      if (dealTypes.includes(part)) {
        types.push(part)
      } else {
        custom = custom ? `${custom} + ${part}` : part
      }
    })
    
    return { types, custom }
  }

  const handleDealTypeChange = (dealType: string) => {
    setSelectedDealTypes(prev => {
      let newTypes
      if (prev.includes(dealType)) {
        newTypes = prev.filter(type => type !== dealType)
      } else {
        newTypes = [...prev, dealType]
      }
      updateTitle(newTypes, customTitle)
      return newTypes
    })
  }

  const handleCustomTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setCustomTitle(value)
    updateTitle(selectedDealTypes, value)
  }

  const updateTitle = (types: string[], custom: string) => {
    let title = ''
    if (types.length > 0) {
      title = types.join(' + ')
    }
    if (custom.trim()) {
      title = title ? `${title} + ${custom.trim()}` : custom.trim()
    }
    setFormData(prev => ({
      ...prev,
      title: title
    }))
  }

  const fetchOpportunity = async () => {
    try {
      const [opportunityRes, proposalsRes] = await Promise.all([
        fetch(`/api/opportunities/${params.id}`),
        fetch(`/api/proposals?opportunityId=${params.id}`)
      ])
      
      if (opportunityRes.ok) {
        const data = await opportunityRes.json()
        setOpportunity(data.opportunity)
        
        // 商談名を解析して、定義済みタイプとカスタム部分に分割
        const { types, custom } = parseTitle(data.opportunity.title)
        setSelectedDealTypes(types)
        setCustomTitle(custom)
        
        setFormData({
          title: data.opportunity.title,
          value: data.opportunity.value?.toString() || '',
          status: data.opportunity.status,
          closeDate: data.opportunity.closeDate ? data.opportunity.closeDate.split('T')[0] : '',
          notes: data.opportunity.notes || '',
          wonValue: data.opportunity.wonValue?.toString() || '',
          revenueType: data.opportunity.revenueType || 'one-time',
          contractDuration: data.opportunity.contractDuration?.toString() || '',
          startDate: data.opportunity.startDate ? data.opportunity.startDate.split('T')[0] : '',
          endDate: data.opportunity.endDate ? data.opportunity.endDate.split('T')[0] : ''
        })
      } else if (opportunityRes.status === 404) {
        setError('商談が見つかりませんでした')
      } else {
        setError('商談情報の取得に失敗しました')
      }
      
      if (proposalsRes.ok) {
        const proposalsData = await proposalsRes.json()
        setProposals(proposalsData.proposals)
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    // Client-side validation for won deals
    if (formData.status === 'closed-won') {
      if (!formData.wonValue || !formData.revenueType || !formData.startDate) {
        setError('受注の場合は受注金額、収益タイプ、契約開始日が必須です')
        setSaving(false)
        return
      }
      
      if ((formData.revenueType === 'monthly' || formData.revenueType === 'annual') && !formData.contractDuration) {
        setError('月次・年次の場合は契約期間が必須です')
        setSaving(false)
        return
      }
    }

    try {
      const response = await fetch(`/api/opportunities/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title,
          value: formData.value ? parseFloat(formData.value) : null,
          status: formData.status,
          closeDate: formData.closeDate || null,
          notes: formData.notes,
          wonValue: formData.wonValue ? parseFloat(formData.wonValue) : null,
          revenueType: formData.revenueType,
          contractDuration: formData.contractDuration ? parseInt(formData.contractDuration) : null,
          startDate: formData.startDate || null,
          endDate: formData.endDate || null
        }),
      })

      if (response.ok) {
        router.push(`/opportunities/${params.id}`)
      } else {
        const data = await response.json()
        setError(data.error || '商談の更新に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setSaving(false)
    }
  }

  const handleProposalSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const response = await fetch('/api/proposals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          opportunityId: params.id,
          title: proposalData.title,
          content: proposalData.content,
          sentDate: proposalData.sentDate || null
        }),
      })

      if (response.ok) {
        await fetchOpportunity() // Refresh proposals
        setShowProposalForm(false)
        setProposalData({ title: '', content: '', sentDate: '' })
      } else {
        const data = await response.json()
        setError(data.error || '提案の作成に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setSaving(false)
    }
  }

  const updateProposalStatus = async (proposalId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/proposals/${proposalId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: proposals.find(p => p.id === proposalId)?.title,
          status: newStatus
        }),
      })

      if (response.ok) {
        await fetchOpportunity() // Refresh to get updated data
      } else {
        const data = await response.json()
        setError(data.error || '提案の更新に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    }
  }

  const getProposalStatusBadge = (status: string) => {
    const statusMap: { [key: string]: { label: string; className: string } } = {
      'draft': { label: '下書き', className: 'bg-gray-100 text-gray-800' },
      'sent': { label: '提出済み', className: 'bg-blue-100 text-blue-800' },
      'viewed': { label: '確認中', className: 'bg-yellow-100 text-yellow-800' },
      'accepted': { label: '採用', className: 'bg-green-100 text-green-800' },
      'rejected': { label: '見送り', className: 'bg-red-100 text-red-800' },
    }
    const statusInfo = statusMap[status] || { label: status, className: 'bg-gray-100 text-gray-800' }
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusInfo.className}`}>
        {statusInfo.label}
      </span>
    )
  }

  // Auto-calculate end date based on start date and duration
  const calculateEndDate = (startDate: string, duration: string) => {
    if (!startDate || !duration) return ''
    
    const start = new Date(startDate)
    const months = parseInt(duration)
    if (isNaN(months)) return ''
    
    const endDate = new Date(start)
    endDate.setMonth(endDate.getMonth() + months)
    
    return endDate.toISOString().split('T')[0]
  }

  // Handle start date or duration change
  const handleStartDateOrDurationChange = (field: 'startDate' | 'contractDuration', value: string) => {
    const newFormData = { ...formData, [field]: value }
    
    // Auto-calculate end date if both start date and duration are available
    if ((formData.revenueType === 'monthly' || formData.revenueType === 'annual')) {
      if (field === 'startDate' && formData.contractDuration) {
        newFormData.endDate = calculateEndDate(value, formData.contractDuration)
      } else if (field === 'contractDuration' && formData.startDate) {
        newFormData.endDate = calculateEndDate(formData.startDate, value)
      }
    }
    
    setFormData(newFormData)
  }

  useEffect(() => {
    if (params.id) {
      fetchOpportunity()
    }
  }, [params.id])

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

  if (error && !opportunity) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">
              <div className="text-red-500 mb-4">{error}</div>
              <button
                onClick={() => router.push('/opportunities')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                商談一覧に戻る
              </button>
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="mb-8">
            <nav className="flex mb-4" aria-label="Breadcrumb">
              <ol className="flex items-center space-x-2">
                <li>
                  <button
                    onClick={() => router.push('/opportunities')}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    商談管理
                  </button>
                </li>
                <li className="text-gray-500">/</li>
                <li>
                  <button
                    onClick={() => router.push(`/opportunities/${params.id}`)}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    {opportunity?.title}
                  </button>
                </li>
                <li className="text-gray-500">/</li>
                <li className="text-gray-900">編集</li>
              </ol>
            </nav>
            <h1 className="text-2xl font-bold text-gray-900">商談編集</h1>
            <p className="mt-1 text-sm text-gray-600">
              商談情報を編集します
            </p>
          </div>

          {/* Proposals Timeline */}
          <div className="bg-white shadow rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  提案履歴 ({proposals.length}件)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowProposalForm(!showProposalForm)}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  {showProposalForm ? 'キャンセル' : '提案を追加'}
                </button>
              </div>

              {showProposalForm && (
                <form onSubmit={handleProposalSubmit} className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label htmlFor="proposalTitle" className="block text-sm font-medium text-gray-700">
                        提案タイトル <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="proposalTitle"
                        required
                        value={proposalData.title}
                        onChange={(e) => setProposalData({ ...proposalData, title: e.target.value })}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="提案のタイトルを入力してください"
                      />
                    </div>
                    <div>
                      <label htmlFor="proposalContent" className="block text-sm font-medium text-gray-700">
                        提案内容
                      </label>
                      <textarea
                        id="proposalContent"
                        rows={3}
                        value={proposalData.content}
                        onChange={(e) => setProposalData({ ...proposalData, content: e.target.value })}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="提案の詳細を入力してください"
                      />
                    </div>
                    <div>
                      <label htmlFor="proposalSentDate" className="block text-sm font-medium text-gray-700">
                        提案日
                      </label>
                      <input
                        type="date"
                        id="proposalSentDate"
                        value={proposalData.sentDate}
                        onChange={(e) => setProposalData({ ...proposalData, sentDate: e.target.value })}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={saving}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
                      >
                        {saving ? '保存中...' : '提案を追加'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {proposals.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  まだ提案がありません
                </div>
              ) : (
                <div className="space-y-4">
                  {proposals.map((proposal, index) => (
                    <div key={proposal.id} className="flex items-start space-x-4 p-4 border border-gray-200 rounded-lg">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-indigo-800">{proposals.length - index}</span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium text-gray-900">{proposal.title}</h4>
                          <div className="flex items-center space-x-2">
                            {getProposalStatusBadge(proposal.status)}
                            <select
                              value={proposal.status}
                              onChange={(e) => updateProposalStatus(proposal.id, e.target.value)}
                              className="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                              <option value="draft">下書き</option>
                              <option value="sent">提出済み</option>
                              <option value="viewed">確認中</option>
                              <option value="accepted">採用</option>
                              <option value="rejected">見送り</option>
                            </select>
                          </div>
                        </div>
                        {proposal.content && (
                          <p className="mt-1 text-sm text-gray-600">{proposal.content}</p>
                        )}
                        <div className="mt-2 flex items-center text-xs text-gray-500 space-x-4">
                          <span>作成: {new Date(proposal.createdAt).toLocaleDateString('ja-JP')}</span>
                          {proposal.sentDate && (
                            <span>提案日: {new Date(proposal.sentDate).toLocaleDateString('ja-JP')}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white shadow rounded-lg">
            <form onSubmit={handleSubmit} className="px-4 py-5 sm:p-6">
              {error && (
                <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-6">
                {/* 商談名 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    商談名 <span className="text-red-500">*</span>
                  </label>
                  
                  {/* 予定義商談タイプ（複数選択可） */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-600 mb-2">
                      商談タイプ（複数選択可）
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {dealTypes.map((dealType) => (
                        <label key={dealType} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedDealTypes.includes(dealType)}
                            onChange={() => handleDealTypeChange(dealType)}
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                          />
                          <span className="ml-2 text-sm text-gray-700">{dealType}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* カスタム商談名入力 */}
                  <div className="mb-4">
                    <label htmlFor="customTitle" className="block text-sm font-medium text-gray-600 mb-2">
                      カスタム商談名（自由記述）
                    </label>
                    <input
                      type="text"
                      id="customTitle"
                      value={customTitle}
                      onChange={handleCustomTitleChange}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2 border"
                      placeholder="例: CRMシステム導入、Webサイトリニューアル"
                    />
                  </div>

                  {/* 生成された商談名プレビュー */}
                  <div className="mb-2">
                    <label className="block text-sm font-medium text-gray-600 mb-2">
                      生成される商談名
                    </label>
                    <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
                      <div className="text-sm text-gray-900">
                        {formData.title || '（商談タイプまたはカスタム名を入力してください）'}
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      複数選択した場合は「+」で結合されます
                    </p>
                  </div>

                  {/* 隠しフィールド */}
                  <input
                    type="hidden"
                    name="title"
                    value={formData.title}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="value" className="block text-sm font-medium text-gray-700">
                      予想金額（円）
                    </label>
                    <input
                      type="number"
                      id="value"
                      value={formData.value}
                      onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="1000000"
                    />
                  </div>

                  <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                      ステータス <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="status"
                      required
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="closeDate" className="block text-sm font-medium text-gray-700">
                    想定クローズ日
                  </label>
                  <input
                    type="date"
                    id="closeDate"
                    value={formData.closeDate}
                    onChange={(e) => setFormData({ ...formData, closeDate: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                    備考・メモ
                  </label>
                  <textarea
                    id="notes"
                    rows={4}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="商談に関するメモや備考を入力してください"
                  />
                </div>

                {/* Won Deal Details - Only show when status is closed-won */}
                {formData.status === 'closed-won' && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                    <h4 className="text-lg font-medium text-green-900 mb-4">受注詳細情報</h4>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label htmlFor="wonValue" className="block text-sm font-medium text-gray-700">
                          受注金額（円） <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          id="wonValue"
                          required={formData.status === 'closed-won'}
                          value={formData.wonValue}
                          onChange={(e) => setFormData({ ...formData, wonValue: e.target.value })}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                          placeholder="実際の受注金額を入力"
                        />
                      </div>

                      <div>
                        <label htmlFor="revenueType" className="block text-sm font-medium text-gray-700">
                          収益タイプ <span className="text-red-500">*</span>
                        </label>
                        <select
                          id="revenueType"
                          required={formData.status === 'closed-won'}
                          value={formData.revenueType}
                          onChange={(e) => setFormData({ ...formData, revenueType: e.target.value })}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                        >
                          <option value="one-time">単発</option>
                          <option value="monthly">月次</option>
                          <option value="annual">年次</option>
                        </select>
                      </div>

                      {(formData.revenueType === 'monthly' || formData.revenueType === 'annual') && (
                        <div>
                          <label htmlFor="contractDuration" className="block text-sm font-medium text-gray-700">
                            契約期間（月数） <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            id="contractDuration"
                            required={formData.status === 'closed-won' && (formData.revenueType === 'monthly' || formData.revenueType === 'annual')}
                            value={formData.contractDuration}
                            onChange={(e) => handleStartDateOrDurationChange('contractDuration', e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                            placeholder="契約期間を月数で入力"
                          />
                        </div>
                      )}

                      <div>
                        <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
                          契約開始日 <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          id="startDate"
                          required={formData.status === 'closed-won'}
                          value={formData.startDate}
                          onChange={(e) => handleStartDateOrDurationChange('startDate', e.target.value)}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                        />
                      </div>

                      {(formData.revenueType === 'monthly' || formData.revenueType === 'annual') && (
                        <div>
                          <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
                            契約終了日
                          </label>
                          <input
                            type="date"
                            id="endDate"
                            value={formData.endDate}
                            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                            placeholder="開始日と期間から自動計算されます"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {opportunity && (
                  <div className="bg-gray-50 p-4 rounded-md">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">関連担当者</h4>
                    <div className="text-sm text-gray-600">
                      <div>{opportunity.contact.lastName} {opportunity.contact.firstName}</div>
                      <div>{opportunity.contact.company.name}</div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="bg-white border border-gray-300 rounded-md py-2 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-indigo-600 border border-transparent rounded-md py-2 px-4 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {saving ? '保存中...' : '保存'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  )
}