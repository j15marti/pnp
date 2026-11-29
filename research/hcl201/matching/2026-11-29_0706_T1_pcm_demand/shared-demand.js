function sharedSpaces(z){
 const c={membership:0,xor:0,pivotTests:0,rankInserts:0},vars=[...new Set(z.cert.flatMap(f=>f.high))].sort((a,b)=>a-b),index=new Map(vars.map((v,i)=>[v,i]));
 function basis(vectors){let b=new Map();for(let x of vectors){c.rankInserts++;while(x){let p=x.toString(2).length-1;c.pivotTests++;if(!b.has(p)){b.set(p,x);break}x^=b.get(p);c.xor++}}return b}
 function reduce(x,b){for(let p of [...b.keys()].sort((a,b)=>b-a)){c.pivotTests++;if((x>>BigInt(p))&1n){x^=b.get(p);c.xor++}}return x}
 function annihilator(vectors,n){let b=basis(vectors),out=[];for(let f=0;f<n;f++)if(!b.has(f)){let x=1n<<BigInt(f);for(let p of [...b.keys()].sort((a,b)=>a-b)){let v=b.get(p)&x,par=0;while(v){par^=1;v&=v-1n;c.pivotTests++}if(par)x|=1n<<BigInt(p)}out.push(x)}return out}
 function intersection(A,B){let b=basis(B),imgs=new Map(),out=[];for(let x of A){let y=reduce(x,b),w=x;while(y){let p=y.toString(2).length-1;c.pivotTests++;if(!imgs.has(p)){imgs.set(p,[y,w]);break}let [u,v]=imgs.get(p);y^=u;w^=v;c.xor+=2}if(!y&&w)out.push(w)}return out}
 let V=[],hist={},costHist={},same=0;
 for(let f of z.cert){let n=f.high.length,S=new Set(f.allowed),a=f.allowed[0],P=[];for(let r of f.allowed){let d=a^r,ok=true;for(let x of f.allowed){c.membership++;if(!S.has(x^d)){ok=false;break}}if(ok)P.push(BigInt(d))}
 let p=[...basis(P).values()],v=annihilator(p,n).map(w=>f.high.reduce((s,x,i)=>s|(((w>>BigInt(i))&1n)<<BigInt(index.get(x))),0n));if(v.length+p.length!==n)throw Error("annihilator");for(let u of p)for(let j=0;j<1<<n;j++){c.membership++;if(f.lbs[j]!==f.lbs[j^Number(u)])throw Error("cost period");}
 if(f.lbs.every((l,i)=>l===(S.has(i)?0:2)))same++;hist[v.length]=(hist[v.length]||0)+1;costHist[v.length]=(costHist[v.length]||0)+1;V.push(v)}
 let global=[...basis(V.flat()).values()],W=[],priv=[],rankHist={};
 for(let i=0;i<V.length;i++){let w=intersection(V[i],V.filter((_,j)=>i!==j).flat());W.push(w);let r=V[i].length-w.length;priv.push(r);rankHist[r]=(rankHist[r]||0)+1}
 let Wrank=basis(W.flat()).size,globalRank=global.length;
 // Finest direct-sum observation partition: express each factor vector in a selected global basis by exact XOR.
 let piv=new Map(),parent=global.map((_,i)=>i);function rt(i){while(parent[i]!==i)i=parent[i];return i}
 for(let i=0;i<global.length;i++){let x=global[i],r=1n<<BigInt(i);while(x){let p=x.toString(2).length-1;if(!piv.has(p)){piv.set(p,[x,r]);break}let [a,b]=piv.get(p);x^=a;r^=b;c.xor+=2}}
 for(let vs of V){let support=0n;for(let x of vs){let s=0n;while(x){let p=x.toString(2).length-1,[a,b]=piv.get(p);x^=a;s^=b;c.xor+=2}support|=s}let ids=[];for(let j=0;j<global.length;j++)if((support>>BigInt(j))&1n)ids.push(j);for(let j=1;j<ids.length;j++)parent[rt(ids[j])]=rt(ids[0])}
 let groups={};for(let j=0;j<global.length;j++){let a=rt(j);groups[a]=(groups[a]||0)+1}
 return {id:z.id,N:z.N,certHash:z.certHash,vars:vars.length,globalRank,Wrank,privateRankHistogram:rankHist,localRankHistogram:hist,costRankHistogram:costHist,zeroOrTwoTables:same,componentRanks:Object.values(groups).sort((a,b)=>b-a),c,spaces:V.map(v=>v.map(x=>x.toString(16))),shared:W.map(v=>v.map(x=>x.toString(16))),coordinates:vars}
}
module.exports={sharedSpaces};
