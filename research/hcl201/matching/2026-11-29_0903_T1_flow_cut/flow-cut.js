function prepare(rows,H){
 const hs=new Set(H),hidx=new Map(H.map((v,i)=>[v,i])),m=rows.length,occ=new Map(),b=[],C=[],adj=Array.from({length:m},()=>[]);
 for(let i=0;i<m;i++){let a=new Map(),d=2;for(let [v,s] of rows[i].lits){d-=s;a.set(v,(a.get(v)||0)+(s?-1:1))}b.push(d);let cs=Array(H.length).fill(0);for(let [v,k] of a){if(!k)continue;if(hs.has(v))cs[hidx.get(v)]=-k;else{if(Math.abs(k)!==1)return null;if(!occ.has(v))occ.set(v,[]);occ.get(v).push([i,k])}}C.push(cs)}
 for(let o of occ.values()){if(o.length>2)return null;if(o.length===2){let [[i,a],[j,b]]=o,f=-a*b;adj[i].push([j,f]);adj[j].push([i,f])}}
 let sign=Array(m).fill(0);for(let i=0;i<m;i++)if(!sign[i]){sign[i]=1;let q=[i];for(let j=0;j<q.length;j++)for(let [k,f] of adj[q[j]]){let s=sign[q[j]]*f;if(!sign[k]){sign[k]=s;q.push(k)}else if(sign[k]!==s)return null}}
 let edges=[];for(let [v,o] of occ){let [i,a]=o[0],j=o.length===2?o[1][0]:m;edges.push(sign[i]*a===1?[i,j,v]:[j,i,v])}
 for(let i=0;i<m;i++){b[i]*=sign[i];C[i]=C[i].map(v=>v*sign[i])}return {m,H,b,C,edges,sign,owners:rows.map(r=>r.owners)};
}

function makeCut(p,S,sgn){let set=new Set(S),a=Array(p.H.length).fill(0),b=0,cap=0;for(let i of S){b+=sgn*p.b[i];for(let j=0;j<a.length;j++)a[j]+=sgn*p.C[i][j]}for(let [u,v] of p.edges)if(sgn===1?set.has(u)&&!set.has(v):set.has(v)&&!set.has(u))cap++;return {S,sgn,a,rhs:cap-b}}

function violated(c,h){return c.a.reduce((v,k,i)=>v+k*h[i],0)>c.rhs}

function flow(p,h,c){
 let n=p.m+3,root=p.m,s=root+1,t=root+2,A=Array.from({length:n},()=>[]),refs=[];
 function e(u,v,cap){let a={v,cap,rev:A[v].length},b={v:u,cap:0,rev:A[u].length};A[u].push(a);A[v].push(b);return a}
 for(let [u,v,x] of p.edges)refs.push([x,e(u,v,1)]);
 let B=p.b.map((v,i)=>v+p.C[i].reduce((z,k,j)=>z+k*h[j],0));B.push(-B.reduce((a,b)=>a+b,0));
 let need=0;for(let i=0;i<B.length;i++){if(B[i]>0){e(s,i,B[i]);need+=B[i]}else if(B[i]<0)e(i,t,-B[i])}
 let got=0,seen;for(;;){let pa=Array(n).fill(null),q=[s];pa[s]=[-1,-1];for(let i=0;i<q.length&&pa[t]===null;i++){let u=q[i];for(let j=0;j<A[u].length;j++){c.scans++;let a=A[u][j];if(a.cap&&pa[a.v]===null){pa[a.v]=[u,j];q.push(a.v)}}}if(pa[t]===null){seen=new Set(q);break}
 let v=t,k=Infinity;while(v!==s){let [u,j]=pa[v];k=Math.min(k,A[u][j].cap);v=u}v=t;while(v!==s){let [u,j]=pa[v],a=A[u][j];a.cap-=k;A[v][a.rev].cap+=k;v=u}got+=k;c.aug++}
 if(got===need)return {yes:true,wit:refs.map(([x,a])=>[x,1-a.cap])};
 let inRoot=seen.has(root),S=Array.from({length:p.m},(_,i)=>i).filter(i=>seen.has(i)!==inRoot),cut=makeCut(p,S,inRoot?-1:1);
 if(!violated(cut,h))throw Error("bad cut");return {yes:false,cut};
}

function check(rows,p,h,res){if(res.yes){let f=new Map(p.H.map((v,i)=>[v,h[i]]));for(let [v,b] of res.wit)f.set(v,b);for(let r of rows)if(r.lits.reduce((z,[x,s])=>z+((f.get(x)??0)^s),0)!==2)throw Error("witness")}else{let q=makeCut(p,res.cut.S,res.cut.sgn);if(JSON.stringify(q)!==JSON.stringify(res.cut)||!violated(q,h))throw Error("cut")}}

function run(network,old,cert){
 let a=old.normalize(network),groups=cert.blocks(a),out=[],count={scans:0,aug:0,matchScans:0,matchConstruct:0,cutChecks:0},stats={carriers:a.n,regions:groups.length,eligible:0,ineligible:0,skipped:0,words:0,yes:0,no:0,distinctCuts:0,cutCacheRefused:0,flowCalls:0,maxRows:0};
 for(let {rs,H} of groups){let p=prepare(rs,H);if(!p){stats.ineligible++;continue}stats.eligible++;stats.maxRows=Math.max(stats.maxRows,p.m);if(H.length>16){stats.skipped++;continue}let cache=new Set(),resWords=[],cutList=[];for(let w=0;w<2**H.length;w++){let h=H.map((_,i)=>(w>>i)&1),cached=null;for(let q of cutList){count.cutChecks++;if(violated(q,h)){cached=q;break}}let r=cached?{yes:false,cut:cached}:flow(p,h,count);if(cached)stats.cutCacheRefused++;else stats.flowCalls++;check(rs,p,h,r);let cc={edges:0,construct:0},baseline=old.gadget(rs,new Map(H.map((x,i)=>[x,h[i]])),cc);count.matchScans+=cc.edges;count.matchConstruct+=cc.construct;if(baseline.feasible!==r.yes)throw Error("baseline mismatch");stats.words++;if(r.yes)stats.yes++;else{stats.no++;let key=JSON.stringify([r.cut.a,r.cut.rhs]);if(!cache.has(key)){cache.add(key);cutList.push(r.cut)}}resWords.push(r.yes?1:0)}stats.distinctCuts+=cutList.length;out.push({owners:p.owners,H,sign:p.sign,edges:p.edges,b:p.b,C:p.C,cuts:cutList,words:resWords})}return {stats,count,out};
}

function controls(){let out=[];for(let n of [4,16,64,256,1024]){let rows=[],H=[];for(let i=0;i<n;i++){H.push(n+2*i,n+2*i+1);rows.push({owners:[i],lits:[[i,0],[(i+n-1)%n,1],[n+2*i,0],[n+2*i+1,0]]})}let p=prepare(rows,H),h=H.map((_,j)=>1-j%2),k=h.slice();k[1]=1;let c={scans:0,aug:0},r=flow(p,h,c),z=flow(p,k,c);check(rows,p,h,r);check(rows,p,k,z);if(!r.yes||z.yes)throw Error("paired control");out.push({n,high:H.length,scans:c.scans,aug:c.aug,cutRows:z.cut.S.length,cut:z.cut})}return out}
module.exports={prepare,makeCut,violated,flow,check,run,controls};
