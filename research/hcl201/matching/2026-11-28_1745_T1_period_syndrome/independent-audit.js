function audit(F,order,periods,cap=1000000){
 let occ=new Map(),n=0,columns=F.map(f=>f.B.map(()=>0n));
 F.forEach((f,i)=>f.B.forEach((x,j)=>{if(!occ.has(x))occ.set(x,[]);occ.get(x).push([i,j])}));for(let Q of occ.values())for(let j=1;j<Q.length;j++){let t=1n<<BigInt(n++),[a,b]=Q[0],[c,d]=Q[j];columns[a][b]|=t;columns[c][d]|=t}
 let value=(i,w)=>columns[i].reduce((a,b,j)=>a^((w>>j&1)?b:0n),0n),work={period:0,reduce:0,admit:0,transitions:0};
 function insert(B,u){for(let [p,v] of B){work.reduce++;if(u&p)u^=v}if(!u)return;let p=u&-u;B.push([p,u]);B.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)}
 function mod(B,u){for(let [p,v] of B){work.reduce++;if(u&p)u^=v}return u}
 let P=[];if(periods)for(let i=0;i<F.length;i++){let f=F[i],S=new Set(f.W);for(let d=0;d<2**f.B.length;d++){let ok=true;for(let w of S){work.period++;if(!S.has(w^d)){ok=false;break}}if(ok&&d){insert(P,value(i,d));work.admit++}}}
 let A=order.map(i=>[...new Set(F[i].W.map(w=>mod(P,value(i,w))))]);if(A.some(a=>!a.length))return {status:"NO",work};
 let suffix=Array(A.length+1),offset=Array(A.length+1);suffix[A.length]=[];offset[A.length]=0n;
 for(let i=A.length-1;i>=0;i--){let B=suffix[i+1].slice();for(let u of A[i])insert(B,u^A[i][0]);suffix[i]=B;offset[i]=offset[i+1]^A[i][0]}
 let D=new Set([0n]),layers=[1];if(mod(suffix[0],offset[0]))return {status:"NO",rank:P.length,layers,work};
 for(let i=0;i<A.length;i++){let next=new Set();for(let a of D)for(let b of A[i]){if(++work.transitions>cap)return {status:"UNKNOWN",work,layers,rank:P.length};let v=a^b;if(!mod(suffix[i+1],v^offset[i+1]))next.add(v)}D=next;layers.push(D.size);if(!D.size)return {status:"NO",rank:P.length,layers,work}}
 return {status:D.has(0n)?"YES":"NO",rank:P.length,layers,work}
}

function independentOverlap(F){let T=F.map(f=>({B:f.B.slice(),W:f.W.slice()})),ch=true,checks=0;while(ch){ch=false;for(let i=0;i<T.length;i++)for(let j=0;j<T.length;j++)if(i!==j){let B=T[i].B.map((v,k)=>[k,T[j].B.indexOf(v)]).filter(z=>z[1]>=0);if(!B.length)continue;let S=T[i].W.filter(w=>T[j].W.some(v=>{checks++;return B.every(([a,b])=>(w>>a&1)===(v>>b&1))}));if(S.length!==T[i].W.length){ch=true;T[i].W=S;if(!S.length)return {T,checks}}}}return {T,checks}}

function nativeWitness(G,A,words,sha){let vals=new Map(A.forced),r=Array(G.types.length*4).fill(-1),t=r.map(()=>0),adj=r.map(()=>[]);let arc=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};for(let [a,b,s] of G.edges)arc(a,b,s);G.types.forEach((v,i)=>{if(v==="E")for(let j=1;j<4;j++)arc(4*i,4*i+j,0)});for(let i=0;i<r.length;i++)if(r[i]<0){r[i]=i;let Q=[i];for(let u of Q)for(let [v,s] of adj[u])if(r[v]<0){r[v]=i;t[v]=t[u]^s;Q.push(v)}else if(t[v]!== (t[u]^s))throw Error("parity")};A.results.forEach((f,i)=>{let w=words[i];if(!f.W.includes(w))throw Error("word");f.B.forEach((x,j)=>{let b=w>>j&1;if(vals.has(x)&&vals.get(x)!==b)throw Error("tag");vals.set(x,b)});let u=f.proof[w].yes;f.low.forEach((x,j)=>{if(vals.has(x)&&vals.get(x)!==u[j])throw Error("low overlap");vals.set(x,u[j])})});let bits=r.map((x,i)=>(vals.get(x)||0)^t[i]),bad=[];for(let [a,b,s] of G.edges)if((bits[a]^bits[b])!==s)bad.push(["edge",a,b]);G.types.forEach((v,i)=>{let a=bits.slice(4*i,4*i+4);if(v==="E"?!a.every(x=>x===a[0]):a.reduce((s,x)=>s+x,0)!==2)bad.push([v,i,a])});return {checked:G.edges.length+G.types.length,sha:sha(JSON.stringify(bits)+"\n"),bits,bad}}
