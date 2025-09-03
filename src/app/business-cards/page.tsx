'use client'

import { useState, useCallback, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import Image from 'next/image'
import Layout from '@/components/Layout'

interface BusinessCard {
  id: string
  imageUrl: string
  status: string
  confidenceScore?: number
  createdAt: string
  contact?: {
    firstName: string
    lastName: string
    company: {
      name: string
    }
  }
}

export default function BusinessCardsPage() {
  const [businessCards, setBusinessCards] = useState<BusinessCard[]>([])
  const [uploading, setUploading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set())
  const [bulkDeleting, setBulkDeleting] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const fetchBusinessCards = async () => {
    try {
      const response = await fetch('/api/business-cards')
      if (response.ok) {
        const data = await response.json()
        setBusinessCards(data.businessCards)
      }
    } catch (error) {
      console.error('Fetch error:', error)
    }
  }

  const processOCR = async (cardId: string) => {
    try {
      const response = await fetch(`/api/business-cards/${cardId}/process`, {
        method: 'POST',
      })

      if (response.ok) {
        await fetchBusinessCards() // Refresh the list
      } else {
        const data = await response.json()
        setError(data.error || 'OCR processing failed')
      }
    } catch (error) {
      setError('Network error occurred')
    }
  }

  const generateDemoCards = async () => {
    setGenerating(true)
    setError('')

    try {
      const response = await fetch('/api/business-cards/generate-demo', {
        method: 'POST',
      })

      if (response.ok) {
        await fetchBusinessCards() // Refresh the list
        setError('') // Clear any previous errors
      } else {
        const data = await response.json()
        setError(data.error || 'デモ名刺の生成に失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setGenerating(false)
    }
  }

  const handleCardSelect = (cardId: string) => {
    const newSelected = new Set(selectedCards)
    if (newSelected.has(cardId)) {
      newSelected.delete(cardId)
    } else {
      newSelected.add(cardId)
    }
    setSelectedCards(newSelected)
  }

  const handleSelectAll = () => {
    if (selectedCards.size === businessCards.length) {
      setSelectedCards(new Set())
    } else {
      setSelectedCards(new Set(businessCards.map(card => card.id)))
    }
  }

  const handleBulkDelete = async () => {
    if (selectedCards.size === 0) return
    
    if (!confirm(`選択した${selectedCards.size}枚の名刺を削除してもよろしいですか？`)) {
      return
    }

    setBulkDeleting(true)
    setError('')

    try {
      const response = await fetch('/api/business-cards/bulk-delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ids: Array.from(selectedCards)
        }),
      })

      if (response.ok) {
        await fetchBusinessCards() // Refresh the list
        setSelectedCards(new Set()) // Clear selection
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

  const downloadCSV = async () => {
    setDownloading(true)
    setError('')

    try {
      const response = await fetch('/api/business-cards/csv')
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `business-cards-${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        const data = await response.json()
        setError(data.error || 'CSVダウンロードに失敗しました')
      }
    } catch (error) {
      setError('ネットワークエラーが発生しました')
    } finally {
      setDownloading(false)
    }
  }

  useEffect(() => {
    fetchBusinessCards()
  }, [])

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploading(true)
    setError('')

    for (const file of acceptedFiles) {
      try {
        const formData = new FormData()
        formData.append('image', file)

        const response = await fetch('/api/business-cards/upload', {
          method: 'POST',
          body: formData,
        })

        if (response.ok) {
          await fetchBusinessCards() // Refresh the list
        } else {
          const data = await response.json()
          setError(data.error || 'Upload failed')
        }
      } catch (error) {
        setError('Network error occurred')
      }
    }

    setUploading(false)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png'],
    },
    maxSize: 5 * 1024 * 1024, // 5MB
    multiple: true,
  })

  return (
    <Layout>
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="sm:flex sm:items-center sm:justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">名刺管理</h1>
              <p className="mt-1 text-sm text-gray-600">
                名刺のアップロードとOCR処理を行います。
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex space-x-3">
              <button
                onClick={generateDemoCards}
                disabled={generating}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
              >
                {generating ? '生成中...' : 'デモ名刺を生成'}
              </button>
            </div>
          </div>
          
          {/* Upload Area */}
          <div className="mb-8 bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                名刺をアップロード
              </h3>
              
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-indigo-400 bg-indigo-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input {...getInputProps()} />
                
                <div className="text-6xl mb-4">📷</div>
                
                {uploading ? (
                  <div>
                    <div className="text-lg font-medium text-gray-900 mb-2">
                      アップロード中...
                    </div>
                    <div className="text-sm text-gray-500">
                      しばらくお待ちください
                    </div>
                  </div>
                ) : isDragActive ? (
                  <div>
                    <div className="text-lg font-medium text-gray-900 mb-2">
                      ファイルをドロップしてください
                    </div>
                    <div className="text-sm text-gray-500">
                      複数のファイルを一度にアップロードできます
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="text-lg font-medium text-gray-900 mb-2">
                      名刺画像をドラッグ&ドロップ
                    </div>
                    <div className="text-sm text-gray-500 mb-2">
                      またはクリックしてファイルを選択
                    </div>
                    <div className="text-xs text-gray-400">
                      JPEG, PNG形式、最大5MB、複数ファイル対応
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="mt-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Business Cards List */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  アップロード済み名刺 ({businessCards.length}件)
                </h3>
                
                <div className="flex items-center space-x-3">
                  {businessCards.length > 0 && (
                    <button
                      onClick={downloadCSV}
                      disabled={downloading}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded text-sm font-medium disabled:opacity-50 flex items-center space-x-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span>{downloading ? 'ダウンロード中...' : 'CSV ダウンロード'}</span>
                    </button>
                  )}
                  
                  {businessCards.length > 0 && (
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={selectedCards.size === businessCards.length && businessCards.length > 0}
                          onChange={handleSelectAll}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                        <span className="text-sm text-gray-600">
                          全選択 ({selectedCards.size}/{businessCards.length})
                        </span>
                      </div>
                      
                      {selectedCards.size > 0 && (
                        <button
                          onClick={handleBulkDelete}
                          disabled={bulkDeleting}
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm font-medium disabled:opacity-50"
                        >
                          {bulkDeleting ? '削除中...' : `選択した${selectedCards.size}枚を削除`}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              {businessCards.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  まだ名刺がアップロードされていません
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {businessCards.map((card) => (
                    <div key={card.id} className="border rounded-lg overflow-hidden relative">
                      {/* Checkbox overlay */}
                      <div className="absolute top-2 right-2 z-10">
                        <label className="inline-flex items-center p-1 bg-white bg-opacity-90 rounded-md shadow-sm backdrop-blur-sm">
                          <input
                            type="checkbox"
                            checked={selectedCards.has(card.id)}
                            onChange={() => handleCardSelect(card.id)}
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                          />
                        </label>
                      </div>
                      <div className="relative h-48">
                        <Image
                          src={card.imageUrl}
                          alt="Business card"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              card.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : card.status === 'processing'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {card.status === 'completed'
                              ? '処理完了'
                              : card.status === 'processing'
                              ? '処理中'
                              : 'エラー'}
                          </span>
                          {card.confidenceScore && (
                            <span className="text-xs text-gray-500">
                              信頼度: {Math.round(card.confidenceScore * 100)}%
                            </span>
                          )}
                        </div>
                        
                        {card.contact ? (
                          <div>
                            <div className="font-medium text-sm">
                              {card.contact.lastName} {card.contact.firstName}
                            </div>
                            <div className="text-xs text-gray-500">
                              {card.contact.company.name}
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs text-gray-500">
                            処理中または未関連付け
                          </div>
                        )}
                        
                        <div className="text-xs text-gray-400 mt-2">
                          {new Date(card.createdAt).toLocaleString('ja-JP')}
                        </div>
                        
                        <div className="mt-2 space-y-1">
                          {card.status === 'processing' && (
                            <button
                              onClick={() => processOCR(card.id)}
                              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3 py-1 rounded-md"
                            >
                              OCR処理を開始
                            </button>
                          )}
                          <a
                            href={`/business-cards/${card.id}`}
                            className="block w-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs px-3 py-1 rounded-md text-center"
                          >
                            詳細・編集
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}