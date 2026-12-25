import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/session';
import { errorResponse } from '@/lib/http';
import { z } from 'zod';
import { audit } from '@/lib/audit';

const schema = z.object({
  title: z.string().min(2).max(120),
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/),
  published: z.boolean(),
  sections: z.array(z.object({
    type: z.enum(['HERO', 'PRODUCT_GRID', 'TEXT', 'BANNER', 'FEATURES']),
    config: z.record(z.unknown()),
    sortOrder: z.number().int().min(0),
  })).max(50),
});

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireAdmin('cms.manage');
    const b = schema.safeParse(await req.json());

    if (!b.success) {
      return Response.json({ error: b.error.flatten() }, { status: 400 });
    }

    const exists = await prisma.page.findUnique({ where: { id: params.id } });

    if (!exists) {
      return Response.json({ error: 'Not found' }, { status: 404 });
    }

    const { sections, ...data } = b.data;

    const page = await prisma.$transaction(async tx => {
      await tx.pageSection.deleteMany({ where: { pageId: params.id } });

      return tx.page.update({
        where: { id: params.id },
        data: {
          ...data,
          sections: {
            create: sections.map(section => ({
              ...section,
              config: section.config as Prisma.InputJsonValue,
            })),
          },
        },
        include: { sections: true },
      });
    });

    await audit(admin.id, 'PAGE_UPDATE', 'Page', page.id);
    return Response.json(page);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireAdmin('cms.manage');
    const page = await prisma.page.delete({ where: { id: params.id } });

    await audit(admin.id, 'PAGE_DELETE', 'Page', page.id);
    return Response.json({ deleted: true });
  } catch (e) {
    return errorResponse(e);
  }
}
