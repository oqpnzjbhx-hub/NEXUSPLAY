import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { errorResponse } from '@/lib/http';
export const runtime = 'nodejs';
const MAX = 5 * 1024 * 1024;
function detect(b: Buffer): string | null {
 if (b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'image/png';
 if (b[0]===255 && b[1]===216 && b[2]===255) return 'image/jpeg';
 if (b.toString('ascii',0,4)==='RIFF' && b.toString('ascii',8,12)==='WEBP') return 'image/webp';
 if (b.subarray(0,5).toString('ascii')==='%PDF-') return 'application/pdf';
 return null;
}
export async function POST(req: Request) { try { const user=await requireUser(); const form=await req.formData(); const file=form.get('file'); const category=String(form.get('category')||'payment-proof'); if (!(file instanceof File)) return Response.json({error:'الملف مطلوب'},{status:400}); if(file.size<1||file.size>MAX) return Response.json({error:'الحد الأقصى 5 ميجابايت'},{status:400}); const bytes=Buffer.from(await file.arrayBuffer()); const mime=detect(bytes); if(!mime) return Response.json({error:'نوع الملف غير مسموح'},{status:415}); if(category!=='payment-proof' && category!=='support') return Response.json({error:'تصنيف غير مسموح'},{status:400}); const storageName=randomUUID(); const dir=path.join(process.cwd(),'storage','private'); await mkdir(dir,{recursive:true}); await writeFile(path.join(dir,storageName),bytes,{flag:'wx',mode:0o600}); const row=await prisma.secureUpload.create({data:{ownerId:user.id,storageName,originalName:file.name.replace(/[\/\\\0]/g,'_').slice(0,180),mimeType:mime,size:bytes.length,category}}); return Response.json({id:row.id,url:`/api/private-files/${row.id}`,mimeType:mime,size:bytes.length},{status:201}); } catch(e){return errorResponse(e)} }
