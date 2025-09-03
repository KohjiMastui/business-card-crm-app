import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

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

    // Validate required environment variables
    if (!process.env.GOOGLE_SEARCH_API_KEY || !process.env.GOOGLE_SEARCH_ENGINE_ID) {
      return NextResponse.json(
        { error: 'Google Search API not configured. Please set GOOGLE_SEARCH_API_KEY and GOOGLE_SEARCH_ENGINE_ID.' },
        { status: 500 }
      )
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API not configured. Please set OPENAI_API_KEY.' },
        { status: 500 }
      )
    }

    // Get company information
    const company = await prisma.company.findUnique({
      where: { id },
    })

    if (!company) {
      return NextResponse.json(
        { error: '企業が見つかりません' },
        { status: 404 }
      )
    }

    // Search for company information using Google Custom Search API
    const searchQueries = [
      `"${company.name}" IR 決算 業績`,
      `"${company.name}" ニュース 最新`,
      `"${company.name}" 企業情報 事業内容`,
      `"${company.name}" 売上 財務 経営`,
    ]

    let allSearchResults: any[] = []

    for (const query of searchQueries) {
      try {
        const searchUrl = `https://www.googleapis.com/customsearch/v1?key=${process.env.GOOGLE_SEARCH_API_KEY}&cx=${process.env.GOOGLE_SEARCH_ENGINE_ID}&q=${encodeURIComponent(query)}&num=5&lr=lang_ja`
        
        const searchResponse = await fetch(searchUrl)
        const searchData = await searchResponse.json()

        if (searchData.items) {
          allSearchResults = allSearchResults.concat(searchData.items.map((item: any) => ({
            title: item.title,
            link: item.link,
            snippet: item.snippet,
            query: query
          })))
        }
      } catch (error) {
        console.error(`Search error for query "${query}":`, error)
      }
    }

    // If no search results found
    if (allSearchResults.length === 0) {
      return NextResponse.json(
        { error: '検索結果が見つかりませんでした。Google Search APIの設定を確認してください。' },
        { status: 500 }
      )
    }

    // Analyze search results using OpenAI
    const searchContent = allSearchResults
      .slice(0, 15) // Limit to top 15 results to avoid token limits
      .map(result => `【${result.title}】\n${result.snippet}\nURL: ${result.link}`)
      .join('\n\n')

    const analysisPrompt = `以下は「${company.name}」に関するWeb検索結果です。これらの情報を分析して、営業活動に役立つ企業調査レポートを作成してください。

検索結果:
${searchContent}

以下の形式で詳細な調査レポートを作成してください：

# ${company.name} 企業調査レポート

## 📊 基本情報・事業概要

## 💰 業績・財務状況

## 📈 最近のニュース・動向

## 🎯 ビジネス機会・営業アプローチ提案

## 🔍 追加調査が必要な項目

## 📝 営業戦略メモ

注意: 
- 具体的な数値や事実は検索結果に基づいて記載
- 推測の場合は明確に「推測」と記載
- 営業に役立つ実用的な情報を重視
- 日本語で回答
- 検索結果にない情報は「情報不足」と記載`

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "あなたは企業調査の専門家です。Web検索結果を分析して、B2B営業に役立つ実用的な企業調査レポートを作成してください。"
        },
        {
          role: "user",
          content: analysisPrompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.3,
    })

    const researchData = {
      searchResults: allSearchResults.slice(0, 10), // Store top 10 results
      analysis: completion.choices[0]?.message?.content || 'AI分析に失敗しました',
      searchQueries: searchQueries,
      generatedAt: new Date().toISOString()
    }

    // Update company with research data
    await prisma.company.update({
      where: { id },
      data: {
        researchData: JSON.stringify(researchData),
        researchedAt: new Date(),
      },
    })

    return NextResponse.json({
      message: '企業調査が完了しました',
      research: researchData
    })

  } catch (error) {
    console.error('AI company research error:', error)
    return NextResponse.json(
      { error: 'AI企業調査中にエラーが発生しました' },
      { status: 500 }
    )
  }
}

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

    // Get company with research data
    const company = await prisma.company.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        researchData: true,
        researchedAt: true,
      }
    })

    if (!company) {
      return NextResponse.json(
        { error: '企業が見つかりません' },
        { status: 404 }
      )
    }

    let research = null
    if (company.researchData) {
      try {
        research = JSON.parse(company.researchData)
      } catch (error) {
        console.error('Failed to parse research data:', error)
      }
    }

    return NextResponse.json({
      company: {
        id: company.id,
        name: company.name,
        researchedAt: company.researchedAt,
      },
      research
    })

  } catch (error) {
    console.error('Get research data error:', error)
    return NextResponse.json(
      { error: '調査データの取得に失敗しました' },
      { status: 500 }
    )
  }
}