function run(){
let state=20261203;const rand=n=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state%n};
const ok=(x,m)=>{if(!x)throw Error(m)};
const sort=a=>[...new Set(a)].sort((a,b)=>a-b);
const xor=(a,b)=>sort([...a.filter(x=>!b.includes(x)),...b.filter(x=>!a.includes(x))]);
function graph(L){
 const V=2*L*L,E=[],inc=Array.from({length:V},()=>[]);
 const id=(r,c,t)=>2*((r%L)*L+(c%L))+t;
 function edge(a,b){const i=E.length;E.push([a,b]);inc[a].push(i);inc[b].push(i)}
 for(let r=0;r<L;r++)for(let c=0;c<L;c++){edge(id(r,c,0),id(r,c+1,0));edge(id(r,c,1),id(r+1,c,1));edge(id(r,c,0),id(r,c,1))}
 ok(inc.every(a=>a.length===3),"degree");return {L,V,E,inc};
}
function system(G,S){
 const rem=new Set(S),comp=Array(G.V).fill(-1),sizes=[];
 for(let a=0;a<G.V;a++)if(comp[a]<0){let q=[a],i=sizes.length;comp[a]=i;for(let j=0;j<q.length;j++)for(let e of G.inc[q[j]])if(!rem.has(e)){let [u,v]=G.E[e],b=u===q[j]?v:u;if(comp[b]<0){comp[b]=i;q.push(b)}}sizes.push(q.length)}
 const giant=sizes.findIndex(x=>2*x>G.V);ok(giant>=0,"giant");
 const masks=sizes.map(()=>0);
 S.forEach((e,i)=>{const [u,v]=G.E[e];masks[comp[u]]^=1<<i;masks[comp[v]]^=1<<i});
 return masks.flatMap((mask,i)=>i===giant?[]:[[mask,+(comp[0]===i)]]);
}
function parity(x){let p=0;while(x){x&=x-1;p^=1}return p}
function mu(G,S){const rows=system(G,S),a=[];for(let x=0;x<(1<<S.length);x++)if(rows.every(([m,b])=>parity(m&x)===b))a.push(x);ok(a.length>0,"empty");return a}
function project(T,S,x){let y=0;S.forEach((e,i)=>{if((x>>T.indexOf(e))&1)y|=1<<i});return y}
function hist(a){let h=new Map();for(let x of a)h.set(x,(h.get(x)||0)+1);return h}
function compare(T,S,muT,muS){let h=hist(muT.map(x=>project(T,S,x)));ok(h.size===muS.length&&muS.every(x=>h.get(x)*muS.length===muT.length),"marginal")}
const stats={graphs:0,nested_checks:0,compiled_clauses:0,local_assignments:0,psd_triples:0,one_defect_checks:0};
for(let L of [13,17,25]){
 const G=graph(L),t=Math.floor((L-1)/2);stats.graphs++;
 for(let j=0;j<100;j++){
   let T=sort([...G.inc[j%2===0?0:rand(G.V)],...G.inc[rand(G.V)]]);
   while(T.length<t)T=sort([...T,rand(G.E.length)]);
   let S=T.filter(()=>rand(3)!==0);compare(T,S,mu(G,T),mu(G,S));stats.nested_checks++;
 }
 // Every forbidden triple compiles to two NAE constraints; test all local source assignments and all eight possibilities.
 let defect=0;
 for(let v=0;v<G.V;v++){
   const S=sort(G.inc[v]),q=+(v===0),local=mu(G,S);
   for(let w=0;w<8;w++)if(parity(w)!==q){
     for(let x of local){let a=(x^w)&1,b=((x^w)>>1)&1,c=((x^w)>>2)&1,u=(1-a)*(1-b);
       ok(!(a===b&&b===u)&&!((1-u)===c&&c===0),"local NAE");stats.local_assignments++}
     const a=w&1,b=(w>>1)&1,c=(w>>2)&1,u=(1-a)*(1-b);
     defect+= +(a===b&&b===u)+ +((1-u)===c&&c===0);stats.compiled_clauses++;
   }
 }
 ok(defect===1,"upper bound");stats.one_defect_checks++;
 // Character Gram on selected monomials, including star-related pairs.
 let D=Math.floor(t/6),sets=[[]];
 for(let j=0;j<12;j++){let S=sort(G.inc[j]);sets.push([S[0]],S.slice(1))}
 for(let j=0;j<12;j++){let S=[];while(S.length<2*D)S=sort([...S,rand(G.E.length)]);sets.push(S)}
 let cache=new Map();function moment(S){let key=S.join(",");if(!cache.has(key)){let a=mu(G,S),s=a.reduce((v,x)=>v+(parity(x)?-1:1),0);ok(s===0||Math.abs(s)===a.length,"affine character");cache.set(key,s/a.length)}return cache.get(key)}
 let M=sets.map(A=>sets.map(B=>moment(xor(A,B))));
 for(let i=0;i<M.length;i++)for(let j=0;j<M.length;j++)for(let k=0;k<M.length;k++){if(M[i][j]&&M[j][k])ok(M[i][k]===M[i][j]*M[j][k],"PSD blocks");stats.psd_triples++}
}
return stats;
}
console.log(JSON.stringify(run(),null,2));
