// Usage: node count.js /path/to/pinned/check.js /path/to/pinned/registry.json
const fs=require('fs');
function countTarget(dimacs) {
 const lines=dimacs.trim().split("\n"), n=+lines[0].split(" ")[2], F=lines.slice(1).map(s=>s.trim().split(/\s+/).slice(0,-1).map(Number));
 const stats={privateBlocks:0,localTruthTests:0,forced:0,merged:0,supportTests:0,graphEdges:0,eliminated:0,tableEvaluations:0,mults:0,adds:0,peakWidth:0,peakTableEntries:0};
 const absScope=c=>[...new Set(c.map(Math.abs))].sort((a,b)=>a-b);
 const val=(l,V,k)=>((k>>V.indexOf(Math.abs(l)))&1)^(l<0?1:0);
 const occ=Array.from({length:n+1},()=>[]), same=new Map();
 F.forEach((c,i)=>{for(let l of c)occ[Math.abs(l)].push(i);let key=absScope(c).join(",");if(!same.has(key))same.set(key,[]);same.get(key).push(i);});
 let used=new Set(), gone=new Set(), factors=[];
 for(const [key,ids] of same)if(ids.length>=2){
   let V=key.split(",").map(Number);
   let O=[...new Set(V.flatMap(v=>occ[v]))];
   if(V.length!==3||O.length!==5||V.some(v=>gone.has(v))||O.some(i=>used.has(i)))continue;
   let B=absScope(O.flatMap(i=>F[i])).filter(v=>!V.includes(v));
   if(B.length>3||O.some(i=>F[i].filter(l=>V.includes(Math.abs(l))).length<2))continue;
   let all=B.concat(V), W=[];
   for(let k=0;k<(1<<B.length);k++){let c=0n;for(let j=0;j<8;j++){let u=k|(j<<B.length);stats.localTruthTests++;if(O.every(i=>F[i].some(l=>val(l,all,u))))c++;}W.push(c);}
   factors.push({V:B,W});for(let i of O)used.add(i);for(let v of V)gone.add(v);stats.privateBlocks++;
 }
 for(let i=0;i<F.length;i++)if(!used.has(i)){let V=absScope(F[i]);factors.push({V,W:Array.from({length:1<<V.length},(_,k)=>F[i].some(l=>val(l,V,k))?1n:0n)});}
 let multiplier=1n;
 function fuse(){let M=new Map();for(let f of factors){if(!f.V.length){multiplier*=f.W[0];stats.mults++;continue;}let key=f.V.join(",");if(!M.has(key))M.set(key,f);else{let w=M.get(key).W;for(let j=0;j<w.length;j++){w[j]*=f.W[j];stats.mults++;}}}factors=[...M.values()];stats.peakTableEntries=Math.max(stats.peakTableEntries,factors.reduce((a,f)=>a+f.W.length,0));}
 function remap(map){factors=factors.map(f=>{let L=f.V.map(v=>map[v]??v),V=[...new Set(L.filter(l=>typeof l==="number").map(Math.abs))].sort((a,b)=>a-b);let W=Array.from({length:1<<V.length},(_,k)=>{let old=0;for(let i=0;i<L.length;i++){let l=L[i],b=typeof l==="string"?+l:val(l,V,k);old|=b<<i;}stats.tableEvaluations++;return f.W[old];});return {V,W};});}
 const fail=()=>({count:"0",bits:0,stats});
 // Exact support restrictions, then SCC equality. Keep weights, no support-only deletions.
 for(let pass=0;pass<10;pass++){
  fuse();if(multiplier===0n||factors.some(f=>f.W.every(w=>w===0n)))return fail();
  let fixed=[], contradiction=false;
  for(let f of factors){for(let i=0;i<f.V.length;i++){let z=false,o=false;for(let k=0;k<f.W.length;k++){stats.supportTests++;if(f.W[k]!==0n){if(k>>i&1)o=true;else z=true;}}if(!z||!o){let b=o?"1":"0",v=f.V[i];if(fixed[v]!==undefined&&fixed[v]!==b)contradiction=true;fixed[v]=b;}}}
  if(contradiction)return fail();
  let nf=fixed.filter(x=>x!==undefined).length;if(nf){stats.forced+=nf;remap(fixed);continue;}
  let live=[...new Set(factors.flatMap(f=>f.V))], G=Array.from({length:2*(n+1)},()=>[]),R=Array.from({length:2*(n+1)},()=>[]);
  function edge(a,b){G[a].push(b);R[b].push(a);stats.graphEdges++;}
  for(let f of factors)if(f.V.length===2)for(let k=0;k<4;k++)if(f.W[k]===0n){let a=2*f.V[0]+(k&1),b=2*f.V[1]+((k>>1)&1);edge(a,b^1);edge(b,a^1);}
  let seen=new Uint8Array(G.length), order=[];
  for(let v of live)for(let s of [2*v,2*v+1])if(!seen[s]){seen[s]=1;let stack=[[s,0]];while(stack.length){let top=stack[stack.length-1],u=top[0];if(top[1]<G[u].length){let w=G[u][top[1]++];if(!seen[w]){seen[w]=1;stack.push([w,0]);}}else{order.push(u);stack.pop();}}}
  let comp=new Int32Array(G.length).fill(-1),nc=0;
  for(let i=order.length-1;i>=0;i--){let u=order[i];if(comp[u]>=0)continue;comp[u]=nc;let st=[u];while(st.length){let a=st.pop();for(let b of R[a])if(comp[b]<0){comp[b]=nc;st.push(b);}}nc++;}
  let rep=new Map(), map=[], merged=0;
  for(let v of live){let a=comp[2*v],b=comp[2*v+1];if(a===b)return fail();if(rep.has(a)){let [u,bit]=rep.get(a);map[v]=bit?-u:u;merged++;}else{rep.set(a,[v,0]);rep.set(b,[v,1]);}}
  if(merged){stats.merged+=merged;remap(map);continue;}
  break;
 }
 fuse();if(multiplier===0n||factors.some(f=>f.W.every(w=>w===0n)))return fail();
 // Exact weighted bucket elimination, cap on scope, not a universal runtime claim.
 while(factors.length){
   let I=new Map();for(let f of factors)for(let v of f.V){if(!I.has(v))I.set(v,[]);I.get(v).push(f);}
   if(!I.size){fuse();break;}
   let best=null;
   for(let [v,fs] of I){let V=[...new Set(fs.flatMap(f=>f.V))].sort((a,b)=>a-b);if(!best||V.length<best.V.length||(V.length===best.V.length&&v<best.v))best={v,fs,V};}
   let {v,fs,V}=best;stats.peakWidth=Math.max(stats.peakWidth,V.length);if(V.length>12)return {count:"UNKNOWN",stats};
   let B=V.filter(u=>u!==v), all=B.concat(v), W=[];
   for(let k=0;k<(1<<B.length);k++){let sum=0n;for(let b=0;b<2;b++){let w=1n,word=k|(b<<B.length);for(let f of fs){let old=0;for(let j=0;j<f.V.length;j++)old|=val(f.V[j],all,word)<<j;w*=f.W[old];stats.mults++;stats.tableEvaluations++;}sum+=w;stats.adds++;}W.push(sum);}
   let set=new Set(fs);factors=factors.filter(f=>!set.has(f));factors.push({V:B,W});stats.eliminated++;fuse();
   if(multiplier===0n||W.every(w=>w===0n))return fail();
 }
 return {count:multiplier.toString(),bits:multiplier.toString(2).length,stats};
}
function assisted(o){
 // Independent analytic multiplicity formula specific to BAL-NEAR-v1 generator.
 const P=(a,b,c)=>BigInt(2+a+b+c+b*c);
 const W=(a,b,c)=>{let w=0n;for(let t=0;t<2;t++)if((a||t)&&(!t||b||c))w+=P(1,1-a,1-t)*P(t,1-b,1-c);return w*w;};
 let guard=0n;for(let p=0;p<2;p++)for(let q=0;q<2;q++){let w=1n;for(let i of [p,1-p])for(let j of [q,1-q])w*=P(0,1-i,1-j);guard+=w;}
 let extra=+o.id.split("-")[2], F=o.source.trim().split("\n").slice(1,9).map(s=>s.split(" ").slice(0,3).map(Number));
 let total=0n;
 for(let k=0;k<8;k++){let v=l=>((k>>(Math.abs(l)-1))&1)^(l<0?1:0);let w=1n;for(let c of F)w*=W(...c.map(v));let s=0n;for(let u=0;u<2;u++)for(let z=0;z<2;z++)s+=W(k&1,u,z);total+=w*s**BigInt(extra);}
 let arcs=o.groups.reduce((a,g)=>a+g.length,0);
 return total*guard*24n**BigInt(arcs)*2n**BigInt(arcs/3);
}
const gen=fs.readFileSync(process.argv[2],'utf8');const generate=new Function(gen.split('const fs =')[0]+'return run;')();const results=[];const m=generate(o=>{const t=countTarget(o.target),e=assisted(o);if(t.count!=='UNKNOWN'&&BigInt(t.count)!==e)throw Error('mismatch '+o.id);results.push({id:o.id,expectedBits:e===0n?0:e.toString(2).length,...t});});if(JSON.stringify(m)!==JSON.stringify(JSON.parse(fs.readFileSync(process.argv[3],'utf8'))))throw Error('manifest mismatch');console.log(JSON.stringify(results,null,2));
