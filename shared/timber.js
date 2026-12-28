/* Original miniature scenery. Units are fictional. Geometry is kept as small independent
   parts while building, then batched per parent to keep draw calls down. */
import * as T from '../vendor/three.module.min.js';
const tau=Math.PI*2,Q=T.Quaternion,V=T.Vector3,cl=new T.Color(),mat4=new T.Matrix4(),up=new V(0,1,0);
export const cream=0xffe7ac,ink=0x153640,beam=0x643828,red=0xc24429,brass=0xe9aa43,teal=0x155059;
const wood=0xa8542b,edge=0xffcf80,wall=0xf7dca5,tile=0x244754,leaf=0x709448,fresh=0x9eb54c;
let N=687;
function rand(){N=(Math.imul(N,1664525)+1013904223)>>>0;return N/4294967296}
const geo={
 cube:new T.BoxGeometry(),pipe:new T.CylinderGeometry(1,1,1,12),keg:new T.CylinderGeometry(.82,1,1,12),spire:new T.ConeGeometry(1,1,7),round:new T.IcosahedronGeometry(1,1),nut:new T.DodecahedronGeometry(1),rock:new T.IcosahedronGeometry(1),r:new T.TorusGeometry(1,.087,6,26)
};
const surface=new T.MeshStandardMaterial({roughness:.77,metalness:.045,flatShading:true});
export function part(parent,name){let n=new T.Group();n.name=name;parent.add(n);return n}
class Kit{
 constructor(parent){this.p=parent;this.bin={}}
 unit(g,col,x,y,z,w,h,d,rx=0,ry=0,rz=0,q=null){
    const rot=q||new Q().setFromEuler(new T.Euler(rx,ry,rz));
    (this.bin[g]??=[]).push([new T.Matrix4().compose(new V(x,y,z),rot,new V(w,h,d)),col])
 }
 box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){this.unit('cube',c,x,y,z,w,h,d,rx,ry,rz)}
 pin(x,y,z,r,h,c,a=0,b=0){this.unit('pipe',c,x,y,z,r,h,r,a,0,b)}
 pod(x,y,z,w,h,d,c,type='nut'){this.unit(type,c,x,y,z,w,h,d)}
 ring(x,y,z,r,c){this.unit('r',c,x,y,z,r,r,r)}
 line(a,b,r,c,flat=false){
    let dir=new V(...b).sub(new V(...a)),l=dir.length(),p=new V(...a).lerp(new V(...b),.5);
    this.unit(flat?'cube':'pipe',c,p.x,p.y,p.z,r,l,r,0,0,0,new Q().setFromUnitVectors(up,dir.normalize()))
 }
 close(){
  for(const [g,list]of Object.entries(this.bin)){
    let mesh=new T.InstancedMesh(geo[g],surface,list.length);
    list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,cl.set(c))});
    mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;this.p.add(mesh)
  }
 }
}
function lantern(k,x,y,z,r=.15){
 k.pin(x,y+.22,z,.012,.27,beam);
 k.pod(x,y,z,r,r*1.22,r,0xef4820,'round');
 for(let t of [-1,1])k.pin(x,y+t*r*1.04,z,r*.6,.057,brass);
 k.pin(x,y-r*1.66,z,.024,r*.72,0xe83d1d)
}
function roof(k,x,y,z,w,d,h,col=tile){
 // Curved silhouette with raised hips and a terra-cotta finial.
 for(let s of [-1,1]){
   for(let j=0;j<4;j++){
    let t=(j+.5)/4,L=d/8,bend=h*Math.pow(1-t,1.6),slope=1.6*h*Math.pow(1-t,.6)/(d*.5);
    let outer=z+s*d*.5*t,rot=s*Math.atan(slope),length=L*Math.sqrt(1+slope*slope);
    k.box(x,y+bend,outer,w+t*.31,.105,length+.031,col,rot);
    for(let i=0;i<=Math.ceil(w/.215);i++){
      let u=i/Math.ceil(w/.215)-.5;
      k.box(x+u*(w+.31*t),y+bend+.068,outer,.04,.043,length+.036,0x3b6163,rot)
    }
   }
   k.box(x,y-.07,z+s*d*.51,w+.29,.114,.115,0x172e3f);
   k.box(x,y-.149,z+s*d*.494,w+.31,.055,.063,brass);
   for(let e of [-1,1]){
     k.box(x+e*(w*.5+.16),y+.03,z+s*d*.5,.5,.13,.19,col,0,0,e*.38)
     k.pod(x+e*(w*.5+.38),y+.142,z+s*d*.5,.069,.15,.069,0x334f53)
   }
 }
 k.pin(x,y+h,z,.096,w+.42,0x15303b,0,Math.PI/2);
 for(let u of [-1,1])k.box(x+u*(w*.5+.18),y+h+.104,z,.46,.11,.175,teal,0,0,u*.55)
}
function hall(k,x,base,z,w,d,h,count=1){
 for(let tier=0;tier<count;tier++){
   let y=base+tier*(h+.55),b=w-.11*tier,q=d-.13*tier;
   k.box(x,y+h*.5,z,b,h,q,wall);
   k.box(x,y+.13,z,b+.063,.28,q+.08,0xbb8360);
   k.box(x,y+h-.12,z,b+.2,.224,q+.13,red);
   for(let a of [-1,1])for(let s of [-1,1]){
     k.pin(x+s*(b/2-.044),y+h/2,z+a*(q/2-.048),.092,h+.11,red);
     k.box(x+s*(b/2-.044),y+h-.226,z+a*(q/2-.05),.276,.153,.271,brass)
   }
   const n=Math.max(2,Math.floor(b/.68));
   for(let i=0;i<n;i++){
     let p=x+(i-(n-1)*.5)*(b-.35)/n,r=(b-.45)/n*.84;
     k.box(p,y+h*.49,z+q/2+.016,r,h*.607,.074,beam);
     k.box(p,y+h*.49,z+q/2+.065,r-.106,h*.49,.045,i%3?0xfeae4b:0xffda77);
     for(let a of [-.16,.16])k.box(p+a*r,y+h*.49,z+q/2+.104,.021,h*.531,.028,beam);
     for(let a of [.39,.66])k.box(p,y+h*a,z+q/2+.108,r-.04,.026,.021,beam)
   }
   for(let s of [-1,1]){
    lantern(k,x+s*(b/2+.075),y+h-.48,z+q/2+.212,.149);
    for(let r of [-.3,0,.3])k.box(x+s*b*.5,y+h*.514,z+r*q,.038,.613,.171,teal)
   }
   roof(k,x,y+h,z,b+.47,q+.67,.609)
 }
}
function tree(k,x,y,z,h,tone){
 k.line([x,y,z],[x-.08,y+h*.79,z],.055*h,beam);
 for(let j=0;j<9;j++){
  const a=tau*j*.382,r=h*.235*(.16+rand()),ox=x+r*Math.cos(a),oz=z+r*Math.sin(a),oy=y+h*(.59+rand()*.45);
  k.line([x,y+h*.37,z],[ox,oy,oz],.015*h,beam);
  k.pod(ox,oy,oz,h*(.14+rand()*.129),h*.191,h*.213,tone[j%tone.length],j%4?'nut':'round');
  for(let p=0;p<3;p++)k.pod(ox+(.5-rand())*h*.32,oy+h*.123,oz+(.5-rand())*h*.286,.134,.15,.14,tone[(j+1)%tone.length])
 }
}
function stones(k,x,z,y,w,d){
  k.box(x,y-.376,z,w,.703,d,0x685a47);
  k.box(x,y-.103,z,w+.01,.193,d+.02,0xb59d73);
  const cols=Math.ceil(w/.714),rows=Math.ceil(d/.67);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    let xx=x-w*.5+(i+.5)*w/cols,zz=z-d*.5+(j+.5)*d/rows;
    k.box(xx,y,zz,w/cols-.021,.092+rand()*.058,d/rows-.021,[0xebc793,0xe6bb88,0xd4b687,0xe1bf94][Math.floor(rand()*4)])
  }
}
function gear(parent,x,y,z,rad){
 let g=part(parent,'Mill');g.position.set(x,y,z);const k=new Kit(g);
 for(let q of [-.16,.16]){
   k.ring(0,0,q,rad,wood);k.ring(0,0,q,rad*.53,brass)
 }
 for(let j=0;j<12;j++){
   let a=tau*j/12;
   k.box(Math.cos(a)*rad,Math.sin(a)*rad,0,.189,.062,.51,wood,0,0,a);
   k.line([0,0,0],[Math.cos(a)*rad,Math.sin(a)*rad,0],.048,wood)
 }
 k.pin(0,0,.013,.18,.543,brass,Math.PI/2);k.pin(0,0,.262,.097,.139,teal,Math.PI/2);
 k.close();return g
}
function post(k,x,y,z,h,r=.105){
 k.pin(x,y+h/2,z,r,h,red);k.pin(x,y+h-.085,z,r*1.17,.087,brass);
 k.pin(x,y+.092,z,r*1.27,.184,0x294453);k.pod(x,y+h,z,r*1.16,r*.79,r*1.16,brass)
}
export function town(parent){
 N=771;
 const g=part(parent,'Half Pond'),k=new Kit(g);
 k.box(0,-.826,-1.229,18.69,.37,9.08,ink);
 k.box(0,-.974,-1.24,18.26,.121,8.84,wood);
 k.box(0,-.662,-1.23,18.481,.087,8.967,brass);
 k.box(0,-.519,-1.256,18.32,.261,8.869,teal);
 stones(k,-4.541,-3.69,.034,9.21,3.54);stones(k,4.55,-3.69,1.54,9.13,3.54);k.box(4.55,.367,-3.69,9.13,1.83,3.54,0x806c4e);
 k.box(0,.02,-1.858,18.37,.26,.46,0x805735);
 for(let j=0;j<39;j++)k.box(-9+j*.472,-.03,-1.772,.443,.78,.49,0x956944);
 hall(k,-7.16,.132,-3.956,2.44,1.804,1.39,2);
 hall(k,-4.65,.119,-3.642,2.12,1.875,1.42);
 hall(k,2.588,1.631,-4.181,2.661,1.824,1.34);
 hall(k,5.307,1.624,-3.943,2.126,1.712,1.22,2);
 hall(k,7.64,1.629,-4.044,1.79,1.953,1.51);
 for(let p of [[-8.77,.136,-2.93,2.94],[-5.62,.13,-4.81,3.689],[-3.34,.124,-4.66,2.411],[.28,.125,-4.621,3.151],[3.829,.149,-3.26,2.41],[7.58,.128,-2.662,1.95],[8.673,.153,-4.651,2.876]]){
  let t=rand()>.57?[0xd94828,0xe67829,0xffbf42]:[0x69a46f,0x92ab50,0xd0b947];if(p[0]>0)p[1]+=1.47;tree(k,...p,t)
 }
 for(let x of [-8.643,-6.79,-5.51,-3.92,-.4,1.82,4.488,6.42,8.319]){
  for(let j=0;j<6;j++)k.unit('spire',j%3?fresh:leaf,x+.17*j,(x>0?1.779:.254)+rand()*.1,-2.06-rand()*.383,.149,.436,.085,0,0,.461-rand())
 }
 // Low bank shop and fishing jetty
 stones(k,-6.855,2.48,.107,4.566,1.27);
 for(let j=0;j<14;j++)k.box(-8.86+j*.309,.254,2.455,.283,.129,1.207,wood);
 for(let j of [-8.82,-7.41,-6.243,-5.052])post(k,j,.21,3.004,.702,.079);
 for(let x of [-8.165,-7.511,-6.867]){
   let z=2.478;
   k.box(x,.561,z,.56,.47,.55,0xe7ae58);for(let t of [-1,1])k.box(x+t*.17,.574,z,.061,.493,.588,beam)
 }
 for(let j=0;j<12;j++)k.box(4.871+j*.36,.31+j*.142,2.371,.36,.131,1.102,0xe3bd86)
 for(let j=0;j<6;j++)post(k,4.922+j*.715,.284+j*.284,2.95,.538,.056);
 k.line([4.85,.78,2.95],[8.728,2.323,2.95],.041,red);
 k.box(6.823,-.108,2.453,4.42,.707,1.422,0x927259);
 for(let q of [-2.25,2.25]){
   k.box(q,-.148,2.077,4.31,.64,.57,0x704930);
   for(let i=-4;i<=4;i++)k.box(q+i*.46,.204,1.99,.431,.137,.47,0xe0b881);
   for(let j of [-1,1])post(k,q+j*1.86,.266,2.014,.453,.077)
 }
 for(let j=0;j<28;j++){
   let x=-8.725+j*.646;
   let high=x>-.14?2.31:(x>-4.55?1.03:.456);
   k.box(x,high*.5,-1.902,.623,high,.126,j%2?0x99653b:0x865138);
   k.box(x,high,-1.9,.645,.113,.181,0xc38f49)
 }
 // The two closed tanks are seen through cutaway gauges, with brass corner bolts.
 for(let q of [-6.75,-2.25,2.25,6.75]){
   for(let d of [-1,1]){
     const u=q+d*1.939;
     k.pin(u,1.241,1.832,.031,2.206,brass);
     k.pin(u,2.333,1.832,.068,.086,ink);
     k.pin(u,.347,1.832,.068,.191,ink);
   }
   k.box(q,2.344,1.832,4.25,.035,.043,brass)
 }
 // Four mooring piers, a painted gauge and a signal tower at each threshold.
 for(let x of [-9,-4.5,0,4.5,9])for(let s of [-1,1]){
   let z=1.85*s;
   k.box(x,.913,z,.297,2.741,.351,teal);
   k.box(x,1.417,z,.338,1.495,.391,red);
   k.box(x,2.261,z,.519,.231,.567,0x19383f);
   k.box(x,2.418,z,.41,.095,.463,brass);
   k.unit('spire',0x26525e,x,2.588,z,.374,.33,.375,0,0,0);
   k.pod(x,2.774,z,.072,.113,.072,brass);
   if(s===1){
    k.box(x,1.353,z+.226,.175,2.16,.031,cream);
    for(let t=0;t<=16;t++)k.box(x,baseY(t*.25),z+.253,t%4?.078:.171,t%4?.021:.052,.031,t%4?beam:red)
   }
 }
 for(let s of [-1,1]){
   k.box(s*9.167,.996,-.024,.27,2.658,3.68,0x915733);
   for(let j=-5;j<6;j++)k.box(s*9.24,1.13,j*.327,.451,2.583,.294,j%2?0x814730:0x994625)
 }
 // Cistern and paired return pipes
 let tx=-1.768;
 k.pin(tx,.17,-3.313,1.212,.186,0xba8150);
 for(let j=0;j<19;j++){
  const a=tau*j/19,px=tx+Math.cos(a)*1.101,pz=-3.313+Math.sin(a)*1.101;
  k.box(px,1.196,pz,.129,2.01,.14,j%3?0x805135:0xb06a32,0,-a,0)
 }
 for(let h of [.31,1.099,2.185])k.unit('r',brass,tx,h,-3.313,1.14,1.14,.81,Math.PI/2);
 for(let x of [-2.85,1.49]){
   k.line([tx,.511,-3.317],[x,.511,-3.317],.093,brass);
   k.line([x,.511,-3.317],[x,.511,-1.411],.094,brass);
   k.pin(x,.359,-1.417,.096,.31,brass)
 }
 for(let j=0;j<24;j++){
   let x=-8.5+rand()*16.94,z=-5.131+rand()*.339;
   k.pod(x,.512,z,rand()*.61+.28,rand()*.799+.35,.428,j%2?0x456953:leaf,'rock')
 }
 k.close();
 return {g,mill:gear(g,-4.721,1.064,-2.024,.889)}
}
export const baseY=h=>.318+h*.49;
export function boat(parent){
 let g=part(parent,'Letter ferry'),k=new Kit(g);
 // Continuous beveled planks bent around the hull. Each band has a separate color.
 const strips=[[-.159,.34],[-.09,.434],[.043,.54],[.156,.58],[.208,.598],[.249,.599],[.27,.555],[.246,.515],[.185,.51]];
 const hull=(u,j,side)=>{
   const k=Math.abs(u),e=.245*Math.pow(k,3.49),b=1-.91*Math.pow(k,3.3);
   return [u*1.642,strips[j][0]+e,strips[j][1]*b*side]
 };
 function sweep(points,col,name){
   const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(points,3));mesh.computeVertexNormals();
   const mat=new T.MeshStandardMaterial({color:col,roughness:.71,side:T.DoubleSide});
   const shell=new T.Mesh(mesh,mat);shell.name=name;shell.castShadow=shell.receiveShadow=true;g.add(shell)
 }
 let deck=[];
 for(let j=0;j<strips.length-1;j++){
   let pts=[];
   for(let d=-18;d<18;d++){
     let u=d/18,v=(d+1)/18;
     const quad=(A,B,C,D)=>pts.push(...A,...B,...C,...A,...C,...D);
     for(let side of [-1,1])quad(hull(u,j,side),hull(u,j+1,side),hull(v,j+1,side),hull(v,j,side));
     if(j===0)quad(hull(u,0,-1),hull(u,0,1),hull(v,0,1),hull(v,0,-1));
     if(j===7){quad(hull(u,8,1),hull(u,8,-1),hull(v,8,-1),hull(v,8,1));k.line(hull(u,8,-1),hull(u,8,1),.004,beam)}
   }
   sweep(pts,[beam,ink,red,0x992817,brass,cream,red,0xc3823d][j],'Cedar hull '+j)
 }
 for(let d of [-1,1])k.box(d*1.642,.336,0,.046,.41,.109,red);
 for(let x of [-.73,.36])for(let z of [-.404,.404])post(k,x,.18,z,.771,.046);
 k.box(-.206,.616,0,1.027,.594,.789,0xfdc268);
 for(let p of [-.616,-.274,.109,.239])for(let z of [-.41,.41])k.box(p,.662,z,.038,.561,.049,beam);
 for(let t of [-.41,.41])k.box(-.179,.739,t,1.139,.037,.045,beam);
 for(let j=-7;j<=7;j++){
  let a=j/7*1.321;
  k.box(-.192,.842+.374*Math.cos(a),.563*Math.sin(a),1.491,.075,.116,j%4===0?0x104447:0x229492,a)
 }
 for(let i of [-.912,.53]){
   for(let j=-6;j<=6;j++){let a=j/6*1.28;k.box(i,.858+.371*Math.cos(a),.58*Math.sin(a),.05,.087,.151,cream,a)}
 }
 k.pin(.529,.844,0,.032,1.27,red);k.pod(.529,1.522,0,.065,.066,.068,brass);
 k.box(.853,1.324,0,.599,.282,.041,0xe9441a);
 k.box(.828,1.339,.024,.107,.125,.02,cream);
 for(let z of [-.391,.391])lantern(k,.592,.673,z,.115);
 k.box(1.029,.344,0,.495,.287,.531,0x5e9571);
 k.box(1.029,.472,0,.12,.071,.554,cream);
 k.line([-1.334,.524,-.442],[-1.803,-.239,.462],.047,beam);
 k.close();return g
}
export function barrier(parent){
 let g=part(parent,'Sluice gate'),k=new Kit(g);
 for(let i=-6;i<=6;i++){
   k.box(0,-1.504,i*.281,.193,2.947,.267,i%2?0x75382b:0x9d5231)
 }
 for(let y of [-.116,-.613,-1.608,-2.412])k.box(0,y,0,.241,.106,3.674,teal);
 k.box(0,.014,0,.25,.08,3.655,brass);k.close();return g
}
export function hills(parent){
 let k=new Kit(parent);
 const sets=[[0x7f9d8b,0x93a991,0x809a88],[0xbec3a3,0xb6bd9a,0xa6b8a1]];
 for(let i=0;i<2;i++)for(let j=-12;j<=12;j++){
   const x=j*1.6,z=-10-i*5+rand()*1.29,y=(i===0?-3.69:-5.9),h=1.12+rand()*2.72;
   k.pod(x,y,z,rand()*1.94+.97,h,1.38,sets[i][Math.floor(rand()*3)],'nut')
 }
 k.close()
}
