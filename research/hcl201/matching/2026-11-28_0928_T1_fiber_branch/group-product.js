
function productAudit(data){
 const {regions,group}=data;let H=1+Math.max(-1,...regions.flatMap(r=>r.B)),stats={admitted:0,products:0,productsBijunctive:0,allBijunctive:0,binaryClauses:0,distinctClauses:0,forced:0,oppositeForced:0,rank:0,wordVisits:0},clauses=[],details=[];
 const parity=(x)=>{let r=0;for(;x;x&=x-1)r^=1;return r};
 for(let i=0;i<regions.length;i++){
 let R=regions[i],G=group.records[i],b=R.B.length,W=R.W,groups=G.groups.filter(g=>g.v.some(Boolean)),c={i,owners:R.owners,B:R.B,admitted:G.admitted,product:false,binaryExact:false};
 if(G.admitted){stats.admitted++;let vals=W.map(w=>groups.map(g=>g.members.reduce((s,[j,t])=>s+(((w>>j)&1)^(t<0?1:0)),0))),S=new Set(vals.map(JSON.stringify)),P=groups.map((_,j)=>[...new Set(vals.map(v=>v[j]))].sort((a,b)=>a-b)),prod=P.reduce((a,v)=>a*v.length,1);c.counts=P;c.signatures=S.size;c.product=S.size===prod;c.productSize=prod;
 if(c.product){stats.products++;if(groups.every(g=>g.members.length<=2))stats.productsBijunctive++}}
 let L=[];for(let j=0;j<b;j++)for(let t=0;t<2;t++){let ok=W.some(w=>{stats.wordVisits++;return (w>>j&1)===t});if(!ok)L.push([t?-(R.B[j]+1):R.B[j]+1])}
 for(let j=0;j<b;j++)for(let k=j+1;k<b;k++)for(let t=0;t<4;t++){let ok=W.some(w=>{stats.wordVisits++;return (w>>j&1)===(t&1)&&(w>>k&1)===(t>>1)});if(!ok)L.push([t&1?-(R.B[j]+1):R.B[j]+1,t&2?-(R.B[k]+1):R.B[k]+1])}
 let ix=new Map(R.B.map((x,j)=>[x+1,j])),accept=[];for(let w=0;w<2**b;w++)if(L.every(row=>row.some(l=>(w>>ix.get(Math.abs(l))&1)===Number(l>0))))accept.push(w);c.binaryExact=accept.length===W.length;if(c.binaryExact)stats.allBijunctive++;stats.binaryClauses+=L.length;for(let row of L)clauses.push({row,parent:i});details.push(c);
 }
 let unique=new Map();for(let x of clauses){let key=x.row.slice().sort((a,b)=>a-b).join(",");if(!unique.has(key))unique.set(key,x)}stats.distinctClauses=unique.size;
 let A=Array.from({length:2*H},()=>[]);const id=l=>2*(Math.abs(l)-1)+Number(l<0);for(let {row,parent} of unique.values()){let [a,b=a]=row;A[id(-a)].push({to:id(b),parent,row});A[id(-b)].push({to:id(a),parent,row})}
 function paths(s){let Q=[s],P=new Map([[s,null]]);for(let u of Q)for(let e of A[u])if(!P.has(e.to)){P.set(e.to,{u,...e});Q.push(e.to)}return P}
 function trace(P,t){let a=[];while(P.get(t)){let e=P.get(t);a.push(e);t=e.u}return a.reverse()}
 let forced=[],contradiction=null,eq=[];
 for(let i=0;i<H;i++){let x=paths(2*i),y=paths(2*i+1);if(x.has(2*i+1)&&y.has(2*i)){contradiction={i,a:trace(x,2*i+1),b:trace(y,2*i)};break}if(x.has(2*i+1))forced.push({i,val:0,path:trace(x,2*i+1)});if(y.has(2*i))forced.push({i,val:1,path:trace(y,2*i)});for(let j=i+1;j<H;j++){let p=paths(2*j);if(x.has(2*j)&&p.has(2*i))eq.push([i,j,0]);if(y.has(2*j)&&p.has(2*i+1))eq.push([i,j,1])}}
 stats.forced=forced.length;stats.eq=eq.length;
 return {stats,details,forced,eq,contradiction,clauses:[...unique.values()]};
}
