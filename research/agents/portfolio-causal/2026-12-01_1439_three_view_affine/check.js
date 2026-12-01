'use strict';
function run(corpus){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const parity=x=>{let p=0;while(x){x&=x-1;p^=1}return p};
 function consistent(rows,n){const piv=new Map();for(let x of rows){while(x){let low=x&-x;if(low===(1n<<BigInt(n)))return false;if(!piv.has(low)){piv.set(low,x);break}x^=piv.get(low)}}return true}
 function basis(rows){let b=[];for(let a of rows){let x=a;for(let p of b)x=Math.min(x,x^p);if(x){b.push(x);b.sort((a,b)=>b-a)}}return b}
 function view(a,x){return a.reduce((s,v,j)=>s|(parity(v&x)<<j),0)}
 function decision(d,views,groups,A,B,c,affine){
   const off=[];let n=0;for(let g of groups){off.push(n);n+=affine?views[g].length+1:2**views[g].length}
   const rows=[];if(affine){
     for(let k=0;k<=d;k++)for(let i=0;i<A.length;i++){
       let r=0n;
       for(let j=0;j<groups.length;j++)if(A[i][j]){
         if(k===d)r^=1n<<BigInt(off[j]);
         else views[groups[j]].forEach((v,l)=>{if(v&(1<<k))r^=1n<<BigInt(off[j]+1+l)});
       }
       if(k===d?c[i]:(B[i]>>k)&1)r^=1n<<BigInt(n);rows.push(r);
     }
   }else for(let x=0;x<2**d;x++)for(let i=0;i<A.length;i++){
     let r=0n;for(let j=0;j<groups.length;j++)if(A[i][j])r^=1n<<BigInt(off[j]+view(views[groups[j]],x));
     if(parity(B[i]&x)^c[i])r^=1n<<BigInt(n);rows.push(r);
   }
   return consistent(rows,n)
 }
 let seed=123987;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 let yes=0,no=0;
 for(let t=0;t<1200;t++){
   let d=1+rnd(5),views=Array.from({length:3},()=>basis(Array.from({length:rnd(d+2)},()=>rnd(2**d))));
   let groups=Array.from({length:3+rnd(5)},(_,i)=>i<3?i:rnd(3)),m=1+rnd(7),A=Array.from({length:m},()=>groups.map(()=>rnd(2)));
   let B=Array.from({length:m},()=>rnd(2**d)),c=Array.from({length:m},()=>rnd(2));
   if(t%2===0){let masks=groups.map(g=>views[g].reduce((s,v)=>s^(rnd(2)?v:0),0)),cs=groups.map(()=>rnd(2));B=A.map(row=>row.reduce((s,a,j)=>s^(a?masks[j]:0),0));c=A.map(row=>row.reduce((s,a,j)=>s^(a?cs[j]:0),0))}
   let q=decision(d,views,groups,A,B,c,false),l=decision(d,views,groups,A,B,c,true);
   assert(q===l,"three views");if(q)yes++;else no++;
 }
 let views=Array.from({length:7},(_,i)=>{let n=i+1;return basis(Array.from({length:7},(_,j)=>j+1).filter(a=>!parity(a&n)))});
 let groups=[0,1,2,3,4,5,6],A=[[1,1,1,0,0,0,0],[1,0,0,1,1,0,0],[0,1,0,1,0,1,0],[1,1,0,1,0,0,1]],B=[0,0,0,1],c=[0,0,0,0];
 assert(decision(3,views,groups,A,B,c,false),"Fano nonlinear feasible");
 assert(!decision(3,views,groups,A,B,c,true),"Fano affine infeasible");
 let fanoDeals=0;for(let x=0;x<8;x++){let f=views.map((_,i)=>{let p=Array.from({length:7},(_,j)=>j+1).filter(a=>!parity(a&(i+1)));return parity(p[0]&x)*parity(p[1]&x)});A.forEach((r,i)=>assert(r.reduce((s,a,j)=>s^(a&f[j]),0)===parity(B[i]&x),"explicit Fano"));fanoDeals++}
 // Adaptive selection trap: Q0=true, Q1=not answer0, endpoint=answer1=1.
 let trap=[];for(let a=0;a<2;a++)for(let b=0;b<2;b++)if(b===1)trap.push([a===1,b===1-a]);
 assert(!trap.some(r=>r.every(Boolean))&&[0,1].every(j=>trap.some(r=>r[j])),"selector trap");
 // exact fixed/adaptive raw probes with linear observations and vector target.
 function optimum(d,H,R){let best=d;for(let mask=0;mask<2**d;mask++){let b=basis(H.concat(Array.from({length:d},(_,j)=>1<<j).filter(v=>v&mask)));if(basis(b.concat(R)).length===b.length)best=Math.min(best,Array.from({length:d},(_,j)=>(mask>>j)&1).reduce((a,b)=>a+b,0))}return best}
 function treeDepth(d,H,R){let fs=new Map();for(let x=0;x<2**d;x++){let k=view(H,x);if(!fs.has(k))fs.set(k,[]);fs.get(k).push(x)};const D=(xs)=>{if(xs.every(x=>view(R,x)===view(R,xs[0])))return 0;let best=d;for(let j=0;j<d;j++){let a=xs.filter(x=>!(x&(1<<j))),b=xs.filter(x=>x&(1<<j));if(a.length&&b.length)best=Math.min(best,1+Math.max(D(a),D(b)))}return best};return Math.max(...[...fs.values()].map(D))}
 for(let i=0;i<300;i++){let d=1+rnd(4),H=basis(Array.from({length:rnd(d+1)},()=>rnd(2**d))),R=basis(Array.from({length:1+rnd(d+1)},()=>rnd(2**d)));assert(optimum(d,H,R)===treeDepth(d,H,R),"peek optimality")}
 let rings=[];for(let n of [4,6,8,10,12,24,48,96]){let count=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let x=[a,b];while(x.length<n)x.push(1^x.at(-1)^x.at(-2));if(x.every((v,i)=>v+x[(i+1)%n]+x[(i+2)%n]===1))count++}if(n<=12){let brute=0;for(let x=0;x<2**n;x++)if(Array.from({length:n},(_,i)=>((x>>i)&1)+((x>>((i+1)%n))&1)+((x>>((i+2)%n))&1)).every(s=>s===1))brute++;assert(brute===count,"ring")}rings.push([n,count])}
 let random40=null;if(corpus){let it=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");assert(it,"corpus");let h=2166136261;for(let ch of it.dimacs)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;assert(it.dimacs.length*8===it.encoded_bits_ascii&&h.toString(16).padStart(8,"0")===it.checksum_fnv1a32,"corpus integrity");let cnf=it.dimacs.trim().split("\n").filter(x=>!x.startsWith("p")&&!x.startsWith("c")).map(x=>x.trim().split(/\s+/).map(Number).filter(Boolean)),nodes=0;
 function dpll(F){nodes++;while(true){if(F.some(c=>c.length===0))return false;if(!F.length)return true;let unit=F.find(c=>c.length===1);if(!unit)break;let l=unit[0];F=F.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l))}
 let freq=new Map();for(let c of F)for(let l of c)freq.set(Math.abs(l),(freq.get(Math.abs(l))||0)+1);let v=[...freq].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];return dpll(F.concat([[v]]))||dpll(F.concat([[-v]]))}
 let sat=dpll(cnf);assert(!sat,"RANDOM-40 expected UNSAT");random40={bits:it.encoded_bits_ascii,fnv:it.checksum_fnv1a32,nodes,sat};}
 return {threeViewGames:1200,yes,no,fanoDeals,peekComparisons:300,adaptiveTrap:trap,rings,random40}
}
const fs=require('fs');
console.log(JSON.stringify(run(process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null),null,2));
