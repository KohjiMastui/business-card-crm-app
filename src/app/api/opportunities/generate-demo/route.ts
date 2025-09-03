import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const demoOpportunityTemplates = [
  {
    title: 'CRMシステム導入プロジェクト',
    value: 5000000,
    status: 'proposal',
    daysFromNow: 30,
    notes: '既存の顧客管理システムからの移行を検討。約200名のユーザーが利用予定。',
    proposalTemplate: {
      title: 'CRMシステム導入ご提案書',
      content: `# CRMシステム導入ご提案

## プロジェクト概要
貴社の既存顧客管理システムからの移行により、営業効率の向上と顧客満足度の改善を実現いたします。

## 提案内容
- **対象ユーザー数**: 200名
- **導入期間**: 3ヶ月
- **主要機能**: 顧客管理、案件管理、レポーティング、モバイル対応

## 導入効果
- 営業効率 30% 向上
- データ統合による意思決定の迅速化
- 顧客対応品質の標準化

## 費用
- 初期導入費用: ¥3,000,000
- ライセンス費用: ¥2,000,000（年間）

## スケジュール
1. 要件定義・設計: 1ヶ月
2. 開発・カスタマイズ: 1.5ヶ月
3. テスト・導入: 0.5ヶ月

## 次のステップ
ご検討いただき、詳細な要件についてお打ち合わせさせていただければと存じます。`
    }
  },
  {
    title: 'AI チャットボット開発',
    value: 3000000,
    status: 'negotiation',
    daysFromNow: 45,
    notes: '24時間カスタマーサポート対応のためのAIチャットボット導入を検討中。',
    proposalTemplate: {
      title: 'AIチャットボット開発ご提案書',
      content: `# AIチャットボット開発ご提案

## プロジェクト背景
24時間365日のカスタマーサポート体制構築により、顧客満足度向上とサポートコスト削減を実現します。

## 技術仕様
- **AI エンジン**: GPT-4 ベース
- **対応言語**: 日本語・英語
- **連携システム**: 既存CRM、FAQ データベース
- **プラットフォーム**: Web、LINE、Slack

## 機能
- 自然言語での問い合わせ対応
- よくある質問の自動回答
- 複雑な問題のエスカレーション
- 対応履歴の記録・分析

## 導入効果
- サポート対応工数 50% 削減
- 初回解決率 80% 向上
- 顧客満足度スコア向上

## 投資対効果
年間コスト削減効果: ¥5,000,000
投資回収期間: 8ヶ月

## 開発期間
約2ヶ月での開発・導入を予定しております。`
    }
  },
  {
    title: 'Webアプリケーション刷新',
    value: 8000000,
    status: 'qualified',
    daysFromNow: 60,
    notes: 'レガシーシステムのモダナイゼーション。React + Node.jsでの構築を希望。',
    proposalTemplate: {
      title: 'Webアプリケーション刷新ご提案書',
      content: `# Webアプリケーション刷新ご提案

## モダナイゼーションの必要性
現行のレガシーシステムから最新技術スタックへの移行により、保守性・拡張性・パフォーマンスを大幅に改善いたします。

## 技術スタック
- **フロントエンド**: React 18 + TypeScript
- **バックエンド**: Node.js + Express + TypeScript  
- **データベース**: PostgreSQL
- **インフラ**: AWS（ECS, RDS, CloudFront）

## 移行アプローチ
段階的な移行により、業務継続性を担保しながらリスクを最小化します。

### フェーズ1: 基盤構築（2ヶ月）
- 新アーキテクチャの設計・構築
- 認証・認可機能の実装

### フェーズ2: 機能移行（3ヶ月）
- 既存機能の順次移行
- データマイグレーション

### フェーズ3: 最適化（1ヶ月）
- パフォーマンス調整
- セキュリティ強化

## 期待効果
- 処理速度 3倍向上
- 開発効率 2倍向上
- 運用コスト 40% 削減`
    }
  },
  {
    title: 'データ分析基盤構築',
    value: 12000000,
    status: 'proposal',
    daysFromNow: 90,
    notes: 'BigQueryを使用した大規模データ分析基盤の構築。リアルタイム分析が要件。',
    proposalTemplate: {
      title: 'データ分析基盤構築ご提案書',
      content: `# データ分析基盤構築ご提案

## プロジェクト概要
Google Cloud Platform（BigQuery）を活用した、スケーラブルなデータ分析基盤を構築いたします。

## アーキテクチャ
- **データレイク**: Google Cloud Storage
- **データウェアハウス**: BigQuery
- **ETLパイプライン**: Dataflow + Apache Beam
- **リアルタイム処理**: Pub/Sub + Dataflow
- **可視化**: Looker Studio + Tableau

## 主要機能
### データ統合
- 各種システムからのデータ収集
- リアルタイム・バッチ処理の両対応
- データ品質管理

### 分析機能
- アドホック分析環境
- 定型レポート自動生成
- 機械学習モデルとの連携

## 導入メリット
- 意思決定の高速化
- データドリブン経営の実現
- 予測分析によるビジネス最適化

## セキュリティ
- データ暗号化（保存時・転送時）
- アクセス制御・監査ログ
- GDPR・個人情報保護法対応

## 投資対効果
- 分析業務効率 70% 向上
- ビジネス機会損失 50% 削減
- ROI: 200%（3年間）`
    }
  },
  {
    title: 'モバイルアプリ開発',
    value: 4500000,
    status: 'lead',
    daysFromNow: 120,
    notes: 'iOS/Android対応のネイティブアプリ開発。社内業務効率化が目的。',
    proposalTemplate: {
      title: 'モバイルアプリ開発ご提案書',
      content: `# モバイルアプリ開発ご提案

## アプリ概要
社内業務効率化を目的とした、iOS/Android対応のネイティブモバイルアプリケーションを開発いたします。

## 技術仕様
- **iOS**: Swift + SwiftUI
- **Android**: Kotlin + Jetpack Compose
- **バックエンド**: Firebase / AWS
- **認証**: SSO（Single Sign-On）対応

## 主要機能
### 業務管理
- タスク管理・進捗追跡
- スケジュール管理
- 承認ワークフロー

### コミュニケーション
- 社内チャット
- ファイル共有
- 通知機能

### レポーティング
- 業務報告書作成
- 写真・位置情報連携
- オフライン対応

## 開発体制
- プロジェクトマネージャー: 1名
- iOSエンジニア: 2名
- Androidエンジニア: 2名
- バックエンドエンジニア: 1名
- デザイナー: 1名

## 開発スケジュール
1. 要件定義・設計: 1ヶ月
2. 開発フェーズ1: 2ヶ月
3. 開発フェーズ2: 1ヶ月
4. テスト・リリース: 0.5ヶ月

## 期待効果
- 業務処理時間 30% 短縮
- 情報共有効率 50% 向上
- ペーパーレス化推進`
    }
  },
  {
    title: 'クラウドマイグレーション',
    value: 6000000,
    status: 'negotiation',
    daysFromNow: 40,
    notes: 'オンプレミスからAWSへの移行プロジェクト。セキュリティ要件が厳格。',
    proposalTemplate: {
      title: 'クラウドマイグレーションご提案書',
      content: `# AWSクラウドマイグレーションご提案

## 移行戦略
貴社のオンプレミス環境からAWSクラウドへの安全かつ効率的な移行を実現いたします。

## AWS アーキテクチャ設計
- **コンピューティング**: EC2, ECS, Lambda
- **ストレージ**: S3, EBS, EFS
- **データベース**: RDS, DynamoDB
- **ネットワーク**: VPC, CloudFront, Route 53
- **セキュリティ**: IAM, WAF, GuardDuty

## セキュリティ対策
### 多層防御
- ネットワークレベル（NACL, Security Groups）
- アプリケーションレベル（WAF）
- データ暗号化（KMS）

### コンプライアンス
- SOC 2 Type 2
- ISO 27001
- 個人情報保護法対応

## 移行フェーズ
### Phase 1: 環境構築（1ヶ月）
- AWSアカウント設定
- ネットワーク・セキュリティ構築

### Phase 2: データ移行（2ヶ月）  
- データベース移行
- ファイルシステム移行

### Phase 3: アプリケーション移行（1.5ヶ月）
- アプリケーション移行
- 動作確認・性能調整

### Phase 4: 本格稼働（0.5ヶ月）
- DNS切り替え
- 運用開始

## コスト削減効果
- インフラコスト 40% 削減
- 運用工数 60% 削減
- 年間総コスト削減額: ¥8,000,000`
    }
  },
  {
    title: 'ECサイトリニューアル',
    value: 7500000,
    status: 'proposal',
    daysFromNow: 75,
    notes: 'Shopify Plusを活用したECサイトの全面リニューアル。年商50億の実績。',
    proposalTemplate: {
      title: 'ECサイトリニューアルご提案書',
      content: `# ECサイトリニューアルご提案

## リニューアル目的
年商50億円規模に対応する、スケーラブルで高性能なECサイトの構築をご提案いたします。

## Shopify Plus 採用メリット
- エンタープライズ級のスケーラビリティ
- 豊富な決済オプション
- 多言語・多通貨対応
- 強力なAPI・拡張性

## リニューアル内容
### UX/UI 改善
- レスポンシブデザイン
- 高速表示（PageSpeed 90+）
- 直感的なナビゲーション
- モバイルファースト設計

### 機能拡充
- 高度な検索・フィルタリング
- レコメンデーション機能
- 会員制度・ポイント管理
- 在庫管理・物流連携

### システム連携
- 既存基幹システム連携
- CRM統合
- MAツール連携
- 分析ツール統合

## パフォーマンス目標
- サイト表示速度: 50% 向上
- コンバージョン率: 25% 向上
- 離脱率: 30% 削減

## 開発スケジュール
1. 要件定義・設計: 1.5ヶ月
2. デザイン制作: 1ヶ月
3. 開発・実装: 3ヶ月
4. テスト・調整: 1ヶ月
5. 移行・リリース: 0.5ヶ月

## ROI予測
- 売上向上: 年間¥500,000,000
- 運用コスト削減: 年間¥20,000,000
- 投資回収期間: 6ヶ月`
    }
  },
  {
    title: 'マーケティングオートメーション導入',
    value: 2000000,
    status: 'qualified',
    daysFromNow: 35,
    notes: 'HubSpotを活用したMAツール導入。リード育成の自動化が目的。',
    proposalTemplate: {
      title: 'マーケティングオートメーション導入ご提案書',
      content: `# HubSpot マーケティングオートメーション導入ご提案

## 導入目的
リード育成プロセスの自動化により、マーケティング効率の向上と売上拡大を実現します。

## HubSpot 機能活用
### リードマネジメント
- リード獲得・スコアリング
- セグメンテーション
- ナーチャリング自動化

### コンテンツマーケティング
- ランディングページ作成
- フォーム・CTA管理
- A/Bテスト機能

### 分析・レポート
- ROI分析
- アトリビューション分析
- カスタムダッシュボード

## 導入プロセス
### Phase 1: 環境構築（2週間）
- HubSpot設定
- 既存システム連携

### Phase 2: コンテンツ移行（3週間）
- 既存リードデータ移行
- コンテンツ・テンプレート作成

### Phase 3: 自動化設計（2週間）
- ワークフロー設計・構築
- スコアリング設定

### Phase 4: 運用開始（1週間）
- テスト実施
- 本格運用開始

## 期待効果
- リード育成効率 3倍向上
- セールス連携 50% 改善
- マーケティングROI 200% 向上

## 運用サポート
- 導入後3ヶ月間のサポート
- 運用トレーニング提供
- 定期レビュー・改善提案`
    }
  },
  {
    title: 'セキュリティ監査・強化',
    value: 1500000,
    status: 'closed-won',
    daysFromNow: -10,
    notes: '情報セキュリティ監査および脆弱性対策の実施。ISO27001対応。',
    proposalTemplate: {
      title: 'セキュリティ監査・強化ご提案書',
      content: `# セキュリティ監査・強化ご提案

## 監査・強化の背景
昨今のサイバー攻撃の高度化に対応し、貴社の情報資産を包括的に保護いたします。

## 監査項目
### インフラセキュリティ
- ネットワーク構成診断
- サーバーセキュリティ評価
- クラウドセキュリティ検証

### アプリケーションセキュリティ
- 脆弱性診断（OWASP Top 10）
- 認証・認可機能評価
- データ保護状況確認

### 組織的セキュリティ
- セキュリティポリシー評価
- 従業員教育状況確認
- インシデント対応体制評価

## ISO27001 対応
- 情報セキュリティマネジメントシステム構築支援
- リスクアセスメント実施
- 文書体系整備
- 内部監査員育成

## セキュリティ強化施策
### 技術的対策
- 多要素認証導入
- エンドポイント保護強化
- ログ監視・分析システム構築

### 運用的対策
- セキュリティインシデント対応手順整備
- 定期的セキュリティ教育
- 継続的脆弱性管理

## 成果物
- セキュリティ監査報告書
- 脆弱性対応計画書
- ISO27001 準拠文書一式
- セキュリティ強化実装完了報告書

完了済み - ¥1,500,000で実施いたしました。`
    }
  },
  {
    title: 'DXコンサルティング',
    value: 10000000,
    status: 'lead',
    daysFromNow: 180,
    notes: '全社的なデジタル変革プロジェクト。業務プロセスの見直しから実装まで。',
    proposalTemplate: {
      title: 'DXコンサルティングご提案書',
      content: `# デジタルトランスフォーメーション（DX）コンサルティングご提案

## DX推進の必要性
デジタル技術を活用した業務プロセス改革により、競争力強化と持続的成長を実現いたします。

## コンサルティング内容
### 現状分析・課題整理
- 業務プロセス可視化
- デジタル成熟度評価
- 競合・市場分析

### DX戦略策定
- デジタル化ロードマップ作成
- 優先度・投資計画策定
- KPI設定・効果測定計画

### 実装支援
- システム選定・導入支援
- 業務プロセス再設計
- 従業員トレーニング・チェンジマネジメント

## 対象領域
### 営業・マーケティング
- CRM・MA導入
- データドリブン営業
- デジタルマーケティング

### 業務効率化
- RPA導入
- ペーパーレス化
- クラウドシステム移行

### データ活用
- データ統合基盤構築
- BI・分析環境整備
- AI・機械学習活用

## プロジェクト体制
- プロジェクトリーダー: 1名
- シニアコンサルタント: 2名
- 業務コンサルタント: 2名
- テクニカルコンサルタント: 2名

## 期間・フェーズ
### Phase 1: 現状分析（2ヶ月）
### Phase 2: 戦略策定（2ヶ月）
### Phase 3: 実装計画（1ヶ月）
### Phase 4: 実装支援（7ヶ月）

## 期待効果
- 業務効率 40% 向上
- コスト削減 年間¥50,000,000
- 新規ビジネス創出
- 競争優位性確立

## 長期パートナーシップ
DX推進は継続的な取り組みです。実装後も定期的な見直し・改善をサポートいたします。`
    }
  }
]

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Simple token validation for getting user ID
    const parts = token.split('.')
    if (parts.length !== 3) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    const userId = payload.userId

    // Get all contacts to assign opportunities to
    const contacts = await prisma.contact.findMany({
      include: {
        company: true
      }
    })

    if (contacts.length === 0) {
      return NextResponse.json(
        { error: '担当者が登録されていません。先に企業と担当者を追加してください。' },
        { status: 400 }
      )
    }

    const createdOpportunities = []

    for (let i = 0; i < Math.min(demoOpportunityTemplates.length, contacts.length); i++) {
      const template = demoOpportunityTemplates[i]
      const contact = contacts[i % contacts.length]

      // Calculate close date
      let closeDate = null
      if (template.daysFromNow !== null) {
        const date = new Date()
        date.setDate(date.getDate() + template.daysFromNow)
        closeDate = date
      }

      // For closed-won opportunities, set wonValue and related fields
      const opportunityData: any = {
        contactId: contact.id,
        userId,
        title: template.title,
        value: template.value,
        status: template.status,
        closeDate,
        notes: template.notes,
      }

      // Add won deal details for closed-won opportunities
      if (template.status === 'closed-won') {
        // Generate realistic won value (90-110% of estimated value, minimum 1M yen)
        const wonValue = Math.max(
          Math.round(template.value * (0.9 + Math.random() * 0.2)), 
          1000000
        )
        
        const revenueTypes = ['one-time', 'monthly', 'annual']
        const revenueType = revenueTypes[Math.floor(Math.random() * revenueTypes.length)]
        
        let contractDuration = null
        let startDate = null
        let endDate = null
        
        if (revenueType !== 'one-time') {
          contractDuration = revenueType === 'monthly' ? 12 + Math.floor(Math.random() * 24) : 1 + Math.floor(Math.random() * 3) // 12-36 months for monthly, 1-3 years for annual
          startDate = new Date()
          startDate.setMonth(startDate.getMonth() - Math.floor(Math.random() * 3)) // Started 0-3 months ago
          
          endDate = new Date(startDate)
          endDate.setMonth(endDate.getMonth() + contractDuration)
        } else {
          startDate = new Date()
          startDate.setMonth(startDate.getMonth() - Math.floor(Math.random() * 2)) // Completed 0-2 months ago
        }
        
        opportunityData.wonValue = wonValue
        opportunityData.revenueType = revenueType
        opportunityData.contractDuration = contractDuration
        opportunityData.startDate = startDate
        opportunityData.endDate = endDate
        opportunityData.wonAt = startDate
      }

      const opportunity = await prisma.opportunity.create({
        data: opportunityData,
        include: {
          contact: {
            include: {
              company: true
            }
          },
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      })

      // Create proposal if template has proposalTemplate
      if (template.proposalTemplate) {
        await prisma.proposal.create({
          data: {
            opportunityId: opportunity.id,
            title: template.proposalTemplate.title,
            content: template.proposalTemplate.content,
            status: template.status === 'closed-won' ? 'accepted' : 'draft'
          }
        })
      }

      createdOpportunities.push(opportunity)
    }

    return NextResponse.json({
      message: `${createdOpportunities.length}件のデモ商談を作成しました`,
      opportunities: createdOpportunities
    })

  } catch (error) {
    console.error('Demo opportunities generation error:', error)
    return NextResponse.json(
      { error: 'デモ商談の生成に失敗しました' },
      { status: 500 }
    )
  }
}