import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/lib/auth'

const prisma = new PrismaClient()

async function main() {
  console.log('Creating demo data...')

  // Create demo user
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      password: await hashPassword('demo123'),
      firstName: 'デモ',
      lastName: 'ユーザー',
      role: 'user',
    },
  })

  console.log('Demo user created:', demoUser.email)

  // Create demo companies
  const companies = [
    {
      name: '株式会社サンプル',
      industry: 'IT・ソフトウェア',
      size: '100-500名',
      website: 'https://sample.co.jp',
      address: '東京都渋谷区渋谷1-1-1',
      phone: '03-1234-5678',
    },
    {
      name: 'テスト株式会社',
      industry: 'マーケティング',
      size: '50-100名',
      website: 'https://test.co.jp',
      address: '東京都新宿区新宿2-2-2',
      phone: '03-9876-5432',
    },
    {
      name: 'デモ企業株式会社',
      industry: 'コンサルティング',
      size: '10-50名',
      website: 'https://demo.com',
      address: '東京都港区港3-3-3',
      phone: '03-5555-0123',
    }
  ]

  const createdCompanies = []
  for (const company of companies) {
    const existingCompany = await prisma.company.findFirst({
      where: { name: company.name }
    })
    
    const createdCompany = existingCompany || await prisma.company.create({
      data: company,
    })
    createdCompanies.push(createdCompany)
    console.log('Company created/found:', createdCompany.name)
  }

  // Create demo contacts
  const contacts = [
    {
      companyId: createdCompanies[0].id,
      firstName: '太郎',
      lastName: '田中',
      position: '営業部長',
      email: 'tanaka@sample.co.jp',
      phone: '03-1234-5678',
    },
    {
      companyId: createdCompanies[1].id,
      firstName: '花子',
      lastName: '佐藤',
      position: 'マーケティング部',
      email: 'sato@test.co.jp',
      phone: '03-9876-5432',
    },
    {
      companyId: createdCompanies[2].id,
      firstName: '次郎',
      lastName: '山田',
      position: '取締役',
      email: 'yamada@demo.com',
      phone: '090-1234-5678',
    },
    {
      companyId: createdCompanies[0].id,
      firstName: '美咲',
      lastName: '鈴木',
      position: '開発リーダー',
      email: 'suzuki@sample.co.jp',
      phone: '03-1234-5679',
    }
  ]

  const createdContacts = []
  for (const contact of contacts) {
    const existingContact = await prisma.contact.findFirst({
      where: { 
        companyId: contact.companyId,
        firstName: contact.firstName,
        lastName: contact.lastName,
      }
    })
    
    const createdContact = existingContact || await prisma.contact.create({
      data: contact,
    })
    createdContacts.push(createdContact)
    console.log('Contact created/found:', `${createdContact.lastName} ${createdContact.firstName}`)
  }

  // Create demo opportunities
  const opportunities = [
    {
      contactId: createdContacts[0].id,
      userId: demoUser.id,
      title: 'CRMシステム導入案件',
      value: 5000000,
      status: 'qualified',
      closeDate: new Date('2024-12-31'),
      notes: '来月プレゼン予定',
    },
    {
      contactId: createdContacts[1].id,
      userId: demoUser.id,
      title: 'マーケティングオートメーション',
      value: 3000000,
      status: 'proposal',
      closeDate: new Date('2024-11-30'),
      notes: '提案書提出済み',
    },
    {
      contactId: createdContacts[2].id,
      userId: demoUser.id,
      title: 'コンサルティングサービス',
      value: 2000000,
      status: 'negotiation',
      closeDate: new Date('2024-10-31'),
      notes: '価格調整中',
    }
  ]

  for (const opportunity of opportunities) {
    const createdOpportunity = await prisma.opportunity.create({
      data: opportunity,
    })
    console.log('Opportunity created:', createdOpportunity.title)
  }

  // Create demo communications
  const communications = [
    {
      contactId: createdContacts[0].id,
      userId: demoUser.id,
      type: 'meeting',
      content: '初回面談を実施。CRMシステムの導入について詳しく説明。',
      date: new Date('2024-08-25'),
      followUpDate: new Date('2024-09-10'),
    },
    {
      contactId: createdContacts[1].id,
      userId: demoUser.id,
      type: 'email',
      content: 'マーケティングオートメーションの提案書を送付。',
      date: new Date('2024-08-28'),
      followUpDate: new Date('2024-09-05'),
    },
    {
      contactId: createdContacts[2].id,
      userId: demoUser.id,
      type: 'phone',
      content: 'コンサルティング内容について電話で詳細を確認。',
      date: new Date('2024-08-29'),
    }
  ]

  for (const communication of communications) {
    const createdCommunication = await prisma.communication.create({
      data: communication,
    })
    console.log('Communication created:', createdCommunication.type)
  }

  // Create demo business cards (mock entries without actual images)
  const businessCards = [
    {
      contactId: createdContacts[0].id,
      imageUrl: '/demo/card1.svg', // Mock image path
      ocrData: JSON.stringify({
        name: '田中 太郎',
        company: '株式会社サンプル',
        position: '営業部長',
        email: 'tanaka@sample.co.jp',
        phone: '03-1234-5678',
        address: '東京都渋谷区渋谷1-1-1'
      }),
      confidenceScore: 0.92,
      status: 'completed',
      processedAt: new Date(),
    },
    {
      contactId: createdContacts[1].id,
      imageUrl: '/demo/card2.svg', // Mock image path
      ocrData: JSON.stringify({
        name: '佐藤 花子',
        company: 'テスト株式会社',
        position: 'マーケティング部',
        email: 'sato@test.co.jp',
        phone: '03-9876-5432'
      }),
      confidenceScore: 0.89,
      status: 'completed',
      processedAt: new Date(),
    },
    {
      contactId: createdContacts[2].id,
      imageUrl: '/demo/card3.svg', // Mock image path
      ocrData: JSON.stringify({
        name: '山田 次郎',
        company: 'デモ企業株式会社',
        position: '取締役',
        email: 'yamada@demo.com',
        phone: '090-1234-5678',
        website: 'https://demo.com'
      }),
      confidenceScore: 0.95,
      status: 'completed',
      processedAt: new Date(),
    },
    {
      contactId: createdContacts[3].id,
      imageUrl: '/demo/card4.svg', // Mock image path
      ocrData: JSON.stringify({
        name: '鈴木 美咲',
        company: '株式会社サンプル',
        position: '開発リーダー',
        email: 'suzuki@sample.co.jp',
        phone: '03-1234-5679'
      }),
      confidenceScore: 0.91,
      status: 'completed',
      processedAt: new Date(),
    }
  ]

  for (const card of businessCards) {
    const existingCard = await prisma.businessCard.findFirst({
      where: { 
        contactId: card.contactId,
        imageUrl: card.imageUrl
      }
    })
    
    if (!existingCard) {
      const createdCard = await prisma.businessCard.create({
        data: card,
      })
      console.log('Business card created:', createdCard.id)
    }
  }

  console.log('Demo data creation completed!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })