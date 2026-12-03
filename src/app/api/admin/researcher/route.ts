import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, saveDb } from "@/lib/store";

const bodySchema=z.object({slug:z.string().min(1),featured:z.boolean()}).strict();

export async function POST(request:Request){
  const secret=request.headers.get("x-admin-secret");
  if(!process.env.ADMIN_SECRET||secret!==process.env.ADMIN_SECRET){
    return NextResponse.json({error:"Forbidden"},{status:403});
  }
  let body:z.infer<typeof bodySchema>;
  try{body=bodySchema.parse(await request.json());}catch{return NextResponse.json({error:"Invalid admin request."},{status:400});}
  const db=await getDb();
  const profile=db.profiles.find((item)=>item.slug===body.slug);
  if(!profile)return NextResponse.json({error:"Profile not found."},{status:404});
  profile.isBuildemicsResearcher=body.featured;
  profile.updatedAt=new Date().toISOString();
  await saveDb(db);
  return NextResponse.json({ok:true,slug:profile.slug,isBuildemicsResearcher:profile.isBuildemicsResearcher});
}
