function replayProbe(F,T,H,cap=1800000){
 let events=0,verified=0,novel=0;const tick=()=>{if(events===cap)throw Error("CAP");events++};let A=F.map(c=>c.slice()),key=c=>c.slice().sort((a,b)=>a-b).join(),K=new Set(A.map(key)),anchor=H.length?Math.min(...H)+1:null;
 if(T.gauge&&anchor!==null){if(!A.every(c=>K.has(key(c.map(l=>-l)))))throw Error("complement symmetry");A.push([anchor]);K.add(key([anchor]))}
 function up(guard){let a=new Map();for(let l of guard){if(a.has(Math.abs(l))&&a.get(Math.abs(l))!==Math.sign(l))return false;a.set(Math.abs(l),Math.sign(l))}let ch=true;while(ch){ch=false;for(let c of A){let sat=false,free=0,u=0;for(let l of c){tick();let z=a.get(Math.abs(l));if(z===Math.sign(l)){sat=true;break}if(z===undefined){free++;u=l}}if(sat)continue;if(!free)return false;if(free===1){a.set(Math.abs(u),Math.sign(u));ch=true}}}return true}
 let contradiction=false,limited=false;try{for(let c of T.learned){if(up(c.map(l=>-l)))throw Error("RUP mismatch");verified++;let k=key(c);if(!K.has(k)){novel++;K.add(k);A.push(c)}}contradiction=!up([]);if(T.closed&&!contradiction)throw Error("terminal mismatch")}catch(e){if(e.message!=="CAP")throw e;limited=true}
 return {verified,novel,contradiction,limited,events,anchor,gauge:T.gauge}
}
module.exports={replayProbe};
