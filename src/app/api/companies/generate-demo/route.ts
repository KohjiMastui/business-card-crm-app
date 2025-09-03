import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const demoCompanies = [
  {
    name: 'サイボウズ株式会社',
    industry: 'IT・ソフトウェア',
    size: '501-1000名',
    website: 'https://cybozu.co.jp',
    phone: '03-4306-0808',
    address: '東京都中央区日本橋2-7-1 東京日本橋タワー',
    description: 'チームワークあふれる社会を創る。グループウェアのパイオニア。'
  },
  {
    name: '株式会社メルカリ',
    industry: 'IT・ソフトウェア',
    size: '1000名以上',
    website: 'https://about.mercari.com',
    phone: '03-6804-6907',
    address: '東京都港区六本木6-10-1 六本木ヒルズ森タワー',
    description: 'フリマアプリ「メルカリ」を運営。新たな価値を生みだす世界的なマーケットプレイスカンパニー。'
  },
  {
    name: 'Sansan株式会社',
    industry: 'IT・ソフトウェア',
    size: '501-1000名',
    website: 'https://jp.sansan.com',
    phone: '03-6758-0033',
    address: '東京都渋谷区神宮前5-52-2 青山オーバルビル',
    description: '名刺管理サービス「Sansan」「Eight」を展開するDXソリューション企業。'
  },
  {
    name: '株式会社freee',
    industry: 'IT・ソフトウェア',
    size: '501-1000名',
    website: 'https://corp.freee.co.jp',
    phone: '03-6632-2915',
    address: '東京都品川区西五反田2-8-1 五反田ファーストビル',
    description: 'スモールビジネスを、世界の主役に。クラウド会計ソフトを提供。'
  },
  {
    name: 'チームラボ株式会社',
    industry: 'IT・ソフトウェア',
    size: '501-1000名',
    website: 'https://www.team-lab.com',
    phone: '03-6240-1253',
    address: '東京都千代田区神田小川町2-12 小川町進興ビル',
    description: 'アート・サイエンス・テクノロジー・クリエイティブの境界を越える集団。'
  },
  {
    name: '株式会社ラクス',
    industry: 'IT・ソフトウェア',
    size: '501-1000名',
    website: 'https://www.rakus.co.jp',
    phone: '03-6675-3623',
    address: '東京都渋谷区千駄ヶ谷5-27-5 リンクスクエア新宿',
    description: 'IT×働くをもっと楽に。クラウドサービスで企業の働き方を変革。'
  },
  {
    name: '株式会社カオナビ',
    industry: 'IT・ソフトウェア',
    size: '201-500名',
    website: 'https://www.kaonavi.jp',
    phone: '03-6256-9033',
    address: '東京都港区六本木3-2-1 住友不動産六本木グランドタワー',
    description: 'タレントマネジメントシステム「カオナビ」で人材データを見える化。'
  },
  {
    name: '株式会社マネーフォワード',
    industry: 'IT・ソフトウェア',
    size: '1000名以上',
    website: 'https://corp.moneyforward.com',
    phone: '03-6453-9160',
    address: '東京都港区芝浦3-1-21 msb Tamachi 田町ステーションタワーS',
    description: 'お金を前へ。人生をもっと前へ。個人・法人向け金融系SaaSを提供。'
  }
]

export async function POST(request: NextRequest) {
  try {
    const createdCompanies = []

    for (const companyData of demoCompanies) {
      // Check if company already exists
      const existingCompany = await prisma.company.findFirst({
        where: {
          name: companyData.name
        }
      })

      if (!existingCompany) {
        const company = await prisma.company.create({
          data: companyData,
          include: {
            _count: {
              select: {
                contacts: true
              }
            }
          }
        })
        createdCompanies.push(company)
      }
    }

    return NextResponse.json({
      message: `${createdCompanies.length}社のデモ企業を作成しました`,
      companies: createdCompanies
    })

  } catch (error) {
    console.error('Demo companies generation error:', error)
    return NextResponse.json(
      { error: 'デモ企業の生成に失敗しました' },
      { status: 500 }
    )
  }
}