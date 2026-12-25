
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const methods = await prisma.paymentMethod.findMany({
    where: { enabled: true },
    select: {
      id: true,
      name: true,
      kind: true,
      instructions: true,
      currency: true,
      feeMinor: true,
    },
  });

  return Response.json({ methods });
}
