'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Layout from '@/components/Layout'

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
  createdAt: string
  wonValue?: number
  revenueType?: string
  contractDuration?: number
  startDate?: string
  endDate?: string
  wonAt?: string
  proposals?: Proposal[]
  contact: {
    id: string
    firstName: string
    lastName: string
    position: string
    email: string
    phone: string
    company: {
      id: string
      name: string
      industry: string
    }
  }
  user: {
    firstName: string
    lastName: string
    email: string
  }
}

export default function OpportunityDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null)
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchOpportunity = async () => {
    try {
      const [opportunityRes, proposalsRes] = await Promise.all([
        fetch(`/api/opportunities/${params.id}`),
        fetch(`/api/proposals?opportunityId=${params.id}`)
      ])
      
      if (opportunityRes.ok) {
        const data = await opportunityRes.json()
        setOpportunity(data.opportunity)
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

  useEffect(() => {
    if (params.id) {
      fetchOpportunity()
    }
  }, [params.id])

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
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusInfo.className}`}>
        {statusInfo.label}
      </span>
    )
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

  if (error || !opportunity) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">
              <div className="text-red-500 mb-4">{error}</div>
              <Link
                href="/opportunities"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                商談一覧に戻る
              </Link>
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
          <div className="mb-8">
            <nav className="flex mb-4" aria-label="Breadcrumb">
              <ol className="flex items-center space-x-2">
                <li>
                  <Link href="/opportunities" className="text-indigo-600 hover:text-indigo-900">
                    商談管理
                  </Link>
                </li>
                <li className="text-gray-500">/</li>
                <li className="text-gray-900 truncate max-w-xs sm:max-w-none">{opportunity.title}</li>
              </ol>
            </nav>
            <div className="sm:flex sm:items-center sm:justify-between">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-gray-900 truncate">{opportunity.title}</h1>
                <p className="mt-1 text-sm text-gray-600">
                  商談の詳細情報と進捗状況
                </p>
              </div>
              <div className="mt-4 sm:mt-0 flex space-x-3 flex-shrink-0">
                <button
                  onClick={() => router.push(`/opportunities/${opportunity.id}/edit`)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  編集
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Opportunity Information */}
              <div className="bg-white shadow rounded-lg mb-8">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    商談情報
                  </h3>
                  <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">商談名</dt>
                      <dd className="mt-1 text-sm text-gray-900">{opportunity.title}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">ステータス</dt>
                      <dd className="mt-1">{getStatusBadge(opportunity.status)}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">予想金額</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {opportunity.value ? `¥${opportunity.value.toLocaleString()}` : '-'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">想定クローズ日</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {opportunity.closeDate 
                          ? new Date(opportunity.closeDate).toLocaleDateString('ja-JP')
                          : '-'
                        }
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">作成日</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {new Date(opportunity.createdAt).toLocaleDateString('ja-JP')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">担当営業</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {opportunity.user.lastName} {opportunity.user.firstName}
                      </dd>
                    </div>
                    {opportunity.status === 'closed-won' && opportunity.wonValue && (
                      <>
                        <div>
                          <dt className="text-sm font-medium text-gray-500">受注金額</dt>
                          <dd className="mt-1 text-sm font-bold text-green-600">
                            ¥{opportunity.wonValue.toLocaleString()}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-sm font-medium text-gray-500">収益タイプ</dt>
                          <dd className="mt-1 text-sm text-gray-900">
                            {opportunity.revenueType === 'one-time' ? '単発' : 
                             opportunity.revenueType === 'monthly' ? '月次' : 
                             opportunity.revenueType === 'annual' ? '年次' : opportunity.revenueType}
                          </dd>
                        </div>
                        {opportunity.contractDuration && (
                          <div>
                            <dt className="text-sm font-medium text-gray-500">契約期間</dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {opportunity.contractDuration}ヶ月
                            </dd>
                          </div>
                        )}
                        {opportunity.startDate && (
                          <div>
                            <dt className="text-sm font-medium text-gray-500">契約開始日</dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {new Date(opportunity.startDate).toLocaleDateString('ja-JP')}
                            </dd>
                          </div>
                        )}
                        {opportunity.endDate && (
                          <div>
                            <dt className="text-sm font-medium text-gray-500">契約終了日</dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {new Date(opportunity.endDate).toLocaleDateString('ja-JP')}
                            </dd>
                          </div>
                        )}
                        {opportunity.wonAt && (
                          <div>
                            <dt className="text-sm font-medium text-gray-500">受注日</dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {new Date(opportunity.wonAt).toLocaleDateString('ja-JP')}
                            </dd>
                          </div>
                        )}
                      </>
                    )}
                    {opportunity.notes && (
                      <div className="sm:col-span-2">
                        <dt className="text-sm font-medium text-gray-500">備考・メモ</dt>
                        <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{opportunity.notes}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>

              {/* Proposal History */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    提案履歴 ({proposals.length}件)
                  </h3>
                  {proposals.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <div className="mb-4">まだ提案がありません</div>
                      <Link
                        href={`/opportunities/${opportunity.id}/edit`}
                        className="inline-block bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm"
                      >
                        最初の提案を追加
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {proposals.map((proposal, index) => (
                        <div key={proposal.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0">
                              <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium text-indigo-800">
                                  {proposals.length - index}
                                </span>
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="text-lg font-medium text-gray-900">{proposal.title}</h4>
                                {getProposalStatusBadge(proposal.status)}
                              </div>
                              {proposal.content && (
                                <p className="text-sm text-gray-600 mb-3 whitespace-pre-wrap">{proposal.content}</p>
                              )}
                              <div className="flex items-center text-sm text-gray-500 space-x-6">
                                <div className="flex items-center">
                                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  作成: {new Date(proposal.createdAt).toLocaleDateString('ja-JP')}
                                </div>
                                {proposal.sentDate && (
                                  <div className="flex items-center">
                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                    </svg>
                                    提案日: {new Date(proposal.sentDate).toLocaleDateString('ja-JP')}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      <div className="text-center pt-4">
                        <Link
                          href={`/opportunities/${opportunity.id}/edit`}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                        >
                          新しい提案を追加
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div>
              {/* Contact Information */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    担当者情報
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">氏名</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {opportunity.contact.lastName} {opportunity.contact.firstName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">役職</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {opportunity.contact.position || '-'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">企業名</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        <Link
                          href={`/companies/${opportunity.contact.company.id}`}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          {opportunity.contact.company.name}
                        </Link>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">業界</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {opportunity.contact.company.industry || '-'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">メールアドレス</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        <a
                          href={`mailto:${opportunity.contact.email}`}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          {opportunity.contact.email}
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">電話番号</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {opportunity.contact.phone ? (
                          <a
                            href={`tel:${opportunity.contact.phone}`}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            {opportunity.contact.phone}
                          </a>
                        ) : '-'}
                      </dd>
                    </div>
                    <div className="pt-4">
                      <Link
                        href={`/contacts/${opportunity.contact.id}`}
                        className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white text-center px-4 py-2 rounded-md text-sm font-medium"
                      >
                        担当者詳細を見る
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}