import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const opportunityId = searchParams.get('opportunityId')

    if (!opportunityId) {
      return NextResponse.json(
        { error: '商談IDが必要です' },
        { status: 400 }
      )
    }

    const proposals = await prisma.proposal.findMany({
      where: {
        opportunityId: opportunityId
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ proposals })
  } catch (error) {
    console.error('Get proposals error:', error)
    return NextResponse.json(
      { error: '提案履歴の取得に失敗しました' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { opportunityId, title, content, sentDate } = body

    if (!opportunityId || !title) {
      return NextResponse.json(
        { error: '商談IDと提案タイトルは必須です' },
        { status: 400 }
      )
    }

    // Verify opportunity exists
    const opportunity = await prisma.opportunity.findUnique({
      where: { id: opportunityId }
    })

    if (!opportunity) {
      return NextResponse.json(
        { error: '指定された商談が見つかりません' },
        { status: 404 }
      )
    }

    const proposal = await prisma.proposal.create({
      data: {
        opportunityId,
        title,
        content: content || null,
        sentDate: sentDate ? new Date(sentDate) : null,
        status: sentDate ? 'sent' : 'draft'
      }
    })

    return NextResponse.json({
      message: '提案を作成しました',
      proposal
    })
  } catch (error) {
    console.error('Create proposal error:', error)
    return NextResponse.json(
      { error: '提案の作成に失敗しました' },
      { status: 500 }
    )
  }
}