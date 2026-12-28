'use strict'
// One continuous fourth-level playthrough using game actions, including undo.
const K=require('../reference/tide.js')
const map=K.maps[3], game=K.session(map)
function line(keys){
  for (const key of keys){
    const event=game.act(key)
    if (!event.ok) throw new Error(key+' '+event.reason)
  }
  const s=game.state, path=K.nextPath(map,s)
  const left=path===null?'no solution':path.length
  console.log(game.tape,'step',s.turn,'boat',s.boat,'locks',s.a,s.b,'pool',s.pool,
    'phase',s.phase,'power',s.energy,'trips',s.trip,s.status,'remaining',left)
}
line('RXaA')
line('ZZTT')
line('RaaBBR')
line('Z')
