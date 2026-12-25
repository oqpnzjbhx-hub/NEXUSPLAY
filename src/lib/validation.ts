import { z } from 'zod';
export const idSchema = z.string().cuid();
export const moneySchema = z.number().finite().nonnegative().max(1_000_000_000);
export const productInput = z.object({ name:z.string().trim().min(2).max(160), slug:z.string().trim().min(2).max(180).regex(/^[a-z0-9-]+$/), description:z.string().max(10000).default(''), price:moneySchema, currency:z.string().length(3).default('EUR'), active:z.boolean().default(true) });
export const orderCreateInput = z.object({ items:z.array(z.object({ productId:idSchema, quantity:z.number().int().min(1).max(99) })).min(1).max(50), couponCode:z.string().max(64).optional() });
export const proofInput = z.object({ paymentId:idSchema, transactionReference:z.string().trim().min(3).max(160), amount:moneySchema, senderName:z.string().trim().min(2).max(120), fileUrl:z.string().min(1).max(500).regex(/^\/api\/private-files\/[a-z0-9]+$/i) });
