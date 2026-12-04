console.log(JSON.stringify((function checker(){
 const ok=(b,m)=>{if(!b)throw Error(m)};
 const bit=i=>1n<<BigInt(i);
 const rank=a=>{let p=new Map();for(let v of a){while(v){let k=v.toString(2).length-1;if(p.has(k))v^=p.get(k);else{p.set(k,v);break}}}return p.size};
 const inside=(v,a)=>rank([...a,v])===rank(a);
 const span=a=>{let v=[0n];for(let r of a)v=[...v,...v.map(x=>x^r)];return [...new Set(v)]};
 const dot=(a,b)=>{let x=a&b,t=0;while(x){t^=1;x&=x-1n}return t};
 const units=d=>Array.from({length:d},(_,i)=>bit(i));
 function common(d,U,P=[]){
  let C=[...new Set([...U.flatMap(a=>span(a).slice(1)),...P,...units(d)])];
  const weight=v=>U.reduce((s,a)=>s+Number(inside(v,a)),0)+Number(inside(v,P));
  C=C.map(v=>[v,weight(v)]).sort((a,b)=>b[1]-a[1]);
  let B=[],score=0;for(let [v,w] of C)if(rank([...B,v])>B.length){B.push(v);score+=w;if(B.length===d)break}
  return {B,score,target:U.reduce((s,a)=>s+a.length,0)+P.length,candidates:C.length};
 }
 function clauses(B,events){
  return events.map(({a,b})=>{let cl=[];for(let j=0;j<B.length;j++)if(inside(B[j],a)){
   let masks=span(a),i=masks.indexOf(B[j]);ok(i>=0,"coordinate lookup"); // span doubles in row order
   let t=0;for(let k=0;k<a.length;k++)if((i>>k)&1)t^=b[k];
   cl.push(t?-(j+1):j+1);
  }ok(cl.length===a.length,"not common");return cl});
 }
 function norm(C){let seen=new Map();for(let a of C){a=[...new Set(a)].sort((x,y)=>x-y);if(a.some(x=>a.includes(-x)))continue;seen.set(a.join(","),a)}return [...seen.values()]}
 function project(C,d,keep){C=norm(C);for(let i=1;i<=d;i++)if(!keep.includes(i)){let p=C.filter(a=>a.includes(i)),n=C.filter(a=>a.includes(-i)),out=C.filter(a=>!a.includes(i)&&!a.includes(-i));for(let a of p)for(let b of n)out.push([...a.filter(x=>x!==i),...b.filter(x=>x!==-i)]);C=norm(out);if(C.some(a=>!a.length))return [[]]}return C}
 const sat=(C,d)=>!project(C,d,[]).some(a=>!a.length);
 function lift(C,d,pins){let F=C.concat(pins.map(x=>[x]));if(!sat(F,d))return null;for(let i=1;i<=d;i++){let lit=sat(F.concat([[-i]]),d)?-i:i;F.push([lit])}return F.slice(-d).reduce((z,a,i)=>a[0]>0?z|bit(i):z,0n)}
 const evalC=(C,y)=>C.every(a=>a.some(l=>Boolean(y&bit(Math.abs(l)-1))===(l>0)));
 const evalE=(E,z)=>E.every(({a,b})=>a.some((v,i)=>dot(v,z)!==b[i]));
 let planes=[],space3=[];for(let a=1n;a<8n;a++)for(let b=a+1n;b<8n;b++){let s=span([a,b]).sort((a,b)=>Number(a-b)).join(",");if(!planes.some(p=>p.key===s))planes.push({key:s,a:[a,b]})}
 space3=[[],...units(0),...Array.from({length:7},(_,i)=>[BigInt(i+1)]),...planes.map(p=>p.a),units(3)];
 let bases=[];for(let a=1n;a<8n;a++)for(let b=a+1n;b<8n;b++)for(let c=b+1n;c<8n;c++)if(rank([a,b,c])===3)bases.push([a,b,c]);
 let basisTests=0,admitted=0;
 for(let mask=0;mask<128;mask++){let U=planes.filter((_,i)=>(mask>>i)&1).map(p=>p.a);for(let P of space3){let g=common(3,U,P);let best=Math.max(...bases.map(B=>B.reduce((s,v)=>s+U.reduce((t,a)=>t+Number(inside(v,a)),0)+Number(inside(v,P)),0)));ok(g.score===best,"maximum weight");basisTests++;if(g.score===g.target)admitted++}}
 let seed=0x613a27ed;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 let projectionTests=0,pointwise=0,lifts=0,randomFixtures=120,unsat=0;
 for(let q=0;q<randomFixtures;q++){let d=3+rnd(4),B0=units(d);for(let i=0;i<3*d;i++){let a=rnd(d),b=rnd(d);if(a!==b)B0[a]^=B0[b]}
 let E=[];for(let i=0;i<4+rnd(12);i++){let a=rnd(d),b=rnd(d);if(a===b)b=(b+1)%d;let rows=[B0[a],B0[b]];if(rnd(2))rows[0]^=rows[1];E.push({a:rows,b:[rnd(2),rnd(2)]})}
 let P=B0.filter(()=>rnd(2));let g=common(d,E.map(e=>e.a),P);ok(g.score===g.target,"planted basis");let C=clauses(g.B,E),keep=g.B.map((v,i)=>inside(v,P)?i+1:0).filter(Boolean),msg=project(C,d,keep);
 let avail=new Set();for(let i=0;i<2**d;i++){let z=BigInt(i),y=g.B.reduce((v,b,j)=>v|(dot(b,z)?bit(j):0n),0n);ok(evalC(C,y)===evalE(E,z),"pointwise");pointwise++;if(evalE(E,z))avail.add(keep.reduce((v,k)=>v|(y&bit(k-1)),0n).toString())}
 if(!avail.size)unsat++;
 for(let a=0;a<2**keep.length;a++){let y=keep.reduce((v,k,j)=>v|(((a>>j)&1)?bit(k-1):0n),0n);let want=avail.has(y.toString());ok(evalC(msg,y)===want,"projection");projectionTests++;if(want){let pins=keep.map(k=>y&bit(k-1)?k:-k),w=lift(C,d,pins);ok(w!==null&&evalC(C,w)&&pins.every(l=>Boolean(w&bit(Math.abs(l)-1))===(l>0)),"lift");lifts++}}
 }
 let large=[];for(let d of [16,32,48]){let B0=units(d);for(let i=0;i<5*d;i++){let a=rnd(d),b=rnd(d);if(a!==b)B0[a]^=B0[b]}
 let E=[];for(let i=0;i<d;i++)for(let j=i+1;j<d;j++)E.push({a:[B0[i]^B0[j],B0[j]],b:[0,1]});
 let P=B0.slice(0,d/2),g=common(d,E.map(e=>e.a),P);ok(g.score===g.target,"large basis");let C=clauses(g.B,E),keep=g.B.map((v,i)=>inside(v,P)?i+1:0).filter(Boolean),msg=project(C,d,keep);ok(msg.length===keep.length*(keep.length-1)/2,"complete graph projection");let w=lift(C,d,[keep[0]]);ok(w!==null&&evalC(C,w),"large witness");large.push({d,factors:E.length,candidates:g.candidates,boundary:keep.length,message:msg.length});
 }
 // Graph-coloring obstruction: vertex planes and edge difference planes.
 let U=[[1n,2n],[4n,8n],[5n,10n]],g=common(4,U);ok(g.score<g.target,"coloring obstruction");
 return {basisTests,admitted,randomFixtures,pointwise,projectionTests,lifts,unsat,large,obstruction:{score:g.score,target:g.target},failures:0}
})(),null,2));
