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
    
    // Get all won opportunities with revenue details
    const wonOpportunities = await prisma.opportunity.findMany({
      where: {
        status: 'closed-won'
      },
      include: {
        contact: {
          include: {
            company: true
          }
        }
      },
      orderBy: {
        wonAt: 'desc'
      }
    })

    // Calculate revenue metrics
    const totalRevenue = wonOpportunities.reduce((sum, opp) => sum + (opp.wonValue || 0), 0)
    
    const oneTimeRevenue = wonOpportunities
      .filter(opp => opp.revenueType === 'one-time')
      .reduce((sum, opp) => sum + (opp.wonValue || 0), 0)
    
    const monthlyRevenue = wonOpportunities
      .filter(opp => opp.revenueType === 'monthly')
      .reduce((sum, opp) => sum + (opp.wonValue || 0), 0)
    
    const annualRevenue = wonOpportunities
      .filter(opp => opp.revenueType === 'annual')
      .reduce((sum, opp) => sum + (opp.wonValue || 0), 0)
    
    const activeContracts = wonOpportunities.filter(opp => 
      opp.revenueType !== 'one-time' && 
      opp.endDate && 
      new Date(opp.endDate) > new Date()
    ).length
    
    const avgDealSize = wonOpportunities.length > 0 ? totalRevenue / wonOpportunities.length : 0

    // Get recent won deals (last 5)
    const recentWonDeals = wonOpportunities.slice(0, 5).map(opp => ({
      id: opp.id,
      title: opp.title,
      wonValue: opp.wonValue || 0,
      revenueType: opp.revenueType || 'one-time',
      contractDuration: opp.contractDuration,
      startDate: opp.startDate?.toISOString() || '',
      company: opp.contact.company.name,
      contact: `${opp.contact.lastName} ${opp.contact.firstName}`
    }))

    // Get user's targets from database first (needed for future projections)
    let userTarget = await prisma.target.findUnique({
      where: { userId: userId }
    })
    
    // If no target exists, create one with defaults
    if (!userTarget) {
      userTarget = await prisma.target.create({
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

    // Generate monthly trend data (last 6 months + next 3 months)
    const monthlyTrend = []
    const now = new Date()
    
    // Historical data (last 6 months)
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0)
      
      const monthDeals = wonOpportunities.filter(opp => {
        const wonDate = opp.wonAt || opp.updatedAt
        return wonDate >= monthStart && wonDate <= monthEnd
      })
      
      const monthRevenue = monthDeals.reduce((sum, opp) => sum + (opp.wonValue || 0), 0)
      
      monthlyTrend.push({
        month: date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'short' }),
        revenue: monthRevenue,
        deals: monthDeals.length,
        isProjected: false
      })
    }
    
    // Projected data (next 3 months) - based on targets
    const avgHistoricalRevenue = monthlyTrend.reduce((sum, month) => sum + month.revenue, 0) / monthlyTrend.length
    const avgHistoricalDeals = monthlyTrend.reduce((sum, month) => sum + month.deals, 0) / monthlyTrend.length
    
    for (let i = 1; i <= 3; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() + i, 1)
      
      // Use target as base, with some variation based on historical performance
      const projectedRevenue = Math.round(userTarget.monthlyRevenue * 0.9 + avgHistoricalRevenue * 0.1)
      const projectedDeals = Math.round(userTarget.monthlyDeals * 0.8 + avgHistoricalDeals * 0.2)
      
      monthlyTrend.push({
        month: date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'short' }),
        revenue: projectedRevenue,
        deals: projectedDeals,
        isProjected: true
      })
    }

    // Calculate revenue growth (compared to previous period) - only use historical data
    const historicalTrend = monthlyTrend.filter(month => !month.isProjected)
    const currentPeriodRevenue = historicalTrend.slice(-3).reduce((sum, month) => sum + month.revenue, 0)
    const previousPeriodRevenue = historicalTrend.slice(-6, -3).reduce((sum, month) => sum + month.revenue, 0)
    const revenueGrowth = previousPeriodRevenue > 0 ? 
      ((currentPeriodRevenue - previousPeriodRevenue) / previousPeriodRevenue) * 100 : 0
    
    const targets = {
      monthlyRevenue: userTarget.monthlyRevenue,
      quarterlyRevenue: userTarget.quarterlyRevenue,
      yearlyRevenue: userTarget.yearlyRevenue,
      monthlyDeals: userTarget.monthlyDeals,
      quarterlyDeals: userTarget.quarterlyDeals,
      avgDealSize: userTarget.avgDealSize,
    }

    // Calculate current period performance (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    
    const last30DaysDeals = wonOpportunities.filter(opp => {
      const wonDate = opp.wonAt || opp.updatedAt
      return wonDate >= thirtyDaysAgo
    })
    
    const last30DaysRevenue = last30DaysDeals.reduce((sum, opp) => sum + (opp.wonValue || 0), 0)
    
    // Calculate quarterly performance (last 90 days)
    const ninetyDaysAgo = new Date()
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)
    
    const last90DaysDeals = wonOpportunities.filter(opp => {
      const wonDate = opp.wonAt || opp.updatedAt
      return wonDate >= ninetyDaysAgo
    })
    
    const last90DaysRevenue = last90DaysDeals.reduce((sum, opp) => sum + (opp.wonValue || 0), 0)
    
    // Calculate achievement rates
    const achievements = {
      monthlyRevenue: {
        actual: last30DaysRevenue,
        target: targets.monthlyRevenue,
        rate: Math.round((last30DaysRevenue / targets.monthlyRevenue) * 100)
      },
      quarterlyRevenue: {
        actual: last90DaysRevenue,
        target: targets.quarterlyRevenue,
        rate: Math.round((last90DaysRevenue / targets.quarterlyRevenue) * 100)
      },
      monthlyDeals: {
        actual: last30DaysDeals.length,
        target: targets.monthlyDeals,
        rate: Math.round((last30DaysDeals.length / targets.monthlyDeals) * 100)
      },
      quarterlyDeals: {
        actual: last90DaysDeals.length,
        target: targets.quarterlyDeals,
        rate: Math.round((last90DaysDeals.length / targets.quarterlyDeals) * 100)
      },
      avgDealSize: {
        actual: Math.round(avgDealSize),
        target: targets.avgDealSize,
        rate: Math.round((avgDealSize / targets.avgDealSize) * 100)
      }
    }

    const dashboardData = {
      revenue: {
        totalRevenue,
        monthlyRevenue,
        annualRevenue,
        oneTimeRevenue,
        activeContracts,
        avgDealSize: Math.round(avgDealSize),
        revenueGrowth: Math.round(revenueGrowth * 100) / 100
      },
      recentWonDeals,
      monthlyTrend,
      targets,
      achievements
    }

    return NextResponse.json(dashboardData)
  } catch (error) {
    console.error('Dashboard data fetch error:', error)
    return NextResponse.json(
      { error: 'ダッシュボードデータの取得に失敗しました' },
      { status: 500 }
    )
  }
}