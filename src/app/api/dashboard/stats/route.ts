import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const [
      businessCardsCount,
      companiesCount,
      activeOpportunitiesCount,
      thisMonthValue,
    ] = await Promise.all([
      prisma.businessCard.count(),
      prisma.company.count(),
      prisma.opportunity.count({
        where: {
          status: {
            in: ['lead', 'qualified', 'proposal', 'negotiation']
          }
        }
      }),
      prisma.opportunity.aggregate({
        where: {
          status: 'closed-won',
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        },
        _sum: {
          value: true
        }
      })
    ])

    return NextResponse.json({
      businessCards: businessCardsCount,
      companies: companiesCount,
      activeOpportunities: activeOpportunitiesCount,
      thisMonthValue: thisMonthValue._sum.value || 0,
    })
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    )
  }
}