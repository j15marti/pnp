// AQP49 conditional quotient spectral checks; Node.js, deterministic seed.
function check(){
 let seed=416493; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 const par=x=>{let p=0;while(x){p^=1;x&=x-1}return p}, sign=x=>1-2*par(x);
 const span=rows=>{let a=new Set([0]);for(const r of rows)for(const v of [...a])a.add(v^r);return a};
 const add=(a,b)=>new Set([...a].flatMap(x=>[...b].map(y=>x^y)));
 const assert=(x,m)=>{if(!x)throw Error(m)};
 let cases=0,supportChecks=0,biasChecks=0,catalystChecks=0,coverChecks=0,historyChecks=0,gameChecks=0;
 for(let t=0;t<220;t++){
  const n=4+rand(5),d=1+rand(Math.min(n,5)),K=1<<d,w=(n%2===0&&rand(2))?2:1,L=n/w,q=rand(Math.min(3,L)+1);
  let rows=Array.from({length:n},(_,i)=>i<d?1<<i:rand(K));
  for(let i=n-1;i>0;i--){let j=rand(i+1);[rows[i],rows[j]]=[rows[j],rows[i]]}
  const offset=rand(1<<n),groups=Array.from({length:L},(_,i)=>rows.slice(i*w,(i+1)*w));
  const vals=Array.from({length:K},(_,x)=>groups.map((g,i)=>g.reduce((v,r,j)=>v|((par(x&r)^((offset>>(i*w+j))&1))<<j),0)));
  let balls=[new Set([0])];for(const g of groups){let V=span(g);for(let i=Math.min(q,balls.length);i>=1;i--){if(!balls[i])balls[i]=new Set();balls[i]=new Set([...balls[i],...add(balls[i-1],V)])}}
  const D=new Set(balls.flatMap(v=>[...v])), weights=Array.from({length:K},()=>rand(8)),tot=weights.reduce((a,b)=>a+b,0)||1;
  if(!weights.some(Boolean))weights[0]=1;
  const eta=Math.max(...Array.from({length:K},(_,x)=>[...D].reduce((sum,y)=>sum+weights[x^y]/tot,0)));
  const C=rand(3),catal=1<<C,M=catal*(1+rand(4)), maps=[];
  for(let x=0;x<K;x++){let states=Array.from({length:M},(_,i)=>i);for(let i=M-1;i>0;i--){let j=rand(i+1);[states[i],states[j]]=[states[j],states[i]]}maps.push(states.slice(0,catal));}
  // injective for each x, models exact restoration capacity
  function tree(depth){if(depth===0||rand(4)===0)return {out:rand(3)-1};return {i:rand(L),ch:Array.from({length:1<<w},()=>tree(depth-1))}}
  function ev(tr,x){while(tr.out===undefined)tr=tr.ch[vals[x][tr.i]];return tr.out}
  let corr=0;
  for(let a=0;a<K;a++)for(let z=0;z<M;z++){
   const tr=tree(q),g=Array.from({length:K},(_,x)=>ev(tr,x));
   for(let b=0;b<K;b++)if(!D.has(b)){assert(g.reduce((s,v,x)=>s+v*sign(x&b),0)===0,"support");supportChecks++}
   for(let x=0;x<K;x++)if(maps[x].includes(z))corr+=weights[a]/tot*g[x]*sign(x&a)/(K*catal);
  }
  assert(Math.abs(corr)<=Math.sqrt(M*eta/catal)+1e-10,"catalytic spectral bound");catalystChecks++;
  // ordinary nonlinear advice case: all leaves with arbitrary output
  const h=1+rand(4),adv=Array.from({length:K},()=>rand(h));corr=0;
  for(let a=0;a<K;a++)for(let z=0;z<h;z++){let tr=tree(q);for(let x=0;x<K;x++)if(adv[x]===z)corr+=weights[a]/tot*ev(tr,x)*sign(a&x)/K}
  assert(Math.abs(corr)<=Math.sqrt(h*eta)+1e-10,"ordinary spectral bound");biasChecks++;
  if(d<=4){
   const A=Array.from({length:rand(d+1)},()=>rand(K)),U=span(A),cover=add(U,D);
   for(let a=0;a<K;a++){
    let fibers=new Map();for(let x=0;x<K;x++){const key=A.map(v=>par(v&x)).join("");if(!fibers.has(key))fibers.set(key,[]);fibers.get(key).push(x)}
    const memo=new Map();
    function solve(xs,depth){if(xs.every(x=>par(x&a)===par(xs[0]&a)))return true;if(!depth)return false;let key=xs.join(",")+":"+depth;if(memo.has(key))return memo.get(key);let ok=false;
     for(let i=0;i<L;i++){let p=new Map();for(const x of xs){let v=vals[x][i];if(!p.has(v))p.set(v,[]);p.get(v).push(x)}if(p.size>1&&[...p.values()].every(b=>solve(b,depth-1))){ok=true;break}}
     memo.set(key,ok);return ok}
    assert([...fibers.values()].every(xs=>solve(xs,q))===cover.has(a),"linear covering criterion");coverChecks++;
   }
  }
  cases++;
 }
 // feedback histories, fixed deterministic policy. Each attainable answer prefix has affine fiber.
 for(let t=0;t<150;t++){const n=2+rand(6),K=1<<n,depth=1+rand(5);
  const mk=k=>k===0?null:{a:rand(K),left:mk(k-1),right:mk(k-1)};
  const tr=mk(depth),f=new Map();
  for(let x=0;x<K;x++){let v=tr,history="",rows=[];while(v){let b=par(x&v.a);rows.push(v.a);history+=b;if(!f.has(history))f.set(history,{rows:[...rows],xs:[]});f.get(history).xs.push(x);v=b?v.right:v.left}}
  for(const [h,{rows,xs}] of f){const expected=Array.from({length:K},(_,x)=>x).filter(x=>rows.every((a,i)=>par(a&x)===Number(h[i])));assert(expected.join()===xs.join(),"feedback affine fiber");assert(xs.length*span(rows).size===K,"feedback rank size");historyChecks++}
 }
 // canonical bit decision wrapper for arbitrary witness sets, including no witness
 for(let k=1;k<=3;k++){const M=1<<k;for(let mask=0;mask<(1<<M);mask++){let first=Array.from({length:M},(_,i)=>i).find(i=>mask>>i&1);
  for(let j=0;j<k;j++){let win=Array.from({length:M},(_,b)=>b).some(b=>(mask>>b&1)&&(b>>j&1)&&Array.from({length:M},(_,c)=>c).every(c=>c>=b||!(mask>>c&1)));assert(win===Boolean(first!==undefined&&(first>>j&1)),"canonical bit game");gameChecks++}
 }}
 return {cases,supportChecks,biasChecks,catalystChecks,coverChecks,historyChecks,gameChecks,failures:0};
}
console.log(JSON.stringify(check(),null,2));
