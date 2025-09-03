import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search')
    const industry = searchParams.get('industry')
    const size = searchParams.get('size')
    const hasWebsite = searchParams.get('hasWebsite')
    const hasPhone = searchParams.get('hasPhone')
    const contactCountMin = searchParams.get('contactCountMin')
    const contactCountMax = searchParams.get('contactCountMax')
    const createdDateFrom = searchParams.get('createdDateFrom')
    const createdDateTo = searchParams.get('createdDateTo')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    const skip = (page - 1) * limit

    const where: any = {}
    
    if (search) {
      where.name = {
        contains: search
      }
    }
    
    if (industry) {
      where.industry = industry
    }
    
    if (size) {
      where.size = size
    }
    
    if (hasWebsite === 'true') {
      where.website = {
        not: null
      }
    } else if (hasWebsite === 'false') {
      where.website = null
    }
    
    if (hasPhone === 'true') {
      where.phone = {
        not: null
      }
    } else if (hasPhone === 'false') {
      where.phone = null
    }
    
    if (createdDateFrom || createdDateTo) {
      where.createdAt = {}
      if (createdDateFrom) {
        where.createdAt.gte = new Date(createdDateFrom)
      }
      if (createdDateTo) {
        where.createdAt.lte = new Date(createdDateTo)
      }
    }

    // Build orderBy object
    let orderBy: any = {}
    switch (sortBy) {
      case 'name':
        orderBy = { name: sortOrder }
        break
      case 'contactCount':
        // For contact count sorting, we'll handle this differently
        orderBy = { contacts: { _count: sortOrder } }
        break
      case 'createdAt':
      default:
        orderBy = { createdAt: sortOrder }
        break
    }

    // Get companies
    let companies = await prisma.company.findMany({
      where,
      include: {
        contacts: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            position: true,
          }
        },
        _count: {
          select: {
            contacts: true
          }
        }
      },
      orderBy: orderBy,
      skip,
      take: limit,
    })

    // Filter by contact count if specified
    if (contactCountMin || contactCountMax) {
      companies = companies.filter(company => {
        const contactCount = company._count.contacts
        const minMatch = !contactCountMin || contactCount >= parseInt(contactCountMin)
        const maxMatch = !contactCountMax || contactCount <= parseInt(contactCountMax)
        return minMatch && maxMatch
      })
    }

    const total = await prisma.company.count({ where })

    return NextResponse.json({
      companies,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get companies error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch companies' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const {
      name,
      industry,
      size,
      website,
      phone,
      address,
      description,
    } = await request.json()

    if (!name) {
      return NextResponse.json(
        { error: '企業名は必須です' },
        { status: 400 }
      )
    }

    // Check if company already exists
    const existingCompany = await prisma.company.findFirst({
      where: {
        name: name
      }
    })

    if (existingCompany) {
      return NextResponse.json(
        { error: 'この企業名は既に登録されています' },
        { status: 409 }
      )
    }

    const company = await prisma.company.create({
      data: {
        name,
        industry: industry || null,
        size: size || null,
        website: website || null,
        phone: phone || null,
        address: address || null,
        description: description || null,
      },
      include: {
        contacts: true,
        _count: {
          select: {
            contacts: true
          }
        }
      }
    })

    return NextResponse.json({
      message: '企業を作成しました',
      company,
    })
  } catch (error) {
    console.error('Create company error:', error)
    return NextResponse.json(
      { error: '企業の作成に失敗しました' },
      { status: 500 }
    )
  }
}