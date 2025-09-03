'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Layout from '@/components/Layout'

interface Contact {
  id: string
  firstName: string
  lastName: string
  position: string
  department?: string
  email: string
  phone: string
  mobile?: string
  notes?: string
  createdAt: string
  company: {
    id: string
    name: string
    industry: string
    size: string
    website: string
  }
  businessCards: {
    id: string
    title: string
    createdAt: string
  }[]
  communications: {
    id: string
    type: string
    subject: string
    date: string
  }[]
  opportunities: {
    id: string
    title: string
    status: string
    value: number
    closeDate: string
  }[]
}

export default function ContactDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [contact, setContact] = useState<Contact | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchContact = async () => {
    try {
      const response = await fetch(`/api/contacts/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setContact(data.contact)
      } else if (response.status === 404) {
        setError('担当者が見つかりませんでした')
      } else {
        setError('担当者情報の取得に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setLoading(false)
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
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusInfo.className}`}>
        {statusInfo.label}
      </span>
    )
  }

  useEffect(() => {
    if (params.id) {
      fetchContact()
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

  if (error || !contact) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">
              <div className="text-red-500 mb-4">{error}</div>
              <button
                onClick={() => router.back()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                戻る
              </button>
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
          <div className="sm:flex sm:items-center sm:justify-between mb-8">
            <div>
              <nav className="flex mb-4" aria-label="Breadcrumb">
                <ol className="flex items-center space-x-2">
                  <li>
                    <Link href="/companies" className="text-indigo-600 hover:text-indigo-900">
                      顧客管理
                    </Link>
                  </li>
                  <li className="text-gray-500">/</li>
                  <li>
                    <Link href={`/companies/${contact.company.id}`} className="text-indigo-600 hover:text-indigo-900">
                      {contact.company.name}
                    </Link>
                  </li>
                  <li className="text-gray-500">/</li>
                  <li className="text-gray-900">{contact.lastName} {contact.firstName}</li>
                </ol>
              </nav>
              <h1 className="text-2xl font-bold text-gray-900">
                {contact.lastName} {contact.firstName}
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                担当者の詳細情報と関連データ
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Contact Information */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    基本情報
                  </h3>
                  <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">氏名</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {contact.lastName} {contact.firstName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">役職</dt>
                      <dd className="mt-1 text-sm text-gray-900">{contact.position || '-'}</dd>
                    </div>
                    {contact.department && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">部署</dt>
                        <dd className="mt-1 text-sm text-gray-900">{contact.department}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="text-sm font-medium text-gray-500">メールアドレス</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        <a href={`mailto:${contact.email}`} className="text-indigo-600 hover:text-indigo-900">
                          {contact.email}
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">電話番号</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {contact.phone ? (
                          <a href={`tel:${contact.phone}`} className="text-indigo-600 hover:text-indigo-900">
                            {contact.phone}
                          </a>
                        ) : '-'}
                      </dd>
                    </div>
                    {contact.mobile && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">携帯電話</dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          <a href={`tel:${contact.mobile}`} className="text-indigo-600 hover:text-indigo-900">
                            {contact.mobile}
                          </a>
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt className="text-sm font-medium text-gray-500">登録日</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {new Date(contact.createdAt).toLocaleDateString('ja-JP')}
                      </dd>
                    </div>
                    {contact.notes && (
                      <div className="sm:col-span-2">
                        <dt className="text-sm font-medium text-gray-500">メモ</dt>
                        <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{contact.notes}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>

              {/* Business Cards */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    名刺一覧 ({contact.businessCards.length}枚)
                  </h3>
                  {contact.businessCards.length === 0 ? (
                    <div className="text-center py-4 text-gray-500">
                      名刺が登録されていません
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {contact.businessCards.map((card) => (
                        <div key={card.id} className="flex items-center justify-between p-3 border border-gray-200 rounded">
                          <div>
                            <div className="font-medium text-gray-900">{card.title}</div>
                            <div className="text-sm text-gray-500">
                              {new Date(card.createdAt).toLocaleDateString('ja-JP')}
                            </div>
                          </div>
                          <Link
                            href={`/business-cards/${card.id}`}
                            className="text-indigo-600 hover:text-indigo-900 text-sm"
                          >
                            詳細
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Opportunities */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    商談一覧 ({contact.opportunities.length}件)
                  </h3>
                  {contact.opportunities.length === 0 ? (
                    <div className="text-center py-4 text-gray-500">
                      商談が登録されていません
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {contact.opportunities.map((opportunity) => (
                        <div key={opportunity.id} className="flex items-center justify-between p-3 border border-gray-200 rounded">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3">
                              <div className="font-medium text-gray-900">{opportunity.title}</div>
                              {getStatusBadge(opportunity.status)}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              {opportunity.value ? `¥${opportunity.value.toLocaleString()}` : '金額未設定'}
                              {opportunity.closeDate && (
                                <span className="ml-4">
                                  クローズ予定: {new Date(opportunity.closeDate).toLocaleDateString('ja-JP')}
                                </span>
                              )}
                            </div>
                          </div>
                          <Link
                            href={`/opportunities/${opportunity.id}`}
                            className="text-indigo-600 hover:text-indigo-900 text-sm"
                          >
                            詳細
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div>
              {/* Company Information */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    所属企業
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">企業名</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        <Link
                          href={`/companies/${contact.company.id}`}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          {contact.company.name}
                        </Link>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">業界</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {contact.company.industry || '-'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">規模</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {contact.company.size || '-'}
                      </dd>
                    </div>
                    {contact.company.website && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">ウェブサイト</dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          <a
                            href={contact.company.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            {contact.company.website}
                          </a>
                        </dd>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-white shadow rounded-lg mt-6">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    活動統計
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">名刺</span>
                      <span className="text-sm font-medium text-gray-900">{contact.businessCards.length}枚</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">商談</span>
                      <span className="text-sm font-medium text-gray-900">{contact.opportunities.length}件</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">コミュニケーション</span>
                      <span className="text-sm font-medium text-gray-900">{contact.communications.length}件</span>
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