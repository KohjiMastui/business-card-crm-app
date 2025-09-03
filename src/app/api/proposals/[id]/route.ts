import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const proposal = await prisma.proposal.findUnique({
      where: {
        id: id
      },
      include: {
        opportunity: {
          include: {
            contact: {
              include: {
                company: true
              }
            }
          }
        }
      }
    })

    if (!proposal) {
      return NextResponse.json(
        { error: '提案が見つかりませんでした' },
        { status: 404 }
      )
    }

    return NextResponse.json({ proposal })
  } catch (error) {
    console.error('Proposal fetch error:', error)
    return NextResponse.json(
      { error: '提案の取得に失敗しました' },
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
    const { title, content, status, sentDate } = body

    if (!title) {
      return NextResponse.json(
        { error: '提案タイトルは必須です' },
        { status: 400 }
      )
    }

    // Get current proposal to check for status changes
    const currentProposal = await prisma.proposal.findUnique({
      where: { id: id },
      include: { opportunity: true }
    })

    if (!currentProposal) {
      return NextResponse.json(
        { error: '提案が見つかりませんでした' },
        { status: 404 }
      )
    }

    // Update proposal
    const proposal = await prisma.proposal.update({
      where: { id: id },
      data: {
        title,
        content: content || null,
        status: status || 'draft',
        sentDate: sentDate ? new Date(sentDate) : null
      }
    })

    // Auto-update opportunity status based on proposal status
    if (status && status !== currentProposal.status) {
      let newOpportunityStatus = null
      
      switch (status) {
        case 'accepted':
          newOpportunityStatus = 'negotiation' // Move to negotiation when proposal is accepted
          break
        case 'rejected':
          // Keep current status, don't change opportunity status on proposal rejection
          break
        case 'sent':
          if (currentProposal.opportunity.status === 'lead' || currentProposal.opportunity.status === 'qualified') {
            newOpportunityStatus = 'proposal' // Move to proposal stage when first proposal is sent
          }
          break
      }

      // Update opportunity status if needed
      if (newOpportunityStatus && newOpportunityStatus !== currentProposal.opportunity.status) {
        await prisma.opportunity.update({
          where: { id: currentProposal.opportunityId },
          data: { status: newOpportunityStatus }
        })
      }
    }

    return NextResponse.json({
      message: '提案を更新しました',
      proposal
    })

  } catch (error) {
    console.error('Proposal update error:', error)
    return NextResponse.json(
      { error: '提案の更新に失敗しました' },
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
    
    const proposal = await prisma.proposal.findUnique({
      where: { id: id }
    })

    if (!proposal) {
      return NextResponse.json(
        { error: '提案が見つかりませんでした' },
        { status: 404 }
      )
    }

    await prisma.proposal.delete({
      where: { id: id }
    })

    return NextResponse.json({
      message: '提案を削除しました'
    })

  } catch (error) {
    console.error('Proposal delete error:', error)
    return NextResponse.json(
      { error: '提案の削除に失敗しました' },
      { status: 500 }
    )
  }
}