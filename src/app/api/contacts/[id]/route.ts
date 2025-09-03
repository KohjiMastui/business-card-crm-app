import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const contact = await prisma.contact.findUnique({
      where: {
        id: id
      },
      include: {
        company: true,
        businessCards: true,
        communications: {
          orderBy: {
            date: 'desc'
          }
        },
        opportunities: {
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    })

    if (!contact) {
      return NextResponse.json(
        { error: '担当者が見つかりませんでした' },
        { status: 404 }
      )
    }

    return NextResponse.json({ contact })
  } catch (error) {
    console.error('Contact fetch error:', error)
    return NextResponse.json(
      { error: '担当者の取得に失敗しました' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { firstName, lastName, position, department, email, phone, mobile, notes } = body

    if (!firstName || !lastName) {
      return NextResponse.json(
        { error: '姓名は必須です' },
        { status: 400 }
      )
    }

    const contact = await prisma.contact.update({
      where: { id: id },
      data: {
        firstName,
        lastName,
        position: position || null,
        department: department || null,
        email: email || null,
        phone: phone || null,
        mobile: mobile || null,
        notes: notes || null
      },
      include: {
        company: true
      }
    })

    return NextResponse.json({
      message: '担当者情報を更新しました',
      contact
    })

  } catch (error) {
    console.error('Contact update error:', error)
    return NextResponse.json(
      { error: '担当者情報の更新に失敗しました' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Check if contact exists
    const contact = await prisma.contact.findUnique({
      where: { id: id },
      include: {
        businessCards: true,
        communications: true,
        opportunities: true
      }
    })

    if (!contact) {
      return NextResponse.json(
        { error: '担当者が見つかりませんでした' },
        { status: 404 }
      )
    }

    // Check if contact has related data
    if (contact.businessCards.length > 0 || contact.communications.length > 0 || contact.opportunities.length > 0) {
      return NextResponse.json(
        { error: '名刺、コミュニケーション、または商談が存在する担当者は削除できません' },
        { status: 400 }
      )
    }

    // Delete the contact
    await prisma.contact.delete({
      where: { id: id }
    })

    return NextResponse.json({
      message: '担当者を削除しました'
    })

  } catch (error) {
    console.error('Contact delete error:', error)
    return NextResponse.json(
      { error: '担当者の削除に失敗しました' },
      { status: 500 }
    )
  }
}