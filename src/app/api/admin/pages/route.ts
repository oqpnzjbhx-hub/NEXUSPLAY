import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { errorResponse } from '@/lib/http';
import { z } from 'zod';
import { audit } from '@/lib/audit';

const schema = z.object({
  title: z.string().min(2).max(120),
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/),
  published: z.boolean().default(false),
  sections: z.array(z.object({
    type: z.enum(['HERO', 'PRODUCT_GRID', 'TEXT', 'BANNER', 'FEATURES']),
    config: z.record(z.unknown()),
    sortOrder: z.number().int().min(0),
  })).max(50).default([]),
});

export async function GET() {
  try {
    await requireAdmin('cms.manage');
    return Response.json(await prisma.page.findMany({
      include: { sections: { orderBy: { sortOrder: 'asc' } } },
      orderBy: { title: 'asc' },
    }));
  } catch (e) {
    return errorResponse(e);
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin('cms.manage');
    const b = schema.safeParse(await req.json());

    if (!b.success) {
      return Response.json({ error: b.error.flatten() }, { status: 400 });
    }

    const { sections, ...page } = b.data;

    const created = await prisma.page.create({
      data: {
        ...page,
        sections: {
          create: sections.map(section => ({
            ...section,
            config: section.config as Prisma.InputJsonValue,
          })),
        },
      },
    });

    await audit(admin.id, 'PAGE_CREATE', 'Page', created.id);
    return Response.json(created, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
