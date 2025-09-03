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
    const businessCard = await prisma.businessCard.findUnique({
      where: {
        id
      },
      include: {
        contact: {
          include: {
            company: true
          }
        }
      }
    })

    if (!businessCard) {
      return NextResponse.json(
        { error: '名刺が見つかりませんでした' },
        { status: 404 }
      )
    }

    return NextResponse.json({ businessCard })
  } catch (error) {
    console.error('Business card fetch error:', error)
    return NextResponse.json(
      { error: '名刺の取得に失敗しました' },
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

    const { id } = await params
    const body = await request.json()
    const { contactData } = body

    // First get the business card with contact
    const businessCard = await prisma.businessCard.findUnique({
      where: { id },
      include: { contact: true }
    })

    if (!businessCard || !businessCard.contact) {
      return NextResponse.json(
        { error: '名刺または関連する担当者が見つかりませんでした' },
        { status: 404 }
      )
    }

    // Update the contact information
    const updatedContact = await prisma.contact.update({
      where: { id: businessCard.contactId! },
      data: {
        firstName: contactData.firstName,
        lastName: contactData.lastName,
        position: contactData.position,
        email: contactData.email,
        phone: contactData.phone,
        department: contactData.department,
        notes: contactData.notes
      },
      include: {
        company: true
      }
    })

    // Get the updated business card
    const updatedBusinessCard = await prisma.businessCard.findUnique({
      where: { id },
      include: {
        contact: {
          include: {
            company: true
          }
        }
      }
    })

    return NextResponse.json({
      message: '名刺情報を更新しました',
      businessCard: updatedBusinessCard
    })

  } catch (error) {
    console.error('Business card update error:', error)
    return NextResponse.json(
      { error: '名刺情報の更新に失敗しました' },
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
    // Check if business card exists
    const businessCard = await prisma.businessCard.findUnique({
      where: { id }
    })

    if (!businessCard) {
      return NextResponse.json(
        { error: '名刺が見つかりませんでした' },
        { status: 404 }
      )
    }

    // Delete the business card
    await prisma.businessCard.delete({
      where: { id }
    })

    return NextResponse.json({
      message: '名刺を削除しました'
    })

  } catch (error) {
    console.error('Business card delete error:', error)
    return NextResponse.json(
      { error: '名刺の削除に失敗しました' },
      { status: 500 }
    )
  }
}