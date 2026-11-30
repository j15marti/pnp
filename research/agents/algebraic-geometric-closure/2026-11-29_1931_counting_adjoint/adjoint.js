function solve(F,n,K,guard={},limit=14,reverse=true){
 const start=Date.now(), graph=Array.from({length:n+1},()=>new Set()), buckets=Array.from({length:n+1},()=>new Set()), pos=new Int32Array(n+1),order=[];
 let edges=0,fill=0,degreeTests=0,products=0,adds=0,projectBits=0,rows=0,retainedBytes=0,peakTableBytes=0,width=0;
 const cap=x=>Math.min(K,x), P=(a,b)=>{products++;return [cap(a[0]*b[0]),cap(cap(a[0]*b[1])+cap(a[1]*b[0]))]}, A=(d,i,a)=>{adds+=2;d[2*i]=cap(d[2*i]+a[0]);d[2*i+1]=cap(d[2*i+1]+a[1])};
 if(!Number.isSafeInteger(K)||K<1||K>2**51)throw Error("cap outside exact safe implementation");
 const table=s=>{let d=new Float64Array(2*(2**s));retainedBytes+=d.byteLength;peakTableBytes=Math.max(peakTableBytes,retainedBytes);return d};
 for(const c of F)for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const a=Math.abs(c[i]),b=Math.abs(c[j]);if(!graph[a].has(b)){graph[a].add(b);graph[b].add(a);edges++}}
 for(let v=1;v<=n;v++)buckets[graph[v].size].add(v);
 function change(v,fn){buckets[graph[v].size].delete(v);fn();buckets[graph[v].size].add(v)}
 for(let t=0;t<n;t++){let d=0;while(d<=limit-1&&!buckets[d].size){degreeTests++;d++}degreeTests++;if(d>=limit)return {status:"UNKNOWN",reason:"bag cap",eliminated:t,width,fill,edges,degreeTests,ms:Date.now()-start};let v=buckets[d].values().next().value;buckets[d].delete(v);pos[v]=t;order.push(v);width=Math.max(width,d+1);let q=[...graph[v]];for(const u of q)change(u,()=>graph[u].delete(v));for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++){let a=q[i],b=q[j];if(!graph[a].has(b)){change(a,()=>graph[a].add(b));change(b,()=>graph[b].add(a));fill++}}graph[v].clear()}
 let pending=Array.from({length:n},()=>[]),nodes=[],roots=[];
 function put(f){pending[pos[f.scope[0]]].push(f)}
 for(const c of F){let scope=c.map(Math.abs).sort((a,b)=>pos[a]-pos[b]),data=table(3);for(let z=0;z<8;z++){let ok=c.some(l=>((z>>scope.indexOf(Math.abs(l)))&1)===(l>0?1:0));data[2*z+(ok?0:1)]=1}put({scope,data,child:-1})}
 for(const [key,b] of Object.entries(guard)){let v=+key,d=table(1);d[2*b]=1;put({scope:[v],data:d,child:-1})}
 const get=(d,i)=>[d[2*i],d[2*i+1]];
 function maps(factors,scope){return factors.map(f=>f.scope.map(v=>scope.indexOf(v)))}
 function project(z,map){projectBits+=map.length;let u=0;for(let j=0;j<map.length;j++)u|=((z>>map[j])&1)<<j;return u}
 for(let t=0;t<n;t++){let v=order[t],factors=pending[t],scope=[...new Set([v,...factors.flatMap(f=>f.scope)])].sort((a,b)=>pos[a]-pos[b]);if(scope[0]!==v||scope.length>limit)throw Error("bag");let map=maps(factors,scope),data=table(scope.length-1);for(let z=0;z<2**scope.length;z++){rows++;let p=[1,0];for(let j=0;j<factors.length;j++)p=P(p,get(factors[j].data,project(z,map[j])));A(data,z>>1,p)}let node={v,scope,factors,data};nodes.push(node);let f={scope:scope.slice(1),data,child:t};if(f.scope.length)put(f);else roots.push(t)}
 let pre=[[1,0]];for(let t of roots)pre.push(P(pre.at(-1),get(nodes[t].data,0)));let root=pre.at(-1),marg=new Float64Array(4*(n+1));retainedBytes+=marg.byteLength;peakTableBytes=Math.max(peakTableBytes,retainedBytes);
 const forwardProducts=products,forwardRows=rows,forwardAdds=adds;
 if(reverse){let suf=[1,0];for(let i=roots.length-1;i>=0;i--){let t=roots[i],d=table(0);d.set(P(pre[i],suf));nodes[t].out=d;suf=P(get(nodes[t].data,0),suf)}
 for(let t=n-1;t>=0;t--){let node=nodes[t],{scope,factors,out,v}=node;if(!out)throw Error("missing context");let map=maps(factors,scope),children=factors.map(f=>f.child<0?null:table(f.scope.length));for(let j=0;j<factors.length;j++)if(children[j])nodes[factors[j].child].out=children[j];
 for(let z=0;z<2**scope.length;z++){rows++;let idx=map.map(m=>project(z,m)),pref=[[1,0]];for(let j=0;j<factors.length;j++)pref.push(P(pref.at(-1),get(factors[j].data,idx[j])));let suffix=get(out,z>>1);A(marg,2*v+(z&1),P(pref.at(-1),suffix));for(let j=factors.length-1;j>=0;j--){if(children[j])A(children[j],idx[j],P(pref[j],suffix));suffix=P(get(factors[j].data,idx[j]),suffix)}}retainedBytes-=out.byteLength;node.out=null;
 }
 for(let v=1;v<=n;v++)for(let e=0;e<2;e++)if(cap(marg[4*v+e]+marg[4*v+2+e])!==root[e])throw Error("marginal check")
 }
 return {status:"DONE",root,marg,metrics:{width,fill,edges,degreeTests,products,adds,projectBits,rows,forwardProducts,forwardRows,forwardAdds,peakTableBytes,ms:Date.now()-start}}
}

function parse(s){let lines=s.trim().split("\n"),n=+lines.shift().split(" ")[2],F=lines.map(l=>l.trim().split(/\s+/).slice(0,-1).map(Number));return {F,n}}

function brute(F,n,K,guard={}){let root=[0,0],marg=new Float64Array(4*(n+1)),checks=0;for(let z=0;z<2**n;z++){if(Object.entries(guard).some(([v,b])=>((z>>(v-1))&1)!==b))continue;let e=0;for(const c of F){checks++;if(!c.some(l=>((z>>(Math.abs(l)-1))&1)===(l>0?1:0)))e++;if(e>1)break}if(e<=1){root[e]=Math.min(K,root[e]+1);for(let v=1;v<=n;v++){let i=4*v+2*((z>>(v-1))&1)+e;marg[i]=Math.min(K,marg[i]+1)}}}return {root,marg,checks}}

function randomBalanced(n,seed){let x=seed>>>0;function rnd(){x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}for(let attempt=0;attempt<20000;attempt++){let a=[];for(let v=1;v<=n;v++)a.push(v,v,-v,-v);for(let i=a.length-1;i>0;i--){let j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}let F=[],seen=new Set(),ok=true;for(let i=0;i<a.length;i+=3){let c=a.slice(i,i+3),k=c.slice().sort((a,b)=>a-b).join(",");if(new Set(c.map(Math.abs)).size<3||seen.has(k)){ok=false;break}seen.add(k);F.push(c)}if(ok)return {F,attempts:attempt+1}}return null}

function compare(a,b){if(JSON.stringify(a.root)!==JSON.stringify(b.root)||a.marg.some((v,i)=>v!==b.marg[i]))throw Error("brute mismatch")}
module.exports={solve,parse,brute,randomBalanced,compare};
