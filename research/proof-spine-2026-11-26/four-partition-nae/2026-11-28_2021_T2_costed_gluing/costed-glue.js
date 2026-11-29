function experiment(n,q,twist,remove=false){
 let events=0,pairs=0,peak=0,depth=0;const bit=i=>1n<<BigInt(i),par=x=>{let p=0;while(x){x&=x-1n;p^=1;events++}return p};
 const z=Array.from({length:q},(_,i)=>i),t=i=>q+i,mask=i=>z.reduce((a,j)=>a|(((i*19+j*13+i*j+7)%11<5)?bit(j):0n),bit(t(i)));
 const eq=(i,v)=>[mask(i),v],canon=(rows,order)=>{let a=rows.map(r=>r.slice()),k=0;for(let v of order){let p=k;while(p<a.length&&!(a[p][0]&bit(v))){p++;events++}if(p===a.length)continue;[a[k],a[p]]=[a[p],a[k]];for(let j=0;j<a.length;j++){events++;if(j!==k&&(a[j][0]&bit(v)))a[j]=[a[j][0]^a[k][0],a[j][1]^a[k][1]]}k++}if(a.some(r=>!r[0]&&r[1]))return null;return a.filter(r=>r[0])};
 const key=a=>a.map(([m,b])=>m.toString(16)+":"+b).join(",");
 // A signed inequality edge is implemented by two NAE triples with third argument 0 and 1.
 // Their combined violation count is one when the desired inequality fails, otherwise zero.
 const cost=(i,a,b)=>remove&&i===n-1?0:Number((a^b)!==(1^(twist&&i===n-1?1:0)));
 function build(lo,hi){let i=lo,j=hi%n,vars=[...new Set([...z,t(i),t(j)])].sort((a,b)=>a-b),R=new Map();if(hi-lo===1){for(let a=0;a<2;a++)for(let b=0;b<2;b++){let rows=canon([eq(i,a),eq(j,b)],vars);if(rows)R.set(key(rows),{rows,c:cost(i,a,b),a,b})}peak=Math.max(peak,R.size);return {lo,hi,vars,R,depth:1}}
 let mid=(lo+hi)>>1,A=build(lo,mid),B=build(mid,hi),union=[...new Set([...A.vars,...B.vars])].sort((a,b)=>a-b),internal=union.filter(v=>!vars.includes(v)),im=internal.reduce((a,v)=>a|bit(v),0n);
 for(let x of A.R.values())for(let y of B.R.values()){pairs++;let full=canon([...x.rows,...y.rows],[...internal,...vars]);if(!full)continue;let rows=canon(full.filter(([m])=>!(m&im)),vars),k=key(rows),c=x.c+y.c;if(!R.has(k)||R.get(k).c>c)R.set(k,{rows,c,x,y,full,union})}
 peak=Math.max(peak,R.size);return {lo,hi,vars,R,A,B,depth:Math.max(A.depth,B.depth)+1}}
 let root=build(0,n),best=[...root.R.values()].sort((a,b)=>a.c-b.c)[0];let as=new Map();
 function lift(rows,vars){let fixed=vars.filter(v=>as.has(v)).map(v=>[bit(v),as.get(v)]),r=canon([...rows,...fixed],vars);if(!r)throw Error("lift inconsistency");for(let v of vars)if(!as.has(v))as.set(v,0);for(let j=r.length-1;j>=0;j--){let [m,b]=r[j],v=vars.find(v=>m&bit(v));let rest=vars.reduce((a,w)=>a|(w!==v&&as.get(w)?bit(w):0n),0n);as.set(v,b^par(m&rest))}if([...fixed].some(([m,b])=>par(m&vars.reduce((a,v)=>a|(as.get(v)?bit(v):0n),0n))!==b))throw Error("fixed")}
 function down(node,e){if(!node.A){lift(e.rows,node.vars);return}lift(e.full,e.union);down(node.A,e.x);down(node.B,e.y)}
 lift(best.rows,root.vars);down(root,best);let word=Array.from({length:q+n},(_,i)=>as.get(i)||0).reduce((a,v,i)=>a|(v?bit(i):0n),0n);
 // Direct original NAE check, not DP recurrence.
 function direct(word){let v=0;for(let i=0;i<n;i++){if(remove&&i===n-1)continue;let a=par(mask(i)&word),b=par(mask((i+1)%n)&word)^(twist&&i===n-1?1:0);for(let c of [0,1])v+=a===b&&b===c?1:0}return v}
 let exact=direct(word);if(exact!==best.c)throw Error("bad lift");let brute=null;if(n+q<=16){brute=Infinity;for(let w=0;w<2**(n+q);w++)brute=Math.min(brute,direct(BigInt(w)));if(brute!==best.c)throw Error("bad optimum")}
 return {n,q,twist,remove,minimum:best.c,witnessWord:word.toString(16),direct:exact,brute,depth:root.depth,peak,pairs,events};
}
module.exports={experiment};
