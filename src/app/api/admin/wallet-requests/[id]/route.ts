import { z } from 'zod';
import { WalletTxType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { audit } from '@/lib/audit';
import { errorResponse } from '@/lib/http';

const schema = z.object({
  decision: z.enum(['APPROVE', 'REJECT']),
  note: z.string().max(500).optional(),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAdmin('wallet.manage');
    const b = schema.safeParse(await req.json());

    if (!b.success) {
      return Response.json({ error: b.error.flatten() }, { status: 400 });
    }

    const out = await prisma.$transaction(async tx => {
      const r = await tx.walletRequest.findUnique({
        where: { id: params.id },
      });

      if (!r || r.status !== 'PENDING') {
        throw new Error('REQUEST_UNAVAILABLE');
      }

      const wallet = await tx.wallet.findUnique({
        where: { userId: r.userId },
      });

      if (!wallet) throw new Error('WALLET_NOT_FOUND');

      if (b.data.decision === 'APPROVE') {
        let transactionType: WalletTxType;

        if (r.type === 'WITHDRAWAL') {
          transactionType = WalletTxType.WITHDRAWAL;

          const debit = await tx.wallet.updateMany({
            where: {
              id: wallet.id,
              balanceMinor: { gte: r.amountMinor },
            },
            data: {
              balanceMinor: { decrement: r.amountMinor },
            },
          });

          if (debit.count !== 1) {
            throw new Error('INSUFFICIENT_BALANCE');
          }
        } else if (r.type === 'DEPOSIT') {
          transactionType = WalletTxType.DEPOSIT;

          await tx.wallet.update({
            where: { id: wallet.id },
            data: {
              balanceMinor: { increment: r.amountMinor },
            },
          });
        } else {
          throw new Error('INVALID_WALLET_REQUEST_TYPE');
        }

        await tx.walletTransaction.create({
          data: {
            walletId: wallet.id,
            type: transactionType,
            amountMinor: r.amountMinor,
            currency: r.currency,
            reference: r.id,
            idempotencyKey: `wallet-request-${r.id}`,
            description:
              b.data.note || `Approved ${r.type.toLowerCase()} request`,
          },
        });
      }

      return tx.walletRequest.update({
        where: { id: r.id },
        data: {
          status: b.data.decision === 'APPROVE' ? 'APPROVED' : 'REJECTED',
          reviewerId: admin.id,
          reviewedAt: new Date(),
          note: b.data.note || r.note,
        },
      });
    });

    await audit(
      admin.id,
      `WALLET_REQUEST_${b.data.decision}`,
      'WalletRequest',
      out.id
    );

    return Response.json(out);
  } catch (e) {
    const m = e instanceof Error ? e.message : '';

    if (m === 'REQUEST_UNAVAILABLE') {
      return Response.json(
        { error: 'الطلب غير متاح أو تمت مراجعته' },
        { status: 409 }
      );
    }

    if (m === 'INSUFFICIENT_BALANCE') {
      return Response.json(
        { error: 'الرصيد لم يعد كافيًا' },
        { status: 409 }
      );
    }

    return errorResponse(e);
  }
}
