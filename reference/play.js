import {makeYard} from './yard.js';
const K=globalThis.HalfPond,$=i=>document.getElementById(i),set=(i,t)=>$(i).textContent=t;
let yard;
try{yard=makeYard($('world'),$('labels'))}
catch(e){$('fail').style.display='block';set('fail','三维场景未能启动，请用支持 WebGL 2 的桌面浏览器打开。'+e.message);throw e}
let id=0,m,game,from,start=0,duration=0,view=0,goalView=0,freeze=false;
const done=()=>game.state.status!=='live';
const found=location.hash.match(/^#([1-8])$/);if(found)id=+found[1]-1;
$('stage').innerHTML=K.maps.map((map,j)=>'<option value="'+j+'">'+(j+1)+'　'+map.name+'</option>').join('');
function text(t,bad=false){set('notice',t);$('notice').classList.toggle('bad',bad)}
function update(){
 const s=game.state;
 set('goal',(s.trip===m.count?'已送齐':K.goal(m,s)===3?'下一站　东岸 →':'← 下一站　西岸')+(m.reserve?'　·　末趟后留 '+m.reserve+' 格水':''));
 set('trips',s.trip+'/'+m.count);set('power',s.energy+'/'+m.power);set('pool',s.pool+'/'+m.cap);set('turn',s.turn+'/'+m.limit);set('log',game.tape||'—');
 $('lights').innerHTML=[...m.cycle].map((v,i)=>'<i class="'+(v==='1'?'green ':'')+(s.phase===i?'now':'')+'"><span>'+(v==='1'?'✓':'×')+'</span></i>').join('');
 set('traffic',K.green(m,s)?'本拍通行':'本拍等桥');
 $('banner').hidden=!done();$('undo').disabled=!game.tape;$('clue').disabled=done();
 if(done()){
  const won=s.status==='won';set('outcome',won?'平安到岸　'+'◆'.repeat(s.turn<=m.par?3:s.turn<=m.par+2?2:1):'这趟晚了一步');
  set('result',won?s.turn+' 步送完 '+m.count+' 程，边池余 '+s.pool+' 格。':'步数已用完。可撤回，或从头再来。');
  set('advance',won?(id===7?'再从西岸出发':'下一程'):'重新装船')
 }
}
function begin(i){
 id=i;m=K.maps[i];game=K.session(m);from=game.state;start=duration=0;freeze=false;
 $('stage').value=i;set('hint',m.tip);text('水位相同才能走船。当前最短 '+m.par+' 步。');update();
 try{history.replaceState(null,'','#'+(id+1))}catch{}
}
const note={sail:'顺利过闸',land:'抵岸交货',lift:'起水一格，消耗一点电',drain:'回水一格，不返还电量',wait:'等了一拍',undo:'已撤回',balance:'底阀连通',won:'到岸并留足余水',out:'步数耗尽'};
function play(k){
 if(k==='N'){begin(id);return}
 if(k==='Z'){const r=game.act(k);from=game.state;freeze=false;start=duration=0;text(r.label);update();return}
 if(freeze||done())return;
 const old=game.state,r=game.act(k);
 if(!r.ok){text(r.label,true);return}
 let e=r.events.at(-1);
 text((e==='balance'?('底阀转移 '+Math.abs(old.a-r.state.a)+' 格，不用电'):note[e])||(r.label+'　完成'));
 from=old;duration=r.events.includes('sail')?635:e==='wait'?145:395;start=performance.now();freeze=true;
 $('undo').disabled=false;set('log',game.tape)
}
function hint(){
 if(freeze||done())return;let p=K.nextPath(m,game.state);
 if(p===null)text('当前状态无法在限额内完成，请撤回或重来。',true);
 else text('还需至少 '+p.length+' 步。下一步可选 '+K.names[p[0]]+'。')
}
function viewSwitch(){goalView=1-goalView;set('cam',goalView?'正视角':'换视角')}
for(let b of document.querySelectorAll('[data-move]'))b.onclick=()=>play(b.dataset.move);
$('undo').onclick=()=>play('Z');$('reset').onclick=()=>begin(id);$('clue').onclick=hint;$('cam').onclick=viewSwitch;
$('advance').onclick=()=>begin(game.state.status==='won'?(id+1)%8:id);
$('stage').onchange=e=>{begin(+e.target.value);e.target.blur()};
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='SELECT'||(e.code==='Space'&&e.target.tagName==='SUMMARY'))return;
 const k={ArrowLeft:'L',ArrowRight:'R',KeyQ:'A',KeyA:'a',KeyW:'B',KeyS:'b',KeyX:'X',Space:'T',KeyZ:'Z',KeyR:'N',KeyH:'?',KeyV:'@'}[e.code];
 if(!k)return;e.preventDefault();if(!e.repeat){if(k==='?')hint();else if(k==='@')viewSwitch();else play(k)}
});
function size(){const b=$('world').getBoundingClientRect(),w=Math.max(920,Math.min(1872,Math.round(b.width*(devicePixelRatio||1.25))));yard.resize(w,w*b.height/b.width)}
addEventListener('resize',size);begin(id);size();let last=0;
function frame(t){
 if(!document.hidden&&(t-last>29||freeze)){
  const u=duration?Math.min(1,Math.max(0,(t-start)/duration)):1;
  view+=Math.sign(goalView-view)*Math.min(Math.abs(goalView-view),Math.max(0,t-last)*.00145);
  yard.draw(m,game.state,from,u,t*.001,view*view*(3-2*view));last=t;
  if(freeze&&u>=1){freeze=false;update()}
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
