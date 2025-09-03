import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { ids }: { ids: string[] } = body

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: '削除する名刺IDが指定されていません' },
        { status: 400 }
      )
    }

    // Check if all business cards exist
    const existingCards = await prisma.businessCard.findMany({
      where: {
        id: {
          in: ids
        }
      },
      select: {
        id: true
      }
    })

    if (existingCards.length !== ids.length) {
      return NextResponse.json(
        { error: '一部の名刺が見つかりませんでした' },
        { status: 404 }
      )
    }

    // Delete the business cards
    const deleteResult = await prisma.businessCard.deleteMany({
      where: {
        id: {
          in: ids
        }
      }
    })

    return NextResponse.json({
      message: `${deleteResult.count}枚の名刺を削除しました`,
      deletedCount: deleteResult.count
    })

  } catch (error) {
    console.error('Bulk delete error:', error)
    return NextResponse.json(
      { error: '名刺の一括削除に失敗しました' },
      { status: 500 }
    )
  }
}