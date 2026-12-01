// DFL-1 reference checker. node check.js [pinned benchmarks.json]
const assert=require('assert');
let seed=7312026;
function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
function qbf(cs,p,a={},i=0){if(i===p.length)return cs.every(c=>c.some(l=>l>0?!!a[l]:!a[-l]));let [v,q]=p[i];a[v]=0;let l=qbf(cs,p,a,i+1);a[v]=1;let r=qbf(cs,p,a,i+1);delete a[v];return q==='E'?l||r:l&&r}
function at(g,t){return g.filter(z=>z[0]<=t).map(z=>z[1])}
function cut(g,p,x,m){let c=-1;for(let t=0;t<=m;t++){if(qbf(at(g,t),p,{...x}))c=t;else break}return c}
function deal(x){return {1:x&1,2:(x>>1)&1}}
function table(g,p,m){return Array.from({length:4},(_,i)=>cut(g,p,deal(i),m))}
function root(a,qs,i=0,x=0){if(i===qs.length)return a[x];let l=root(a,qs,i+1,x),r=root(a,qs,i+1,x+(1<<i));return qs[i]==='E'?Math.max(l,r):Math.min(l,r)}
function merge(a,b){return a.map((x,i)=>Math.min(x,b[i]))}
function build(ts,l=0,r=ts.length){if(r-l===1)return {l,r,val:ts[l]};let mid=(l+r)>>1,A=build(ts,l,mid),B=build(ts,mid,r);return {l,r,A,B,val:merge(A.val,B.val)}}
function update(t,i,v){if(t.r-t.l===1)return {...t,val:v};let A=t.A,B=t.B;if(i<A.r)A=update(A,i,v);else B=update(B,i,v);return {...t,A,B,val:merge(A.val,B.val)}}
let versions=0,comparisons=0,fibers=0,changes=0,claims=0;
for(let run=0;run<180;run++){
 let m=5,G=3,U=[3,4],E=[5,6,7];
 let p=run%3===0?[[3,'A'],[4,'A'],...E.map(v=>[v,'E'])]:run%3===1?[[3,'A'],[5,'E'],[4,'A'],[6,'E'],[7,'E']]:[[5,'E'],[3,'A'],[6,'E'],[4,'A'],[7,'E']];
 if(run%2===0)for(const v of p)v[1]='A';
 const lp=i=>p.filter(([v])=>U.includes(v)||v===E[i]);
 const clause=i=>Array.from({length:1+rand(3)},()=>{let vs=[1,2,...U,E[i]],v=vs[rand(vs.length)];return rand(2)?v:-v});
 let gs=Array.from({length:G},(_,i)=>Array.from({length:5},()=>[rand(m+1),clause(i)]));
 let bank=[{gs,tree:build(gs.map((g,i)=>table(g,lp(i),m)))}];
 for(let j=0;j<12;j++){
  let par=bank[rand(bank.length)],i=rand(G),ng=par.gs.slice();ng[i]=par.gs[i].slice();ng[i][rand(ng[i].length)]=[rand(m+1),clause(i)];
  let nt=update(par.tree,i,table(ng[i],lp(i),m));bank.push({gs:ng,tree:nt});versions++;
  if(nt.val.some((v,k)=>v!==par.tree.val[k]))changes++;
  for(const ver of [bank[bank.length-1],bank[rand(bank.length)]]){
   for(let x=0;x<4;x++){assert.equal(ver.tree.val[x],cut(ver.gs.flat(),p,deal(x),m));fibers++;}
   let i2=rand(G),x=rand(4),g=ver.gs[i2],truth=cut(g,lp(i2),deal(x),m);
   for(let c=-1;c<=m;c++){let v=(c===-1||qbf(at(g,c),lp(i2),deal(x)))&&(c===m||!qbf(at(g,c+1),lp(i2),deal(x)));assert.equal(v,c===truth);claims++}
   for(const qs of [['A','A'],['E','E'],['A','E']]){
    let guard=Array.from({length:4},()=>rand(2)),t=rand(m+1),val=root(ver.tree.val.map((c,i)=>guard[i]?c:-1),qs)>=t;
    let cs=at(ver.gs.flat(),t);for(let x=0;x<4;x++)if(!guard[x])cs.push([x&1?-1:1,x&2?-2:2]);
    assert.equal(val,qbf(cs,[[1,qs[0]],[2,qs[1]],...p]));comparisons++;
   }
  }
 }
}
function sat(cs,c){c.calls++;while(true){if(!cs.length)return true;if(cs.some(c=>!c.length))return false;let u=cs.find(c=>c.length===1);if(!u)break;cs=cs.filter(c=>!c.includes(u[0])).map(c=>c.filter(l=>l!==-u[0]));}let l=cs.reduce((a,b)=>a.length<=b.length?a:b)[0];return sat([...cs,[l]],c)||sat([...cs,[-l]],c)}
function pcm(n){let cs=[];for(let i=0;i<n;i++){let a=i+1,b=(i+1)%n+1,c=(i+2)%n+1;cs.push([a,b,c],[-a,-b],[-a,-c],[-b,-c]);}return cs}
function gate(cs,n){return cs.map(c=>[-n-1,...c])}
const controls=[];for(const n of [4,6,8,10,12,24,48,96]){let cs=pcm(n),a={calls:0},b={calls:0},c={calls:0},expected=n%3===0;assert.equal(sat(cs,a),expected);assert.equal(sat(gate(cs,n),b),true);assert.equal(sat([...gate(cs,n),[n+1]],c),expected);controls.push({n,expected,sourceCalls:a.calls,oldCalls:b.calls,newCalls:c.calls})}
function benchmark(data){let x=data.instances.find(i=>i.id==='RANDOM-3CNF-40');assert.equal(!!x,true);let str=x.dimacs,h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619)>>>0;assert.equal(h.toString(16).padStart(8,'0'),x.checksum_fnv1a32);assert.equal(str.length*8,x.encoded_bits_ascii);let cs=str.trim().split(/\n/).filter(l=>!l.startsWith('p')&&!l.startsWith('c')).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));let a={calls:0},b={calls:0},c={calls:0};assert.equal(sat(cs,a),false);assert.equal(sat(gate(cs,x.nvars),b),true);assert.equal(sat([...gate(cs,x.nvars),[x.nvars+1]],c),false);return {id:x.id,bits:x.encoded_bits_ascii,fnv:x.checksum_fnv1a32,sourceCalls:a.calls,oldCalls:b.calls,newCalls:c.calls}}

const fs=require('fs'); console.log(JSON.stringify({versions,comparisons,fibers,changes,claims,controls,random:process.argv[2]?benchmark(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))):null},null,2));
