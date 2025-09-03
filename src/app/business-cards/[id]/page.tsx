'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Layout from '@/components/Layout'

interface BusinessCard {
  id: string
  imageUrl: string
  status: string
  confidenceScore?: number
  createdAt: string
  contact?: {
    id: string
    firstName: string
    lastName: string
    position: string
    department?: string
    email: string
    phone: string
    notes?: string
    company: {
      id: string
      name: string
      industry?: string
    }
  }
}

export default function BusinessCardDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [businessCard, setBusinessCard] = useState<BusinessCard | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({
    firstName: '',
    lastName: '',
    position: '',
    department: '',
    email: '',
    phone: '',
    notes: ''
  })
  const [saving, setSaving] = useState(false)

  const fetchBusinessCard = async () => {
    try {
      const response = await fetch(`/api/business-cards/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setBusinessCard(data.businessCard)
        
        if (data.businessCard.contact) {
          setEditData({
            firstName: data.businessCard.contact.firstName || '',
            lastName: data.businessCard.contact.lastName || '',
            position: data.businessCard.contact.position || '',
            department: data.businessCard.contact.department || '',
            email: data.businessCard.contact.email || '',
            phone: data.businessCard.contact.phone || '',
            notes: data.businessCard.contact.notes || ''
          })
        }
      } else {
        setError('名刺が見つかりませんでした')
      }
    } catch (error) {
      setError('名刺の取得に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setError('')

    try {
      const response = await fetch(`/api/business-cards/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contactData: editData
        }),
      })

      if (response.ok) {
        await fetchBusinessCard()
        setIsEditing(false)
      } else {
        const data = await response.json()
        setError(data.error || '更新に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('この名刺を削除してもよろしいですか？')) {
      return
    }

    try {
      const response = await fetch(`/api/business-cards/${params.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        router.push('/business-cards')
      } else {
        const data = await response.json()
        setError(data.error || '削除に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    }
  }

  useEffect(() => {
    fetchBusinessCard()
  }, [params.id])

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">読み込み中...</div>
          </div>
        </div>
      </Layout>
    )
  }

  if (error && !businessCard) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="sm:flex sm:items-center sm:justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">名刺詳細</h1>
              <p className="mt-1 text-sm text-gray-600">
                名刺の詳細情報を表示・編集できます。
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex space-x-3">
              {!isEditing ? (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    編集
                  </button>
                  <button
                    onClick={handleDelete}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    削除
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
                  >
                    {saving ? '保存中...' : '保存'}
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false)
                      setError('')
                    }}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    キャンセル
                  </button>
                </>
              )}
            </div>
          </div>

          {error && (
            <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Business Card Image */}
                <div>
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    名刺画像
                  </h3>
                  <div className="relative h-64 w-full border rounded-lg overflow-hidden">
                    <Image
                      src={businessCard?.imageUrl || ''}
                      alt="Business card"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="mt-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        businessCard?.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : businessCard?.status === 'processing'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {businessCard?.status === 'completed'
                        ? '処理完了'
                        : businessCard?.status === 'processing'
                        ? '処理中'
                        : 'エラー'}
                    </span>
                    {businessCard?.confidenceScore && (
                      <span className="ml-2 text-sm text-gray-500">
                        信頼度: {Math.round(businessCard.confidenceScore * 100)}%
                      </span>
                    )}
                  </div>
                </div>

                {/* Contact Information */}
                <div>
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    担当者情報
                  </h3>
                  
                  {businessCard?.contact ? (
                    <div className="space-y-4">
                      {/* Company */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          企業名
                        </label>
                        <div className="mt-1 text-sm text-gray-900">
                          {businessCard.contact.company.name}
                          {businessCard.contact.company.industry && (
                            <span className="ml-2 text-gray-500">
                              ({businessCard.contact.company.industry})
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Name */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            姓
                          </label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editData.lastName}
                              onChange={(e) => setEditData({...editData, lastName: e.target.value})}
                              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            />
                          ) : (
                            <div className="mt-1 text-sm text-gray-900">
                              {businessCard.contact.lastName}
                            </div>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">
                            名
                          </label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editData.firstName}
                              onChange={(e) => setEditData({...editData, firstName: e.target.value})}
                              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            />
                          ) : (
                            <div className="mt-1 text-sm text-gray-900">
                              {businessCard.contact.firstName}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Position */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          役職
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editData.position}
                            onChange={(e) => setEditData({...editData, position: e.target.value})}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        ) : (
                          <div className="mt-1 text-sm text-gray-900">
                            {businessCard.contact.position || '-'}
                          </div>
                        )}
                      </div>

                      {/* Department */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          部署
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editData.department}
                            onChange={(e) => setEditData({...editData, department: e.target.value})}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        ) : (
                          <div className="mt-1 text-sm text-gray-900">
                            {businessCard.contact.department || '-'}
                          </div>
                        )}
                      </div>

                      {/* Email */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          メールアドレス
                        </label>
                        {isEditing ? (
                          <input
                            type="email"
                            value={editData.email}
                            onChange={(e) => setEditData({...editData, email: e.target.value})}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        ) : (
                          <div className="mt-1 text-sm text-gray-900">
                            {businessCard.contact.email || '-'}
                          </div>
                        )}
                      </div>

                      {/* Phone */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          電話番号
                        </label>
                        {isEditing ? (
                          <input
                            type="tel"
                            value={editData.phone}
                            onChange={(e) => setEditData({...editData, phone: e.target.value})}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        ) : (
                          <div className="mt-1 text-sm text-gray-900">
                            {businessCard.contact.phone || '-'}
                          </div>
                        )}
                      </div>

                      {/* Notes */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          メモ
                        </label>
                        {isEditing ? (
                          <textarea
                            value={editData.notes}
                            onChange={(e) => setEditData({...editData, notes: e.target.value})}
                            rows={3}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        ) : (
                          <div className="mt-1 text-sm text-gray-900">
                            {businessCard.contact.notes || '-'}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">
                      担当者情報が登録されていません
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="text-xs text-gray-400">
                  登録日時: {businessCard && new Date(businessCard.createdAt).toLocaleString('ja-JP')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}