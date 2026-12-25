import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

const COOKIE = 'nexusplay_session';
type SessionPayload = { sub: string; exp: number };
function secret() { const value = process.env.AUTH_SECRET; if (!value || value.length < 32) throw new Error('AUTH_SECRET must be at least 32 characters'); return value; }
function sign(value: string) { return createHmac('sha256', secret()).update(value).digest('base64url'); }
export function createSession(userId: string) { const payload: SessionPayload = { sub: userId, exp: Math.floor(Date.now()/1000) + 60*60*24*7 }; const body = Buffer.from(JSON.stringify(payload)).toString('base64url'); return `${body}.${sign(body)}`; }
function verify(token?: string): SessionPayload | null { if (!token) return null; const [body, signature] = token.split('.'); if (!body || !signature) return null; const expected = Buffer.from(sign(body)); const received = Buffer.from(signature); if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null; try { const payload = JSON.parse(Buffer.from(body,'base64url').toString()) as SessionPayload; if (!payload.sub || payload.exp < Date.now()/1000) return null; return payload; } catch { return null; } }
export async function currentUser() { const token = cookies().get(COOKIE)?.value; const payload = verify(token); if (!payload) return null; return prisma.user.findUnique({ where: { id: payload.sub }, include: { roles: { include: { role: true } } } }); }
export async function requireUser() { const user = await currentUser(); if (!user) throw new Error('UNAUTHORIZED'); return user; }
export async function requireAdmin(permission = 'ALL') { const user = await requireUser(); const granted = user.roles.flatMap(r => r.role.permissions); if (!granted.includes('ALL') && !granted.includes(permission)) throw new Error('FORBIDDEN'); return user; }
export function sessionCookie(value: string) { return `${COOKIE}=${value}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${60*60*24*7}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`; }
export function clearSessionCookie() { return `${COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`; }
