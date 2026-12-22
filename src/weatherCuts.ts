import * as T from "three";
import {ball,box,cyl,group,haze,mat,mesh,put,rand,rod,shadow,surface,texture,tube,type Stage,type P} from "./stage";
import {ease,type Clock} from "./time";

const pi=Math.PI;
const lit=(color:string)=>new T.MeshBasicMaterial({color});
function bloom(g:T.Object3D,p:P,size:number,color:string,opacity=.55){
 const b=put(g,new T.Sprite(new T.SpriteMaterial({color,map:haze(),transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending})),p);
 b.scale.setScalar(size);
 return b;
}
function ridges(g:T.Object3D,night:boolean){
 for(let row=0;row<5;row++){
  const shape=new T.Shape();
  shape.moveTo(-45,-10);
  for(let i=-90;i<=90;i++){
   const j=i+row*12;
   shape.lineTo(i*.5,.3+row*.55+.58*Math.sin(.16*j)+.47*Math.cos(.326*j)+rand(i*8+row)*.48);
  }
  shape.lineTo(45,-10);
  mesh(g,new T.ShapeGeometry(shape),lit(night?"#041227":"#365764"),[0,0,-8-row*4]);
 }
}
export function SkyStudy(s:Stage,a:Clock){
 const {world:g,light,sky,aim,moves}=s;
 const night=a.action==="escape";
 sky(night?"#465478":"#ffd49e",night?"#030924":"#3b84ab",.047);
 light(night,[4,4,-5]);
 ridges(g,night);
 const orb=lit(night?"#e3f1ff":"#fffbbe");orb.fog=false;
 ball(g,[7.4,7,-22],[1.25,1.25,1.25],orb);
 bloom(g,[7.4,7,-21],night?7:15,night?"#b9dfff":"#ffb85c");
 const field=surface(night?"#374452":"#b47e42","stone",12,6);
 box(g,[0,-.2,0],[40,.38,25],field);
 const path=new T.BufferGeometry(),blades:number[]=[];
 for(let j=0;j<2700;j++){
  const x=rand(j+3)*17-8,z=rand(j+9000)*10-7,h=.12+rand(j+700)*.57;
  blades.push(x-.028,0,z,x+.028,0,z,x+h*.26,h,z);
 }
 path.setAttribute("position",new T.Float32BufferAttribute(blades,3));
 mesh(g,path,mat(night?"#344467":"#b69e49",{side:T.DoubleSide}),[0,0,0]);
 if(night){
  const stars=new T.BufferGeometry(),xyz:number[]=[];
  for(let i=0;i<1000;i++)xyz.push(rand(i)*95-48,5+rand(i+900)*23,-43);
  stars.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  g.add(new T.Points(stars,new T.PointsMaterial({color:"#ccdffe",size:.08,fog:false})));
  Array.from({length:5},(_,i)=>{
   const wave=group(g,[.35+.67*i,0,.2-(i%2)*1.18]);
   const c=lit("#ff9e54");c.transparent=true;
   const points:P[]=Array.from({length:36},(_,j)=>[Math.sin(j*pi/6)*.055,j*.028,0]);
   tube(wave,points,.011,c);cyl(wave,[0,1.02,0],0,.14,c,.055);
   moves.push(({sec})=>{
    const q=(sec*.32+i*.264)%1;
    wave.position.y=.18+q*3.34;
    c.opacity=.97*Math.sin(pi*q);
   });
   return wave;
  });
  moves.push(({u})=>{
   aim([.21+.76*u,.88+1.13*u,6.33-.91*u],[.32,1.64+.4*u,-1.43],38);
  });
 }else{
  const steel=mat("#424548"),pole=group(g,[.18,0,0]);
  cyl(pole,[0,1.94,0],.046,3.88,steel,.081);
  ball(pole,[0,3.9,0],[.074,.074,.074],steel);
  const wind=group(pole,[0,3.57,0]);
  for(let i=0;i<6;i++){
   const y=.38*Math.sin(pi*i/3),z=.38*Math.cos(pi*i/3);
   rod(wind,[0,0,0],[.62,y,z],.009,steel);
  }
  mesh(wind,new T.TorusGeometry(.38,.015,8,48),steel,[.62,0,0]).rotation.y=pi/2;
  const sock=new T.PlaneGeometry(1,1,56,24),v=sock.attributes.position;
  const stripes=texture((ctx,n)=>{
   for(let j=0;j<7;j++){
    ctx.fillStyle=j%2?"#fff0ca":"#e44514";ctx.fillRect(j*n/7,0,n/7+1,n);
    ctx.fillStyle="#4d210a66";ctx.fillRect(j*n/7,0,2,n);
   }
  });
  mesh(wind,sock,mat("white",{map:stripes,side:T.DoubleSide}),[0,0,0]);
  moves.push(({sec,u})=>{
   for(let i=0;i<v.count;i++){
    const q=i%57/56,theta=Math.floor(i/57)*2*pi/24,r=.38-.221*q;
    const flutter=q*q*Math.sin(8*q-4.5*sec)*.16;
    v.setXYZ(i,.62+q*2.48,r*Math.sin(theta)-q*q*(.37+.18*Math.sin(2*sec))+flutter,r*Math.cos(theta)+.09*q*Math.sin(5*sec-11*q));
   }
   v.needsUpdate=true;sock.computeVertexNormals();
   wind.rotation.y=-.36+.59*u+.1*Math.cos(sec*1.6);
   aim([-.83+1.4*u,2.37+.73*u,5.83-.84*u],[.46,3.21,0],39)
  });
 }
}

export function Buoy(s:Stage){
 const {world:g,light,sky,aim,moves}=s;
 sky("#ffe8ba","#497dab",.015);
 const {sun}=light(false,[4,4,-7]);sun.castShadow=false;
 const seaMesh=new T.PlaneGeometry(120,75,220,165);
 seaMesh.rotateX(-pi/2);
 const sea=mesh(g,seaMesh,new T.ShaderMaterial({
  uniforms:{time:{value:0}},
  vertexShader:`uniform float time; varying vec3 pos;
  void main(){vec3 p=position;p.y=.19*sin(1.17*p.x+.84*p.z+time*1.4)+.083*sin(1.72*p.z-.56*p.x-time*1.94)+.047*sin(3.32*p.z+time*2.1);pos=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float time; varying vec3 pos;
  void main(){
    vec2 q=pos.xz;
    float a=1.17*q.x+.84*q.y+time*1.4,b=1.72*q.y-.56*q.x-time*1.94,c=3.32*q.y+time*2.1;
    vec3 n=normalize(vec3(-.222*cos(a)+.046*cos(b)+.026*sin(q.y*24.+time),1.,-.16*cos(a)-.143*cos(b)-.156*cos(c)+.047*sin(21.*q.y+7.*q.x+time*4.)));
    vec3 eye=normalize(cameraPosition-pos);
    float f=pow(1.-max(0.,dot(eye,n)),3.5);
    vec3 sky=vec3(.82,.81,.73);
    vec3 color=mix(vec3(.01,.09,.134),vec3(.012,.245,.31),smoothstep(-.2,.3,pos.y));
    color=mix(color,sky,f*.75);
    color+=vec3(1.,.71,.32)*pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.32,.22,-1.)))),75.)*2.;
    float hull=length((q-vec2(1.48,.15))*vec2(1.,.8));
    color*=1.-.72*exp(-hull*hull*1.25);
    color=mix(color,vec3(.83,.93,.98),.6*(1.-smoothstep(.0,.07,abs(hull-.79-.04*sin(q.x*12.+time*2.)))));
    color=mix(color,sky,smoothstep(11.,38.,-pos.z));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`
 }),[0,0,0]);
 const buoy=group(g,[1.48,0,0]),yellow=mat("#ffb619"),steel=mat("#333934");
 cyl(buoy,[0,.07,0],.85,.4,yellow,.69);
 cyl(buoy,[0,.29,0],.79,.075,steel);
 cyl(buoy,[0,.4,0],.54,.19,yellow);
 cyl(buoy,[0,1.42,0],.04,1.96,steel);
 for(let j=0;j<3;j++){
  const arm=group(buoy,[0,0,0]);arm.rotation.y=2*pi*j/3;
  rod(arm,[.46,.39,0],[.095,1.89,0],.032,yellow);
  const panel=group(arm,[.39,1.05,0]);panel.rotation.z=.295;
  box(panel,[0,0,0],[.062,.58,.57],steel);
  for(let i=0;i<4;i++)for(let k=0;k<4;k++)box(panel,[.036,i*.131-.197,k*.131-.197],[.016,.118,.118],"#21445e");
 }
 cyl(buoy,[0,1.92,0],.19,.12,yellow);
 cyl(buoy,[0,2.13,0],.109,.27,lit("#ff6c30"));
 const rotor=group(buoy,[0,2.47,0]);
 for(let j=0;j<3;j++){
  const arm=group(rotor,[0,0,0]);arm.rotation.y=2*pi*j/3;
  rod(arm,[0,0,0],[.26,0,0],.016,steel);
  ball(arm,[.265,0,0],[.061,.066,.078],steel);
 }
 moves.push(({sec:t,u})=>{
  (sea.material as T.ShaderMaterial).uniforms.time.value=t;
  const x=buoy.position.x;
  buoy.position.y=-.123+.19*Math.sin(1.17*x+t*1.4)+.083*Math.sin(-.56*x-t*1.94)+.047*Math.sin(t*2.1);
  buoy.rotation.z=.134*Math.cos(1.17*x+1.4*t);buoy.rotation.x=.112*Math.sin(t*1.94);
  rotor.rotation.y=t*2.9;
  aim([-.56+1.6*u,1.31+.81*u,6.76-.95*u],[0,1.07,-.68],39)
 });
}

export function Commute(s:Stage){
 const {world:g,sky,light,aim,moves}=s;
 sky("#a9bbc6","#687886",.053);light(true);
 box(g,[0,-.135,-45],[27,.23,136],"#34414a");
 const dark=mat("#191f24");
 for(let i=0;i<27;i++){
  const z=6-4*i;
  box(g,[0,-.009,z],[.125,.012,1.84],"#f4dfbf");
  for(let d of [-1,1]){
   box(g,[d*3.7,-.006,z],[.085,.01,4],"#efe4cc");
   cyl(g,[d*4.24,.46,z],.064,.954,dark);
   cyl(g,[d*4.24,.82,z],.065,.16,lit("#f5cf8d"));
   if(i%2===0){
    const pole=group(g,[d*5,0,z]);
    cyl(pole,[0,3.4,0],.059,6.8,dark,.108);
    rod(pole,[0,6.79,0],[-1.6*d,6.94,0],.046,dark);
    box(pole,[-1.6*d,6.9,0],[.58,.099,.22],lit("#ffe0ac"));
    bloom(pole,[-1.6*d,6.8,0],2.41,"#ffbc64",.45);
   }
  }
 }
 const car=group(g,[-1.73,0,-10]);
 box(car,[0,.62,0],[1.78,.73,3.65],"#536273",.14);
 box(car,[0,1.136,-.09],[1.57,.71,2.3],"#475261",.23);
 box(car,[0,1.207,1.072],[1.32,.36,.032],dark,.014);
 for(const d of [-1,1]){
  for(const z of [-1.25,1.25])cyl(car,[d*.82,.35,z],.329,.235,dark).rotation.z=pi/2;
  box(car,[d*.65,.726,1.816],[.33,.155,.076],lit("#ff4922"),.032);
  bloom(car,[d*.65,.73,1.98],1.55,"#ff4215",.98)
 }
 const bike=group(g,[-1.65,1.26,0]);
 const silver=mat("#8d9ca6");
 tube(bike,[[-.59,-.308,-.45],[-.31,-.36,-.55],[0,-.39,-.59],[.31,-.36,-.55],[.59,-.308,-.45]],.021,silver);
 for(const d of [-1,1]){
  rod(bike,[d*.33,-.36,-.54],[d*.417,-.058,-.616],.012,dark);
  const mirror=group(bike,[d*.436,-.032,-.619]);mirror.rotation.y=-d*.38;
  ball(mirror,[0,0,0],[.152,.092,.04],dark);
  ball(mirror,[0,.001,.009],[.142,.082,.034],lit("#859aa4"));
  for(let j=0;j<22;j++){
   const x=(rand(91+j)-.5)*.21,y=(rand(91-j)-.5)*.108;
   ball(mirror,[x,y,.043-.84*x*x-y*y*2],[.003,.004,.003],lit("#c6d5df"));
  }
 }
 const dial=group(bike,[.025,-.316,-.662]);dial.rotation.x=-.54;
 cyl(dial,[0,0,0],.165,.083,dark).rotation.x=pi/2;
 mesh(dial,new T.TorusGeometry(.148,.007,8,80),silver,[0,0,.049]);
 for(let i=-12;i<=12;i++){
  const mark=group(dial,[0,0,.046]);mark.rotation.z=i*.174;
  box(mark,[0,.121,0],[.003,i%3?.012:.026,.008],lit("#d8efee"));
 }
 const needle=group(dial,[0,0,.057]);box(needle,[0,.051,0],[.005,.114,.007],lit("#ff7030"));
 moves.push(({u,p,sec})=>{
  bike.position.z=6-p*32;
  car.position.z=bike.position.z-15-4*u;
  needle.rotation.z=1.1+.05*Math.sin(sec*2);
  bike.rotation.z=.018*Math.sin(sec*1.52);
  aim([-1.652,1.365+.003*Math.cos(sec*6),bike.position.z+.28],[-1.65,1.06,bike.position.z-5],45);
 });
}
