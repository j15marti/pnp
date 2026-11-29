const bit=i=>1n<<BigInt(i),low=x=>x&-x;
 function rado(groups,mask,c){
  let elems=[],by=groups.map((g,i)=>g.forms.map(f=>{let e=elems.length;elems.push({i,v:f&mask,f});return e})),I=new Set,S;
  for(;;){let selected=[...I].sort((a,b)=>a-b),chosen=new Map(selected.map(e=>[elems[e].i,e])),B=new Map;
   for(let j=0;j<selected.length;j++){let v=elems[selected[j]].v,rep=bit(j);while(v){let k=low(v);if(!B.has(k)){B.set(k,[v,rep]);break}let [w,t]=B.get(k);v^=w;rep^=t;c.xor+=2}if(!v)throw Error("dependent")}
   let prev=new Map,Q=[];for(let i=0;i<by.length;i++)if(!chosen.has(i))for(let e of by[i]){prev.set(e,-1);Q.push(e)}
   let target=-1;for(let j=0;j<Q.length&&target<0;j++){let e=Q[j];c.queue++;if(I.has(e)){for(let f of by[elems[e].i])if(!I.has(f)&&!prev.has(f)){prev.set(f,e);Q.push(f)}continue}let v=elems[e].v,rep=0n;while(v){let k=low(v);if(!B.has(k))break;let [w,t]=B.get(k);v^=w;rep^=t;c.xor+=2}if(v){target=e;break}while(rep){let k=low(rep),f=selected[k.toString(2).length-1];rep^=k;if(!prev.has(f)){prev.set(f,e);Q.push(f)}}}
   if(target<0){S=[...new Set(Q.map(e=>elems[e].i))].sort((a,b)=>a-b);break}
   for(let e=target;e>=0;e=prev.get(e)){if(I.has(e))I.delete(e);else I.add(e)}c.augment++;
  }
  let selected=[...I].sort((a,b)=>a-b),core=new Set(S),outside=selected.filter(e=>!core.has(elems[e].i));
  function rank(rows){let B=new Map;for(let v of rows)while(v){let k=v.toString(2).length-1;c.check++;if(!B.has(k)){B.set(k,v);break}v^=B.get(k)}return B.size}
  let rows=S.flatMap(i=>groups[i].forms.map(f=>f&mask)),r=rank(rows);
  if(rank(selected.map(e=>elems[e].v))!==selected.length||new Set(selected.map(e=>elems[e].i)).size!==selected.length||selected.length!==groups.length-S.length+r||outside.length!==groups.length-S.length||rank([...rows,...outside.map(e=>elems[e].v)])!==r+outside.length)throw Error("certificate");
  let encode=e=>({group:elems[e].i,form:elems[e].f.toString(16)});
  return {S,rank:r,selected:selected.map(encode),outside:outside.map(encode),deficiency:groups.length-selected.length}
 }

function tagged(rado){
 const bit=i=>1n<<BigInt(i),low=x=>x&-x,p=v=>{let t=0;while(v){v^=low(v);t^=1}return t};
 function rank(rows){let M=new Map;for(let v of rows)while(v){let i=v.toString(2).length-1;if(M.has(i))v^=M.get(i);else{M.set(i,v);break}}return M.size}
 function prepare(groups,h,tags){let C=bit(h),mask=C-1n,B=new Map;for(let v of tags)while(v){let k=low(v);if(B.has(k))v^=B.get(k);else{B.set(k,v);break}}let reduce=v=>{for(let [k,w] of [...B].sort((a,b)=>a[0]<b[0]?-1:1))if(v&k)v^=w;return v},projected=groups.map(g=>({forms:g.forms.map(f=>reduce(f&mask)),owners:g.owners})),c={xor:0,queue:0,augment:0,check:0},r=rado(projected,mask,c),selected=r.outside.map(q=>({group:q.group,form:groups[q.group].forms.find(f=>reduce(f&mask)===BigInt("0x"+q.form))})),rows=[...tags,...r.S.flatMap(i=>groups[i].forms.map(f=>f&mask))],rank0=rank(rows);if(selected.some(q=>q.form===undefined)||rank([...rows,...selected.map(q=>q.form&mask)])!==rank0+selected.length||selected.length!==groups.length-r.S.length)throw Error("tag lift rank");return {core:r.S,rank0,peeled:selected.length,c}}
 function energy(g,a,mask,C){let sum=0;for(let x of g)if(!x.forms.some(f=>p(f&a&mask)^Number(Boolean(f&C))))sum+=x.weight;return sum}
 let seed=201129,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n},summary={randomCases:0,tagTargets:0,feasibleTagTargets:0,peeled:0,assignmentEnergyChecks:0,rankChecks:0};
 for(let k=0;k<160;k++){let h=6,C=bit(h),mask=C-1n,tags=Array.from({length:1+rand(3)},()=>BigInt(1+rand(63))),groups=Array.from({length:2+rand(10)},(_,i)=>({owners:[i],forms:Array.from({length:2+rand(2)},()=>BigInt(1+rand(63))^(rand(2)?C:0n)),weight:1+rand(7)})),r=prepare(groups,h,tags),core=r.core.map(i=>groups[i]),full=new Map,small=new Map;for(let a=0n;a<64n;a++){let target=tags.map(t=>p(t&a)).join(""),e=energy(groups,a,mask,C),f=energy(core,a,mask,C);full.set(target,Math.min(full.get(target)??Infinity,e));small.set(target,Math.min(small.get(target)??Infinity,f));summary.assignmentEnergyChecks+=2}for(let [t,v] of full)if(v!==small.get(t))throw Error("energy mismatch");summary.randomCases++;summary.tagTargets+=2**tags.length;summary.feasibleTagTargets+=full.size;summary.peeled+=r.peeled;summary.rankChecks+=r.c.check}
 let growth=[];for(let k of [4,16,64,256,512])for(let no of [false,true]){let h=k+2,C=bit(h),mask=C-1n,groups=[];for(let a=0;a<4;a++){if(!no&&a===3)continue;groups.push({owners:[a],forms:[1n^((a&1)?C:0n),2n^((a&2)?C:0n)],weight:2+a})}let tags=Array.from({length:Math.floor(k/4)},(_,i)=>bit(i+2));for(let i=0;i<k;i++)groups.push({owners:[i+4],forms:[1n,bit(i+2)],weight:1+i%5});let r=prepare(groups,h,tags);if(r.peeled!==k-tags.length)throw Error("growth peel");let checks=0,minima=[];for(let t=0;t<4;t++){let a=0n;for(let i=0;i<k;i++)if(i>=tags.length||((i+t)%4)<2)a|=bit(i+2);let e=Infinity,f=Infinity;for(let j=0;j<4;j++){e=Math.min(e,energy(groups,a^BigInt(j),mask,C));f=Math.min(f,energy(r.core.map(i=>groups[i]),a^BigInt(j),mask,C));checks+=2}if(e!==f||((e>0)!==no))throw Error("growth cost");minima.push(e)}growth.push({k,no,h,protectedTags:tags.length,groups:groups.length,coreGroups:r.core.length,peeled:r.peeled,rank0:r.rank0,checks,minima,c:r.c})}return {summary,growth}
}
console.log(JSON.stringify(tagged(rado),null,2));
