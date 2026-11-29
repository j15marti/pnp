function replay(G,guard,cap=15000000){
 const n=4*G.types.length, adj=Array.from({length:n},()=>[]);let work=0;
 const link=(u,v,s)=>{adj[u].push([v,s]);adj[v].push([u,s]);};
 G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)link(i*4,i*4+j,0);});G.edges.forEach(e=>link(...e));
 let root=new Int32Array(n).fill(-1),sign=new Uint8Array(n);
 for(let i=0;i<n;i++)if(root[i]<0){root[i]=i;let stack=[i];while(stack.length){let u=stack.pop();for(let [v,s] of adj[u]){work++;if(root[v]<0){root[v]=i;sign[v]=sign[u]^s;stack.push(v);}else if(sign[v]!== (sign[u]^s))return {status:"UNSAT",reason:"signed graph"};}}}
 let R=[],keys=new Set(),occ=new Map();
 G.types.forEach((t,i)=>{if(t!=="B")return;let ports=[0,1,2,3].map(j=>4*i+j),v=[...new Set(ports.map(p=>root[p]))].sort((a,b)=>a-b),words=[];for(let x=0;x<1<<v.length;x++){if(ports.filter(p=>((x>>v.indexOf(root[p]))&1)^sign[p]).length===2)words.push(x);work++;}let key=JSON.stringify([v,words]);if(keys.has(key))return;keys.add(key);R.push({v,words,owner:i});v.forEach(x=>occ.set(x,(occ.get(x)||0)+1));});
 let pairs=[],pmap=new Map(),F=[];
 for(let f of R){let vs=f.v.filter(x=>occ.get(x)>1),ids=[],ij=[];for(let i=0;i<vs.length;i++)for(let j=i+1;j<vs.length;j++){let a=vs[i],b=vs[j],k=a+","+b;if(!pmap.has(k)){pmap.set(k,pairs.length);pairs.push([a,b]);}ids.push(pmap.get(k));ij.push([f.v.indexOf(a),f.v.indexOf(b)]);}if(ids.length>3)throw Error("unsupported");
 let words=[...new Set(f.words.map(x=>ij.reduce((t,[i,j],k)=>t|((((x>>i)^(x>>j))&1)<<k),0)))];F.push({ids,words,owner:f.owner});}
 let d=pairs.length, tree=new Map(),cycles=[],gp=new Map();
 function graphPath(a,b){let stack=[[a,[]]],seen=new Set([a]);while(stack.length){let [u,path]=stack.pop();if(u===b)return path;for(let [v,i] of tree.get(u)||[]){work++;if(!seen.has(v)){seen.add(v);stack.push([v,[...path,i]]);}}}return null;}
 pairs.forEach(([a,b],i)=>{let p=graphPath(a,b);if(p!==null)cycles.push([...p,i]);else{if(!tree.has(a))tree.set(a,[]);if(!tree.has(b))tree.set(b,[]);tree.get(a).push([b,i]);tree.get(b).push([a,i]);}});
 let e=pmap.get(guard[0]+","+guard[1]);if(e===undefined)throw Error("guard absent");let fixed=new Map([[e,guard[2]]]),trace=[];
 const md=(x,p)=>(x%p+p)%p;
 function vectors(k,p){let a=[];for(let i=1;i<p**k;i++){let z=i,v=[];for(let j=0;j<k;j++){v.push(z%p);z=Math.floor(z/p);}a.push(v);}return a;}
 function digit(x,j,p){return Math.floor(x/p**j)%p;}
 function plus(a,b,k,p){let x=0;for(let j=0;j<k;j++)x+=((digit(a,j,p)+digit(b,j,p))%p)*p**j;return x;}
 function field(p){
 let basis=Array(d).fill(null);
 function ins(coef,rhs){let r=new Uint8Array(d+1);for(let [j,c] of coef)r[j]=c;r[d]=rhs;for(let j=0;j<d;j++){let c=r[j];if(!c)continue;let b=basis[j];if(b){for(let k=j;k<=d;k++)r[k]=md(r[k]-c*b[k],p);work+=d-j+1;}else{if(c!==1)for(let k=j;k<=d;k++)r[k]=r[k]*c%p;basis[j]=r;return true;}}return !r[d];}
 if(p===2)for(let c of cycles)if(!ins(c.map(i=>[i,1]),0))return {bad:true,where:"cycle"};
 for(let [i,v] of fixed)if(!ins([[i,1]],v))return {bad:true,where:"fixed"};
 for(let f of F){if(!f.words.length)return {bad:true,where:"empty"};for(let a of vectors(f.ids.length,p)){let vals=f.words.map(w=>md(a.reduce((t,c,j)=>t+c*((w>>j)&1),0),p));work+=vals.length;if(vals.every(v=>v===vals[0]))if(!ins(f.ids.map((i,j)=>[i,a[j]]),vals[0]))return {bad:true,where:"local"};}}
 // Back substitution computes expressions in free coordinates, and their affine image per local factor.
 let exp=Array(d);for(let i=d-1;i>=0;i--){let b=basis[i],r=new Map();if(!b)r.set(i,1);else{if(b[d])r.set(d,b[d]);for(let j=i+1;j<d;j++)if(b[j])for(let [k,c] of exp[j]){let v=md((r.get(k)||0)-b[j]*c,p);if(v)r.set(k,v);else r.delete(k);work++;}}exp[i]=r;}
 let removed=0;
 for(let f of F){let k=f.ids.length,off=0,cols=new Map();for(let j=0;j<k;j++)for(let [i,c] of exp[f.ids[j]]){if(i===d)off+=c*p**j;else cols.set(i,(cols.get(i)||0)+c*p**j);work++;}
 let support=new Set([off]);for(let v of cols.values()){let old=[...support];for(let x of old){let y=x;for(let t=1;t<p;t++){y=plus(y,v,k,p);support.add(y);work++;}}if(support.size===p**k)break;}
 let old=f.words.length;f.words=f.words.filter(w=>support.has(f.ids.reduce((a,_,j)=>a+((w>>j)&1)*p**j,0)));removed+=old-f.words.length;if(!f.words.length)return {bad:true,where:"projection",owner:f.owner};
 }
 return {bad:false,removed,rank:basis.filter(Boolean).length};
 }
 for(let round=0;round<20;round++){let a=field(2);if(a.bad)return {status:"UNSAT",trace:[...trace,{a}],work,pairs:d,cycles:cycles.length};let b=field(3);if(b.bad)return {status:"UNSAT",trace:[...trace,{a,b}],work,pairs:d,cycles:cycles.length};let mask=new Uint8Array(d).fill(3);for(let [i,v] of fixed)mask[i]=1<<v;for(let f of F)for(let j=0;j<f.ids.length;j++){let m=0;for(let w of f.words)m|=1<<((w>>j)&1);mask[f.ids[j]]&=m;}if(mask.includes(0))return {status:"UNSAT",trace,work};let del=0;for(let f of F){let old=f.words.length;f.words=f.words.filter(w=>f.ids.every((i,j)=>mask[i]&(1<<((w>>j)&1))));del+=old-f.words.length;if(!f.words.length)return {status:"UNSAT",trace,work};}for(let i=0;i<d;i++)if(mask[i]!==3)fixed.set(i,mask[i]===1?0:1);trace.push({a,b,del,fixed:fixed.size});if(work>cap)return {status:"UNKNOWN_CAP",trace,work};if(a.removed+b.removed+del===0)return {status:"UNKNOWN",trace,work};}
 return {status:"UNKNOWN_CAP",trace,work};
}
module.exports={replay};
