// Target-filtered affine cut DP, small Horn grains, independent brute controls.
"use strict";
const assert=(c,m="assertion")=>{if(!c)throw Error(m)};
let ops=0,cap=Infinity;
function tick(){if(++ops>cap)throw Error("CAP")}
const bit=i=>1n<<BigInt(i);
const pivot=x=>x.toString(2).length-1;
function basis(vs){let B=new Map();for(let x of vs){tick();while(x){tick();let p=pivot(x);if(B.has(p))x^=B.get(p);else{B.set(p,x);break}}}return [...B.values()]}
function member(vs,x){let B=new Map(vs.map(x=>[pivot(x),x]));while(x){tick();let p=pivot(x);if(!B.has(p))return false;x^=B.get(p)}return true}
// Compute A intersect (target+B) without enumerating either space.
// Gaussian rows carry the A-side contribution. Zero reductions generate intersection.
function coset(A,B,target){let rows=new Map(),ker=[];
 for(let [v,a] of [...A.map(x=>[x,x]),...B.map(x=>[x,0n])]){
  tick();while(v){tick();let p=pivot(v);if(!rows.has(p)){rows.set(p,[v,a]);break}let [w,c]=rows.get(p);v^=w;a^=c}
  if(!v&&a)ker.push(a)
 }
 let v=target,a=0n;while(v){tick();let p=pivot(v);if(!rows.has(p))return null;let [w,c]=rows.get(p);v^=w;a^=c}
 return {a,K:basis(ker)}
}
function span(B){let s=[0n];for(let x of B)s=s.concat(s.map(y=>y^x));return s}
function close(n,rules,pin){let z=pin,changed=true;while(changed){changed=false;for(let [body,h] of rules){tick();if((z&body)===body){if(h<0)return null;let y=z|bit(h);if(y!==z){changed=true;z=y}}}}return z}
function val(cols,z){let a=0n;for(let i=0;i<cols.length;i++){tick();if(z&bit(i))a^=cols[i]}return a}
function image(g){let r=basis(g.cols).length, M=new Map(),n=g.cols.length;
 for(let i=0;i<(1<<n);i++){tick();let z=BigInt(i),k=z.toString(2).replace(/0/g,"").length;if(k>r)continue;let q=close(n,g.rules,z);if(q!==null){let v=val(g.cols,q);M.set(v,q)}}
 return M
}
function actual(g){let M=new Map();for(let i=0;i<(1<<g.cols.length);i++){let z=BigInt(i);if(g.rules.every(([b,h])=>(z&b)!==b||(h>=0&&!!(z&bit(h)))))M.set(val(g.cols,z),z)}return M}
function makeTree(U,l,r){let t={l,r};if(r-l===1){t.B=U[l];return t}let m=(l+r)>>1;t.left=makeTree(U,l,m);t.right=makeTree(U,m,r);t.B=basis([...t.left.B,...t.right.B]);return t}
function outside(t,O,target){t.C=coset(t.B,O,target);if(t.left){outside(t.left,basis([...O,...t.right.B]),target);outside(t.right,basis([...O,...t.left.B]),target)}}
function solve(gs,target,filtered=true,limit=Infinity){ops=0;cap=limit;let max=0,joins=0,width=0,pre=0;try{
 let M=gs.map(image);if(M.some(m=>m.size===0))return {sat:false,ops,max,joins,width,pre};
 let base=M.map(m=>m.keys().next().value), U=M.map((m,i)=>basis([...m.keys()].map(x=>x^base[i])));
 let b=base.reduce((x,y)=>x^y,target), t=makeTree(U,0,U.length);if(!member(t.B,b))return {sat:false,ops,max,joins,width,pre};
 if(filtered)outside(t,[],b);pre=ops;
 function run(t){let R=new Map();let allowed=x=>!filtered||!!t.C&&member(t.C.K,x^t.C.a);
 if(filtered){assert(t.C);width=Math.max(width,t.C.K.length)}
 if(!t.left){for(let [x,z] of M[t.l]){tick();if(allowed(x^base[t.l]))R.set(x^base[t.l],z)}}
 else{let a=run(t.left),c=run(t.right);for(let x of a.keys())for(let y of c.keys()){tick();joins++;let z=x^y;if(allowed(z)&&!R.has(z))R.set(z,[x,y])}t.a=a;t.c=c}
 t.R=R;max=Math.max(max,R.size);return R}
 let R=run(t),sat=R.has(b),w=[];
 function rec(t,x){let z=t.R.get(x);if(!t.left)w[t.l]=z;else{rec(t.left,z[0]);rec(t.right,z[1])}}
 if(sat){rec(t,b);assert(w.reduce((s,z,i)=>s^val(gs[i].cols,z),0n)===target);assert(w.every((z,i)=>gs[i].rules.every(([a,h])=>(z&a)!==a||(h>=0&&!!(z&bit(h))))))}
 return {sat,ops,max,joins,width,pre}
 }catch(e){if(e.message!=="CAP")throw e;return {capped:true,ops:ops-1,max,joins,width,pre}}
 finally{cap=Infinity}}
let seed=1937;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function brute(gs,b){let R=new Set([0n]);for(let g of gs){let Q=new Set();for(let x of R)for(let y of actual(g).keys())Q.add(x^y);R=Q}return R.has(b)}
function check(){let random=0,local=0,cut=0,yes=0,no=0;
 for(let i=0;i<600;i++){let g=2+rnd(5),d=1+rnd(8),gs=[];
 for(let j=0;j<g;j++){let n=1+rnd(5),cols=Array.from({length:n},()=>BigInt(rnd(1<<d))),rules=Array.from({length:rnd(7)},()=>[BigInt(rnd(1<<n)),rnd(n+1)-1]);gs.push({cols,rules})}
 for(let q of gs){let a=image(q),b=actual(q);assert(a.size===b.size&&[...a.keys()].every(x=>b.has(x)));local++}
 let b=BigInt(rnd(1<<d)),f=solve(gs,b),u=solve(gs,b,false),expected=brute(gs,b);assert(f.sat===expected&&u.sat===expected);random++;if(expected)yes++;else no++;
 // independently verify affine intersection construction
 let A=basis(gs[0].cols),B=basis(gs.slice(1).flatMap(q=>q.cols)),C=coset(A,B,b),E=span(A).filter(x=>member(B,x^b)),G=C?span(C.K).map(x=>x^C.a):[];assert(E.length===G.length&&E.every(x=>G.includes(x)));cut++;
 }
 // Ring equalities. Grain 0 forbids both its bits 1. Neighbours pin the
 // incident bits (one zero for SAT, both one for UNSAT). Affine hull passes.
 let scaling=[];for(let g of [8,16,32,64,128,256])for(let sat of [true,false]){
 let gs=Array.from({length:g},(_,i)=>({cols:[bit((i+g-1)%g),bit(i)],rules:i===0?[[3n,-1]]:i===1?[[0n,0]]:i===g-1?(sat?[[2n,-1]]:[[0n,1]]):[]}));
 let f=solve(gs,0n,true,1000000),u=solve(gs,0n,false,1000000);assert(f.sat===sat);if(!u.capped)assert(u.sat===sat);scaling.push({g,sat,filtered:f,unfiltered:u})
 }
 return {random,local,cut,yes,no,scaling}
}

console.log(JSON.stringify(check(),null,2));
