// State and rules to implement. The same file should run in Node and the browser.
(function(scope){
 const maps=typeof module==='object'?require('./sheets.js'):scope.sheets;
 function start(m){return {a:m.a,b:m.b,pool:m.pool,boat:m.pier,trip:0,phase:m.phase,energy:m.power,turn:0,status:'live'}}
 function apply(m,s,k){throw Error('Implement apply. See brief/Assignment.md.')}
 function session(m){throw Error('Implement session.')}
 function nextPath(m,s=start(m)){throw Error('Implement a shortest valid suffix or null.')}
 const api={maps,start,apply,session,nextPath};
 if(typeof module==='object'&&module.exports)module.exports=api;else scope.HalfPond=api
})(globalThis);
