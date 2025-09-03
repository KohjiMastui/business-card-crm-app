import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const opportunity = await prisma.opportunity.findUnique({
      where: {
        id: id,
      },
      include: {
        contact: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                industry: true,
              },
            },
          },
        },
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        proposals: {
          orderBy: {
            createdAt: 'desc'
          }
        }
      },
    })

    if (!opportunity) {
      return NextResponse.json(
        { error: '商談が見つかりませんでした' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      opportunity,
    })
  } catch (error) {
    console.error('Get opportunity error:', error)
    return NextResponse.json(
      { error: '商談情報の取得に失敗しました' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Simple token validation for getting user ID
    const parts = token.split('.')
    if (parts.length !== 3) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    const userId = payload.userId
    const { id } = await params

    const {
      title,
      value,
      status,
      closeDate,
      notes,
      wonValue,
      revenueType,
      contractDuration,
      startDate,
      endDate
    } = await request.json()

    if (!title) {
      return NextResponse.json(
        { error: '商談名は必須です' },
        { status: 400 }
      )
    }

    // Validate won deal details if status is closed-won
    if (status === 'closed-won') {
      if (!wonValue || !revenueType || !startDate) {
        return NextResponse.json(
          { error: '受注の場合は受注金額、収益タイプ、契約開始日が必須です' },
          { status: 400 }
        )
      }
      
      if ((revenueType === 'monthly' || revenueType === 'annual') && !contractDuration) {
        return NextResponse.json(
          { error: '月次・年次の場合は契約期間が必須です' },
          { status: 400 }
        )
      }
    }

    // Check if opportunity exists
    const existingOpportunity = await prisma.opportunity.findUnique({
      where: { id: id }
    })

    if (!existingOpportunity) {
      return NextResponse.json(
        { error: '商談が見つかりませんでした' },
        { status: 404 }
      )
    }

    // Skip contact verification for updates since we're not changing contactId

    const opportunity = await prisma.opportunity.update({
      where: {
        id: id,
      },
      data: {
        title,
        value: value || null,
        status: status || 'lead',
        closeDate: closeDate ? new Date(closeDate) : null,
        notes: notes || null,
        wonValue: status === 'closed-won' ? (wonValue || null) : null,
        revenueType: status === 'closed-won' ? revenueType : null,
        contractDuration: status === 'closed-won' ? (contractDuration || null) : null,
        startDate: status === 'closed-won' && startDate ? new Date(startDate) : null,
        endDate: status === 'closed-won' && endDate ? new Date(endDate) : null,
        wonAt: status === 'closed-won' && existingOpportunity.status !== 'closed-won' ? new Date() : (existingOpportunity.wonAt || null),
      },
      include: {
        contact: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                industry: true,
              },
            },
          },
        },
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    })

    return NextResponse.json({
      message: '商談を更新しました',
      opportunity,
    })
  } catch (error) {
    console.error('Update opportunity error:', error)
    return NextResponse.json(
      { 
        error: '商談の更新に失敗しました',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { id } = await params
    
    // Check if opportunity exists
    const existingOpportunity = await prisma.opportunity.findUnique({
      where: { id: id },
    })

    if (!existingOpportunity) {
      return NextResponse.json(
        { error: '商談が見つかりませんでした' },
        { status: 404 }
      )
    }

    await prisma.opportunity.delete({
      where: {
        id: id,
      },
    })

    return NextResponse.json({
      message: '商談を削除しました',
    })
  } catch (error) {
    console.error('Delete opportunity error:', error)
    return NextResponse.json(
      { error: '商談の削除に失敗しました' },
      { status: 500 }
    )
  }
}