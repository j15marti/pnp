// node check.js benchmarks.json
function audit(corpus){
 let stats={};
 function parse(s){let ls=s.trim().split("\n");let h=ls.shift().split(/\s+/);return {n:+h[2],c:ls.map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1))};}
 function solve({n,c}){
  let nodes=0,scans=0,checkScans=0;
  function unit(a,reverse=false){for(;;){let changed=false;for(let j=0;j<c.length;j++){let row=c[reverse?c.length-1-j:j],open=0,last=0,sat=false;for(let l of row){if(reverse)checkScans++;else scans++;let v=a[Math.abs(l)];if(v===0){open++;last=l;}else if(v===(l>0?1:-1)){sat=true;break;}}if(sat)continue;if(!open)return false;if(open===1){a[Math.abs(last)]=last>0?1:-1;changed=true;}}if(!changed)return true;}}
  function recur(a){nodes++;if(!unit(a))return {u:1};let w=new Int32Array(n+1), all=true;for(let row of c){if(row.some(l=>a[Math.abs(l)]===(l>0?1:-1)))continue;all=false;for(let l of row)if(!a[Math.abs(l)])w[Math.abs(l)]++;}if(all)return {sat:Array.from(a,x=>x||1)};let v=1;for(let i=2;i<=n;i++)if(w[i]>w[v])v=i;if(!w[v])throw Error("no branch");let a0=a.slice(),a1=a.slice();a0[v]=-1;a1[v]=1;let x=recur(a0);if(x.sat)return x;let y=recur(a1);if(y.sat)return y;return {v,x,y};}
  let p=recur(new Int8Array(n+1));
  function replay(p,a){let ok=unit(a,true);if(p.u)return !ok;if(!ok)return true;let v=p.v;if(a[v])return replay(a[v]<0?p.x:p.y,a);let x=a.slice(),y=a.slice();x[v]=-1;y[v]=1;return replay(p.x,x)&&replay(p.y,y);}
  let checked=p.sat?c.every(r=>r.some(l=>p.sat[Math.abs(l)]===(l>0?1:-1))):replay(p,new Int8Array(n+1));
  if(!checked)throw Error("replay");return {result:p.sat?"SAT":"UNSAT",nodes,scans,checkScans,certificate:p};
 }
 function enc(a){return `p cnf ${a.length} ${a.length}\n`+a.map((b,i)=>`${b?i+1:-(i+1)} 0\n`).join("");}
 function accept(F,word){let p=parse(word);if(p.n!==F.n||p.c.length!==F.n||p.c.some((c,i)=>c.length!==1||Math.abs(c[0])!==i+1))return false;let a=p.c.map(r=>r[0]>0);return F.c.every(row=>row.some(l=>a[Math.abs(l)-1]===(l>0)));}
 for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let z=corpus.instances.find(i=>i.id===id),f=parse(z.dimacs);let q=solve(f);stats[id]={bits:z.dimacs.length*8,fnv:z.checksum_fnv1a32,n:f.n,...q};}
 let count=0,accepts=0,paired=0,maxBits=0;
 for(let n=1;n<=12;n++){let sat={n,c:Array.from({length:n},(_,i)=>[i+1])},unsat={n,c:[...sat.c,[-1]]};for(let x=0;x<2**n;x++){let a=Array.from({length:n},(_,i)=>Boolean(x&(1<<i))),w=enc(a);let u=accept(unsat,w),s=accept(sat,w);if(u||s!==(x===2**n-1))throw Error("gate");count+=2;accepts+=Number(s);maxBits=Math.max(maxBits,w.length*8);}paired++;}
 let delayed=[];for(let k=1;k<=12;k++){let halt=2**k;let before=enc(Array(halt-1).fill(true)),after=enc(Array(halt).fill(true));if(parse(before).n>=halt||parse(after).n<halt)throw Error("clock");delayed.push({k,halt,firstCounterexampleBits:after.length*8});}
 return {stats,unitGate:{count,accepts,paired,maxBits},delayed,scope:"Source benchmark DPLL and finite gate controls. No physical native replay or aggregate bit/CM measurement."};
}
const fs=require('node:fs'); console.log(JSON.stringify(audit(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
