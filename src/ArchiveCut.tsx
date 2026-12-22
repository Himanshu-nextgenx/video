import React from "react";
import {AbsoluteFill,Img,OffthreadVideo,Sequence,staticFile,useCurrentFrame} from "remotion";
import type {Insert} from "./Investigation";
import {at,amber,ice,paper} from "./film";
import windows from "./windows.json";

export function ArchiveCut({a}:{a:Insert}){
 const frame=useCurrentFrame();
 const {action:k,title,credit}=a;
 const [x,y,width,height]=windows[k as keyof typeof windows];
 const nasa=k==="earthSpin",ocean=k==="seaHeight",map=k==="modis";
 const portrait=k==="fog3";
 const window:React.CSSProperties={position:"absolute",left:x,top:y,width,height,overflow:"hidden"};
 const style:React.CSSProperties={display:"block",width:"100%",height:"100%",objectFit:"cover"};
 const source=staticFile("archive/"+k);
 const meta:Record<string,[string,string]>={
 fog3:["DELHI   /   15 JAN 2025","Jama Masjid"],
 modis:["TERRA   /   MODIS     •     15 JAN 2024","Kohre ki chaadar"],
 earthSpin:["DSCOVR   /   EPIC     •     2015","Har saal\nwahi Suraj?"],
 himalaya:["NASA   /   BLUE MARBLE","Western\nHimalayas"],
 wheatDetail:["CROP   /   FIELD STUDY","Garmi kab\naur kitni der?"],
 };
 const [tag,headline]=meta[k]||[];
 return <AbsoluteFill style={{background:nasa||ocean?"black":"#0b1821"}}>
  <div style={window}>
   {a.scene==="Footage"?<Sequence from={frame-Math.round(a.t)} layout="none">
    <OffthreadVideo muted src={source+".mp4"} style={style}/>
   </Sequence>:<Img src={source+".jpg"} style={{...style,objectPosition:portrait?"52% 75%":"center center",transformOrigin:portrait?"65% 73%":"57% 45%",transform:"scale("+(1.04+a.u*(map?.28:.105))+")"}}/>}
  </div>
  {ocean?<div style={{...at(97,969,36),display:"flex",justifyContent:"space-between",alignItems:"baseline",width:1726}}>
    <span style={{color:ice,fontWeight:680,fontSize:43}}>{title}</span><span style={{color:paper}}>{credit}</span>
  </div>:<>
    {map&&<AbsoluteFill style={{background:"linear-gradient(90deg,#09141efc 0%,#0a182abd 27%,transparent 60%)"}}/>}
    <div style={{...at(90,267,30,ice),letterSpacing:2.7}}>{tag}</div>
    <div style={{...at(91,344,portrait?83:71,paper,710),whiteSpace:"pre-line",width:portrait||map?770:536,lineHeight:1.09}}>{headline}</div>
    <div style={{...at(93,568,38,amber),width:map||portrait?650:495}}>{title}</div>
    <div style={{...at(94,875,30,paper,470),width:map||portrait?660:475,lineHeight:1.32,letterSpacing:0}}>{credit}</div>
  </>}
 </AbsoluteFill>
}
