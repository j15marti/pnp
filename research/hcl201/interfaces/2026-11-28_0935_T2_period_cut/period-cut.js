function periodAudit(trees, net, chart, pin=null) {
 const count={membership:0,rankXor:0,tagXor:0,dpRaw:0,dpQuot:0,spectral:0,liftChecks:0}; const cap=3000000;
 const xor=(a,b)=>{if(++count.rankXor>cap)throw Error("rank cap");return a^b};
 function top(v){return v.toString(2).length-1}
 function add(B,v,lab=0n){while(v){let k=top(v),old=B.get(k);if(!old){B.set(k,[v,lab]);return true}v=xor(v,old[0]);lab^=old[1]}return false}
 function rem(B,v,lab=0n){for(const [k,[u,l]] of [...B].sort((a,b)=>b[0]-a[0]))if((v>>BigInt(k))&1n){v=xor(v,u);lab^=l}return [v,lab]}
 function span(vs){let B=new Map();for(let v of vs)add(B,v);return B}
 const occ=new Map();trees.forEach((t,i)=>t.B.forEach((v,j)=>{if(!occ.has(v))occ.set(v,[]);occ.get(v).push([i,j])}));
 let h=0;const tags=trees.map(t=>t.B.map(()=>0n));for(const list of occ.values())for(let j=1;j<list.length;j++){let bit=1n<<BigInt(h++),[a,b]=list[0],[d,e]=list[j];tags[a][b]^=bit;tags[d][e]^=bit}
 const tag=(i,w)=>{let t=0n;for(let j=0;j<tags[i].length;j++)if((w>>j)&1){t^=tags[i][j];count.tagXor++}return t};
 const K=new Map(),gens=[],data=[];let rawWords=0,periods=0,periodRows=0,allComplement=0,forced=0,empty=false;
 for(let i=0;i<trees.length;i++){const t=trees[i],j=pin?t.B.indexOf(pin[0]):-1;const words=t.witness.map(x=>x[0]).filter(w=>j<0||((w>>j)&1)===pin[1]);if(!words.length){empty=true;break}const set=new Set(words),a=words[0],per=[];
 for(let w of words){let z=w^a,ok=true;for(let u of words){count.membership++;if(!set.has(u^z)){ok=false;break}}if(ok)per.push(z)}
 const b=span(per.map(BigInt));if(per.length!==2**b.size)throw Error("period space");periods+=b.size;periodRows+=per.length;rawWords+=words.length;
 if(set.has(a^((1<<t.B.length)-1))&&per.includes((1<<t.B.length)-1))allComplement++;
 for(let k=0;k<t.B.length;k++)if(words.every(w=>((w>>k)&1)===((a>>k)&1)))forced++;
 for(let [v] of b.values()){let lab=1n<<BigInt(gens.length);gens.push([i,Number(v)]);add(K,tag(i,Number(v)),lab)}
 let raw=new Map();for(let w of words){let z=tag(i,w);if(!raw.has(z))raw.set(z,w)}
 data.push({i,words,set,per,raw,periodRank:b.size,periodBasis:[...b.values()].map(x=>Number(x[0]))});
 }
 if(empty)return {empty:true,count};
 for(let d of data){let q=new Map();for(let [z,w] of d.raw){let k=rem(K,z)[0];if(!q.has(k))q.set(k,w)}d.q=q;
 // A second exact test: every discarded boundary word has equal quotient and can be lifted by a local period, OR by global K. Verify global linear membership explicitly.
 for(let [z,w] of d.raw){const k=rem(K,z)[0],v=q.get(k);if(rem(K,z^tag(d.i,v))[0]!==0n)throw Error("quotient representative")}
 }
 const rawDirs=data.map(d=>{let a=d.raw.keys().next().value;return [...span([...d.raw.keys()].map(v=>v^a)).values()].map(x=>x[0])});
 const qDirs=data.map(d=>{let a=d.q.keys().next().value;return [...span([...d.q.keys()].map(v=>v^a)).values()].map(x=>x[0])});
 const rawRank=span(rawDirs.flat()).size,qRank=span(qDirs.flat()).size;
 if(rawRank-qRank!==K.size)throw Error("ambient rank");
 function orderRanks(order,dirs,total){let pre=[0],suf=Array(order.length+1).fill(0),B=new Map();for(let i of order){for(let v of dirs[i])add(B,v);pre.push(B.size)}B=new Map();for(let p=order.length-1;p>=0;p--){for(let v of dirs[order[p]])add(B,v);suf[p]=B.size}return pre.map((x,j)=>x+suf[j]-total)}
 const order=data.map(d=>d.i),rawWidth=orderRanks(order,rawDirs,rawRank),qWidth=orderRanks(order,qDirs,qRank);
 for(let j=0;j<rawWidth.length;j++)if(qWidth[j]>rawWidth[j])throw Error("cut increased");
 const cuts=[];for(let j of [...new Set([Math.floor(order.length/4),Math.floor(order.length/2),Math.floor(3*order.length/4)])]){let L=span(rawDirs.slice(0,j).flat()),R=span(rawDirs.slice(j).flat()),B=new Map([...L].map(([k,[v]])=>[k,[v,0n]])),inter=[];for(let [v] of R.values()){let u=v,track=v;while(u){let k=top(u),old=B.get(k);if(!old){B.set(k,[u,track]);break}u=xor(u,old[0]);track^=old[1]}if(!u&&track)inter.push(track)}let ri=span(inter).size,qi=span(inter.map(v=>rem(K,v)[0])).size;if(ri!==rawWidth[j]||qi!==qWidth[j])throw Error("independent cut intersection");cuts.push({j,raw:ri,quotient:qi,loss:ri-qi})}
 // Spectral heuristic: normalized averaging on the owner graph, centered vector, fixed 24 iterations. Exact width independently scored.
 const adj=data.map(()=>new Map());for(let list of occ.values())for(let a=0;a<list.length;a++)for(let b=a+1;b<list.length;b++){let i=list[a][0],j=list[b][0];adj[i].set(j,(adj[i].get(j)||0)+1);adj[j].set(i,(adj[j].get(i)||0)+1)}
 const degree=adj.map(a=>[...a.values()].reduce((x,y)=>x+y,0)||1),sq=degree.map(Math.sqrt);let v=order.map(i=>Math.sin(i+1));for(let iter=0;iter<24;iter++){let next=v.map((x,i)=>{let y=x;for(let [j,w] of adj[i]){count.spectral++;y+=w*v[j]/(sq[i]*sq[j])}return y/2});let a=next.reduce((s,x,i)=>s+x*sq[i],0)/degree.reduce((s,x)=>s+x,0);next=next.map((x,i)=>x-a*sq[i]);let n=Math.sqrt(next.reduce((s,x)=>s+x*x,0));v=n?next.map(x=>x/n):next}
 const spectral=order.slice().sort((a,b)=>v[a]-v[b]||a-b);const sr=orderRanks(spectral,rawDirs,rawRank),sqw=orderRanks(spectral,qDirs,qRank);
 // DP with exact suffix affine support filter and witness path. Equal quotient sums share one representative path.
 function dp(order,useQ){let dirs=useQ?qDirs:rawDirs,key=useQ?"dpQuot":"dpRaw",suffix=Array(order.length+1),center=Array(order.length+1).fill(0n),B=new Map();suffix[order.length]=B;
 for(let j=order.length-1;j>=0;j--){let i=order[j],D=useQ?data[i].q:data[i].raw;B=new Map(B);for(let v of dirs[i])add(B,v);suffix[j]=B;center[j]=center[j+1]^D.keys().next().value}
 let states=new Map([[0n,[]]]),peak=1;
 for(let j=0;j<order.length;j++){let i=order[j],D=useQ?data[i].q:data[i].raw,next=new Map();for(let [a,path] of states)for(let [b,w] of D){if(++count[key]>100000||count.rankXor>cap-30000)return {status:"UNKNOWN_CAP",stage:j,peak};let z=a^b;if(rem(suffix[j+1],z^center[j+1])[0])continue;if(!next.has(z))next.set(z,path.concat(w));if(next.size>4096)return {status:"UNKNOWN_STATE_CAP",stage:j,peak:next.size}}states=next;peak=Math.max(peak,states.size);if(!states.size)return {status:"UNSAT",stage:j,peak}}
 let words=states.get(0n);if(!words)return {status:"UNSAT",peak,stage:order.length};let chosen=Array(data.length);order.forEach((i,j)=>chosen[i]=words[j]);if(useQ){let discrepancy=chosen.reduce((s,w,i)=>s^tag(i,w),0n),[left,lab]=rem(K,discrepancy);if(left)throw Error("lift residual");for(let j=0;j<gens.length;j++)if((lab>>BigInt(j))&1n){let [i,p]=gens[j];chosen[i]^=p}}
 const a=new Map();for(let i=0;i<chosen.length;i++){let t=trees[i],w=chosen[i],sec=t.witness.find(x=>x[0]===w);if(!sec||!data[i].set.has(w))throw Error("lift word");for(let [j,v] of t.B.entries()){let b=(w>>j)&1;if(a.has(v)&&a.get(v)!==b)throw Error("tag disagreement");a.set(v,b)}for(let [j,v] of t.I.entries()){let b=sec[1][j];if(a.has(v)&&a.get(v)!==b)throw Error("low disagreement");a.set(v,b)}}
 const bits=Array.from(chart.root,(r,p)=>(a.get(r)||0)^chart.sign[p]);for(let [p,q,s] of net.edges){count.liftChecks++;if((bits[p]^bits[q])!==s)throw Error("lift edge")}for(let i=0;i<net.types.length;i++){count.liftChecks++;let v=bits.slice(4*i,4*i+4);if(net.types[i]==="E"?v.some(x=>x!==v[0]):v.reduce((s,x)=>s+x,0)!==2)throw Error("lift vertex")}if(pin&&a.get(pin[0])!==pin[1])throw Error("guard lift");return {status:"SAT",peak,stage:order.length,portBits:bits};
 }
 const raw=dp(order,false),quot=dp(order,true);
 return {pin,h,regions:data.length,rawWords,rawTags:data.reduce((s,d)=>s+d.raw.size,0),quotientTags:data.reduce((s,d)=>s+d.q.size,0),periods,periodRows,allComplement,forced,rawRank,qRank,Krank:K.size,rawMax:Math.max(...rawWidth),qMax:Math.max(...qWidth),spectralRawMax:Math.max(...sr),spectralQMax:Math.max(...sqw),cuts,cutLossHistogram:Object.fromEntries([...new Set(rawWidth.map((x,j)=>x-qWidth[j]))].map(k=>[k,rawWidth.filter((x,j)=>x-qWidth[j]===k).length])),raw,quot,count,periodProof:data.map(d=>({owners:trees[d.i].owners,B:trees[d.i].B,words:d.words,periodBasis:d.periodBasis,quotientReps:[...d.q.values()]})),periodGenerators:gens};
}
module.exports={periodAudit};
