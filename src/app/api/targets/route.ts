import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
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

    const userId = payload.userId
    
    let target = await prisma.target.findUnique({
      where: {
        userId: userId
      }
    })
    
    // If no target exists, create one with defaults
    if (!target) {
      target = await prisma.target.create({
        data: {
          userId: userId,
          monthlyRevenue: 5000000,
          quarterlyRevenue: 15000000,
          yearlyRevenue: 60000000,
          monthlyDeals: 10,
          quarterlyDeals: 30,
          yearlyDeals: 120,
          avgDealSize: 500000
        }
      })
    }

    return NextResponse.json(target)
  } catch (error) {
    console.error('Get targets error:', error)
    return NextResponse.json(
      { error: '目標の取得に失敗しました' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const {
      monthlyRevenue,
      quarterlyRevenue,
      yearlyRevenue,
      monthlyDeals,
      quarterlyDeals,
      yearlyDeals,
      avgDealSize
    } = await request.json()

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

    const userId = payload.userId

    // Validate input values
    if (monthlyRevenue < 0 || quarterlyRevenue < 0 || yearlyRevenue < 0 ||
        monthlyDeals < 0 || quarterlyDeals < 0 || yearlyDeals < 0 ||
        avgDealSize < 0) {
      return NextResponse.json(
        { error: '目標値は0以上である必要があります' },
        { status: 400 }
      )
    }

    const target = await prisma.target.upsert({
      where: {
        userId: userId
      },
      update: {
        monthlyRevenue: monthlyRevenue || 5000000,
        quarterlyRevenue: quarterlyRevenue || 15000000,
        yearlyRevenue: yearlyRevenue || 60000000,
        monthlyDeals: monthlyDeals || 10,
        quarterlyDeals: quarterlyDeals || 30,
        yearlyDeals: yearlyDeals || 120,
        avgDealSize: avgDealSize || 500000
      },
      create: {
        userId: userId,
        monthlyRevenue: monthlyRevenue || 5000000,
        quarterlyRevenue: quarterlyRevenue || 15000000,
        yearlyRevenue: yearlyRevenue || 60000000,
        monthlyDeals: monthlyDeals || 10,
        quarterlyDeals: quarterlyDeals || 30,
        yearlyDeals: yearlyDeals || 120,
        avgDealSize: avgDealSize || 500000
      }
    })

    return NextResponse.json({
      message: '目標を更新しました',
      target
    })
  } catch (error) {
    console.error('Update targets error:', error)
    return NextResponse.json(
      { error: '目標の更新に失敗しました' },
      { status: 500 }
    )
  }
}