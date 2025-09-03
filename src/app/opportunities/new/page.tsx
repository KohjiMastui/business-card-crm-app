'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Layout from '@/components/Layout'

interface Contact {
  id: string
  firstName: string
  lastName: string
  position: string
  company: {
    name: string
  }
}

export default function NewOpportunityPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [suggesting, setSuggesting] = useState(false)
  const [error, setError] = useState('')
  const [contacts, setContacts] = useState<Contact[]>([])
  const [showSuggestionModal, setShowSuggestionModal] = useState(false)
  const [formData, setFormData] = useState({
    contactId: '',
    title: '',
    value: '',
    status: 'lead',
    closeDate: '',
    notes: '',
  })
  const [selectedDealTypes, setSelectedDealTypes] = useState<string[]>([])
  const [customTitle, setCustomTitle] = useState('')

  useEffect(() => {
    fetchContacts()
  }, [])

  const fetchContacts = async () => {
    try {
      const response = await fetch('/api/contacts')
      if (response.ok) {
        const data = await response.json()
        setContacts(data.contacts || [])
      }
    } catch (error) {
      console.error('Failed to fetch contacts:', error)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Validation: 商談名が空の場合はエラー
    if (!formData.title.trim()) {
      setError('商談名を入力してください。商談タイプを選択するか、カスタム商談名を入力してください。')
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/opportunities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          value: formData.value ? parseFloat(formData.value) : null,
          closeDate: formData.closeDate ? new Date(formData.closeDate).toISOString() : null,
        }),
      })

      if (response.ok) {
        router.push('/opportunities')
      } else {
        const data = await response.json()
        setError(data.error || '商談の作成に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  const statusOptions = [
    { value: 'lead', label: 'リード' },
    { value: 'qualified', label: '有望' },
    { value: 'proposal', label: '提案中' },
    { value: 'negotiation', label: '交渉中' },
    { value: 'closed-won', label: '受注' },
    { value: 'closed-lost', label: '失注' },
  ]

  const dealTypes = [
    'AIエージェント開発',
    'AI研修',
    '新規事業',
    'M&A',
    'その他'
  ]

  const proposalTypes = [
    { id: 'ai-training', name: 'AI研修', description: 'AI・機械学習に関する研修・教育プログラム', baseValue: 2000000 },
    { id: 'ai-agent', name: 'AIエージェント開発', description: 'カスタムAIエージェント・チャットボットの開発', baseValue: 5000000 },
    { id: 'new-business', name: '新規事業', description: '新規事業立ち上げ支援・戦略策定', baseValue: 8000000 },
    { id: 'ma-pmi', name: 'M&A（PMI支援）', description: 'M&A後の統合支援・システム統合', baseValue: 15000000 },
    { id: 'others', name: 'その他', description: 'その他のコンサルティング・開発サービス', baseValue: 3000000 },
  ]

  const openSuggestionModal = () => {
    if (!formData.contactId) {
      setError('担当者を先に選択してください')
      return
    }
    setShowSuggestionModal(true)
    setError('')
  }

  const generateProposal = async (proposalTypeId: string, useAllSources: boolean) => {
    setSuggesting(true)
    setError('')
    
    try {
      const selectedContact = contacts.find(c => c.id === formData.contactId)
      const proposalType = proposalTypes.find(p => p.id === proposalTypeId)
      
      if (!selectedContact || !proposalType) {
        throw new Error('Invalid selection')
      }

      // モックの提案生成（実際のAI提案機能に置き換え可能）
      const mockProposal = {
        title: `${proposalType.name} - ${selectedContact.company.name}様向け`,
        value: proposalType.baseValue + Math.floor(Math.random() * 2000000),
        notes: `${proposalType.description}\n\n【提案内容】\n・${selectedContact.company.name}様の業界特性を考慮した専門的なアプローチ\n・実績に基づく効果的なソリューション提供\n・段階的な導入・支援プログラム\n\n【参考情報】\n${useAllSources ? '・企業IR情報\n・過去の商談履歴\n・業界動向\n・関連記事・参考資料' : '・基本的な企業情報のみ'}\n\n※この提案は自動生成されたサンプルです。`
      }

      setFormData(prev => ({
        ...prev,
        title: mockProposal.title,
        value: mockProposal.value.toString(),
        notes: mockProposal.notes
      }))

      setShowSuggestionModal(false)
    } catch (error) {
      setError('提案の生成に失敗しました')
    } finally {
      setSuggesting(false)
    }
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="sm:flex sm:items-center sm:justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">新規商談作成</h1>
              <p className="mt-1 text-sm text-gray-600">
                新しい営業案件を登録してください。
              </p>
            </div>
            <div className="mt-4 sm:mt-0">
              <button
                type="button"
                onClick={openSuggestionModal}
                disabled={suggesting || !formData.contactId}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
              >
                {suggesting ? '提案生成中...' : '自動提案'}
              </button>
            </div>
          </div>

          <div className="bg-white shadow rounded-lg">
            <form onSubmit={handleSubmit} className="px-4 py-5 sm:p-6">
              {error && (
                <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {/* 担当者 */}
                <div className="sm:col-span-2">
                  <label htmlFor="contactId" className="block text-sm font-medium text-gray-700">
                    担当者 *
                  </label>
                  <div className="mt-1">
                    <select
                      id="contactId"
                      name="contactId"
                      required
                      value={formData.contactId}
                      onChange={handleChange}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2 border"
                    >
                      <option value="">担当者を選択してください</option>
                      {contacts.map((contact) => (
                        <option key={contact.id} value={contact.id}>
                          {contact.lastName} {contact.firstName} ({contact.company.name})
                          {contact.position && ` - ${contact.position}`}
                        </option>
                      ))}
                    </select>
                  </div>
                  {contacts.length === 0 && (
                    <p className="mt-1 text-sm text-gray-500">
                      担当者が登録されていません。先に企業と担当者を登録してください。
                    </p>
                  )}
                </div>

                {/* 商談名 */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    商談名 *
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

                {/* 予想金額 */}
                <div>
                  <label htmlFor="value" className="block text-sm font-medium text-gray-700">
                    予想金額 (円)
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="value"
                      id="value"
                      min="0"
                      step="1"
                      value={formData.value}
                      onChange={handleChange}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2 border"
                      placeholder="5000000"
                    />
                  </div>
                </div>

                {/* ステータス */}
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                    ステータス
                  </label>
                  <div className="mt-1">
                    <select
                      id="status"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2 border"
                    >
                      {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 想定クローズ日 */}
                <div>
                  <label htmlFor="closeDate" className="block text-sm font-medium text-gray-700">
                    想定クローズ日
                  </label>
                  <div className="mt-1">
                    <input
                      type="date"
                      name="closeDate"
                      id="closeDate"
                      value={formData.closeDate}
                      onChange={handleChange}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2 border"
                    />
                  </div>
                </div>

                {/* 備考 */}
                <div className="sm:col-span-2">
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                    備考・メモ
                  </label>
                  <div className="mt-1">
                    <textarea
                      id="notes"
                      name="notes"
                      rows={4}
                      value={formData.notes}
                      onChange={handleChange}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2 border"
                      placeholder="商談に関するメモや重要な情報..."
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  disabled={loading || contacts.length === 0}
                  className="bg-indigo-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {loading ? '作成中...' : '商談を作成'}
                </button>
              </div>
            </form>
          </div>

          {/* Suggestion Modal */}
          {showSuggestionModal && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
              <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">自動提案機能</h3>
                    <button
                      onClick={() => setShowSuggestionModal(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-6">
                    提案タイプを選択し、参考にする情報源を設定してください。
                  </p>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-3">提案タイプ</h4>
                      <div className="grid grid-cols-1 gap-3">
                        {proposalTypes.map((type) => (
                          <div key={type.id}>
                            <button
                              onClick={() => generateProposal(type.id, true)}
                              disabled={suggesting}
                              className="w-full text-left p-4 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                            >
                              <div className="font-medium text-gray-900">{type.name}</div>
                              <div className="text-sm text-gray-500 mt-1">{type.description}</div>
                              <div className="text-sm text-indigo-600 mt-1">
                                参考価格: ¥{type.baseValue.toLocaleString()}
                              </div>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-3">参考情報の選択</h4>
                      <div className="space-y-2 text-sm text-gray-600">
                        <p>✓ 企業の基本情報</p>
                        <p>✓ 過去の商談履歴</p>
                        <p>✓ IR情報・企業ニュース</p>
                        <p>✓ 業界動向・関連記事</p>
                        <p className="text-xs text-gray-500 mt-2">
                          ※現在は全ての情報源を使用して提案を生成します
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-3 pt-4">
                      <button
                        onClick={() => setShowSuggestionModal(false)}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                      >
                        キャンセル
                      </button>
                    </div>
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