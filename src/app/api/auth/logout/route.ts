import { clearSessionCookie } from '@/lib/session'; export async function POST(){const r=Response.json({ok:true});r.headers.set('Set-Cookie',clearSessionCookie());return r}
