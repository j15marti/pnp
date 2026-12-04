'use strict';
function research(){
 const assert=(p,msg)=>{if(!p)throw Error(msg)};
 let seed=20261204; function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 const range=n=>Array.from({length:n},(_,i)=>i);
 function sat(cl,s,a){return s===1?(a[cl[0]]>a[cl[1]]||a[cl[0]]>a[cl[2]]):(a[cl[0]]<a[cl[1]]||a[cl[0]]<a[cl[2]])}
 function pure(g,box,x,stat){
  stat.q++;const a={},hi={};for(const v of g.vars){stat.tick();let [l,h]=box[v]||[1,x];if(l>h)return null;a[v]=g.s===1?l:x+1-h;hi[v]=g.s===1?h:x+1-l}
  let changed=true;while(changed){changed=false;for(const [v,b,c] of g.cs){stat.tick();const z=1+Math.min(a[b],a[c]);if(z>a[v]){if(z>hi[v])return null;a[v]=z;changed=true;stat.tick()}}}
  if(g.s===-1)for(const v of g.vars){stat.tick();a[v]=x+1-a[v]}return a
 }
 const mkStat=(cap=2000000)=>({q:0,w:0,tick(n=1){this.w+=n;if(this.w>cap)throw Error("CAP")}});
 function solve(gs,n,x,root,mode,cap=2000000){
  const stat=mkStat(cap);
  try{
   const adj=Array.from({length:gs.length+n},()=>[]),inc=Array.from({length:n},()=>[]);stat.tick(gs.length+n);
   for(let j=0;j<gs.length;j++)for(const v of gs[j].vars){stat.tick();inc[v].push(j)}
   for(let v=0;v<n;v++)if(inc[v].length>1)for(const j of inc[v]){stat.tick();adj[j].push(gs.length+v);adj[gs.length+v].push(j)}
   const seen=new Set(),boxes={},children={},ans={};
   function visit(node,par){
    stat.tick();assert(!seen.has(node),"cycle");seen.add(node);const cs=adj[node].filter(z=>z!==par);children[node]=cs;
    if(node>=gs.length){let l=1,h=x;for(const c of cs){const b=visit(c,node);if(!b)return null;l=Math.max(l,b[0]);h=Math.min(h,b[1]);stat.tick()}return l<=h?[l,h]:null}
    const box={};boxes[node]=box;
    for(const c of cs){const b=visit(c,node);if(!b)return null;box[c-gs.length]=b;stat.tick()}
    const g=gs[node],w=pure(g,box,x,stat);if(!w)return null;
    if(par===-1){Object.assign(ans,w);stat.tick(g.vars.length);return [1,x]}
    const v=par-gs.length;
    if(mode==="enum"){let lo=x+1,hi=0;for(let t=1;t<=x;t++){stat.tick();if(pure(g,{...box,[v]:[t,t]},x,stat)){lo=Math.min(lo,t);hi=Math.max(hi,t)}}return lo<=hi?[lo,hi]:null}
    let lo=1,hi=x;
    while(lo<hi){stat.tick();let mid=Math.floor((lo+hi)/2);if(pure(g,{...box,[v]:[1,mid]},x,stat))hi=mid;else lo=mid+1}const low=lo;
    lo=1;hi=x;while(lo<hi){stat.tick();let mid=Math.ceil((lo+hi)/2);if(pure(g,{...box,[v]:[mid,x]},x,stat))lo=mid;else hi=mid-1}return [low,lo];
   }
   function rebuild(node,par){stat.tick();if(node<gs.length){if(par!==-1){const v=par-gs.length;const w=pure(gs[node],{...boxes[node],[v]:[ans[v],ans[v]]},x,stat);assert(w,"rebuild");for(const z of gs[node].vars){stat.tick();assert(ans[z]===undefined||ans[z]===w[z],"shared mismatch");ans[z]=w[z]}}}for(const c of children[node])rebuild(c,node)}
   for(const j of [root,...range(gs.length)])if(!seen.has(j)){if(!visit(j,-1))return {status:"UNSAT",q:stat.q,w:stat.w};rebuild(j,-1)}
   for(const g of gs)for(const c of g.cs){stat.tick();assert(sat(c,g.s,ans),"source witness")}
   return {status:"SAT",q:stat.q,w:stat.w};
  }catch(e){if(e.message==="CAP")return {status:"CAP",q:stat.q,w:stat.w};throw e}
 }
 function grain(s,cs){return {s,cs,vars:[...new Set(cs.flat())]}}
 function brute(gs,n,x){const a=Array(n).fill(1);function rec(i){if(i===n)return gs.every(g=>g.cs.every(c=>sat(c,g.s,a)));for(let v=1;v<=x;v++){a[i]=v;if(gs.every(g=>g.cs.every(c=>c.some(j=>j>i)||sat(c,g.s,a)))&&rec(i+1))return true}return false}return rec(0)}
 let holes=0,projectionChecks=0,forestChecks=0,starChecks=0;
 for(let trial=0;trial<220;trial++){
  let n=4,x=2+rnd(3),s=rnd(2)?1:-1,cs=[];for(let j=0;j<1+rnd(6);j++){let c=[];while(c.length<3){let v=(rnd(97)+rnd(13))%n;if(!c.includes(v))c.push(v)}cs.push(c)}
  const ds=range(n).map(()=>range(x).map(i=>i+1).filter(()=>rnd(7)<4));if(ds.some(d=>!d.length))continue;
  const proj=range(n).map(()=>new Set()),a=[];function rec(i){if(i===n){if(cs.every(c=>sat(c,s,a)))for(let j=0;j<n;j++)proj[j].add(a[j]);return}for(const t of ds[i]){a[i]=t;rec(i+1)}}rec(0);
  for(let j=0;j<n;j++)if(proj[j].size){let l=Math.min(...proj[j]),h=Math.max(...proj[j]);for(const t of ds[j]){assert(proj[j].has(t)===(l<=t&&t<=h),"projection hole");projectionChecks++}if(ds[j].length>1&&ds[j].some((t,i)=>i&&t>ds[j][i-1]+1))holes++}
 }
 for(let trial=0;trial<180;trial++){
  const x=2+rnd(3),gcount=2+rnd(2),gs=[];let n=gcount-1;
  for(let j=0;j<gcount;j++){const vs=[];if(j>0)vs.push(j-1);if(j<gcount-1)vs.push(j);while(vs.length<3)vs.push(n++);const cs=[];for(let k=0;k<1+rnd(4);k++){let a=vs.slice();for(let t=2;t>0;t--){let z=rnd(t+1);[a[t],a[z]]=[a[z],a[t]]}cs.push(a)}gs.push(grain(rnd(2)?1:-1,cs))}
  const truth=brute(gs,n,x);
  for(const root of [0,gcount-1])for(const mode of ["interval","enum"]){const r=solve(gs,n,x,root,mode);assert(r.status===(truth?"SAT":"UNSAT"),"forest mismatch");forestChecks++}
 }
 function compile(F,n){
  let next=2*n,asc=[],leaves=[];const v=()=>next++;
  const K=v(),p=v(),q=v(),a=v(),b=v(),c=v(),d=v();asc.push([p,a,b],[q,c,d],[K,p,q]);
  for(let e=0;e<2*n;e++)asc.push([v(),e,K]);
  for(let i=0;i<n;i++){let u=v();asc.push([u,2*i,2*i+1],[v(),u,K]);leaves.push(grain(-1,[[v(),2*i,2*i+1]]))}
  for(const C of F){let rails=C.map(l=>2*(Math.abs(l)-1)+(l>0?1:0));let u=v(),z=v();asc.push([u,rails[0],rails[1]],[z,rails[2],K],[v(),u,z])}
  return {gs:[grain(1,asc),...leaves],n:next}
 }
 const universe=range(8).map(mask=>range(3).map(i=>(mask&(1<<i)?1:-1)*(i+1)));
 for(let f=0;f<256;f++){
  const F=universe.filter((_,i)=>f&(1<<i)),{gs}=compile(F,3);let found=false;
  for(let mask=0;mask<8;mask++){let box={};for(let i=0;i<3;i++){let val=(mask>>i)&1;box[2*i]=[1+val,1+val];box[2*i+1]=[2-val,2-val]}
   let s=pure(gs[0],box,3,mkStat())!==null;const bool=F.every(C=>C.some(l=>(((mask>>(Math.abs(l)-1))&1)===1)===(l>0)));assert(s===bool,"native height3");for(const g of gs.slice(1))assert(pure(g,box,3,mkStat()),"leaf");found||=s;starChecks++;
  }
  const allHigh=Object.fromEntries(range(6).map(i=>[i,[2,2]]));assert(gs.every(g=>pure(g,allHigh,4,mkStat())),"height4");assert(found===(f!==255),"eight clause test");
 }
 function honey(side,x,unsat){
  const G=side*side,adj=range(G).map(()=>[]);for(let r=0;r<side;r++)for(let c=0;c<side;c++){const u=r*side+c;for(const z of [c+1<side?u+1:-1,r+1<side&&(r+c)%2===0?u+side:-1])if(z>=0){adj[u].push(z);adj[z].push(u)}}
  const queue=[0],seen=new Set(queue),scopes=range(G).map(()=>[]);let n=0;
  for(let k=0;k<queue.length;k++)for(const z of adj[queue[k]])if(!seen.has(z)){seen.add(z);queue.push(z);scopes[queue[k]].push(n);scopes[z].push(n++)}
  const plant=range(n).map(()=>1+rnd(x));const gs=[];
  for(let j=0;j<G;j++){let vs=scopes[j].slice();for(const v of [1,Math.ceil(x/2),x]){plant[n]=v;vs.push(n++)}const s=(Math.floor(j/side)+j%side)%2===0?1:-1,opts=[];for(const a of vs)for(const b of vs)for(const c of vs)if(a!==b&&a!==c&&b!==c&&sat([a,b,c],s,plant))opts.push([a,b,c]);const cs=range(4).map(()=>opts[rnd(opts.length)]);gs.push(grain(s,cs))}
  // Make all tree incidences visible even if a planted random clause did not use a port.
  for(let j=0;j<G;j++){const s=gs[j].s,vs=scopes[j];for(const e of vs)if(!gs[j].vars.includes(e)){const p=n++,q=n++;plant[p]=s===1?1:x;plant[q]=s===1?x:1;gs[j].cs.push([q,p,e]);gs[j].vars.push(p,q,e)}}
  if(unsat){const e=scopes[0][0],j=scopes.findIndex((s,i)=>i!==0&&s.includes(e));for(const g of [gs[0],gs[j]]){let a=n++,b=n++,c=n++,d=n++,p=n++,q=n++;g.cs.push([p,a,b],[q,c,d],[e,p,q]);g.vars.push(a,b,c,d,p,q)}}
  return {gs,n}
 }
 const bench=[];
 for(const [side,x] of [[4,3],[8,9],[16,31],[24,63]])for(const unsat of [false,true]){
  const {gs,n}=honey(side,x,unsat); // UNSAT control only at x=3: force e>=3 and <=1; at greater x this may be SAT.
  const m=gs.reduce((s,g)=>s+g.cs.length,0),N=96+m*(1+3*Math.ceil(Math.log2(n+1))),row={side,x,control:unsat?"opposed chains":"planted",n,m,N};
  for(const root of [0,gs.length-1])for(const mode of ["interval","enum"]){const result=solve(gs,n,x,root,mode);row[`${mode}_${root===0?"forward":"reverse"}`]=result;if(!unsat&&result.status!=="CAP")assert(result.status==="SAT","planted");if(unsat&&x===3&&result.status!=="CAP")assert(result.status==="UNSAT","opposed at 3")}
  const completed=Object.values(row).filter(v=>v&&typeof v==="object"&&v.status!=="CAP");assert(new Set(completed.map(v=>v.status)).size<=1,"benchmark mismatch");bench.push(row)
 }
 return {projectionChecks,holeyDomainProjections:holes,forestChecks,starChecks,bench};
}
console.log(JSON.stringify(research(),null,2));
