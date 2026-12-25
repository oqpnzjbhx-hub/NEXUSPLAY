import { prisma } from '@/lib/prisma'; import { productInput } from '@/lib/validation';
export async function PATCH(req:Request,{params}:{params:{id:string}}){const data=productInput.partial().safeParse(await req.json());if(!data.success)return Response.json({error:data.error.flatten()},{status:400});const product=await prisma.product.update({where:{id:params.id},data:data.data});return Response.json(product);}
export async function DELETE(_:Request,{params}:{params:{id:string}}){await prisma.product.update({where:{id:params.id},data:{active:false}});return Response.json({ok:true});}
