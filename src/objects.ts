import * as T from "three";
import {ball,box,cyl,group,haze,mat,mesh,put,rand,rod,shadow,surface,texture,tube,type Stage,type P} from "./stage";
import {ease,type Clock} from "./time";
const pi=Math.PI;
const lit=(color:string)=>new T.MeshBasicMaterial({color});
export function Bedroom(s:Stage){
 const {world:g,light,aim,moves}=s;
 const lights=light(true,[-3,4,-3]);
 lights.hemi.intensity=.74;
 const wood=surface("#763e2c","wood",3,4);
 box(g,[0,-.06,0],[12,.1,12],wood);
 box(g,[0,2,-2.8],[12,6,.15],surface("#294456"));
 const window=group(g,[1.62,2.15,-2.66]);
 const view=texture((c,n)=>{
  const grad=c.createLinearGradient(0,0,0,n);
  grad.addColorStop(0,"#102142");grad.addColorStop(1,"#789fbf");
  c.fillStyle=grad;c.fillRect(0,0,n,n);
  c.fillStyle="#ffedc6";c.beginPath();c.arc(186,59,17,0,2*pi);c.fill();
  for(let i=0;i<13;i++){
   const h=147+rand(i)*66;
   c.fillStyle="#182b43";c.fillRect(i*21,h,21,126);
   for(let j=0;j<6;j++){c.fillStyle=rand(j+5*i)>.7?"#ebaf63":"#2f4256";c.fillRect(i*21+5,h+6+j*14,7,8)}
  }
 });
 mesh(window,new T.PlaneGeometry(2.36,2.11),new T.MeshBasicMaterial({map:view}),[0,0,0]);
 for(const x of [-1.18,0,1.18])box(window,[x,0,.04],[.061,2.22,.095],wood);
 for(const y of [-1.06,.01,1.06])box(window,[0,y,.05],[2.4,.067,.12],wood);
 const bed=group(g,[.76,0,.12]);
 box(bed,[0,.41,0],[2.74,.21,3.91],wood,.05);
 box(bed,[0,1,-1.92],[2.74,1.57,.12],wood,.058);
 for(let j=-7;j<=7;j++)box(bed,[j*.167,1.33,-1.84],[.101,.69,.043],"#9f6641",.012);
 box(bed,[0,.686,0],[2.68,.39,3.71],"#ccc3b0",.145);
 for(const x of [-.65,.65])box(bed,[x,1,-1.33],[1.17,.29,.78],surface("#ede3d6"),.14).rotation.y=x*.2;
 const fabric=new T.PlaneGeometry(2.74,3.2,64,56);
 const pattern=texture((c,n)=>{
  c.fillStyle="#993d33";c.fillRect(0,0,n,n);
  c.translate(128,128);c.rotate(pi/4);
  for(let i=-7;i<=7;i++){
   c.fillStyle="#461e24";c.fillRect(i*43,-200,4,400);c.fillRect(-200,i*43,400,4);
   c.fillStyle="#e79e68";c.fillRect(i*43,-200,1.4,400);c.fillRect(-200,i*43,400,1.4)
  }
 });
 pattern.repeat.set(2.5,3.5);
 const quilt=mesh(bed,fabric,mat("white",{map:pattern,side:T.DoubleSide}),[0,.905,.69]);
 const v=fabric.attributes.position;
 for(let j=0;j<v.count;j++){
  const x=v.getX(j),z=-v.getY(j),fold=Math.max(0,z-1.1);
  v.setXYZ(j,x,.027*Math.sin(x*13+z)+.046*Math.cos(z*7+x)+.14*Math.exp(-((z+1.4)**2)*40)-fold*.88+.09*Math.cos(1.4*x),z-fold*.76)
 }
 fabric.computeVertexNormals();
 const lamp=group(g,[2.64,0,-1.24]);
 box(lamp,[0,.46,0],[.81,.9,.75],wood,.019);
 cyl(lamp,[0,.943,0],.21,.056,"#312b27");cyl(lamp,[0,1.22,0],.033,.55,"#b4793d");
 cyl(lamp,[0,1.57,0],.205,.399,lit("#ffcd83"),.356);
 put(lamp,new T.PointLight("#ff9c47",5.2,5),[-.29,1.45,.27]);
 const halo=put(lamp,new T.Sprite(new T.SpriteMaterial({map:haze(),transparent:true,opacity:.37,color:"#ffbd67",blending:T.AdditiveBlending,depthWrite:false})),[0,1.58,.27]);halo.scale.setScalar(2.4);
 moves.push(({u,sec})=>{
  quilt.position.y=.909+.006*Math.sin(sec*1.2);
  aim([-1.53+.72*u,2.27-.59*u,4.59-.67*u],[.02,1.31,-.56],35)
 });
}

export function Elastic(s:Stage){
 const {world:g,light,moves,aim}=s;
 light(false,[-5,7,2]);
 box(g,[0,-.25,0],[20,.47,13],surface("#96542f","wood",6,13));
 const board=group(g,[0,0,.12]);
 box(board,[0,.08,0],[6.15,.158,3.28],surface("#e1b57b","wood"),.065);
 shadow(board,[0,.002,.09],9,5);
 const rubber=mat("#b4401e"),metal=new T.MeshPhongMaterial({color:"#6e6553",specular:"#c0bab2",shininess:29});
 const rig=group(board,[0,.297,.185]);
 for(const side of [-1,1]){
  cyl(rig,[side*2.51,-.013,0],.106,.34,metal);
  cyl(rig,[side*2.51,.15,0],.141,.053,metal);
  box(rig,[side*2.51,.179,0],[.176,.007,.023],"#423323").rotation.y=side*.64;
  mesh(rig,new T.TorusGeometry(.116,.027,10,28,pi),rubber,[side*2.51,0,0]).rotation.set(-pi/2,0,-side*pi/2);
  rod(rig,[-2.51,0,side*.116],[2.51,0,side*.116],.027,rubber);
 }
 const marks=["#19728f","#242f3e","#cd592b"].map((color,j)=>{
   const b=group(rig,[(j-1)*1.79,0,0]);
   cyl(b,[0,.035,0],.184,.09,color);
   cyl(b,[0,.084,0],.071,.012,"#fdf0cd");
   const label=texture((c,n)=>{
    c.fillStyle=color;c.fillRect(0,0,n,n);c.fillStyle="white";c.textAlign="center";c.font="bold 56px sans-serif";c.scale(1,2.88);c.fillText(["Thanda","Average","Garam"][j],256,110)
   },512);
   mesh(b,new T.PlaneGeometry(1.39,.464),new T.MeshBasicMaterial({map:label}),[0,-.121,.719]).rotation.x=-pi/2;
   return b;
 });
 const scale=texture((c,n)=>{
  c.fillStyle="#dfb17c";c.fillRect(0,0,n,n);
  c.fillStyle="#714229";for(let i=0;i<71;i++)c.fillRect(11+i*7,0,2,i%5?115:321)
 },512);
 mesh(board,new T.PlaneGeometry(5.64,.256),mat("#ffffff",{map:scale}),[0,.164,-.546]).rotation.x=-pi/2;
 const pen=group(g,[2.7,.1,-2.04]);pen.rotation.y=1.29;
 cyl(pen,[0,0,0],.087,2.26,"#142635").rotation.x=pi/2;
 cyl(pen,[0,0,1.2],.018,.154,metal,.086).rotation.x=pi/2;
 moves.push(({u,p})=>{
  marks.forEach((m,i)=>{
   const q=ease((p-[.33,.1,.56][i])/.12);
   m.visible=q>0;m.position.y=.56*(1-q);m.scale.setScalar(.6+.4*q)
  });
  aim([-.76+.94*u,5.43+.65*u,3.44-1.48*u],[0,.13,-.12],37)
 });
}

export function Carbon(s:Stage){
 const {world:g,aim,moves}=s;
 g.background=new T.Color("#06152b");
 const {sun,hemi}=s.light(true,[2,2,3]);sun.castShadow=false;hemi.intensity=.53;
 put(g,new T.PointLight("#ff6327",11,7),[-1,-1,1]);
 const carbon=new T.MeshPhongMaterial({color:"#384250",specular:"#b2d9ff",shininess:27});
 const oxygen=new T.MeshPhongMaterial({color:"#c83726",specular:"#ffd1ac",shininess:40});
 function molecule(p:P,scale:number){
  const groupCO2=group(g,p);groupCO2.scale.setScalar(scale);
  const core=ball(groupCO2,[0,0,0],[.39,.39,.39],carbon);
  const arms=[-1,1].map(d=>{
   const arm=group(groupCO2,[0,0,0]);
   ball(arm,[d*1.07,0,0],[.431,.431,.431],oxygen);
   for(const y of [-.069,.069])rod(arm,[0,y,0],[d*1.04,y,0],.032,"#f1d2ab");
   return arm;
  });
  return {groupCO2,arms,core}
 }
 const main=molecule([1.07,.065,0],1);
 for(let i=0;i<21;i++){
  const other=molecule([rand(i)*18-8,0,-3-rand(i+63)*8],.19+rand(i+88)*.32).groupCO2;
  moves.push(({sec})=>{other.position.y=rand(i+20)*10-5+.3*Math.sin(sec+i);other.rotation.set(i,sec*.35+i,i*.27)})
 }
 g.fog=new T.FogExp2("#06152b",.115);
 const wave=group(g,[1.07,0,.41]);
 const c=lit("#ffab5a");c.transparent=true;
 tube(wave,Array.from({length:60},(_,i):P=>[.117*Math.sin(i*.386),i/48,0]),.016,c);
 const glow=put(g,new T.Sprite(new T.SpriteMaterial({map:haze(),transparent:true,opacity:.56,depthWrite:false,blending:T.AdditiveBlending,color:"#ff7a29"})),[1.07,0,-.56]);glow.scale.setScalar(4.21);
 moves.push(({p,u,sec})=>{
  const energy=ease((p-.27)/.12);
  wave.position.y=-3.01+2.25*ease(p/.46);c.opacity=1-energy;
  glow.material.opacity=.14+.67*energy;
  const tilt=energy*.25*Math.sin(sec*7.4);
  main.groupCO2.rotation.set(.11,-.52+.99*u,.09);
  main.arms[0].rotation.z=-tilt;main.arms[1].rotation.z=tilt;
  main.groupCO2.position.y=-.15*tilt;
  aim([0,.1,6.05-.75*u],[0,0,0],41)
 });
}

export function SnowClock(s:Stage){
 const {world:g,aim,moves}=s;
 s.sky("#bacfdb","#2c6698",.036);
 const {sun,hemi}=s.light(false,[-4,5,-2]);
 const island=group(g,[1.17,0,0]);
 cyl(island,[0,-.23,0],1.36,.47,"#6c5c4d",1.26);
 cyl(island,[0,-.44,0],1.28,.094,"#403f44");
 cyl(island,[0,.005,0],1.36,.08,"#78825c");
 const patch=group(island,[0,.05,0]);
 const snow=mat("#f6fcff");
 for(let i=0;i<76;i++){
  const r=Math.sqrt(rand(i+4))*1.12;
  ball(patch,[r*Math.cos(i*2.4),0,r*Math.sin(i*2.4)],[.201,.099+.17*(1-r*.81),.209],snow);
 }
 for(const [x,z,h] of [[-.79,-.71,.83],[.12,-.87,1.22],[.69,-.74,.78],[.94,-.42,.51]]){
  const t=group(island,[x,0,z]);t.scale.setScalar(h);
  cyl(t,[0,.37,0],.052,.75,"#463a30");
  for(let i=0;i<4;i++){
    cyl(t,[0,.58+.243*i,0],.016,.672,"#194840",.368-i*.043);
    cyl(t,[0,.689+.243*i,0],.012,.531,snow,.308-i*.043)
  }
 }
 const marker=group(island,[-.86,.08,.429]);
 box(marker,[0,.654,0],[.108,1.27,.07],"#ffe8bf");
 for(let i=0;i<6;i++)box(marker,[0,.201+i*.19,0],[.115,.089,.075],"#bf4a28");
 moves.push(({u,p})=>{
  const day=.5+.5*Math.sin(6*pi*p);
  sun.intensity=.33+2.85*day;hemi.intensity=.66+day*.92;
  sun.position.set(-4*Math.cos(6*pi*p),1+5*day,-3);
  patch.scale.setScalar(1-.69*ease((p-.38)/.62));
  aim([-1.01+2.46*u,2.31-.46*u,5.39-.22*u],[.21,.514,0],36)
 });
}
