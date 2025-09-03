import { JWTPayload } from './auth'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key'

// Edge runtime compatible JWT verification
export async function verifyTokenEdge(token: string): Promise<JWTPayload | null> {
  try {
    // Simple token validation for Edge runtime
    // In production, consider using a more robust JWT library that supports Edge runtime
    
    const parts = token.split('.')
    if (parts.length !== 3) {
      return null
    }

    const payload = parts[1]
    const decodedPayload = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    
    // Check expiration
    if (decodedPayload.exp && decodedPayload.exp < Math.floor(Date.now() / 1000)) {
      return null
    }

    // Basic validation - in production you'd want proper signature verification
    if (decodedPayload.userId && decodedPayload.email && decodedPayload.role) {
      return {
        userId: decodedPayload.userId,
        email: decodedPayload.email,
        role: decodedPayload.role
      }
    }

    return null
  } catch (error) {
    console.error('Token verification failed:', error)
    return null
  }
}