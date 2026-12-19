import jwt from 'jsonwebtoken'

export type Role = 'coach' | 'client'

export type AuthUser = {
  id: string
  role: Role
  coachId?: string
}

const SECRET = process.env.JWT_SECRET ?? ''

export function signToken(user: AuthUser, ttl = '30d'): string {
  if (!SECRET) throw new Error('JWT_SECRET не задан')
  return jwt.sign({ ...user }, SECRET, { expiresIn: ttl } as jwt.SignOptions)
}

export function verifyToken(token: string): AuthUser | null {
  if (!SECRET) return null
  try {
    return jwt.verify(token, SECRET) as AuthUser
  } catch {
    return null
  }
}
