import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    // Get all business cards with contact information
    const businessCards = await prisma.businessCard.findMany({
      include: {
        contact: {
          include: {
            company: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Generate CSV content
    const csvHeaders = [
      'ID',
      '姓',
      '名',
      '会社名',
      '部署',
      '役職',
      'メールアドレス',
      '電話番号',
      '携帯電話',
      '業界',
      '会社規模',
      '会社住所',
      '会社ウェブサイト',
      'ステータス',
      '信頼度スコア',
      '作成日'
    ]

    const csvRows = businessCards.map(card => {
      const contact = card.contact
      const company = contact?.company

      return [
        card.id,
        contact?.lastName || '',
        contact?.firstName || '',
        company?.name || '',
        contact?.department || '',
        contact?.position || '',
        contact?.email || '',
        contact?.phone || '',
        contact?.mobile || '',
        company?.industry || '',
        company?.size || '',
        company?.address || '',
        company?.website || '',
        card.status === 'completed' ? '処理完了' : card.status === 'processing' ? '処理中' : 'エラー',
        card.confidenceScore ? Math.round(card.confidenceScore * 100) + '%' : '',
        new Date(card.createdAt).toLocaleDateString('ja-JP')
      ]
    })

    // Convert to CSV format
    const csvContent = [
      csvHeaders.join(','),
      ...csvRows.map(row => 
        row.map(cell => `"${String(cell).replace(/"/g, '""')}"` ).join(',')
      )
    ].join('\n')

    // Set headers for file download
    const response = new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="business-cards-${new Date().toISOString().split('T')[0]}.csv"`
      }
    })

    return response

  } catch (error) {
    console.error('CSV export error:', error)
    return NextResponse.json(
      { error: 'CSVエクスポートに失敗しました' },
      { status: 500 }
    )
  }
}