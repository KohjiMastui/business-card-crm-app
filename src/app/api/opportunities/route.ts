import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const status = searchParams.get('status')
    const company = searchParams.get('company')
    const contact = searchParams.get('contact')
    const user = searchParams.get('user')
    const minValue = searchParams.get('minValue')
    const maxValue = searchParams.get('maxValue')
    const closeDateFrom = searchParams.get('closeDateFrom')
    const closeDateTo = searchParams.get('closeDateTo')
    const companyId = searchParams.get('companyId')
    const userId = searchParams.get('userId')
    const valueRange = searchParams.get('valueRange')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    const skip = (page - 1) * limit

    const where: any = {}
    
    if (status && status !== 'all') {
      where.status = status
    }
    
    if (companyId) {
      where.contact = {
        companyId: companyId
      }
    } else if (company) {
      where.contact = {
        company: {
          name: {
            contains: company
          }
        }
      }
    }
    
    if (contact) {
      where.contact = {
        ...where.contact,
        OR: [
          {
            firstName: {
              contains: contact
            }
          },
          {
            lastName: {
              contains: contact
            }
          }
        ]
      }
    }
    
    if (userId) {
      where.userId = userId
    } else if (user) {
      where.user = {
        OR: [
          {
            firstName: {
              contains: user
            }
          },
          {
            lastName: {
              contains: user
            }
          }
        ]
      }
    }
    
    // Handle value range preset
    if (valueRange) {
      const [minVal, maxVal] = valueRange.split('-').map(v => parseFloat(v))
      where.value = {
        gte: minVal,
        lte: maxVal
      }
    } else if (minValue || maxValue) {
      where.value = {}
      if (minValue) {
        where.value.gte = parseFloat(minValue)
      }
      if (maxValue) {
        where.value.lte = parseFloat(maxValue)
      }
    }
    
    if (closeDateFrom || closeDateTo) {
      where.closeDate = {}
      if (closeDateFrom) {
        where.closeDate.gte = new Date(closeDateFrom)
      }
      if (closeDateTo) {
        where.closeDate.lte = new Date(closeDateTo)
      }
    }

    // Build orderBy object
    let orderBy: any = {}
    switch (sortBy) {
      case 'value':
        orderBy = { value: sortOrder }
        break
      case 'closeDate':
        orderBy = { closeDate: sortOrder }
        break
      case 'title':
        orderBy = { title: sortOrder }
        break
      case 'createdAt':
      default:
        orderBy = { createdAt: sortOrder }
        break
    }

    const [opportunities, total] = await Promise.all([
      prisma.opportunity.findMany({
        where,
        include: {
          contact: {
            include: {
              company: true
            }
          },
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true
            }
          },
          _count: {
            select: {
              proposals: true
            }
          }
        },
        orderBy: orderBy,
        skip,
        take: limit,
      }),
      prisma.opportunity.count({ where }),
    ])

    return NextResponse.json({
      opportunities,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get opportunities error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch opportunities' },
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

    const {
      contactId,
      title,
      value,
      status,
      closeDate,
      notes,
    } = await request.json()

    if (!contactId || !title) {
      return NextResponse.json(
        { error: '担当者と商談名は必須です' },
        { status: 400 }
      )
    }

    // Verify contact exists
    const contact = await prisma.contact.findUnique({
      where: { id: contactId }
    })

    if (!contact) {
      return NextResponse.json(
        { error: '指定された担当者が見つかりません' },
        { status: 404 }
      )
    }

    const opportunity = await prisma.opportunity.create({
      data: {
        contactId,
        userId,
        title,
        value: value || null,
        status: status || 'lead',
        closeDate: closeDate ? new Date(closeDate) : null,
        notes: notes || null,
      },
      include: {
        contact: {
          include: {
            company: true
          }
        },
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json({
      message: '商談を作成しました',
      opportunity,
    })
  } catch (error) {
    console.error('Create opportunity error:', error)
    return NextResponse.json(
      { error: '商談の作成に失敗しました' },
      { status: 500 }
    )
  }
}