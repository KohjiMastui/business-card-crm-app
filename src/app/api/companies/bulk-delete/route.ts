import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { ids }: { ids: string[] } = body

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: '削除する企業IDが指定されていません' },
        { status: 400 }
      )
    }

    // Check if all companies exist
    const existingCompanies = await prisma.company.findMany({
      where: {
        id: {
          in: ids
        }
      },
      select: {
        id: true,
        _count: {
          select: {
            contacts: true
          }
        }
      }
    })

    if (existingCompanies.length !== ids.length) {
      return NextResponse.json(
        { error: '一部の企業が見つかりませんでした' },
        { status: 404 }
      )
    }

    // Delete the companies (cascade delete will handle related data)
    const deleteResult = await prisma.company.deleteMany({
      where: {
        id: {
          in: ids
        }
      }
    })

    return NextResponse.json({
      message: `${deleteResult.count}社の企業を削除しました`,
      deletedCount: deleteResult.count
    })

  } catch (error) {
    console.error('Bulk delete companies error:', error)
    return NextResponse.json(
      { error: '企業の一括削除に失敗しました' },
      { status: 500 }
    )
  }
}