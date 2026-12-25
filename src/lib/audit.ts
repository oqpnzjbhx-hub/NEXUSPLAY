import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
export async function audit(actorId:string, action:string, entityType:string, entityId:string, metadata?:unknown) { return prisma.auditLog.create({data:{actorId,action,entityType,entityId,metadata: metadata === undefined ? undefined : metadata as Prisma.InputJsonValue}}); }
