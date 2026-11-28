function regional(q,sha){
const {H,F,roots,rows}=q,rootPort=new Map(roots.map(([p,v])=>[v,p])),anchor=H[0],vars=H.slice(1),ind=new Map(vars.map((v,i)=>[v,i])),bits=vars.map((_,i)=>1n<<BigInt(i));
const bit=v=>v===anchor?0n:bits[ind.get(v)],par=x=>{let z=0;while(x){x&=x-1n;z^=1}return z};
const project=(w,from,to)=>to.reduce((z,x,i)=>z|(((w>>from.indexOf(x))&1)<<i),0);
const tables=F.map(f=>{if(f.a.some(w=>!f.a.includes(w^((1<<f.v.length)-1))))throw Error("complement");let v=f.v.filter(x=>x!==anchor),a=f.a.filter(w=>!f.v.includes(anchor)||!((w>>f.v.indexOf(anchor))&1)).map(w=>project(w,f.v,v));return{id:f.id,v,a}});
const forms=[],idx=new Map();function add(m){if(!m)return -1;let k=m.toString();if(!idx.has(k)){idx.set(k,forms.length);forms.push(m)}return idx.get(k)}
for(const v of vars)add(bit(v));for(const t of tables)for(let i=0;i<t.v.length;i++)for(let j=i+1;j<t.v.length;j++)add(bit(t.v[i])^bit(t.v[j]));
const tri=[];for(let i=0;i<forms.length;i++)for(let j=i+1;j<forms.length;j++){let k=idx.get((forms[i]^forms[j]).toString());if(k!==undefined&&k>j)tri.push([i,j,k])}
function rank(xs){let piv=new Map();for(let x of xs){while(x){let k=x.toString(2).length-1;if(!piv.has(k)){piv.set(k,x);break}x^=piv.get(k)}}return piv.size}
function indep(eqs){let p=new Map(),out=[];for(let [x,y] of eqs){let v=x,z=y;while(v){let k=v.toString(2).length-1;if(!p.has(k)){p.set(k,[v,z]);out.push([x,y]);break}let [a,b]=p.get(k);v^=a;z^=b}if(!v&&z)return{contradiction:true,out};}return{contradiction:false,out}}
const max=6500000;let spent=0;function tick(k=1){spent+=k;if(spent>max)throw Error("regional cap")}
const m=forms.length,L=2*m,one=Array.from({length:L},(_,i)=>1n<<BigInt(i));
function arm(guard,triangle,check){
let graph=Array(L).fill(0n),history=[],initial=0,rounds=0,localEq=[],empty=false;
function edge(a,b){if(graph[a]&one[b])return false;graph[a]|=one[b];return true}
function forbid(a,b){let x=edge(a,b^1),y=edge(b,a^1);return x||y}
if(guard){let [v,b]=guard;forbid(2*idx.get(bit(v).toString())+(b^1),2*idx.get(bit(v).toString())+(b^1));localEq.push([bit(v),b])}
for(const t of tables){let W=t.a.filter(w=>!guard||!t.v.includes(guard[0])||((w>>t.v.indexOf(guard[0]))&1)===guard[1]);if(!W.length){empty=true;continue}
let obs=[];for(let i=0;i<t.v.length;i++){obs.push([idx.get(bit(t.v[i]).toString()),1<<i]);for(let j=i+1;j<t.v.length;j++)obs.push([idx.get((bit(t.v[i])^bit(t.v[j])).toString()),(1<<i)|(1<<j)])}
let masks=obs.map(([i,k])=>W.map(w=>par(BigInt(w&k))));
for(let i=0;i<obs.length;i++)for(let j=i;j<obs.length;j++){let mask=0;for(let k=0;k<W.length;k++){tick();mask|=1<<(masks[i][k]+2*masks[j][k]);if(mask===15)break}for(let w=0;w<4;w++)if(!(mask&(1<<w))){let a=2*obs[i][0]+(w&1),b=2*obs[j][0]+(w>>1);if(a===(b^1))continue;if(forbid(a,b))initial++}}
for(let k=1;k<1<<t.v.length;k++){let b=par(BigInt(W[0]&k)),ok=true;for(const w of W){tick();if(par(BigInt(w&k))!==b){ok=false;break}}if(ok){let mask=0n;for(let i=0;i<t.v.length;i++)if(k&(1<<i))mask^=bit(t.v[i]);localEq.push([mask,b])}}
}
function closure(){
if(check){let a=[];for(let i=0;i<L;i++){let s=one[i],Q=[i];for(let j=0;j<Q.length;j++){let d=graph[Q[j]]&~s;while(d){tick();let low=d&-d,k=low.toString(2).length-1;d^=low;s|=low;Q.push(k)}}a.push(s)}return a}
let a=graph.map((v,i)=>v|one[i]);for(let k=0;k<L;k++)for(let i=0;i<L;i++){tick();if(a[i]&one[k])a[i]|=a[k]}return a
}
let reach,contradiction=empty;
for(;;){reach=closure();rounds++;if(forms.some((_,i)=>(reach[2*i]&one[2*i+1])&&(reach[2*i+1]&one[2*i]))){contradiction=true;break}if(!triangle)break;let added=[];for(const [i,j,k] of tri)for(let a=0;a<2;a++)for(let b=0;b<2;b++){tick();let p=[2*i+a,2*j+b,2*k+(a^b)],pairs=[[p[0],p[1]],[p[0],p[2]],[p[1],p[2]]];if(pairs.some(([u,v])=>(reach[u]&one[v^1])||(reach[v]&one[u^1])))for(const [u,v] of pairs)if(forbid(u,v))added.push([u,v])}if(!added.length)break;history.push(added)}
let eq=[...localEq],pruned=0,prunedRegions=0,pruneLog=[],pruneEq=[];
if(!contradiction){for(const t of tables){let W=t.a.filter(w=>!guard||!t.v.includes(guard[0])||((w>>t.v.indexOf(guard[0]))&1)===guard[1]),keep=[],obs=[];for(let i=0;i<t.v.length;i++){obs.push([idx.get(bit(t.v[i]).toString()),1<<i]);for(let j=i+1;j<t.v.length;j++)obs.push([idx.get((bit(t.v[i])^bit(t.v[j])).toString()),(1<<i)|(1<<j)])}
for(const w of W){let lits=obs.map(([i,k])=>2*i+par(BigInt(w&k))),bad=null;for(const u of lits){tick();for(const v of lits){if(reach[u]&one[v^1]){bad=[u,v];break}}if(bad)break}if(!bad)keep.push(w);else pruneLog.push([t.id,w,bad]);}if(keep.length!==W.length){pruned+=W.length-keep.length;prunedRegions++;if(!keep.length){contradiction=true;break}}
for(let k=1;k<1<<t.v.length;k++){let b=par(BigInt(keep[0]&k)),ok=true;for(const w of keep){tick();if(par(BigInt(w&k))!==b){ok=false;break}}if(ok){let mask=0n;for(let i=0;i<t.v.length;i++)if(k&(1<<i))mask^=bit(t.v[i]);pruneEq.push([mask,b])}}}eq.push(...pruneEq)};if(!contradiction){for(let i=0;i<m;i++){let a=2*i;if(reach[a]&one[a+1])eq.push([forms[i],1]);if(reach[a+1]&one[a])eq.push([forms[i],0]);for(let j=0;j<i;j++){tick();let k=2*j;for(let b=0;b<2;b++)if((reach[a]&one[k+b])&&(reach[k+b]&one[a]))eq.push([forms[i]^forms[j],b])}}}
let I=indep(eq);contradiction||=I.contradiction;let er=I.out.map(x=>[x[0].toString(),x[1]]),rank0=I.out.length,localRank=rank(localEq.map(e=>e[0])),gains=tables.map(t=>{let B=t.v.reduce((m,v)=>m|bit(v),0n);return rank0-rank(I.out.map(([x])=>x&~B))});
return{initial,rounds,added:history.reduce((n,x)=>n+x.length,0),rank:rank0,localRank,contradiction,eq:er,gains,history,pruned,prunedRegions,pruneLog,pruneRank:rank(pruneEq.map(x=>x[0]))};
}
let results=[],ports=vars.map(v=>rootPort.get(v));let cand=vars.slice().sort((a,b)=>tables.filter(t=>t.v.includes(b)).length-tables.filter(t=>t.v.includes(a)).length||a-b)[0];for(const guard of [null,...(cand===undefined?[]:[[cand,0],[cand,1]])]){let start=spent;try{let base=arm(guard,false,false),hybrid=arm(guard,true,false),audit=arm(guard,true,true);if(JSON.stringify(hybrid)!==JSON.stringify(audit))throw Error("independent graph replay mismatch");results.push({guard:guard?{carrier:guard[0],ports:[rootPort.get(guard[0]),rootPort.get(anchor)],rhs:guard[1]}:null,base,hybrid,events:spent-start,replay:true})}catch(e){results.push({guard,error:String(e),events:spent-start});break}}
return{anchor,anchorPort:rootPort.get(anchor),vars,ports,forms:forms.map(String),triangles:tri.length,tables:tables.map(t=>({id:t.id,v:t.v,words:t.a.length})),results,spent};
}
