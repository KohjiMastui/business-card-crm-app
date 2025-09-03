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

    // Validate OpenAI API key
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API not configured. Please set OPENAI_API_KEY.' },
        { status: 500 }
      )
    }

    const { proposalType } = await request.json()

    // Validate proposal type
    const validTypes = ['ai-training', 'ai-agent', 'new-business', 'ma-pmi']
    if (!proposalType || !validTypes.includes(proposalType)) {
      return NextResponse.json(
        { error: '有効な提案タイプを指定してください。(ai-training, ai-agent, new-business, ma-pmi)' },
        { status: 400 }
      )
    }

    // Get company information with research data
    const company = await prisma.company.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        industry: true,
        size: true,
        website: true,
        researchData: true,
      }
    })

    if (!company) {
      return NextResponse.json(
        { error: '企業が見つかりません' },
        { status: 404 }
      )
    }

    let researchAnalysis = ''
    if (company.researchData) {
      try {
        const research = JSON.parse(company.researchData)
        researchAnalysis = research.analysis || ''
      } catch (error) {
        console.error('Failed to parse research data:', error)
      }
    }

    // Generate proposal based on type
    const proposalPrompt = generateProposalPrompt(proposalType, company, researchAnalysis)

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "あなたはビジネスコンサルティングの専門家です。企業の調査データを基に、具体的で実行可能なコンサルティング提案書を作成してください。提案内容は詳細で、ROIや実装スケジュールも含めてください。"
        },
        {
          role: "user",
          content: proposalPrompt
        }
      ],
      max_tokens: 3000,
      temperature: 0.3,
    })

    const proposalContent = completion.choices[0]?.message?.content || 'AI提案生成に失敗しました'

    const proposalData = {
      type: proposalType,
      content: proposalContent,
      companyName: company.name,
      generatedAt: new Date().toISOString()
    }

    // Store proposal in company data (you could create a separate table for this)
    const currentProposals = company.researchData ? 
      (() => {
        try {
          const data = JSON.parse(company.researchData)
          return data.proposals || []
        } catch {
          return []
        }
      })() : []

    currentProposals.push(proposalData)

    // Update company with proposal data
    const updatedResearchData = company.researchData ? 
      (() => {
        try {
          const data = JSON.parse(company.researchData)
          data.proposals = currentProposals
          return JSON.stringify(data)
        } catch {
          return JSON.stringify({ proposals: currentProposals })
        }
      })() : JSON.stringify({ proposals: currentProposals })

    await prisma.company.update({
      where: { id },
      data: {
        researchData: updatedResearchData,
      },
    })

    return NextResponse.json({
      message: 'コンサルティング提案書を生成しました',
      proposal: proposalData
    })

  } catch (error) {
    console.error('Generate consulting proposal error:', error)
    return NextResponse.json(
      { error: 'コンサルティング提案書の生成に失敗しました' },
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

    // Get company with research data containing proposals
    const company = await prisma.company.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        researchData: true,
      }
    })

    if (!company) {
      return NextResponse.json(
        { error: '企業が見つかりません' },
        { status: 404 }
      )
    }

    let proposals = []
    if (company.researchData) {
      try {
        const research = JSON.parse(company.researchData)
        proposals = research.proposals || []
      } catch (error) {
        console.error('Failed to parse research data:', error)
      }
    }

    return NextResponse.json({
      company: {
        id: company.id,
        name: company.name,
      },
      proposals
    })

  } catch (error) {
    console.error('Get consulting proposals error:', error)
    return NextResponse.json(
      { error: 'コンサルティング提案書の取得に失敗しました' },
      { status: 500 }
    )
  }
}

function generateProposalPrompt(proposalType: string, company: any, researchAnalysis: string): string {
  const baseInfo = `
企業名: ${company.name}
業界: ${company.industry || '不明'}
規模: ${company.size || '不明'}
ウェブサイト: ${company.website || '不明'}

AI調査結果:
${researchAnalysis || '調査データなし'}
`

  const proposalTypeMap = {
    'ai-training': 'AI研修',
    'ai-agent': 'AIエージェント開発',
    'new-business': '新規事業',
    'ma-pmi': 'M&A（PMI）支援'
  }

  const proposalName = proposalTypeMap[proposalType as keyof typeof proposalTypeMap]

  switch (proposalType) {
    case 'ai-training':
      return `${baseInfo}

上記の企業情報と調査結果を基に、「AI研修サービス」の包括的なコンサルティング提案書を作成してください。

以下の形式で詳細な提案書を作成してください：

# ${company.name}様向け AI研修サービス提案書

## 📋 エグゼクティブサマリー

## 🎯 現状分析・課題認識
- 同業界のAI活用状況
- 貴社の現在のデジタル化レベル推定
- AI導入における課題・リスク

## 💡 提案内容
### 研修プログラム構成
- 経営層向けAI戦略研修
- 管理職向けAI活用マネジメント研修
- 一般社員向けAI実務研修
- 技術者向けAI開発研修

### 具体的カリキュラム
- 各研修の詳細内容
- 実習・ワークショップ内容
- 期間・回数・受講者数

## 📊 期待効果・ROI試算
- 業務効率化による削減工数
- コスト削減効果
- 売上向上効果
- 投資回収期間

## 📅 実施スケジュール
- フェーズ1: 経営層研修（1-2ヶ月）
- フェーズ2: 管理職研修（2-3ヶ月）
- フェーズ3: 全社員研修（3-6ヶ月）
- フェーズ4: フォローアップ・定着化（6ヶ月以降）

## 💰 投資金額
- 研修費用詳細
- オプションサービス
- 継続サポート費用

## 🤝 実績・成功事例
- 同業界での導入実績
- 期待される成果

## 📞 次のアクション
- 提案説明会の設定
- パイロット研修の実施提案`

    case 'ai-agent':
      return `${baseInfo}

上記の企業情報と調査結果を基に、「AIエージェント開発サービス」の包括的なコンサルティング提案書を作成してください。

以下の形式で詳細な提案書を作成してください：

# ${company.name}様向け AIエージェント開発サービス提案書

## 📋 エグゼクティブサマリー

## 🎯 現状分析・デジタル化課題
- 業界特有の業務プロセス分析
- 自動化可能な業務領域の特定
- 現在の業務効率性課題

## 🤖 提案するAIエージェント
### 顧客対応AIエージェント
- チャットボット・音声対応
- FAQ自動回答
- エスカレーション機能

### 業務自動化AIエージェント
- データ処理・分析自動化
- レポート生成自動化
- 社内業務効率化

### 営業支援AIエージェント
- リード管理・スコアリング
- 提案書自動生成
- 顧客分析・予測

## 🏗️ 開発アプローチ
- 要件定義・設計フェーズ
- プロトタイプ開発
- ユーザーテスト・改善
- 本格導入・運用

## 📊 期待効果・ROI試算
- 人件費削減効果
- 処理時間短縮効果
- 顧客満足度向上
- 売上増加効果
- 投資回収期間

## 🛠️ 技術スタック・システム構成
- 使用AI技術・モデル
- インフラ・クラウド環境
- セキュリティ対策
- 既存システム連携

## 📅 開発スケジュール
- フェーズ1: 要件定義・設計（1-2ヶ月）
- フェーズ2: プロトタイプ開発（2-3ヶ月）
- フェーズ3: 本格開発・テスト（3-4ヶ月）
- フェーズ4: 導入・運用開始（1ヶ月）

## 💰 開発・運用費用
- 初期開発費用
- システム導入費用
- 月次運用・保守費用
- 追加カスタマイズ費用

## 🤝 開発体制・サポート
- プロジェクト体制
- 開発後のサポート体制
- 継続的改善・アップデート

## 📞 次のアクション`

    case 'new-business':
      return `${baseInfo}

上記の企業情報と調査結果を基に、「新規事業開発支援サービス」の包括的なコンサルティング提案書を作成してください。

以下の形式で詳細な提案書を作成してください：

# ${company.name}様向け 新規事業開発支援サービス提案書

## 📋 エグゼクティブサマリー

## 🎯 現状分析・市場機会
- 既存事業の成長性分析
- 業界トレンド・市場機会
- 競合他社の新規事業状況
- 貴社の強み・リソース分析

## 💡 新規事業機会の提案
### デジタル事業展開
- DX関連サービス
- プラットフォーム事業
- データ活用ビジネス

### 隣接領域への展開
- バリューチェーン拡張
- 顧客接点拡大
- 地域展開・海外展開

### イノベーション創出
- 新技術活用事業
- SDGs関連事業
- サブスクリプション事業

## 🚀 事業開発アプローチ
- 市場調査・顧客ニーズ分析
- ビジネスモデル設計
- MVP（最小実行可能製品）開発
- 市場テスト・検証
- 本格事業化

## 📊 市場性・収益性分析
- 市場規模・成長性
- 競合分析・差別化要因
- 収益モデル・価格戦略
- 損益分岐点分析
- リスク要因・対策

## 💰 投資計画・資金調達
- 初期投資額
- 運営資金計画
- 資金調達手段
- 投資回収シナリオ

## 📅 事業化スケジュール
- フェーズ1: 市場調査・企画（2-3ヶ月）
- フェーズ2: ビジネスモデル検証（3-4ヶ月）
- フェーズ3: MVP開発・テスト（4-6ヶ月）
- フェーズ4: 本格事業化（6ヶ月以降）

## 🏢 推進体制・組織
- 専任チーム編成
- 外部パートナー連携
- ガバナンス体制
- KPI管理

## 🤝 支援内容・サービス
- 戦略策定支援
- 事業開発コンサルティング
- MVP開発支援
- マーケティング支援
- 資金調達支援

## 📞 次のアクション`

    case 'ma-pmi':
      return `${baseInfo}

上記の企業情報と調査結果を基に、「M&A（PMI）支援サービス」の包括的なコンサルティング提案書を作成してください。

以下の形式で詳細な提案書を作成してください：

# ${company.name}様向け M&A（PMI）支援サービス提案書

## 📋 エグゼクティブサマリー

## 🎯 現状分析・M&A戦略
- 業界再編・統合トレンド
- 貴社の成長戦略・課題
- M&Aによる成長機会
- PMI（買収後統合）の重要性

## 🔍 M&A戦略策定支援
### 買収戦略・ターゲット選定
- 戦略的買収目的の明確化
- ターゲット企業のスクリーニング
- 買収候補企業の評価・選定

### デューデリジェンス支援
- 財務DD（財務諸表分析）
- ビジネスDD（事業性評価）
- 法務DD（法的リスク評価）
- ITシステムDD（統合可能性）

## 🤝 PMI（買収後統合）支援
### 統合計画策定
- 統合方針・戦略の策定
- 統合スケジュール・マイルストーン
- リスク管理・課題解決

### 組織・人事統合
- 組織体制・ガバナンス統合
- 人事制度・評価制度統合
- 企業文化・コミュニケーション統合
- タレントリテンション戦略

### 業務・システム統合
- 業務プロセス標準化・統合
- ITシステム統合・移行
- データ統合・マスタ管理
- 内部統制・コンプライアンス統合

### シナジー創出・効果実現
- コストシナジーの実現
- 売上シナジーの創出
- KPI設定・モニタリング
- パフォーマンス管理

## 📊 期待効果・価値創造
- 市場シェア拡大効果
- コスト削減効果（重複機能統合）
- 売上増加効果（クロスセル等）
- 企業価値向上
- 投資回収期間

## 📅 PMI実行スケジュール
- Day1（統合初日）の準備
- 100日プラン（短期統合）
- 1年プラン（中期統合）
- 長期価値創造（2-3年）

## 🎯 成功要因・リスク管理
### 成功要因
- トップのリーダーシップ
- 明確なビジョン・目標設定
- コミュニケーション戦略
- 変革管理・組織開発

### リスク要因・対策
- 人材流出リスク
- 顧客離反リスク
- システム統合リスク
- 企業文化衝突リスク

## 💰 支援サービス・費用
- M&A戦略策定支援
- DD実行支援
- PMI計画策定・実行支援
- 継続的モニタリング・改善支援

## 🤝 実績・専門性
- 同業界でのM&A支援実績
- PMI成功事例
- 専門チーム・体制

## 📞 次のアクション`

    default:
      return baseInfo
  }
}