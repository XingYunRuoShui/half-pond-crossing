/* Half Pond | rules are deterministic, one state per valid action.
   This module has no renderer or clock dependency. */
(function(scope){
'use strict';
const moves=['L','R','A','a','B','b','X','T'];
const names={L:'驶向左边',R:'驶向右边',A:'甲闸加水',a:'甲闸回水',B:'乙闸加水',b:'乙闸回水',X:'开底阀',T:'等一拍'};
const msg={edge:'已经到岸了',level:'船两侧水位不齐',red:'桥面在转，等到绿拍再过',dry:'边池里没有余水',cap:'边池已满，暂时不能回水',top:'已达最高水位',low:'这座闸已经见底',still:'两闸相差不到两格，底阀不动',power:'起水次数用完了，试试底阀',complete:'货已送到，先把水还进边池',ended:'这一程已经结束',key:'未知操作'};
function chart(name,top,a,b,pool,cap,pier,count,cycle,phase,power,reserve,limit,par,tip){
 return Object.freeze({name,top,a,b,pool,cap,pier,count,cycle,phase,power,reserve,limit,par,tip})
}
const maps=[
 chart('头班船',2,0,0,2,3,0,1,'1',0,2,0,9,5,'先向右走两段，船到乙闸，再向乙加两格水。'),
 chart('落潮的灯',3,1,3,1,4,3,1,'1',0,1,3,11,6,'上游先出发。把水退回边池，送完后至少要留三格。'),
 chart('小石桥',3,0,2,2,4,0,1,'100',0,4,1,14,8,'只有亮绿灯的那一拍能跨过中桥。无效操作不走时钟。'),
 chart('水往低处',4,0,4,1,4,0,1,'1',0,2,1,14,8,'甲空乙满，底阀能一次送两格水给甲，省下两次起水。'),
 chart('回程带封信',3,0,3,1,4,0,2,'1100',2,2,2,22,13,'到对岸先换货，船转向再回来。把电留给送货的上行程。'),
 chart('边池要有水',4,3,1,2,3,3,1,'1001',1,4,3,17,11,'满池时不能再回水。先从甲回一格，才有足够的水接右岸的船。'),
 chart('雨后客船',4,2,4,0,4,0,2,'0100',1,3,4,27,16,'从左岸出发。要来回过桥，最后边池必须蓄满。'),
 chart('两岸灯会',4,1,2,3,5,3,3,'10010',2,5,4,29,25,'三个单程共用同一池水。记好抵岸之前的相位，下一程从那之后开始。')
];
function start(m){return{a:m.a,b:m.b,pool:m.pool,boat:m.pier,trip:0,phase:m.phase,energy:m.power,turn:0,status:'live'}}
function goal(m,s){return m.pier===0?(s.trip%2?0:3):(s.trip%2?3:0)}
function green(m,s){return m.cycle[s.phase]==='1'}
function apply(m,s,k){
 const no=e=>({state:s,ok:false,reason:e,label:msg[e]});
 if(s.status!=='live')return no('ended');
 const n={...s};const events=[];
 if(k==='L'||k==='R'){
  if(s.trip>=m.count)return no('complete');
  const j=s.boat+(k==='L'?-1:1);if(j<0||j>3)return no('edge');
  let h=[0,s.a,s.b,m.top];if(h[s.boat]!==h[j])return no('level');
  if(j+s.boat===3&&!green(m,s))return no('red');
  n.boat=j;events.push('sail');
  if(j===goal(m,s)){n.trip++;events.push('land')}
 }else if(k==='X'){
  const d=s.b-s.a;if(Math.abs(d)<2)return no('still');
  const take=Math.trunc(d/2);n.a+=take;n.b-=take;events.push('balance')
 }else if('AaBb'.includes(k)&&typeof k==='string'&&k.length===1){
   let ch=k.toLowerCase(),up=k!==ch;
   if(up){
      if(s[ch]>=m.top)return no('top');
      if(s.pool===0)return no('dry');
      if(!s.energy)return no('power');
      n.pool--;n[ch]++;n.energy--;events.push('lift')
   }else{
      if(!s[ch])return no('low');if(s.pool===m.cap)return no('cap');
      n[ch]--;n.pool++;events.push('drain')
   }
 }else if(k==='T'){events.push('wait')}
 else return no('key');
 n.phase=(s.phase+1)%m.cycle.length;n.turn++;
 if(n.trip===m.count&&n.pool>=m.reserve){n.status='won';events.push('won')}
 else if(n.turn>=m.limit){n.status='out';events.push('out')}
 return{ok:true,state:n,events,label:names[k]}
}
function session(m){
 let s=start(m),past=[],history='';
 return {get state(){return{...s}},get tape(){return history},act(k){
  if(k==='Z'){
    if(!past.length)return{state:s,ok:false,reason:'empty',label:'没有可以撤回的操作'};
    s=past.pop();history=history.slice(0,-1);return{state:s,ok:true,events:['undo'],label:'已撤回上一步'}
  }
  if(k==='N'){s=start(m);past=[];history='';return{ok:true,state:s,events:['new'],label:'重新出发'}}
  const r=apply(m,s,k);if(r.ok){past.push(s);s=r.state;history+=k}return r
 }}
}
function nextPath(m,s=start(m)){
 if(s.status!=='live')return s.status==='won'?'':null;
 const q=[[s,'']],seen=new Map();
 const lock=z=>[z.a,z.b,z.boat,z.phase,z.trip].join('.');
 seen.set(lock(s),s.energy);
 for(let p=0;p<q.length;p++){
   let [v,path]=q[p];
   for(let k of moves){
    let r=apply(m,v,k);if(!r.ok)continue;
    let n=r.state;
    if(n.status==='won')return path+k;
    if(n.status==='out')continue;
    let mark=lock(n);
    if(seen.has(mark)&&seen.get(mark)>=n.energy)continue;
    seen.set(mark,n.energy);q.push([n,path+k])
   }
 }
 return null
}
const kit={maps,chart,apply,start,moves,session,msg,names,goal,green,nextPath};
if(typeof module==='object'&&module.exports)module.exports=kit;else scope.HalfPond=kit
})(globalThis);
