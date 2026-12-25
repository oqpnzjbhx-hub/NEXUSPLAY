import { prisma } from '@/lib/prisma'; import { requireAdmin } from '@/lib/session'; import { errorResponse } from '@/lib/http';
export async function GET(){try{await requireAdmin('wallet.manage');const rows=await prisma.walletRequest.findMany({orderBy:{createdAt:'desc'},take:200});return Response.json(rows)}catch(e){return errorResponse(e)}}
