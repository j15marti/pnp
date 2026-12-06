/* M49-RHY finite integer controls; run node 2026-12-06_0527Z_CASCADE_RESET_HYBRID_check.js */
function check(){
 let seed=49127,checks=0;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}function ok(x){checks++;if(!x)throw Error("assertion "+checks)}
 const pol=Array.from({length:4},(_,i)=>[i&1,(i>>1)&1]);
 for(let trial=0;trial<512;trial++){
  // r is hidden tape, local observations o,p. Child payoff z; a bounds |z| (acceptance envelope).
  const tape=Array.from({length:8},()=>({o:rnd(2),p:rnd(2),z:Array.from({length:4},()=>rnd(9)-4)}));
  let c=Array.from({length:16},()=>[0,0]),f=c.map(()=>[7+2*rnd(2),7+2*rnd(2)]);
  function idx(o,p,a,b){return 8*o+4*p+2*a+b}
  for(const r of tape)for(let a=0;a<2;a++)for(let b=0;b<2;b++){let z=r.z[2*a+b],h=idx(r.o,r.p,a,b);c[h][z<0?1:0]+=Math.abs(z)}
  for(const x of pol)for(const y of pol){let direct=0,pert=0,env=0,agg=0,aggPert=0;
   for(const r of tape){let a=x[r.o],b=y[r.p],z=r.z[2*a+b],h=idx(r.o,r.p,a,b);direct+=z;pert+=z*f[h][z<0?1:0];env+=Math.abs(z)}
   for(let o=0;o<2;o++)for(let p=0;p<2;p++){let h=idx(o,p,x[o],y[p]);agg+=c[h][0]-c[h][1];aggPert+=c[h][0]*f[h][0]-c[h][1]*f[h][1]}
   ok(direct===agg);ok(pert===aggPert);ok(Math.abs(pert-8*direct)<=env)
  }
  // One-sided private observation and a later outer chance approximation.
  let u=Array.from({length:2},()=>Array(2).fill(0)),up=u.map(a=>a.slice()),m=Array.from({length:2},()=>[7+2*rnd(2),7+2*rnd(2)]);
  let inner=Array.from({length:2},()=>Array.from({length:2},()=>[7+2*rnd(2),7+2*rnd(2)]));
  for(const r of tape)for(let a=0;a<2;a++){let z=r.z[2*a];u[r.o][a]+=z;up[r.o][a]+=z*inner[r.o][a][z<0?1:0]}
  let best=up.map(v=>Math.max(...v)),outer=best.map((z,o)=>m[o][z<0?1:0]),approx=best.reduce((s,z,o)=>s+z*outer[o],0);
  let max=-Infinity;
  for(const x of pol){let v=0,vp=0,e=0;for(const r of tape){let a=x[r.o],z=r.z[2*a];v+=z;vp+=z*inner[r.o][a][z<0?1:0]*outer[r.o];e+=Math.abs(z)}max=Math.max(max,vp);ok(Math.abs(vp-64*v)<=17*e)}
  ok(max===approx)
 }
 // Full reveal vs genuine persistent private bit: row guesses hidden fair bit (no observation).
 ok(Math.max(1,1)/2===0.5);ok((Math.max(1,0)+Math.max(0,1))/2===1);
 // Equality of two counts via selector f or NOT g; accepting count equals half iff equal.
 for(let k=0;k<=7;k++){let M=2**k;for(let a=0;a<=M;a++)for(let b=0;b<=M;b++)ok((a+M-b===M)===(a===b))}
 return {checks,seed}
}
console.log(JSON.stringify(check()));
