import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'

const realCompanies = [
  { name: 'トヨタ自動車', website: 'https://global.toyota' },
  { name: 'ソフトバンクグループ', website: 'https://group.softbank' },
  { name: 'NTTドコモ', website: 'https://www.nttdocomo.co.jp' },
  { name: 'KDDI', website: 'https://www.kddi.com' },
  { name: 'ソニーグループ', website: 'https://www.sony.com' },
  { name: '任天堂', website: 'https://www.nintendo.co.jp' },
  { name: 'ファーストリテイリング', website: 'https://www.fastretailing.com' },
  { name: 'キーエンス', website: 'https://www.keyence.co.jp' },
  { name: 'ダイキン工業', website: 'https://www.daikin.co.jp' },
  { name: '村田製作所', website: 'https://www.murata.com' },
  { name: 'オリンパス', website: 'https://www.olympus.co.jp' },
  { name: 'テルモ', website: 'https://www.terumo.co.jp' },
  { name: '武田薬品工業', website: 'https://www.takeda.com' },
  { name: '第一三共', website: 'https://www.daiichisankyo.co.jp' },
  { name: 'エーザイ', website: 'https://www.eisai.co.jp' },
  { name: 'サイボウズ', website: 'https://cybozu.co.jp' },
  { name: 'メルカリ', website: 'https://about.mercari.com' },
  { name: 'Sansan', website: 'https://jp.sansan.com' },
  { name: 'freee', website: 'https://corp.freee.co.jp' },
  { name: 'チームラボ', website: 'https://www.team-lab.com' },
  { name: 'ラクス', website: 'https://www.rakus.co.jp' },
  { name: 'カオナビ', website: 'https://www.kaonavi.jp' },
  { name: 'マネーフォワード', website: 'https://corp.moneyforward.com' },
  { name: 'クラウドワークス', website: 'https://crowdworks.co.jp' },
  { name: 'ココナラ', website: 'https://coconala.co.jp' }
]

const samplePositions = [
  '代表取締役社長',
  '取締役副社長',
  '専務取締役',
  '常務取締役',
  '取締役',
  '執行役員',
  '部長',
  '課長',
  '主任',
  '営業部長',
  '開発部長',
  '人事部長',
  '財務部長',
  '企画部長',
  'マーケティング部長',
  'セールスマネージャー',
  'プロダクトマネージャー',
  'エンジニアリングマネージャー',
  'デザインディレクター',
  'ビジネス開発部長',
  'カスタマーサクセス部長',
  '戦略企画室長',
  '新規事業開発部長',
  'データサイエンティスト',
  'UXデザイナー',
  'フロントエンドエンジニア',
  'バックエンドエンジニア',
  '営業企画担当',
  'マーケティングスペシャリスト',
  'コンサルタント'
]

const sampleFirstNames = [
  '太郎', '次郎', '三郎', '四郎', '五郎',
  '花子', '恵子', '美子', '和子', '良子',
  '健太', '大輔', '隆', '修', '誠',
  '由美', '智子', '直子', '京子', '雅子',
  '拓海', '翔太', '優太', '蓮', '大翔',
  '結愛', '陽葵', '凛', 'さくら', '杏',
  '陽向', '悠真', '蒼', '樹', '颯真',
  '心春', '美桜', '莉子', '咲良', '愛莉'
]

const sampleLastNames = [
  '田中', '佐藤', '鈴木', '高橋', '渡辺',
  '伊藤', '山本', '中村', '小林', '加藤',
  '吉田', '山田', '佐々木', '山口', '松本',
  '井上', '木村', '林', '斎藤', '清水',
  '竹内', '森', '橋本', '池田', '石川',
  '藤田', '前田', '岡田', '長谷川', '村上',
  '近藤', '石井', '遠藤', '青木', '坂本'
]

const sampleEmails = [
  '@company.co.jp',
  '@corp.co.jp', 
  '@ltd.co.jp',
  '@inc.co.jp',
  '@group.co.jp'
]

// 白背景デザイン（70%の割合）
const whiteBackgroundDesigns = [
  {
    id: 'clean-white',
    type: 'minimal-white',
    backgroundColor: '#ffffff',
    textColor: '#1a1a1a',
    accentColor: '#3b82f6',
    border: '#e5e5e5'
  },
  {
    id: 'modern-white',
    type: 'subtle-lines',
    backgroundColor: '#ffffff',
    textColor: '#1f2937',
    accentColor: '#059669',
    lineColor: '#f3f4f6',
    border: '#d1d5db'
  },
  {
    id: 'elegant-white',
    type: 'white-texture',
    backgroundColor: '#fefefe',
    textColor: '#374151',
    accentColor: '#7c3aed',
    textureColor: '#f9fafb',
    border: '#e5e7eb'
  },
  {
    id: 'professional-white',
    type: 'white-grid',
    backgroundColor: '#ffffff',
    textColor: '#111827',
    accentColor: '#dc2626',
    gridColor: '#f8fafc',
    border: '#d1d5db'
  },
  {
    id: 'minimalist-dots',
    type: 'white-dots',
    backgroundColor: '#ffffff',
    textColor: '#1f2937',
    accentColor: '#f59e0b',
    dotColor: '#f3f4f6'
  },
  {
    id: 'simple-accent',
    type: 'white-accent',
    backgroundColor: '#ffffff',
    textColor: '#1a202c',
    accentColor: '#2563eb',
    secondaryColor: '#f1f5f9',
    border: '#cbd5e0'
  },
  {
    id: 'light-pattern',
    type: 'white-geometric',
    backgroundColor: '#ffffff',
    textColor: '#2d3748',
    accentColor: '#8b5cf6',
    patternColor: '#faf5ff',
    border: '#e2e8f0'
  },
  {
    id: 'crisp-white',
    type: 'white-border',
    backgroundColor: '#ffffff',
    textColor: '#1a202c',
    accentColor: '#059669',
    borderColor: '#e2e8f0'
  },
  {
    id: 'soft-white',
    type: 'white-shadow',
    backgroundColor: '#ffffff',
    textColor: '#2d3748',
    accentColor: '#d97706',
    shadowColor: '#f7fafc'
  },
  {
    id: 'corporate-white',
    type: 'white-stripe',
    backgroundColor: '#ffffff',
    textColor: '#1a1a1a',
    accentColor: '#1e40af',
    stripeColor: '#f8fafc'
  },
  // 追加の白背景デザイン
  {
    id: 'pure-minimal',
    type: 'minimal-white',
    backgroundColor: '#ffffff',
    textColor: '#2d3748',
    accentColor: '#4f46e5',
    border: '#f3f4f6'
  },
  {
    id: 'clean-lines',
    type: 'subtle-lines',
    backgroundColor: '#fdfdfd',
    textColor: '#1a202c',
    accentColor: '#0891b2',
    lineColor: '#f1f5f9',
    border: '#e2e8f0'
  },
  {
    id: 'refined-white',
    type: 'white-texture',
    backgroundColor: '#ffffff',
    textColor: '#4b5563',
    accentColor: '#9333ea',
    textureColor: '#f9fafb',
    border: '#e5e7eb'
  },
  {
    id: 'business-white',
    type: 'white-grid',
    backgroundColor: '#fefefe',
    textColor: '#1f2937',
    accentColor: '#059669',
    gridColor: '#f8fafc',
    border: '#d1d5db'
  }
]

// カラー背景デザイン（30%の割合）
const coloredBackgroundDesigns = [
  {
    id: 'ocean-gradient',
    type: 'radial-gradient',
    gradient: { colors: ['#0ea5e9', '#0284c7', '#0369a1'] },
    textColor: 'white',
    accentColor: '#bae6fd',
    pattern: 'waves'
  },
  {
    id: 'forest-gradient',
    type: 'linear-gradient',
    gradient: { colors: ['#10b981', '#059669', '#047857'], direction: 'diagonal' },
    textColor: 'white',
    accentColor: '#d1fae5'
  },
  {
    id: 'sunset-gradient',
    type: 'radial-gradient',
    gradient: { colors: ['#f59e0b', '#d97706', '#b45309'] },
    textColor: 'white',
    accentColor: '#fef3c7',
    pattern: 'circles'
  },
  {
    id: 'purple-luxury',
    type: 'geometric-pattern',
    backgroundColor: '#7c3aed',
    patternColor: '#8b5cf6',
    textColor: 'white',
    accentColor: '#e9d5ff'
  },
  {
    id: 'deep-navy',
    type: 'wave-pattern',
    backgroundColor: '#1e3a8a',
    waveColor: '#3b82f6',
    textColor: 'white',
    accentColor: '#dbeafe'
  },
  {
    id: 'emerald-tech',
    type: 'circuit-pattern',
    backgroundColor: '#065f46',
    circuitColor: '#10b981',
    textColor: 'white',
    accentColor: '#a7f3d0'
  },
  {
    id: 'crimson-power',
    type: 'diagonal-stripes',
    backgroundColor: '#dc2626',
    stripeColor: '#ef4444',
    textColor: 'white',
    accentColor: '#fecaca'
  },
  {
    id: 'midnight-hex',
    type: 'hexagon-pattern',
    backgroundColor: '#0f172a',
    patternColor: '#334155',
    textColor: 'white',
    accentColor: '#94a3b8'
  },
  {
    id: 'teal-organic',
    type: 'organic-shapes',
    backgroundColor: '#0d9488',
    shapeColor: '#14b8a6',
    textColor: 'white',
    accentColor: '#ccfbf1'
  },
  {
    id: 'amber-texture',
    type: 'textured-pattern',
    backgroundColor: '#d97706',
    textureColor: '#f59e0b',
    textColor: 'white',
    accentColor: '#fef3c7'
  }
]

// デザインを選択する関数（70%白背景、30%カラー背景）
const getRandomDesign = () => {
  const isWhiteBackground = Math.random() < 0.7 // 70%の確率で白背景
  const designPool = isWhiteBackground ? whiteBackgroundDesigns : coloredBackgroundDesigns
  return designPool[Math.floor(Math.random() * designPool.length)]
}

const cardLayouts = [
  'standard', 'vertical-accent', 'corporate', 'creative', 
  'modern-split', 'executive', 'minimal-edge', 'artistic-flow',
  'professional-grid', 'dynamic-angle', 'elegant-frame', 'contemporary-badge'
]

// ランダムレイアウト選択関数
const getRandomLayout = () => {
  return cardLayouts[Math.floor(Math.random() * cardLayouts.length)]
}

function generateBusinessCardSVG(data: any, cardIndex: number): string {
  const design = getRandomDesign()  // ランダムでデザインを選択
  const layout = getRandomLayout()  // ランダムでレイアウトを選択
  
  let backgroundDef = ''
  let backgroundElements = ''
  
  // Generate complex background patterns
  switch (design.type) {
    // WHITE BACKGROUND VARIANTS
    case 'minimal-white':
      backgroundElements = `<rect width="320" height="200" fill="${design.backgroundColor}"/>`
      break

    case 'subtle-lines':
      backgroundDef = `
      <defs>
        <pattern id="lines-${cardIndex}" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M0,20 L40,20" stroke="${design.lineColor}" stroke-width="1" opacity="0.3"/>
          <path d="M20,0 L20,40" stroke="${design.lineColor}" stroke-width="1" opacity="0.3"/>
        </pattern>
      </defs>`
      backgroundElements = `
      <rect width="320" height="200" fill="${design.backgroundColor}"/>
      <rect width="320" height="200" fill="url(#lines-${cardIndex})"/>`
      break

    case 'white-texture':
      backgroundDef = `
      <defs>
        <pattern id="white-texture-${cardIndex}" x="0" y="0" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="${design.backgroundColor}"/>
          <rect x="2" y="2" width="2" height="2" fill="${design.textureColor}" opacity="0.4"/>
        </pattern>
      </defs>`
      backgroundElements = `<rect width="320" height="200" fill="url(#white-texture-${cardIndex})"/>`
      break

    case 'white-grid':
      backgroundDef = `
      <defs>
        <pattern id="grid-${cardIndex}" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill="${design.backgroundColor}"/>
          <path d="M20,0 L0,0 L0,20" stroke="${design.gridColor}" stroke-width="1" opacity="0.8"/>
        </pattern>
      </defs>`
      backgroundElements = `<rect width="320" height="200" fill="url(#grid-${cardIndex})"/>`
      break

    case 'white-dots':
      backgroundDef = `
      <defs>
        <pattern id="white-dots-${cardIndex}" x="0" y="0" width="25" height="25" patternUnits="userSpaceOnUse">
          <circle cx="12.5" cy="12.5" r="1.5" fill="${design.dotColor}" opacity="0.5"/>
        </pattern>
      </defs>`
      backgroundElements = `
      <rect width="320" height="200" fill="${design.backgroundColor}"/>
      <rect width="320" height="200" fill="url(#white-dots-${cardIndex})"/>`
      break

    case 'white-accent':
      backgroundElements = `<rect width="320" height="200" fill="${design.backgroundColor}"/>`
      break

    case 'white-geometric':
      backgroundDef = `
      <defs>
        <pattern id="white-geo-${cardIndex}" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill="${design.backgroundColor}"/>
          <polygon points="25,5 45,20 35,40 15,40 5,20" fill="${design.patternColor}" opacity="0.3"/>
        </pattern>
      </defs>`
      backgroundElements = `<rect width="320" height="200" fill="url(#white-geo-${cardIndex})"/>`
      break

    case 'white-border':
      backgroundElements = `
      <rect width="320" height="200" fill="${design.backgroundColor}"/>
      <rect x="5" y="5" width="310" height="190" fill="none" stroke="${design.borderColor}" stroke-width="1" opacity="0.6"/>`
      break

    case 'white-shadow':
      backgroundDef = `
      <defs>
        <filter id="shadow-${cardIndex}">
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="${design.shadowColor}" flood-opacity="0.2"/>
        </filter>
      </defs>`
      backgroundElements = `
      <rect width="320" height="200" fill="${design.backgroundColor}"/>
      <rect x="10" y="10" width="300" height="180" fill="${design.shadowColor}" opacity="0.1"/>`
      break

    case 'white-stripe':
      backgroundDef = `
      <defs>
        <pattern id="white-stripe-${cardIndex}" x="0" y="0" width="8" height="200" patternUnits="userSpaceOnUse">
          <rect width="4" height="200" fill="${design.backgroundColor}"/>
          <rect x="4" width="4" height="200" fill="${design.stripeColor}"/>
        </pattern>
      </defs>`
      backgroundElements = `<rect width="320" height="200" fill="url(#white-stripe-${cardIndex})"/>`
      break

    // COLORED BACKGROUND VARIANTS
    case 'radial-gradient':
      const radialId = `radial-${cardIndex}`
      backgroundDef = `
      <defs>
        <radialGradient id="${radialId}" cx="50%" cy="50%" r="70%">
          <stop offset="0%" style="stop-color:${design.gradient.colors[0]};stop-opacity:1" />
          <stop offset="50%" style="stop-color:${design.gradient.colors[1]};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${design.gradient.colors[2]};stop-opacity:1" />
        </radialGradient>
      </defs>`
      if (design.pattern === 'waves') {
        backgroundDef += `
        <pattern id="overlay-waves-${cardIndex}" x="0" y="0" width="100" height="20" patternUnits="userSpaceOnUse">
          <path d="M0,10 Q25,5 50,10 T100,10" stroke="rgba(255,255,255,0.1)" stroke-width="1" fill="none"/>
        </pattern>`
        backgroundElements = `
        <rect width="320" height="200" fill="url(#${radialId})"/>
        <rect width="320" height="200" fill="url(#overlay-waves-${cardIndex})"/>`
      } else if (design.pattern === 'circles') {
        backgroundDef += `
        <pattern id="overlay-circles-${cardIndex}" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="15" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
        </pattern>`
        backgroundElements = `
        <rect width="320" height="200" fill="url(#${radialId})"/>
        <rect width="320" height="200" fill="url(#overlay-circles-${cardIndex})"/>`
      } else {
        backgroundElements = `<rect width="320" height="200" fill="url(#${radialId})"/>`
      }
      break

    case 'linear-gradient':
      const linearId = `linear-${cardIndex}`
      const direction = design.gradient.direction === 'diagonal' ? 'x1="0%" y1="0%" x2="100%" y2="100%"' : 'x1="0%" y1="0%" x2="100%" y2="0%"'
      backgroundDef = `
      <defs>
        <linearGradient id="${linearId}" ${direction}>
          <stop offset="0%" style="stop-color:${design.gradient.colors[0]};stop-opacity:1" />
          <stop offset="50%" style="stop-color:${design.gradient.colors[1]};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${design.gradient.colors[2]};stop-opacity:1" />
        </linearGradient>
      </defs>`
      backgroundElements = `<rect width="320" height="200" fill="url(#${linearId})"/>`
      break

    case 'textured-pattern':
      backgroundDef = `
      <defs>
        <pattern id="texture-complex-${cardIndex}" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="${design.backgroundColor}"/>
          <rect x="2" y="2" width="4" height="4" fill="${design.textureColor}" opacity="0.3"/>
          <circle cx="4" cy="4" r="1" fill="${design.textureColor}" opacity="0.5"/>
        </pattern>
      </defs>`
      backgroundElements = `<rect width="320" height="200" fill="url(#texture-complex-${cardIndex})"/>`
      break
      
    case 'geometric-pattern':
      backgroundDef = `
      <defs>
        <pattern id="triangles-${cardIndex}" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <polygon points="20,5 35,30 5,30" fill="${design.patternColor}" opacity="0.15"/>
        </pattern>
      </defs>`
      backgroundElements = `
      <rect width="320" height="200" fill="${design.backgroundColor}"/>
      <rect width="320" height="200" fill="url(#triangles-${cardIndex})"/>`
      break
      
    case 'wave-pattern':
      backgroundDef = `
      <defs>
        <pattern id="waves-${cardIndex}" x="0" y="0" width="100" height="20" patternUnits="userSpaceOnUse">
          <path d="M0,10 Q25,0 50,10 T100,10" stroke="${design.waveColor}" stroke-width="2" fill="none" opacity="0.3"/>
        </pattern>
      </defs>`
      backgroundElements = `
      <rect width="320" height="200" fill="${design.backgroundColor}"/>
      <rect width="320" height="200" fill="url(#waves-${cardIndex})"/>`
      break
      
    case 'subtle-texture':
      backgroundDef = `
      <defs>
        <pattern id="texture-${cardIndex}" x="0" y="0" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="${design.backgroundColor}"/>
          <rect x="1" y="1" width="2" height="2" fill="${design.textureColor}" opacity="0.5"/>
        </pattern>
      </defs>`
      backgroundElements = `<rect width="320" height="200" fill="url(#texture-${cardIndex})"/>`
      break
      
    case 'diagonal-stripes':
      backgroundDef = `
      <defs>
        <pattern id="stripes-${cardIndex}" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="30" height="15" fill="${design.backgroundColor}"/>
          <rect width="30" height="15" y="15" fill="${design.stripeColor}" opacity="0.8"/>
        </pattern>
      </defs>`
      backgroundElements = `<rect width="320" height="200" fill="url(#stripes-${cardIndex})"/>`
      break
      
    case 'hexagon-pattern':
      backgroundDef = `
      <defs>
        <pattern id="hexagon-${cardIndex}" x="0" y="0" width="60" height="52" patternUnits="userSpaceOnUse">
          <polygon points="30,4 52,17 52,35 30,48 8,35 8,17" fill="none" stroke="${design.patternColor}" stroke-width="1" opacity="0.2"/>
        </pattern>
      </defs>`
      backgroundElements = `
      <rect width="320" height="200" fill="${design.backgroundColor}"/>
      <rect width="320" height="200" fill="url(#hexagon-${cardIndex})"/>`
      break
      
    case 'circuit-pattern':
      backgroundDef = `
      <defs>
        <pattern id="circuit-${cardIndex}" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill="${design.backgroundColor}"/>
          <path d="M10,10 L40,10 M25,10 L25,40 M10,40 L40,40" stroke="${design.circuitColor}" stroke-width="1" opacity="0.4"/>
          <circle cx="25" cy="25" r="3" fill="${design.circuitColor}" opacity="0.3"/>
        </pattern>
      </defs>`
      backgroundElements = `<rect width="320" height="200" fill="url(#circuit-${cardIndex})"/>`
      break
      
    case 'organic-shapes':
      backgroundDef = `
      <defs>
        <pattern id="organic-${cardIndex}" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
          <ellipse cx="40" cy="40" rx="20" ry="30" fill="${design.shapeColor}" opacity="0.15" transform="rotate(45 40 40)"/>
        </pattern>
      </defs>`
      backgroundElements = `
      <rect width="320" height="200" fill="${design.backgroundColor}"/>
      <rect width="320" height="200" fill="url(#organic-${cardIndex})"/>`
      break
      
    default:
      backgroundElements = `<rect width="320" height="200" fill="${design.backgroundColor || '#1e3a8a'}"/>`
  }
  
  const borderStroke = design.border ? `stroke="${design.border}" stroke-width="2" fill="none"` : ''
  
  switch (layout) {
    case 'vertical-accent':
      return generateVerticalAccentCard(data, design, backgroundDef, backgroundElements, borderStroke, cardIndex)
    case 'corporate':
      return generateCorporateCard(data, design, backgroundDef, backgroundElements, borderStroke, cardIndex)
    case 'creative':
      return generateCreativeCard(data, design, backgroundDef, backgroundElements, borderStroke, cardIndex)
    case 'modern-split':
      return generateModernSplitCard(data, design, backgroundDef, backgroundElements, borderStroke, cardIndex)
    case 'executive':
      return generateExecutiveCard(data, design, backgroundDef, backgroundElements, borderStroke, cardIndex)
    case 'minimal-edge':
      return generateMinimalEdgeCard(data, design, backgroundDef, backgroundElements, borderStroke, cardIndex)
    case 'artistic-flow':
      return generateArtisticFlowCard(data, design, backgroundDef, backgroundElements, borderStroke, cardIndex)
    case 'professional-grid':
      return generateProfessionalGridCard(data, design, backgroundDef, backgroundElements, borderStroke, cardIndex)
    case 'dynamic-angle':
      return generateDynamicAngleCard(data, design, backgroundDef, backgroundElements, borderStroke, cardIndex)
    case 'elegant-frame':
      return generateElegantFrameCard(data, design, backgroundDef, backgroundElements, borderStroke, cardIndex)
    case 'contemporary-badge':
      return generateContemporaryBadgeCard(data, design, backgroundDef, backgroundElements, borderStroke, cardIndex)
    default:
      return generateStandardCard(data, design, backgroundDef, backgroundElements, borderStroke, cardIndex)
  }
}

function generateStandardCard(data: any, design: any, backgroundDef: string, backgroundElements: string, borderStroke: string, cardIndex: number): string {
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  ${backgroundDef}
  ${backgroundElements}
  ${borderStroke ? `<rect width="320" height="200" ${borderStroke}/>` : ''}
  
  <!-- Company name -->
  <text x="25" y="35" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="14" font-weight="600" letter-spacing="0.5px">${data.companyName}</text>
  
  <!-- Person name -->
  <text x="25" y="70" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700">${data.lastName} ${data.firstName}</text>
  
  <!-- Position -->
  <text x="25" y="95" fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="12" font-weight="400">${data.position}</text>
  
  <!-- Elegant divider line -->
  <line x1="25" y1="110" x2="295" y2="110" stroke="${design.accentColor}" stroke-width="1.5" opacity="0.6"/>
  
  <!-- Contact info with modern styling -->
  <g fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="11" font-weight="400">
    <text x="25" y="135">✉ ${data.email}</text>
    <text x="25" y="155">☎ ${data.phone}</text>
    <text x="25" y="175">🌐 ${data.companyWebsite?.replace('https://', '') || 'company.com'}</text>
  </g>
  
  <!-- Demo watermark -->
  <text x="290" y="190" fill="${design.textColor}" opacity="0.15" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="8" text-anchor="end">DEMO</text>
</svg>`
}

function generateVerticalAccentCard(data: any, design: any, backgroundDef: string, backgroundElements: string, borderStroke: string, cardIndex: number): string {
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  ${backgroundDef}
  ${backgroundElements}
  ${borderStroke ? `<rect width="320" height="200" ${borderStroke}/>` : ''}
  
  <!-- Vertical accent bar with gradient -->
  <defs>
    <linearGradient id="accent-grad-${cardIndex}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:${design.accentColor};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${design.accentColor};stop-opacity:0.6" />
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="6" height="200" fill="url(#accent-grad-${cardIndex})"/>
  
  <!-- Company name -->
  <text x="25" y="35" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="600" letter-spacing="1px">${data.companyName}</text>
  
  <!-- Person name with modern typography -->
  <text x="25" y="75" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="24" font-weight="300">${data.lastName}</text>
  <text x="25" y="105" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="24" font-weight="700">${data.firstName}</text>
  
  <!-- Position with background highlight -->
  <rect x="20" y="115" width="${data.position.length * 8 + 10}" height="18" fill="${design.accentColor}" opacity="0.2" rx="9"/>
  <text x="25" y="127" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="13" font-weight="500">${data.position}</text>
  
  <!-- Contact info with icons -->
  <g fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="11" font-weight="400">
    <text x="25" y="155">✉ ${data.email}</text>
    <text x="25" y="175">☎ ${data.phone}</text>
  </g>
  
  <!-- Demo watermark -->
  <text x="290" y="190" fill="${design.textColor}" opacity="0.12" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="8" text-anchor="end">DEMO</text>
</svg>`
}


function generateCorporateCard(data: any, design: any, backgroundDef: string, backgroundElements: string, borderStroke: string, cardIndex: number): string {
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  ${backgroundDef}
  ${backgroundElements}
  ${borderStroke ? `<rect width="320" height="200" ${borderStroke}/>` : ''}
  
  <!-- Sophisticated header section -->
  <rect x="0" y="0" width="320" height="55" fill="${design.accentColor}" opacity="0.12"/>
  <rect x="0" y="50" width="320" height="2" fill="${design.accentColor}" opacity="0.8"/>
  
  <!-- Company name -->
  <text x="25" y="32" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="600" letter-spacing="0.8px">${data.companyName}</text>
  
  <!-- Person name -->
  <text x="25" y="85" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="22" font-weight="700">${data.lastName} ${data.firstName}</text>
  
  <!-- Position -->
  <text x="25" y="110" fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="14" font-weight="500">${data.position}</text>
  
  <!-- Professional contact section -->
  <rect x="20" y="130" width="280" height="50" fill="none" stroke="${design.accentColor}" stroke-width="1.5" opacity="0.4" rx="5"/>
  
  <!-- Contact labels and info -->
  <g font-family="'Inter', 'Segoe UI', Arial, sans-serif">
    <text x="30" y="148" fill="${design.accentColor}" font-size="9" font-weight="600" opacity="0.8">EMAIL</text>
    <text x="30" y="163" fill="${design.textColor}" font-size="11" font-weight="400">${data.email}</text>
    <text x="180" y="148" fill="${design.accentColor}" font-size="9" font-weight="600" opacity="0.8">PHONE</text>
    <text x="180" y="163" fill="${design.textColor}" font-size="11" font-weight="400">${data.phone}</text>
  </g>
  
  <!-- Demo watermark -->
  <text x="290" y="45" fill="${design.textColor}" opacity="0.12" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="8" text-anchor="end">DEMO</text>
</svg>`
}

function generateCreativeCard(data: any, design: any, backgroundDef: string, backgroundElements: string, borderStroke: string, cardIndex: number): string {
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  ${backgroundDef}
  ${backgroundElements}
  ${borderStroke ? `<rect width="320" height="200" ${borderStroke}/>` : ''}
  
  <!-- Artistic decorative elements -->
  <circle cx="275" cy="35" r="35" fill="${design.accentColor}" opacity="0.08"/>
  <circle cx="290" cy="165" r="20" fill="${design.accentColor}" opacity="0.12"/>
  <polygon points="20,20 24,20 22,35" fill="${design.accentColor}" opacity="0.7"/>
  
  <!-- Company name with modern accent -->
  <rect x="20" y="20" width="3" height="30" fill="${design.accentColor}" rx="1.5"/>
  <text x="35" y="37" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="15" font-weight="600" letter-spacing="0.5px">${data.companyName}</text>
  
  <!-- Stylized person name -->
  <text x="25" y="78" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="28" font-weight="200" letter-spacing="-0.5px">${data.lastName}</text>
  <text x="25" y="108" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700">${data.firstName}</text>
  
  <!-- Position with modern badge -->
  <rect x="20" y="118" width="${Math.min(data.position.length * 7 + 16, 200)}" height="16" fill="${design.accentColor}" opacity="0.2" rx="8"/>
  <text x="28" y="129" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="12" font-weight="500">${data.position}</text>
  
  <!-- Modern contact info layout -->
  <g fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="11" font-weight="400">
    <text x="25" y="160">@ ${data.email}</text>
    <text x="25" y="180">⌖ ${data.phone}</text>
  </g>
  
  <!-- Subtle demo watermark -->
  <text x="25" y="15" fill="${design.textColor}" opacity="0.08" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="8">DEMO</text>
</svg>`
}

function generateModernSplitCard(data: any, design: any, backgroundDef: string, backgroundElements: string, borderStroke: string, cardIndex: number): string {
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  ${backgroundDef}
  ${backgroundElements}
  ${borderStroke ? `<rect width="320" height="200" ${borderStroke}/>` : ''}
  
  <!-- Split design with asymmetric layout -->
  <rect x="0" y="0" width="120" height="200" fill="${design.accentColor}" opacity="0.15"/>
  <line x1="120" y1="0" x2="120" y2="200" stroke="${design.accentColor}" stroke-width="2" opacity="0.8"/>
  
  <!-- Left section - Company info -->
  <text x="15" y="30" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="12" font-weight="600" letter-spacing="0.5px">${data.companyName}</text>
  <text x="15" y="50" fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="10" font-weight="400">COMPANY</text>
  
  <!-- Right section - Personal info -->
  <text x="140" y="40" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="22" font-weight="700">${data.lastName}</text>
  <text x="140" y="65" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="18" font-weight="300">${data.firstName}</text>
  <text x="140" y="85" fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="12" font-weight="500">${data.position}</text>
  
  <!-- Contact details -->
  <g fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="10" font-weight="400">
    <text x="140" y="120">✉ ${data.email}</text>
    <text x="140" y="140">☎ ${data.phone}</text>
    <text x="140" y="160">🌐 ${data.companyWebsite?.replace('https://', '') || 'company.com'}</text>
  </g>
  
  <!-- Demo watermark -->
  <text x="290" y="190" fill="${design.textColor}" opacity="0.12" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="8" text-anchor="end">DEMO</text>
</svg>`
}

function generateExecutiveCard(data: any, design: any, backgroundDef: string, backgroundElements: string, borderStroke: string, cardIndex: number): string {
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  ${backgroundDef}
  ${backgroundElements}
  ${borderStroke ? `<rect width="320" height="200" ${borderStroke}/>` : ''}
  
  <!-- Executive header with elegant underline -->
  <text x="25" y="35" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="1.2px">${data.companyName}</text>
  <line x1="25" y1="42" x2="295" y2="42" stroke="${design.accentColor}" stroke-width="2"/>
  
  <!-- Premium name styling -->
  <text x="25" y="80" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="26" font-weight="300" letter-spacing="-0.5px">${data.lastName}</text>
  <text x="25" y="110" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="24" font-weight="700">${data.firstName}</text>
  
  <!-- Position with executive styling -->
  <rect x="20" y="120" width="${Math.min(data.position.length * 8 + 20, 280)}" height="22" fill="${design.accentColor}" opacity="0.12" rx="2"/>
  <text x="30" y="135" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="14" font-weight="600" letter-spacing="0.3px">${data.position}</text>
  
  <!-- Contact information in executive format -->
  <g font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="11" font-weight="400">
    <text x="25" y="165" fill="${design.accentColor}">E-MAIL</text>
    <text x="80" y="165" fill="${design.textColor}">${data.email}</text>
    <text x="25" y="185" fill="${design.accentColor}">PHONE</text>
    <text x="80" y="185" fill="${design.textColor}">${data.phone}</text>
  </g>
  
  <!-- Watermark -->
  <text x="290" y="190" fill="${design.textColor}" opacity="0.1" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="8" text-anchor="end">DEMO</text>
</svg>`
}

function generateMinimalEdgeCard(data: any, design: any, backgroundDef: string, backgroundElements: string, borderStroke: string, cardIndex: number): string {
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  ${backgroundDef}
  ${backgroundElements}
  ${borderStroke ? `<rect width="320" height="200" ${borderStroke}/>` : ''}
  
  <!-- Minimal edge accent -->
  <rect x="0" y="0" width="320" height="8" fill="${design.accentColor}" opacity="0.8"/>
  
  <!-- Ultra-clean company name -->
  <text x="25" y="40" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="14" font-weight="400" letter-spacing="2px">${data.companyName.toUpperCase()}</text>
  
  <!-- Minimalist name presentation -->
  <text x="25" y="80" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="28" font-weight="100">${data.lastName}</text>
  <text x="25" y="110" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="20" font-weight="600">${data.firstName}</text>
  
  <!-- Clean position -->
  <text x="25" y="135" fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="13" font-weight="300">${data.position}</text>
  
  <!-- Minimal contact info -->
  <g fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="11" font-weight="300">
    <text x="25" y="165">${data.email}</text>
    <text x="25" y="185">${data.phone}</text>
  </g>
  
  <!-- Subtle watermark -->
  <text x="295" y="195" fill="${design.textColor}" opacity="0.06" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="8" text-anchor="end">DEMO</text>
</svg>`
}

function generateArtisticFlowCard(data: any, design: any, backgroundDef: string, backgroundElements: string, borderStroke: string, cardIndex: number): string {
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  ${backgroundDef}
  ${backgroundElements}
  ${borderStroke ? `<rect width="320" height="200" ${borderStroke}/>` : ''}
  
  <!-- Flowing curved elements -->
  <path d="M0,50 Q100,30 200,50 T400,50" stroke="${design.accentColor}" stroke-width="3" fill="none" opacity="0.3"/>
  <path d="M-50,150 Q150,130 250,150 T450,150" stroke="${design.accentColor}" stroke-width="2" fill="none" opacity="0.2"/>
  
  <!-- Artistic company name placement -->
  <text x="30" y="35" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="15" font-weight="500" letter-spacing="0.8px" transform="rotate(-2 30 35)">${data.companyName}</text>
  
  <!-- Flowing name design -->
  <text x="35" y="90" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="24" font-weight="200" letter-spacing="-0.3px">${data.lastName}</text>
  <text x="40" y="120" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="0.2px">${data.firstName}</text>
  
  <!-- Position with artistic flair -->
  <text x="45" y="145" fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="13" font-weight="400" style="font-style: italic;">${data.position}</text>
  
  <!-- Contact in flowing layout -->
  <g fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="10" font-weight="400">
    <text x="220" y="120" transform="rotate(2 220 120)">${data.email}</text>
    <text x="215" y="140" transform="rotate(-1 215 140)">${data.phone}</text>
  </g>
  
  <!-- Artistic watermark -->
  <text x="280" y="180" fill="${design.textColor}" opacity="0.08" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="8" transform="rotate(5 280 180)">DEMO</text>
</svg>`
}

function generateProfessionalGridCard(data: any, design: any, backgroundDef: string, backgroundElements: string, borderStroke: string, cardIndex: number): string {
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  ${backgroundDef}
  ${backgroundElements}
  ${borderStroke ? `<rect width="320" height="200" ${borderStroke}/>` : ''}
  
  <!-- Professional grid layout -->
  <rect x="20" y="20" width="280" height="160" fill="none" stroke="${design.accentColor}" stroke-width="1" opacity="0.3"/>
  <line x1="160" y1="20" x2="160" y2="180" stroke="${design.accentColor}" stroke-width="1" opacity="0.2"/>
  <line x1="20" y1="100" x2="300" y2="100" stroke="${design.accentColor}" stroke-width="1" opacity="0.2"/>
  
  <!-- Grid-based content -->
  <text x="30" y="45" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="600">${data.companyName}</text>
  <text x="30" y="70" fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="11" font-weight="400">ORGANIZATION</text>
  
  <text x="170" y="45" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700">${data.lastName}</text>
  <text x="170" y="70" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="400">${data.firstName}</text>
  
  <text x="30" y="125" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="14" font-weight="500">${data.position}</text>
  <text x="30" y="145" fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="10" font-weight="400">POSITION</text>
  
  <g fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="10" font-weight="400">
    <text x="170" y="125">${data.email}</text>
    <text x="170" y="145">${data.phone}</text>
    <text x="170" y="165">${data.companyWebsite?.replace('https://', '') || 'company.com'}</text>
  </g>
  
  <text x="285" y="175" fill="${design.textColor}" opacity="0.1" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="8" text-anchor="end">DEMO</text>
</svg>`
}

function generateDynamicAngleCard(data: any, design: any, backgroundDef: string, backgroundElements: string, borderStroke: string, cardIndex: number): string {
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  ${backgroundDef}
  ${backgroundElements}
  ${borderStroke ? `<rect width="320" height="200" ${borderStroke}/>` : ''}
  
  <!-- Dynamic angled elements -->
  <polygon points="0,0 320,0 280,40 0,40" fill="${design.accentColor}" opacity="0.15"/>
  <polygon points="40,160 320,160 320,200 0,200" fill="${design.accentColor}" opacity="0.1"/>
  
  <!-- Angled text layout -->
  <text x="25" y="30" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="15" font-weight="600" letter-spacing="0.5px" transform="skewX(-5)">${data.companyName}</text>
  
  <text x="30" y="80" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="26" font-weight="300" transform="skewX(-2)">${data.lastName}</text>
  <text x="35" y="110" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="22" font-weight="700" transform="skewX(-2)">${data.firstName}</text>
  
  <text x="40" y="135" fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="13" font-weight="500" transform="skewX(-3)">${data.position}</text>
  
  <!-- Contact in dynamic layout -->
  <g fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="11" font-weight="400">
    <text x="180" y="80" transform="skewX(2)">${data.email}</text>
    <text x="185" y="100" transform="skewX(2)">${data.phone}</text>
  </g>
  
  <text x="275" y="185" fill="${design.textColor}" opacity="0.1" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="8" text-anchor="end" transform="skewX(-5)">DEMO</text>
</svg>`
}

function generateElegantFrameCard(data: any, design: any, backgroundDef: string, backgroundElements: string, borderStroke: string, cardIndex: number): string {
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  ${backgroundDef}
  ${backgroundElements}
  ${borderStroke ? `<rect width="320" height="200" ${borderStroke}/>` : ''}
  
  <!-- Elegant frame design -->
  <rect x="15" y="15" width="290" height="170" fill="none" stroke="${design.accentColor}" stroke-width="2" opacity="0.8"/>
  <rect x="10" y="10" width="300" height="180" fill="none" stroke="${design.accentColor}" stroke-width="1" opacity="0.4"/>
  
  <!-- Corner decorations -->
  <circle cx="25" cy="25" r="3" fill="${design.accentColor}" opacity="0.6"/>
  <circle cx="295" cy="25" r="3" fill="${design.accentColor}" opacity="0.6"/>
  <circle cx="25" cy="175" r="3" fill="${design.accentColor}" opacity="0.6"/>
  <circle cx="295" cy="175" r="3" fill="${design.accentColor}" opacity="0.6"/>
  
  <!-- Framed content -->
  <text x="160" y="45" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="600" letter-spacing="1px" text-anchor="middle">${data.companyName}</text>
  
  <text x="160" y="85" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="24" font-weight="300" text-anchor="middle">${data.lastName}</text>
  <text x="160" y="110" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700" text-anchor="middle">${data.firstName}</text>
  
  <text x="160" y="130" fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="13" font-weight="500" text-anchor="middle">${data.position}</text>
  
  <!-- Centered contact info -->
  <g fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="11" font-weight="400" text-anchor="middle">
    <text x="160" y="155">${data.email}</text>
    <text x="160" y="175">${data.phone}</text>
  </g>
  
  <text x="280" y="30" fill="${design.textColor}" opacity="0.08" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="8">DEMO</text>
</svg>`
}

function generateContemporaryBadgeCard(data: any, design: any, backgroundDef: string, backgroundElements: string, borderStroke: string, cardIndex: number): string {
  return `<svg width="320" height="200" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  ${backgroundDef}
  ${backgroundElements}
  ${borderStroke ? `<rect width="320" height="200" ${borderStroke}/>` : ''}
  
  <!-- Contemporary badge design -->
  <rect x="20" y="20" width="280" height="60" fill="${design.accentColor}" opacity="0.12" rx="30"/>
  <rect x="25" y="25" width="270" height="50" fill="none" stroke="${design.accentColor}" stroke-width="1" opacity="0.6" rx="25"/>
  
  <!-- Badge content -->
  <text x="160" y="45" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="0.8px" text-anchor="middle">${data.companyName}</text>
  <text x="160" y="62" fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="10" font-weight="400" text-anchor="middle">CERTIFIED ORGANIZATION</text>
  
  <!-- Name section -->
  <text x="30" y="110" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="24" font-weight="300">${data.lastName}</text>
  <text x="30" y="135" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700">${data.firstName}</text>
  
  <!-- Position badge -->
  <rect x="25" y="145" width="${Math.min(data.position.length * 8 + 20, 270)}" height="20" fill="${design.accentColor}" opacity="0.15" rx="10"/>
  <text x="35" y="158" fill="${design.textColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="12" font-weight="600">${data.position}</text>
  
  <!-- Contact badges -->
  <g fill="${design.accentColor}" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="11" font-weight="400">
    <rect x="200" y="100" width="90" height="15" fill="${design.accentColor}" opacity="0.08" rx="7"/>
    <text x="245" y="110" text-anchor="middle">${data.email.split('@')[0]}</text>
    <rect x="200" y="120" width="90" height="15" fill="${design.accentColor}" opacity="0.08" rx="7"/>
    <text x="245" y="130" text-anchor="middle">${data.phone}</text>
  </g>
  
  <text x="290" y="190" fill="${design.textColor}" opacity="0.1" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="8" text-anchor="end">DEMO</text>
</svg>`
}

export async function POST(request: NextRequest) {
  try {
    const generateRandomBusinessCard = (cardIndex: number) => {
      const company = realCompanies[Math.floor(Math.random() * realCompanies.length)]
      const firstName = sampleFirstNames[Math.floor(Math.random() * sampleFirstNames.length)]
      const lastName = sampleLastNames[Math.floor(Math.random() * sampleLastNames.length)]
      const position = samplePositions[Math.floor(Math.random() * samplePositions.length)]
      const emailDomain = sampleEmails[Math.floor(Math.random() * sampleEmails.length)]
      const email = `${lastName.toLowerCase()}.${firstName.toLowerCase()}${emailDomain}`
      const phone = `03-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`

      return {
        companyName: company.name,
        companyWebsite: company.website,
        firstName,
        lastName,
        position,
        email,
        phone,
        cardIndex
      }
    }

    // 複数のデモ名刺を生成 (様々なデザインパターンを確認できるよう増量)
    const numberOfCards = 20
    const generatedCards = []

    for (let i = 0; i < numberOfCards; i++) {
      const cardData = generateRandomBusinessCard(i)
      
      // まず企業を作成または取得
      let company = await prisma.company.findFirst({
        where: {
          name: cardData.companyName
        }
      })

      if (!company) {
        // 実在の企業名なので、業界も適当に設定
        const industries = ['IT・ソフトウェア', '製造業', '金融・保険', '医療・製薬', '小売・流通', 'その他']
        const randomIndustry = industries[Math.floor(Math.random() * industries.length)]
        
        company = await prisma.company.create({
          data: {
            name: cardData.companyName,
            industry: randomIndustry,
            size: '1000名以上',
            website: cardData.companyWebsite,
            phone: cardData.phone,
          }
        })
      }

      // 担当者を作成
      const contact = await prisma.contact.create({
        data: {
          firstName: cardData.firstName,
          lastName: cardData.lastName,
          position: cardData.position,
          email: cardData.email,
          phone: cardData.phone,
          companyId: company.id
        }
      })

      // 動的SVGファイルを生成
      const svgContent = generateBusinessCardSVG(cardData, i)
      const fileName = `demo-card-${Date.now()}-${i}.svg`
      const imagePath = `/uploads/${fileName}`
      
      try {
        const uploadsDir = join(process.cwd(), 'public', 'uploads')
        mkdirSync(uploadsDir, { recursive: true })
        writeFileSync(join(uploadsDir, fileName), svgContent)
      } catch (fsError) {
        console.error('File system error:', fsError)
        // ファイル作成に失敗してもデフォルト画像を使用
      }

      // 名刺を作成
      const businessCard = await prisma.businessCard.create({
        data: {
          imageUrl: imagePath,
          status: 'completed',
          confidenceScore: 0.85 + Math.random() * 0.15, // 85-100%の信頼度
          contactId: contact.id
        }
      })

      generatedCards.push({
        businessCard,
        contact: {
          ...contact,
          company
        }
      })
    }

    return NextResponse.json({
      message: `${numberOfCards}枚のデモ名刺を生成しました`,
      cards: generatedCards
    })

  } catch (error) {
    console.error('Demo business cards generation error:', error)
    return NextResponse.json(
      { error: 'デモ名刺の生成に失敗しました' },
      { status: 500 }
    )
  }
}