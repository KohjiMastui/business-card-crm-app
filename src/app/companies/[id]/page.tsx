'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Layout from '@/components/Layout'
import ReactMarkdown from 'react-markdown'

interface Company {
  id: string
  name: string
  industry: string
  size: string
  website: string
  phone: string
  address: string
  description: string
  createdAt: string
  researchedAt: string | null
  contacts: {
    id: string
    firstName: string
    lastName: string
    position: string
    email: string
    phone: string
  }[]
  _count: {
    contacts: number
    opportunities: number
    businessCards: number
  }
}

interface ResearchData {
  analysis: string
  searchResults: {
    title: string
    link: string
    snippet: string
    query: string
  }[]
  searchQueries: string[]
  generatedAt: string
  proposals?: ProposalData[]
}

interface ProposalData {
  type: string
  content: string
  companyName: string
  generatedAt: string
}

interface CompanyDetailResponse {
  company: Company
  research: ResearchData | null
}

export default function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [company, setCompany] = useState<Company | null>(null)
  const [research, setResearch] = useState<ResearchData | null>(null)
  const [loading, setLoading] = useState(true)
  const [researching, setResearching] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<'overview' | 'research' | 'proposals'>('overview')
  const [generatingProposal, setGeneratingProposal] = useState(false)
  const [selectedProposalType, setSelectedProposalType] = useState<string | null>(null)

  useEffect(() => {
    const initializeParams = async () => {
      const resolvedParams = await params
      setCompanyId(resolvedParams.id)
    }
    initializeParams()
  }, [params])

  useEffect(() => {
    if (companyId) {
      fetchCompanyDetail()
    }
  }, [companyId])

  const fetchCompanyDetail = async () => {
    if (!companyId) return
    
    try {
      const response = await fetch(`/api/companies/${companyId}`)
      if (response.ok) {
        const data = await response.json()
        setCompany(data.company)
        
        // Fetch research data if available
        const researchResponse = await fetch(`/api/companies/${companyId}/research`)
        if (researchResponse.ok) {
          const researchData = await researchResponse.json()
          setResearch(researchData.research)
        }
      } else {
        setError('企業情報の取得に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  const handleAIResearch = async () => {
    if (!company || !companyId) return
    
    setResearching(true)
    setError('')

    try {
      const response = await fetch(`/api/companies/${companyId}/research`, {
        method: 'POST',
      })

      if (response.ok) {
        const data = await response.json()
        setResearch(data.research)
        setActiveTab('research')
        setError('')
      } else {
        const data = await response.json()
        setError(data.error || 'AI企業調査に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setResearching(false)
    }
  }

  const handleGenerateProposal = async (proposalType: string) => {
    if (!company || !companyId) return
    
    setGeneratingProposal(true)
    setSelectedProposalType(proposalType)
    setError('')

    try {
      const response = await fetch(`/api/companies/${companyId}/consulting-proposal`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          proposalType
        }),
      })

      if (response.ok) {
        const data = await response.json()
        // Fetch updated research data to get the new proposal
        await fetchCompanyDetail()
        setActiveTab('proposals')
        setError('')
      } else {
        const data = await response.json()
        setError(data.error || 'コンサルティング提案書の生成に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setGeneratingProposal(false)
      setSelectedProposalType(null)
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

  if (error && !company) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">
              <div className="text-red-500 mb-4">{error}</div>
              <Link href="/companies" className="text-indigo-600 hover:text-indigo-900">
                企業一覧に戻る
              </Link>
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  if (!company) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">
              <div className="text-gray-500">企業が見つかりません</div>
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
              <div className="flex items-center space-x-2 mb-2">
                <Link 
                  href="/companies"
                  className="text-gray-500 hover:text-gray-700 text-sm"
                >
                  ← 企業一覧に戻る
                </Link>
              </div>
              <h1 className="text-3xl font-bold text-gray-900">{company.name}</h1>
              <p className="mt-1 text-sm text-gray-600">
                {company.industry} • {company.size}
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex space-x-3">
              <button
                onClick={handleAIResearch}
                disabled={researching}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50 flex items-center space-x-2"
              >
                {researching ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>AI調査中...</span>
                  </>
                ) : (
                  <>
                    <span>🤖</span>
                    <span>AI企業調査</span>
                  </>
                )}
              </button>
              <Link
                href={`/companies/${companyId}/edit`}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                編集
              </Link>
            </div>
          </div>

          {error && (
            <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Tabs */}
          <div className="border-b border-gray-200 mb-6">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                企業概要
              </button>
              <button
                onClick={() => setActiveTab('research')}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-1 ${
                  activeTab === 'research'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>AI調査レポート</span>
                {research && (
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full">
                    調査済み
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('proposals')}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-1 ${
                  activeTab === 'proposals'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>コンサル提案書</span>
                {research?.proposals && research.proposals.length > 0 && (
                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">
                    {research.proposals.length}件
                  </span>
                )}
              </button>
            </nav>
          </div>

          {/* Content */}
          {activeTab === 'overview' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Company Information */}
              <div className="lg:col-span-2">
                <div className="bg-white shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                      基本情報
                    </h3>
                    
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <dt className="text-sm font-medium text-gray-500">会社名</dt>
                        <dd className="mt-1 text-sm text-gray-900">{company.name}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">業界</dt>
                        <dd className="mt-1 text-sm text-gray-900">{company.industry || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">規模</dt>
                        <dd className="mt-1 text-sm text-gray-900">{company.size || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">電話番号</dt>
                        <dd className="mt-1 text-sm text-gray-900">{company.phone || '-'}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-sm font-medium text-gray-500">ウェブサイト</dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {company.website ? (
                            <a
                              href={company.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              {company.website}
                            </a>
                          ) : '-'}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-sm font-medium text-gray-500">住所</dt>
                        <dd className="mt-1 text-sm text-gray-900">{company.address || '-'}</dd>
                      </div>
                      {company.description && (
                        <div className="sm:col-span-2">
                          <dt className="text-sm font-medium text-gray-500">説明</dt>
                          <dd className="mt-1 text-sm text-gray-900">{company.description}</dd>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Contacts */}
                <div className="mt-8 bg-white shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        担当者一覧 ({company._count.contacts}名)
                      </h3>
                      <Link
                        href={`/contacts/new?companyId=${company.id}`}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded text-sm"
                      >
                        担当者追加
                      </Link>
                    </div>
                    
                    {company.contacts.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        担当者が登録されていません
                      </div>
                    ) : (
                      <div className="overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                氏名
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                役職
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                連絡先
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {company.contacts.map((contact) => (
                              <tr key={contact.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                  {contact.lastName} {contact.firstName}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {contact.position || '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  <div>
                                    {contact.email && (
                                      <div className="text-indigo-600">{contact.email}</div>
                                    )}
                                    {contact.phone && (
                                      <div>{contact.phone}</div>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div>
                <div className="bg-white shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                      統計情報
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">担当者数</dt>
                        <dd className="text-sm text-gray-900">{company._count.contacts}名</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">商談数</dt>
                        <dd className="text-sm text-gray-900">{company._count.opportunities}件</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">名刺数</dt>
                        <dd className="text-sm text-gray-900">{company._count.businessCards}枚</dd>
                      </div>
                      <div className="pt-4 border-t border-gray-200">
                        <dt className="text-sm font-medium text-gray-500">登録日</dt>
                        <dd className="text-sm text-gray-900">
                          {new Date(company.createdAt).toLocaleDateString('ja-JP')}
                        </dd>
                      </div>
                      {company.researchedAt && (
                        <div className="flex justify-between">
                          <dt className="text-sm font-medium text-gray-500">最終調査日</dt>
                          <dd className="text-sm text-gray-900">
                            {new Date(company.researchedAt).toLocaleDateString('ja-JP')}
                          </dd>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'research' ? (
            // Research Tab Content
            <div className="space-y-8">
              {!research ? (
                <div className="text-center py-12">
                  <div className="text-gray-500 mb-4">
                    まだAI企業調査が実行されていません
                  </div>
                  <button
                    onClick={handleAIResearch}
                    disabled={researching}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-md font-medium disabled:opacity-50"
                  >
                    {researching ? 'AI調査中...' : 'AI企業調査を開始'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* AI Analysis */}
                  <div className="lg:col-span-2">
                    <div className="bg-white shadow rounded-lg">
                      <div className="px-4 py-5 sm:p-6">
                        <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                          AI分析レポート
                        </h3>
                        <div className="prose max-w-none">
                          <ReactMarkdown>{research.analysis}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Search Results */}
                  <div>
                    <div className="bg-white shadow rounded-lg">
                      <div className="px-4 py-5 sm:p-6">
                        <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                          検索結果 ({research.searchResults.length}件)
                        </h3>
                        <div className="space-y-4">
                          {research.searchResults.slice(0, 5).map((result, index) => (
                            <div key={index} className="border-l-4 border-indigo-400 pl-4">
                              <h4 className="text-sm font-medium text-gray-900 mb-1">
                                <a
                                  href={result.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-indigo-600 hover:text-indigo-900"
                                >
                                  {result.title}
                                </a>
                              </h4>
                              <p className="text-xs text-gray-600 mb-2">
                                {result.snippet}
                              </p>
                              <p className="text-xs text-gray-400">
                                検索クエリ: {result.query}
                              </p>
                            </div>
                          ))}
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <p className="text-xs text-gray-500">
                            調査日時: {new Date(research.generatedAt).toLocaleString('ja-JP')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // Consulting Proposals Tab Content
            <div className="space-y-8">
              {/* Proposal Generation Section */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    コンサルティング提案書生成
                  </h3>
                  <p className="text-sm text-gray-600 mb-6">
                    AI調査データを活用して、各種コンサルティングサービスの提案書を自動生成します。
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { 
                        type: 'ai-training', 
                        label: 'AI研修サービス',
                        description: 'AI活用推進のための包括的研修プログラム',
                        icon: '🎓'
                      },
                      { 
                        type: 'ai-agent', 
                        label: 'AIエージェント開発',
                        description: '業務自動化・効率化のためのAIエージェント開発',
                        icon: '🤖'
                      },
                      { 
                        type: 'new-business', 
                        label: '新規事業開発',
                        description: '市場機会を活用した新規事業立ち上げ支援',
                        icon: '🚀'
                      },
                      { 
                        type: 'ma-pmi', 
                        label: 'M&A（PMI）支援',
                        description: '買収後統合プロセスの戦略的支援',
                        icon: '🤝'
                      }
                    ].map((proposal) => (
                      <div key={proposal.type} className="border rounded-lg p-4 hover:border-indigo-300 transition-colors">
                        <div className="flex items-start space-x-3">
                          <div className="text-2xl">{proposal.icon}</div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 mb-1">{proposal.label}</h4>
                            <p className="text-sm text-gray-600 mb-3">{proposal.description}</p>
                            <button
                              onClick={() => handleGenerateProposal(proposal.type)}
                              disabled={generatingProposal || !research}
                              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white py-2 px-4 rounded text-sm font-medium transition-colors"
                            >
                              {generatingProposal && selectedProposalType === proposal.type 
                                ? '生成中...' 
                                : '提案書を生成'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {!research && (
                    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm text-yellow-800">
                            提案書を生成するには、まずAI企業調査を実行してください。
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Generated Proposals */}
              {research?.proposals && research.proposals.length > 0 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-medium text-gray-900">生成済み提案書</h3>
                  {research.proposals.map((proposal, index) => (
                    <div key={index} className="bg-white shadow rounded-lg">
                      <div className="px-4 py-5 sm:p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-medium text-gray-900">
                            {proposal.type === 'ai-training' && '🎓 AI研修サービス提案書'}
                            {proposal.type === 'ai-agent' && '🤖 AIエージェント開発提案書'}
                            {proposal.type === 'new-business' && '🚀 新規事業開発提案書'}
                            {proposal.type === 'ma-pmi' && '🤝 M&A（PMI）支援提案書'}
                          </h4>
                          <p className="text-sm text-gray-500">
                            {new Date(proposal.generatedAt).toLocaleString('ja-JP')}
                          </p>
                        </div>
                        <div className="prose max-w-none">
                          <ReactMarkdown>{proposal.content}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}