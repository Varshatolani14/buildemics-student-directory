"use client";
import { useState } from "react";
import { Share2, Check } from "lucide-react";
export default function ShareButton({ title }: { title: string }) {
  const [copied,setCopied]=useState(false);
  async function share(){
    const url=window.location.href;
    if(navigator.share){await navigator.share({title,text:title,url}).catch(()=>{});}
    else{await navigator.clipboard.writeText(url);setCopied(true);setTimeout(()=>setCopied(false),1800);}
  }
  return <button className="share-button" onClick={share} aria-label="Share profile">{copied?<Check size={16}/>:<Share2 size={16}/>} {copied?"Copied":"Share"}</button>
}
