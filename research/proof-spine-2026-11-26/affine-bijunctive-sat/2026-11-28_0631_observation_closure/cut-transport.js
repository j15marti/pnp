function allCuts(g,ch,eqhex){
 let work=0;
 const base=new Map();function red(v,M){let rem=0n;while(v>1n){work++;const i=v.toString(2).length-1,b=M.get(i);if(b)v^=b;else{let bit=1n<<BigInt(i);rem|=bit;v^=bit}}return rem|v}
 function ins(v,M){v=red(v,M);if(v>1n)M.set(v.toString(2).length-1,v);return v}
 for(const {x} of ch.rows)ins(x.reduce((a,b)=>a^b,0n),base);
 for(const [a,b,t] of g.edges){work++;if(ch.map[a][0]!==ch.map[b][0]||(ch.map[a][1]^ch.map[b][1])!==t)throw Error("edge lift");}
 for(let v=0;v<g.types.length;v++)if(g.types[v]==="E")for(let j=1;j<4;j++){work++;if(ch.map[4*v][0]!==ch.map[4*v+j][0]||ch.map[4*v][1]!==ch.map[4*v+j][1])throw Error("E lift")}
 const owners=ch.rows.map(({x})=>[red(x[0]^x[1],base)&~1n,red(x[0]^x[2],base)&~1n]);
 const K=eqhex.map(h=>red(BigInt("0x"+h),base)&~1n),comb=[0n];for(const v of K)comb.push(...comb.map(w=>w^v));
 function scan(a){let M=new Map(),out=[{rank:0,ki:0}];for(const vs of a){for(const v of vs)ins(v,M);let hits=0;for(const v of comb)if(red(v,M)===0n)hits++;if(!Number.isInteger(Math.log2(hits)))throw Error("intersection");out.push({rank:M.size,ki:Math.log2(hits)});}return out}
 const pre=scan(owners),suf=scan(owners.slice().reverse()).reverse(),tot=pre.at(-1).rank,ki=pre.at(-1).ki;
 const cuts=pre.slice(1,-1).map((a,i)=>{let b=suf[i+1],raw=a.rank+b.rank-tot,delta=a.ki+b.ki-ki;return {k:i+1,raw,after:raw-delta,delta,ka:a.ki,kb:b.ki}}), improved=cuts.filter(z=>z.delta>0),worse=cuts.filter(z=>z.delta<0);
 return {work,ki,totalRank:tot,maxBefore:Math.max(...cuts.map(x=>x.raw)),maxAfter:Math.max(...cuts.map(x=>x.after)),improved:improved.length,worse:worse.length,improvedCuts:improved,worseCuts:worse,allCuts:cuts};
}

function spectral(ch,eqhex){
 // Exact rational projector on each pair of necessary balance rows containing both queried carriers.
 const R=ch.rows.map(({v,x})=>{let z=new Map();for(const a of x){let i=a.toString(2).length-2;z.set(i,(z.get(i)||0)+((a&1n)?-1:1))}for(const [i,k] of z)if(!k)z.delete(i);return {v,z}});
 let trials=0,hits=[];
 for(const h of eqhex){let e=BigInt("0x"+h),ids=[];for(let i=0;i<ch.r;i++)if(e&(1n<<BigInt(i+1)))ids.push(i);if(ids.length!==2)continue;let [a,b]=ids, pool=R.filter(({z})=>z.has(a)||z.has(b));for(let i=0;i<pool.length;i++)for(let j=i;j<pool.length;j++){
 let u=pool[i].z,v=pool[j].z,union=new Set([...u.keys(),...v.keys(),a,b]),n=union.size;
 let U=0,V=0,W=0;for(const k of union){let x=u.get(k)||0,y=v.get(k)||0;U+=x*x;V+=y*y;W+=x*y}
 const det=U*V-W*W;for(const sign of [-1,1]){trials++;let A=(u.get(a)||0)+sign*(u.get(b)||0),B=(v.get(a)||0)+sign*(v.get(b)||0);let d=det||U,num=det?2*det-(V*A*A-2*W*A*B+U*B*B):2*U-A*A;if(d>0&&n*num<4*d)hits.push({h,a,b,sign,owners:[pool[i].v,pool[j].v],n,num,d})}
 }}
 return {trials,hits};
}

function feedback(dimacs,n){
 const F=dimacs.trim().split("\n").slice(1).map(s=>s.split(/\s+/).map(Number).slice(0,-1));
 function run(seed,mode){let x=Array.from({length:n+1},(_,i)=>(Math.imul(seed+12345,Math.imul(i+1,2654435761))>>>29)&1),work=0,moves=[];
 const score=y=>{let bad=0,r=0;for(const C of F){let k=0,t=0;for(const l of C){work++;let yes=y[Math.abs(l)]===Number(l>0);if(yes){k++;t+=l>0?1:-1}}if(!k)bad++;else if(t%3===0)r++;}return [bad,r]};
 let S=score(x);for(let round=0;round<=F.length&&S[0];round++){let best=-1,B=S;for(let i=1;i<=n;i++){x[i]^=1;let a=score(x);x[i]^=1;if(a[0]<S[0]&&(best<0||a[0]<B[0]||(mode==="residue"&&a[0]===B[0]&&a[1]<B[1]))){B=a;best=i}}if(best<0)break;x[best]^=1;S=B;moves.push(best)}return {status:S[0]?"UNKNOWN":"YES",violated:S[0],moves,work}}
 return Array.from({length:4},(_,i)=>({seed:i,baseline:run(i,"baseline"),residue:run(i,"residue")}));
}

function controls(){
 let out=[];for(const [id,dimacs,n] of [["YES","p cnf 3 2\n1 2 3 0\n-1 2 -3 0\n",3],["NO","p cnf 1 2\n1 1 1 0\n-1 -1 -1 0\n",1]]){let {network:g}=compile({dimacs,nvars:n}),c=native(g),w=null,trials=0;if(c.r>20)throw Error("control too large");for(let i=0;i<2**c.r;i++){trials++;let vals=c.map.map(([j,t])=>((i>>j)&1)^t);if(g.edges.every(([a,b,s])=>(vals[a]^vals[b])===s)&&g.types.every((t,v)=>{let a=vals.slice(4*v,4*v+4);return t==="B"?a.reduce((s,z)=>s+z,0)===2:a.every(z=>z===a[0])})){w=i;break}}out.push({id,N:(JSON.stringify(g)+"\n").length*8,sha:sha(JSON.stringify(g)+"\n"),carriers:c.r,trials,witness:w,verifiedLabel:(w===null?"NO":"YES")===id})}return out
}
module.exports={allCuts,spectral,feedback,controls};
