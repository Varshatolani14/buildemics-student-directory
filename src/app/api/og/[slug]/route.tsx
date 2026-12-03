import { ImageResponse } from "next/og";
import { getDb } from "@/lib/store";

export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;
  const profile=(await getDb()).profiles.find((item)=>item.slug===slug&&item.isPublished&&item.hasPublicConsent);
  if(!profile) return new Response("Profile unavailable",{status:404});
  const name=profile.name||"Buildemics Student";
  const headline=profile.headline||"Student researcher";
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",background:"linear-gradient(135deg,#2F1AA3,#5C1FD0)",color:"white",padding:"64px",fontFamily:"Inter"}}>
      <div style={{display:"flex",flexDirection:"column"}}>
        <div style={{fontSize:24,letterSpacing:"0.12em",textTransform:"uppercase",color:"#F4F2FF"}}>Buildemics Student Directory</div>
        <div style={{fontSize:64,fontWeight:700,marginTop:34}}>{name}</div>
        <div style={{fontSize:30,marginTop:18,color:"#E8E1FF"}}>{headline}</div>
        {profile.isBuildemicsResearcher&&<div style={{fontSize:20,marginTop:28,padding:"10px 16px",borderRadius:999,background:"#F4F2FF",color:"#2F1AA3",display:"flex",alignSelf:"flex-start"}}>Buildemics Researcher</div>}
      </div>
    </div>,
    {width:1200,height:630}
  );
}
