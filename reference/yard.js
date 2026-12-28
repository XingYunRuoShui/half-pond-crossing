import * as THREE from '../vendor/three.module.min.js';
import {town,boat,part,barrier,baseY} from '../shared/timber.js';
const tau=Math.PI*2,pi=Math.PI;
const clip=(t,a=0,b=1)=>Math.max(a,Math.min(b,t)),interp=(a,b,t)=>a+(b-a)*t;
function ease(u){let t=clip(u);return t*t*(3-2*t)}
function glide(a,b,t){return interp(a,b,ease(t))}
function water(s,x,z,w,d,round=false){
 const uni={now:{value:0}};
 const material=new THREE.ShaderMaterial({uniforms:uni,
 vertexShader:`varying vec3 wp;varying vec3 N;varying vec3 lp;
 void main(){wp=(modelMatrix*vec4(position,1.)).xyz;N=normal;lp=position;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:`varying vec3 wp;varying vec3 N;varying vec3 lp;uniform float now;
 void main(){
 float noise=sin(wp.x*6.3+wp.z*18.+now*1.9)*.02+cos(6.*wp.z-3.5*wp.x-now*1.4)*.24+sin(6.3*wp.z+now)*.34;
 vec3 outp;
 if(N.y>.5){
    vec2 p=wp.xz;
    float h=sin(p.y*23.5+1.9*sin(p.x*3.2+p.y*4.+now*.6)-now*1.4);
    float h2=cos(p.x*4.+sin(p.y*17.+now)+now*1.8);
    float glint=smoothstep(1.57,1.95,h+h2);
    float soft=.36+noise*.20+wp.z*.09;
    outp=mix(vec3(.012,.206,.28),vec3(.115,.667,.607),soft);
    outp+=vec3(.53,.52,.41)*(glint*.74+.032*h);
 }else{
    float v=lp.y+.5;
    outp=mix(vec3(.008,.084,.138),vec3(.025,.365,.374),v);
    float glint=smoothstep(.91,.999,v+.019*sin(wp.x*7.+now));
    outp+=vec3(.096,.31,.23)*glint+vec3(.014,.04,.023)*noise;
 }
 gl_FragColor=vec4(outp,1.);
 #include <colorspace_fragment>
 }`});
 const obj=new THREE.Mesh(round?new THREE.CylinderGeometry(1,1,1,36):new THREE.BoxGeometry(1,1,1),material);
 obj.scale.set(w,1,d);obj.position.set(x,0,z);s.add(obj);
 return{set(y,t){obj.scale.y=y+.375;obj.position.y=(y-.375)*.5;uni.now.value=t}}
}
function badge(ctx,x,y,txt,bg='#153e46',size=27,fg='#fff1ca'){
 ctx.save();ctx.font='bold '+size+'px "Microsoft YaHei", sans-serif';
 ctx.textAlign='center';ctx.textBaseline='middle';
 let w=ctx.measureText(txt).width+34,h=size+23;
 ctx.fillStyle='#07242746';ctx.beginPath();ctx.roundRect(x-w/2,y-h/2+4,w,h,8);ctx.fill();
 ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,8);ctx.fill();
 ctx.strokeStyle='#ffe6a8';ctx.lineWidth=1.6;ctx.stroke();
 ctx.fillStyle=fg;ctx.fillText(txt,x,y+1);ctx.restore()
}
function signalLight(p){
 let dot=new THREE.Mesh(new THREE.SphereGeometry(.135,16,8),new THREE.MeshBasicMaterial({color:0x27df93}));
 dot.position.set(0,2.974,1.84);p.add(dot);return dot
}
export function makeYard(canvas,hud,{exporting=false,shadows=true}={}){
 const R=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:exporting});
 R.setClearColor(0x000000,0);R.outputColorSpace=THREE.SRGBColorSpace;
 R.shadowMap.enabled=shadows;R.shadowMap.type=THREE.PCFSoftShadowMap;
 const stage=new THREE.Scene(),camera=new THREE.OrthographicCamera(-11,11,5,-5,.1,100);
 const sun=new THREE.DirectionalLight(0xffe5c2,2.29);sun.position.set(-8,16,8);sun.castShadow=shadows;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.024;sun.shadow.bias=-.00045;
 Object.assign(sun.shadow.camera,{near:.1,far:51,left:-13,right:13,top:13,bottom:-13});sun.shadow.camera.updateProjectionMatrix();
 const ambient=new THREE.HemisphereLight(0xfff3ce,0xb4d4dc,1.85),fill=new THREE.DirectionalLight(0xbde7ff,1.039);fill.position.set(6,9,-8);
 stage.add(sun,ambient,fill);
 const world=part(stage,'North Quay');const townParts=town(world),junk=boat(world);
 const lock=[-4.5,0,4.5].map(x=>{let g=barrier(world);g.position.x=x;return g});
 const X=[-6.75,-2.25,2.25,6.75];
 let ponds=X.map(x=>water(world,x,0,4.489,3.599)),supply=water(world,-1.766,-3.311,1.052,1.052,true),light=signalLight(world);
 const row=[];for(let j=0;j<13;j++){
    const o=new THREE.Mesh(new THREE.TorusGeometry(.3,.018,5,36),new THREE.MeshBasicMaterial({color:0xfff5c2,transparent:true,opacity:.42,depthWrite:false}));
    o.rotation.x=-pi/2;row.push(o);world.add(o)
 }
 let W=1400,H=670;
 function resize(w,h){
  W=Math.round(w);H=Math.round(h);R.setSize(W,H,false);hud.width=W;hud.height=H
 }
 resize(canvas.width||1400,canvas.height||670);
 let caption=hud.getContext('2d');
 const slotxyz=(x,y,z)=>{let a=new THREE.Vector3(x,y,z).project(camera);return[(a.x*.5+.5)*W,(.5-.5*a.y)*H]};
 function draw(m,s,prev=s,u=1,t=0,view=0,drawLabels=true){
  const x=interp(2.042,9.37,view),y=interp(14.3,18,view);
  const width=Math.max(20.28,10.1*W/H)*(1+.107*view),height=width*H/W;
  camera.position.set(x,y,27.04);camera.lookAt(.07,1.828+view*.175,-.94);
  Object.assign(camera,{left:-width*.5,right:width*.5,top:height*.5,bottom:-height*.5});
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const ht=v=>[0,v.a,v.b,m.top],h0=ht(prev),h1=ht(s);
  let h=h1.map((v,i)=>glide(h0[i],v,u));
  for(let j=0;j<4;j++)ponds[j].set(baseY(h[j]),t);
  supply.set(.29+1.87*glide(prev.pool,s.pool,u)/m.cap,t);
  const sail=prev.boat!==s.boat;
  const directional=prev.boat<s.boat?1:-1,door=Math.min(s.boat,prev.boat);
  const up=sail?(ease(u/.22)-ease((u-.78)/.22)):0;
  for(let j=0;j<3;j++){
    let crest=baseY(Math.max(h[j],h[j+1]))+.167-((sail&&door===j)? .53*up:0);lock[j].position.y=crest;lock[j].scale.y=(crest+.51)/3.03
  }
  const flow=sail?ease((u-.164)/.655):1;
  const px=interp(X[prev.boat],X[s.boat],flow);
  const moving=prev.a!==s.a||prev.b!==s.b;
  const heading=v=>(m.pier===3?1:0)^(v.trip%2);
  const turn=heading(prev)===heading(s)?heading(s):interp(heading(prev),heading(s),ease((u-.68)/.32));
  junk.position.set(px,baseY(interp(h[prev.boat],h[s.boat],flow))+.055+.019*Math.sin(t*2.34),.009);
  junk.rotation.set(.021*Math.sin(t*2.31),-pi*turn+.012*Math.sin(t*1.83),.01*Math.cos(t*2.77)+.025*Math.sin(flow*tau));
  for(let j=0;j<row.length;j++){
    const ring=row[j],v=(t*.542+j*.367)%1,bow=j%2?1:-1;
    if(j<9){
      ring.position.set(px-(sail?directional:Math.cos(turn*pi))*(.21+v*1.23),junk.position.y-.035,bow*(.473+v*.435));
      ring.scale.set(.51+v,.239+v*.328,1);ring.material.opacity=(sail?.74:.237)*(1-v)
    }else{
      const cell=j%2+1;ring.position.set(X[cell]-.33,baseY(h[cell])+.013,-.962);
      ring.scale.set(.22+v*1.79,.157+.95*v,1);ring.material.opacity=moving?.51*(1-v):.113*(1-v)
    }
  }
  light.material.color.set(m.cycle[s.phase]==='1'?0x72f096:0xff401a);
  townParts.mill.rotation.z=-t*.24-s.turn*.205+(1-u)*(s.turn-prev.turn)*.205;
  R.render(stage,camera);
  const ctx=caption;ctx.clearRect(0,0,W,H);
  if(!drawLabels)return;
  let a=W/1400;ctx.save();ctx.scale(a,a);
  for(let i=0;i<5;i++){
    const z=t*.25+i*2.5,x=527+i*59+Math.sin(z)*14,y=78-i*5+Math.sin(z*1.5)*12;
    ctx.strokeStyle='#435342';ctx.lineWidth=1.65;ctx.beginPath();ctx.moveTo(x-11,y-2.8-Math.sin(4*z)*3);ctx.quadraticCurveTo(x-4,y-5,x,y+1.7);ctx.quadraticCurveTo(x+4,y-6,x+11,y-4-Math.sin(4*z)*3);ctx.stroke()
  }
  for(let j=0;j<4;j++){
    let [xx,yy]=slotxyz(X[j],0,2.928);
    let inhere=j===s.boat,aim=s.trip<m.count&&j===(heading(s)?0:3);
    const title=['西岸','甲闸','乙闸','东岸'][j]+'  '+h1[j];
    badge(ctx,xx/a,Math.min(yy/a+21,H/a-30),title,inhere?'#ac331e':aim?'#215d49':'#143d44',23);
  }
  const l=slotxyz(0,3.51,1.78);
  if(m.cycle!=='1')badge(ctx,l[0]/a,l[1]/a,m.cycle[s.phase]==='1'?'通行':'等桥',m.cycle[s.phase]==='1'?'#216044':'#ae3827',19);
  const p=slotxyz(-1.78,2.68,-3.13);
  badge(ctx,p[0]/a,p[1]/a,'边池 '+s.pool+'/'+m.cap,'#14525c',19);
  ctx.restore()
 }
 return{draw,resize,project:slotxyz,renderer:R,stage}
}
