import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const status = searchParams.get('status')

    const skip = (page - 1) * limit

    const where = status ? { status } : {}

    const [businessCards, total] = await Promise.all([
      prisma.businessCard.findMany({
        where,
        include: {
          contact: {
            include: {
              company: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.businessCard.count({ where }),
    ])

    return NextResponse.json({
      businessCards,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get business cards error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch business cards' },
      { status: 500 }
    )
  }
}