import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Skip middleware for public routes
  if (
    request.nextUrl.pathname.startsWith('/api/auth') ||
    request.nextUrl.pathname === '/login' ||
    request.nextUrl.pathname === '/register' ||
    request.nextUrl.pathname.startsWith('/_next') ||
    request.nextUrl.pathname.startsWith('/favicon') ||
    request.nextUrl.pathname.startsWith('/demo') ||
    request.nextUrl.pathname.startsWith('/uploads') ||
    request.nextUrl.pathname.endsWith('.svg') ||
    request.nextUrl.pathname.endsWith('.jpg') ||
    request.nextUrl.pathname.endsWith('.png')
  ) {
    return NextResponse.next()
  }

  const token = request.cookies.get('token')?.value
  console.log('Middleware check for:', request.nextUrl.pathname, 'Token:', token ? 'exists' : 'missing')

  if (!token) {
    console.log('No token, redirecting to login')
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Simple token validation for Edge runtime - just check if token exists and has valid structure
  try {
    const parts = token.split('.')
    if (parts.length !== 3) {
      console.log('Invalid token format, redirecting to login')
      return NextResponse.redirect(new URL('/login', request.url))
    }

    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    
    // Check expiration
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      console.log('Token expired, redirecting to login')
      return NextResponse.redirect(new URL('/login', request.url))
    }

    // Check basic payload structure
    if (!payload.userId || !payload.email || !payload.role) {
      console.log('Invalid token payload, redirecting to login')
      return NextResponse.redirect(new URL('/login', request.url))
    }

    console.log('Token valid, allowing access')
    return NextResponse.next()
  } catch (error) {
    console.log('Token verification failed, redirecting to login:', error)
    return NextResponse.redirect(new URL('/login', request.url))
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}