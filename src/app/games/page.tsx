
import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function Games() {
  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: { name: 'asc' },
  });

  return (
    <main className="container" style={{ padding: 30 }}>
      <h1 className="gold">الألعاب والمنتجات</h1>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))',
          gap: 16,
        }}
      >
        {products.map((p) => (
          <article className="glass" key={p.id} style={{ padding: 18 }}>
            <h3>{p.name}</h3>
            <p>{p.description}</p>
            <b>
              {(p.priceMinor / 100).toFixed(2)} {p.currency}
            </b>
            <p>
              <Link href={`/products/${p.slug}`}>عرض المنتج</Link>
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
