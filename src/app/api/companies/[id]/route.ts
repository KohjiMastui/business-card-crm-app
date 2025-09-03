import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get user ID from token
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const { id } = await params
    const company = await prisma.company.findUnique({
      where: {
        id: id,
      },
      include: {
        contacts: {
          include: {
            _count: {
              select: {
                businessCards: true,
                opportunities: true,
                communications: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
        _count: {
          select: {
            contacts: true,
          },
        },
      },
    })

    if (!company) {
      return NextResponse.json(
        { error: '企業が見つかりませんでした' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      company,
    })
  } catch (error) {
    console.error('Get company error:', error)
    return NextResponse.json(
      { error: '企業情報の取得に失敗しました' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get user ID from token
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const {
      name,
      industry,
      size,
      website,
      phone,
      address,
      description,
      notes,
    } = await request.json()

    if (!name) {
      return NextResponse.json(
        { error: '企業名は必須です' },
        { status: 400 }
      )
    }

    const { id } = await params
    
    // Check if company exists
    const existingCompany = await prisma.company.findUnique({
      where: { id: id }
    })

    if (!existingCompany) {
      return NextResponse.json(
        { error: '企業が見つかりませんでした' },
        { status: 404 }
      )
    }

    // Check for duplicate name (excluding current company)
    const duplicateCompany = await prisma.company.findFirst({
      where: {
        name: {
          equals: name,
          mode: 'insensitive'
        },
        NOT: {
          id: id
        }
      }
    })

    if (duplicateCompany) {
      return NextResponse.json(
        { error: 'この企業名は既に登録されています' },
        { status: 409 }
      )
    }

    const company = await prisma.company.update({
      where: {
        id: id,
      },
      data: {
        name,
        industry: industry || null,
        size: size || null,
        website: website || null,
        phone: phone || null,
        address: address || null,
        description: description || null,
        notes: notes || null,
      },
      include: {
        contacts: {
          include: {
            _count: {
              select: {
                businessCards: true,
                opportunities: true,
                communications: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
        _count: {
          select: {
            contacts: true,
          },
        },
      },
    })

    return NextResponse.json({
      message: '企業情報を更新しました',
      company,
    })
  } catch (error) {
    console.error('Update company error:', error)
    return NextResponse.json(
      { error: '企業情報の更新に失敗しました' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get user ID from token
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const { id } = await params
    
    // Check if company exists
    const existingCompany = await prisma.company.findUnique({
      where: { id: id },
      include: {
        contacts: true,
      },
    })

    if (!existingCompany) {
      return NextResponse.json(
        { error: '企業が見つかりませんでした' },
        { status: 404 }
      )
    }

    // Delete company with all related data using cascade delete
    await prisma.company.delete({
      where: {
        id: id,
      },
    })

    return NextResponse.json({
      message: '企業を削除しました',
    })
  } catch (error) {
    console.error('Delete company error:', error)
    return NextResponse.json(
      { error: '企業の削除に失敗しました' },
      { status: 500 }
    )
  }
}