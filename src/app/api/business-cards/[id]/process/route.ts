import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { processBusinessCardOCR } from '@/lib/ocr'
import { verifyToken } from '@/lib/auth'
import { join } from 'path'

export async function POST(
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

    // Find the business card
    const businessCard = await prisma.businessCard.findUnique({
      where: { id },
    })

    if (!businessCard) {
      return NextResponse.json(
        { error: 'Business card not found' },
        { status: 404 }
      )
    }

    if (businessCard.status === 'completed') {
      return NextResponse.json(
        { error: 'Business card already processed' },
        { status: 400 }
      )
    }

    // Update status to processing
    await prisma.businessCard.update({
      where: { id },
      data: { status: 'processing' },
    })

    try {
      // Get the full path of the image
      const imagePath = join(process.cwd(), 'public', businessCard.imageUrl)
      
      // Process OCR
      const { ocrData, confidenceScore } = await processBusinessCardOCR(imagePath)

      // Try to find existing company or create new one
      let company = null
      if (ocrData.company) {
        company = await prisma.company.findFirst({
          where: {
            name: {
              contains: ocrData.company,
            },
          },
        })

        if (!company) {
          company = await prisma.company.create({
            data: {
              name: ocrData.company,
              website: ocrData.website,
              address: ocrData.address,
            },
          })
        }
      }

      // Create or find contact
      let contact = null
      if (ocrData.name && company) {
        const [lastName, firstName] = ocrData.name.split(' ')
        
        contact = await prisma.contact.findFirst({
          where: {
            companyId: company.id,
            firstName: firstName || '',
            lastName: lastName || ocrData.name,
          },
        })

        if (!contact) {
          contact = await prisma.contact.create({
            data: {
              companyId: company.id,
              firstName: firstName || '',
              lastName: lastName || ocrData.name,
              position: ocrData.position,
              email: ocrData.email,
              phone: ocrData.phone,
            },
          })
        }
      }

      // Update business card with OCR results
      const updatedCard = await prisma.businessCard.update({
        where: { id },
        data: {
          ocrData: JSON.stringify(ocrData),
          confidenceScore,
          status: 'completed',
          processedAt: new Date(),
          contactId: contact?.id,
        },
        include: {
          contact: {
            include: {
              company: true,
            },
          },
        },
      })

      return NextResponse.json({
        message: 'OCR processing completed',
        businessCard: updatedCard,
      })
    } catch (ocrError) {
      // Update status to failed
      await prisma.businessCard.update({
        where: { id },
        data: { status: 'failed' },
      })

      throw ocrError
    }
  } catch (error) {
    console.error('OCR processing error:', error)
    return NextResponse.json(
      { error: 'OCR processing failed' },
      { status: 500 }
    )
  }
}