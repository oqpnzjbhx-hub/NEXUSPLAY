import { createHmac, timingSafeEqual } from 'node:crypto';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

function verify(raw: string, header: string, secret: string): boolean {
  const parts = Object.fromEntries(
    header.split(',').map(x => x.split('='))
  );

  const timestamp = parts.t;

  if (
    !timestamp ||
    !parts.v1 ||
    Math.abs(Date.now() / 1000 - Number(timestamp)) > 300
  ) {
    return false;
  }

  const expected = createHmac('sha256', secret)
    .update(`${timestamp}.${raw}`)
    .digest('hex');

  return parts.v1.split(' ').some((sig: string) => {
    try {
      const a = Buffer.from(sig, 'hex');
      const b = Buffer.from(expected, 'hex');

      return a.length === b.length && timingSafeEqual(a, b);
    } catch {
      return false;
    }
  });
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secret) {
    return Response.json({ error: 'Webhook not configured' }, { status: 503 });
  }

  const raw = await req.text();
  const sig = req.headers.get('stripe-signature') || '';

  if (!verify(raw, sig, secret)) {
    return Response.json({ error: 'Invalid signature' }, { status: 400 });
  }

  let event: any;

  try {
    event = JSON.parse(raw);
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  try {
    await prisma.$transaction(async tx => {
      const seen = await tx.webhookEvent.findUnique({
        where: {
          provider_eventId: {
            provider: 'stripe',
            eventId: event.id,
          },
        },
      });

      if (seen) return;

      await tx.webhookEvent.create({
        data: {
          provider: 'stripe',
          eventId: event.id,
          status: 'RECEIVED',
          payload: event as any,
        },
      });

      if (
        event.type === 'payment_intent.succeeded' ||
        event.type === 'checkout.session.completed'
      ) {
        const pi = event.data.object;
        const paymentId = pi.metadata?.paymentId;

        if (
          paymentId &&
          (event.type !== 'checkout.session.completed' ||
            pi.payment_status === 'paid')
        ) {
          const payment = await tx.payment.findUnique({
            where: { id: paymentId },
          });

          if (payment && payment.status !== 'PAID') {
            await tx.payment.update({
              where: { id: payment.id },
              data: {
                status: 'PAID',
                providerReference: pi.id,
              },
            });

            const order = await tx.order.findUnique({
              where: { id: payment.orderId },
            });

            if (
              order &&
              ['PENDING_PAYMENT', 'PAYMENT_REVIEW'].includes(order.status)
            ) {
              await tx.order.update({
                where: { id: order.id },
                data: { status: 'PAID' },
              });

              await tx.orderStatusHistory.create({
                data: {
                  orderId: order.id,
                  fromStatus: order.status,
                  toStatus: 'PAID',
                  note: 'Stripe webhook confirmed payment',
                },
              });
            }
          }
        }
      } else if (event.type === 'payment_intent.payment_failed') {
        const pi = event.data.object;
        const paymentId = pi.metadata?.paymentId;

        if (paymentId) {
          await tx.payment.updateMany({
            where: { id: paymentId, status: 'PENDING' },
            data: { status: 'FAILED' },
          });
        }
      }

      await tx.webhookEvent.update({
        where: {
          provider_eventId: {
            provider: 'stripe',
            eventId: event.id,
          },
        },
        data: { status: 'PROCESSED' },
      });
    });

    return Response.json({ received: true });
  } catch {
    return Response.json(
      { error: 'Webhook processing failed; provider may retry' },
      { status: 500 }
    );
  }
}
