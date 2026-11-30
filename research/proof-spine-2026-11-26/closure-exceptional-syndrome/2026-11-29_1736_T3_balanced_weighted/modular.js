// Usage: node modular.js; count.js sibling exported by extracting countTarget function.
const fs=require('fs'),path=require('path');const code=fs.readFileSync(path.join(__dirname,'count.js'),'utf8');const countTarget=new Function(code.slice(code.indexOf('function countTarget'),code.indexOf('function assisted'))+'return countTarget;')();
function modularTest(countTarget,sha256){
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 const P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
 const truth=(l,k)=>((k>>(Math.abs(l)-1))&1)^(l<0?1:0);
 const assert=(x,s)=>{if(!x)throw Error(s);};
 const pw=(a,b,c)=>2+a+b+c+b*c;
 let local=0;for(let k=0;k<8;k++){let t=[k&1,k>>1&1,k>>2&1],ns=0,np=0;for(let j=0;j<8;j++){let word=k|(j<<3);ns+=+S([1,2,3],4,5,6).every(q=>q.some(l=>truth(l,word)));np+=+P([1,2,3],4,5,6).every(q=>q.some(l=>truth(l,word)));local+=2;}assert(ns===2*t.reduce((a,b)=>a+b,0)&&np===pw(...t),"local table");}
 function lift(F,n,k){let H=[],h=0,groups=Array.from({length:n+1},()=>[]),ports=[];const fresh=()=>++h;
  for(let i=0;i<k;i++)for(let c of F){let copy=c.map(l=>{let v=fresh();groups[Math.abs(l)].push(v);return l>0?v:-v;});H.push(copy);ports.push(...copy.map(l=>-l));}
  let arcs=0;for(let g of groups){if(!g.length)continue;assert(g.length>=2,"singleton");for(let j=0;j<g.length;j++){let a=fresh(),z=fresh(),u=g[j],v=g[(j+1)%g.length];H.push([-u,v,-a]);ports.push(-a);for(let l of [[a,z,z],[a,-z,-z]])H.push(...S(l,fresh(),fresh(),fresh()));arcs++;}}
  for(let i=0;i<ports.length;i+=3)H.push(...P(ports.slice(i,i+3),fresh(),fresh(),fresh()));
  let d=Array.from({length:h+1},()=>[0,0]),seen=new Set();for(let q of H){assert(new Set(q.map(Math.abs)).size===3,"distinct");let key=q.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(key),"unique");seen.add(key);for(let l of q)d[Math.abs(l)][+(l<0)]++;}assert(d.slice(1).every(v=>v[0]===2&&v[1]===2)&&3*H.length===4*h,"balance");
  assert(h===33*F.length*k&&H.length===44*F.length*k,"size");
  return {dimacs:`p cnf ${h} ${H.length}\n`+H.map(q=>q.join(" ")+" 0\n").join(""),n:h,m:H.length,arcs};}
 const all=Array.from({length:8},(_,i)=>[1,2,3].map((v,j)=>i>>j&1?-v:v));
 const cases=[{n:3,F:all},{n:3,F:all.slice(0,7)},{n:3,F:[[1,2,3],[-1,-2,-3]]},{n:4,F:[[1,2,3],[-1,2,-4],[1,-3,4],[-2,3,4]]},{n:5,F:[[1,2,3],[-1,-2,4],[-3,4,5],[1,-4,-5]]}];
 let rows=[];
 for(let [idx,{n,F}] of cases.entries()){let z=0;let weights=[];for(let w=0;w<1<<n;w++){let prod=1n;for(let q of F){let t=q.map(l=>truth(l,w));if(!t.some(Boolean)){prod=0n;break;}prod*=BigInt(pw(...t.map(x=>1-x)));}if(prod){z++;weights.push(prod);}}
  for(let p of [7,11,13]){let k=p-1, b=lift(F,n,k);let expected=24n**BigInt(b.arcs)*2n**BigInt(b.arcs/3)*weights.reduce((s,w)=>s+w**BigInt(k),0n);
   let out=countTarget(b.dimacs);assert(out.count!=="UNKNOWN","unexpected cap");assert(BigInt(out.count)===expected,"weighted exact");assert(expected%BigInt(p)===BigInt(z%p),"modular residue");rows.push({case:idx,sourceVariables:n,sourceN:(`p cnf ${n} ${F.length}\n`+F.map(q=>q.join(' ')+' 0\n').join('')).length*8,sourceSha256:sha256(`p cnf ${n} ${F.length}\n`+F.map(q=>q.join(' ')+' 0\n').join('')),targetSha256:sha256(b.dimacs),sourceM:F.length,sourceCount:z,prime:p,repeats:k,n:b.n,m:b.m,N:b.dimacs.length*8,expectedResidue:z%p,targetCount:out.count,stats:out.stats});}}
 return {localTruthTests:local,rows};
}
console.log(JSON.stringify(modularTest(countTarget,s=>require('crypto').createHash('sha256').update(s,'ascii').digest('hex')),null,2));
