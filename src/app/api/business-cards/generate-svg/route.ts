import { NextRequest, NextResponse } from 'next/server'

interface CardData {
  companyName: string
  firstName: string
  lastName: string
  position: string
  email: string
  phone: string
  cardIndex: number
}

const gradients = [
  { id: 'grad1', colors: ['#3b82f6', '#1d4ed8'] }, // Blue
  { id: 'grad2', colors: ['#10b981', '#059669'] }, // Green
  { id: 'grad3', colors: ['#f59e0b', '#d97706'] }, // Orange
  { id: 'grad4', colors: ['#8b5cf6', '#7c3aed'] }, // Purple
  { id: 'grad5', colors: ['#ef4444', '#dc2626'] }, // Red
]

function generateBusinessCardSVG(data: CardData): string {
  const gradient = gradients[data.cardIndex % gradients.length]
  
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="${gradient.id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${gradient.colors[0]};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${gradient.colors[1]};stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#${gradient.id})"/>
  <rect x="0" y="0" width="320" height="200" stroke="#e5e5e5" stroke-width="2" fill="none"/>
  
  <!-- Company name -->
  <text x="20" y="30" fill="white" font-family="Arial, sans-serif" font-size="14" font-weight="bold">${data.companyName}</text>
  
  <!-- Person name -->
  <text x="20" y="60" fill="white" font-family="Arial, sans-serif" font-size="18" font-weight="bold">${data.lastName} ${data.firstName}</text>
  
  <!-- Position -->
  <text x="20" y="85" fill="${gradient.id === 'grad1' ? '#e5e7eb' : gradient.id === 'grad2' ? '#d1fae5' : gradient.id === 'grad3' ? '#fef3c7' : gradient.id === 'grad4' ? '#e9d5ff' : '#fecaca'}" font-family="Arial, sans-serif" font-size="12">${data.position}</text>
  
  <!-- Contact info -->
  <text x="20" y="120" fill="${gradient.id === 'grad1' ? '#f3f4f6' : gradient.id === 'grad2' ? '#f0fdf4' : gradient.id === 'grad3' ? '#fffbeb' : gradient.id === 'grad4' ? '#faf5ff' : '#fef2f2'}" font-family="Arial, sans-serif" font-size="10">📧 ${data.email}</text>
  <text x="20" y="140" fill="${gradient.id === 'grad1' ? '#f3f4f6' : gradient.id === 'grad2' ? '#f0fdf4' : gradient.id === 'grad3' ? '#fffbeb' : gradient.id === 'grad4' ? '#faf5ff' : '#fef2f2'}" font-family="Arial, sans-serif" font-size="10">📞 ${data.phone}</text>
  
  <!-- Demo watermark -->
  <text x="280" y="190" fill="rgba(255,255,255,0.3)" font-family="Arial, sans-serif" font-size="8" text-anchor="end">DEMO</text>
</svg>`
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { cardData }: { cardData: CardData } = body

    const svg = generateBusinessCardSVG(cardData)
    
    return new NextResponse(svg, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=31536000'
      },
    })
  } catch (error) {
    console.error('SVG generation error:', error)
    return NextResponse.json(
      { error: 'SVG生成に失敗しました' },
      { status: 500 }
    )
  }
}