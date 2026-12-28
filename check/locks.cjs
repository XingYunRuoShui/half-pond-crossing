'use strict';
// Focused acceptance scenarios. Only run against this project or other trusted local code.
const assert=require('node:assert/strict'),path=require('node:path');
const R=require(process.argv[2]?path.resolve(process.argv[2]):'../reference/tide.js'),charts=require('../starter/sheets.js');
let n=0;
function action(m,route){
 const g=R.session(m);let w=m.a+m.b+m.pool;
 for(const k of route){
   const r=g.act(k);assert.ok(r.ok,'unexpectedly refused '+k+' in '+route);
   const s=g.state;assert.equal(s.a+s.b+s.pool,w,'water count');
   assert.ok(s.a>=0&&s.a<=m.top&&s.b>=0&&s.b<=m.top&&s.pool>=0&&s.pool<=m.cap&&s.energy>=0);
 }
 return g
}
function test(name,f){f();console.log('PASS '+name);n++}
function deny(g,k,code){
 const s=JSON.stringify(g.state);const tape=g.tape,a=g.act(k);assert.equal(a.ok,false);assert.equal(a.reason,code);
 assert.equal(JSON.stringify(g.state),s);assert.equal(g.tape,tape)
}
test('R1 chart and initial state',()=>{
 assert.equal(R.maps.length,8);
 for(let [j,m] of R.maps.entries()){
   for(let [key,v]of Object.entries(charts[j]))assert.equal(m[key],v);
   assert.deepEqual(R.start(m),{a:m.a,b:m.b,pool:m.pool,boat:m.pier,trip:0,phase:m.phase,energy:m.power,turn:0,status:'live'})
 }
});
test('R2 water, power, gravity and odd remainder',()=>{
 let m=charts[3],g=action(m,'RX');assert.deepEqual([g.state.a,g.state.b,g.state.pool,g.state.energy],[2,2,1,2]);deny(g,'X','still');
 g=action(charts[4],'X');assert.deepEqual([g.state.a,g.state.b,g.state.pool,g.state.energy],[1,2,1,2]);
 g=action(charts[6],'');deny(g,'A','dry');deny(g,'B','top');
 g=action(charts[5],'a');deny(g,'a','cap');g=action(m,'RXaARaaB');deny(g,'B','power');deny(g,'a','low');
 const before=Object.freeze({...R.start(m)});assert.equal(R.apply(m,before,'X').state.a,2);assert.equal(before.a,0);
});
test('R3 passage uses pre-step phase, refusal consumes no time',()=>{
 let g=action(charts[2],'');deny(g,'L','edge');g.act('R');deny(g,'R','level');g.act('b');g.act('b');assert.equal(g.state.phase,0);
 const x=g.act('R');assert.ok(x.ok);assert.equal(g.state.boat,2);assert.equal(g.state.phase,1);
 g=action(charts[2],'RbbT');deny(g,'R','red');assert.equal(g.state.phase,1);g.act('T');g.act('T');assert.ok(g.act('R').ok)
});
test('R4 return trip, late reserve, exact limit and loss',()=>{
 let g=action(charts[4],'RAXRaBR');assert.deepEqual([g.state.trip,g.state.boat,g.state.status],[1,3,'live']);assert.equal(g.state.energy,0);
 const m={...charts[0],pool:2,cap:3,reserve:1,limit:6};
 g=action(m,'RRBBR');assert.equal(g.state.trip,1);assert.equal(g.state.status,'live');deny(g,'L','complete');
 assert.equal(g.act('b').state.status,'won');assert.equal(g.state.turn,6);deny(g,'T','ended');
 g=action(m,'RRBBRT');assert.equal(g.state.status,'out');deny(g,'b','ended')
});
test('R5 undo and reset restore clock, cargo and history',()=>{
 let g=action(charts[4],'RAXRaB'),before=g.state;g.act('R');g.act('Z');assert.deepEqual(g.state,before);assert.equal(g.tape,'RAXRaB');
 g=action(charts[0],'RRBBR');g.act('Z');assert.equal(g.state.status,'live');assert.equal(g.tape,'RRBB');g.act('R');assert.equal(g.state.status,'won');g.act('N');assert.deepEqual(g.state,R.start(charts[0]));assert.equal(g.tape,'');deny(g,'Z','empty');
 g=action(charts[0],'TTTTTTTTT');assert.equal(g.state.status,'out');g.act('Z');assert.equal(g.state.status,'live')
});
test('R6 same water and clock, different remaining energy',()=>{
 const m=charts[3],s=action(m,'RXTT').state,t=action(m,'RXaA').state;
 assert.deepEqual({...s,energy:t.energy},t);assert.deepEqual([s.energy,t.energy],[2,1]);
 assert.equal(R.nextPath(m,s).length,6);assert.equal(R.nextPath(m,t),null);
 assert.equal(action(m,'RXTTRaaBBR').state.status,'won')
});
test('R7 plan quality and replay on 8 crossings',()=>{
 const limit=[5,6,8,8,13,11,16,25];
 for(let [j,m] of charts.entries()){
  const p=R.nextPath(m,R.start(m));assert.equal(p.length,limit[j]);assert.match(p,/^[LRAaBbXT]+$/);
  const z=action(m,p);assert.equal(z.state.status,'won');assert.equal(z.tape,p);assert.equal(R.nextPath(m,z.state),'');
  assert.equal(R.nextPath({...m,limit:limit[j]-1},R.start(m)),null);
  console.log('  route',j+1,p,z.state.turn,'turns, reserve',z.state.pool,'power',z.state.energy)
 }
});
test('R8 current-state hint including undo and post-landing work',()=>{
 const m={...charts[0],reserve:1,limit:6};
 let g=action(m,'RRBBR'),a=JSON.stringify(g.state);assert.equal(R.nextPath(m,g.state),'b');assert.equal(JSON.stringify(g.state),a);
 assert.equal(R.nextPath(m,action(m,'RRBBRT').state),null);
 g=action(charts[3],'RXaA');assert.equal(R.nextPath(charts[3],g.state),null);g.act('Z');g.act('Z');assert.equal(R.nextPath(charts[3],g.state).length,6)
});
console.log(n+'/8 groups passed');
