function check(){
 let seed=49;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const mul=(a,b)=>{let r=0;for(let i=0;i<2;i++){if(b&1)r^=a;b>>=1;a<<=1;if(a&4)a^=7}return r};
 const assert=(p)=>{if(!p)throw Error("assertion failed")};
 const links=seq=>{const last=new Map(),e=[];seq.forEach((v,i)=>{if(last.has(v))e.push([last.get(v),i]);last.set(v,i)});return e};
 function flow(L,E,f){let g=Array.from({length:L+1},()=>[]);const edge=(u,v,c,w)=>{let a={v,c,w,rev:g[v].length},b={v:u,c:0,w:-w,rev:g[u].length};g[u].push(a);g[v].push(b)};for(let i=0;i<L;i++)edge(i,i+1,f,0);for(const [i,j] of E)edge(i,j,1,-1);let cost=0;for(let k=0;k<f;k++){let d=Array(L+1).fill(Infinity),p=Array(L+1);d[0]=0;for(let t=0;t<L;t++)for(let u=0;u<=L;u++)for(let i=0;i<g[u].length;i++){let a=g[u][i];if(a.c&&d[a.v]>d[u]+a.w){d[a.v]=d[u]+a.w;p[a.v]=[u,i]}}assert(Number.isFinite(d[L]));cost+=d[L];for(let v=L;v;){let [u,i]=p[v],a=g[u][i];a.c--;g[v][a.rev].c++;v=u}}return -cost}
 function groups(seq,E,mask){let prev=new Map();E.forEach(([i,j],k)=>{if(mask>>k&1)prev.set(j,i)});let id=[],v=[];for(let i=0;i<seq.length;i++){if(prev.has(i))id[i]=id[prev.get(i)];else{id[i]=v.length;v.push(seq[i])}}return {id,v}}
 function brute(id,v,trans,x){let ans=0;for(let z=0;z<1<<v.length;z++){let w=1,s=0;for(let i=0;i<v.length;i++)w=mul(w,(z>>i&1)?x[v[i]]:1^x[v[i]]);for(let i=0;i<id.length;i++)s=trans[i][z>>id[i]&1][s];if(s===0)ans^=w}return ans}
 function dp(id,v,trans,x){let first=[],last=[];id.forEach((j,i)=>{if(first[j]===undefined)first[j]=i;last[j]=i});let M=new Map([["0,0",1]]);for(let i=0;i<id.length;i++){let j=id[i],Q=new Map();for(let [key,w] of M){let [mask,s]=key.split(",").map(Number);for(let b=0;b<2;b++){if(i!==first[j]&&b!==(mask>>j&1))continue;let a=i===first[j]?mul(w,b?x[v[j]]:1^x[v[j]]):w;let nm=i===last[j]?mask&~(1<<j):mask|(b<<j);let k=nm+","+trans[i][b][s];Q.set(k,(Q.get(k)||0)^a)}}M=Q}return M.get("0,0")||0}
 let opt=0,evals=0,bool=0,parity=0,rank=0;
 for(let t=0;t<180;t++){let L=2+rnd(7),seq=Array.from({length:L},()=>rnd(4)),E=links(seq);for(let f=0;f<=4;f++){let best=0;for(let mask=0;mask<1<<E.length;mask++){let a=Array(L).fill(0),k=0;E.forEach(([i,j],l)=>{if(mask>>l&1){k++;for(let h=i;h<j;h++)a[h]++}});if(Math.max(...a)<=f)best=Math.max(best,k)}assert(flow(L,E,f)===best);opt++}
 let tr=seq.map(()=>[Array.from({length:3},()=>rnd(3)),Array.from({length:3},()=>rnd(3))]);for(let t2=0;t2<8;t2++){let {id,v}=groups(seq,E,rnd(1<<E.length));let x=Array.from({length:4},()=>rnd(4));assert(brute(id,v,tr,x)===dp(id,v,tr,x));evals++;for(let a=0;a<16;a++){let y=Array.from({length:4},(_,i)=>a>>i&1),s=0;seq.forEach((j,i)=>s=tr[i][y[j]][s]);assert(dp(id,v,tr,y)===+(s===0));bool++}}
 }
 // For every 3-input truth table, paired interpolation weights give parity.
 for(let F=0;F<256;F++){let a=0,b=0;for(let z=0;z<8;z++){let w=1;for(let i=0;i<3;i++){let bit=z>>i&1;w=mul(w,mul(bit?2:3,bit?3:2))}if(F>>z&1){a^=w;b^=1}}assert(a===b);parity++}
 // Prefix product distributions over F4 have distinct rows; recover x_i by summing coordinates with bit i=1.
 for(let r=1;r<=4;r++){let seen=new Set();for(let xx=0;xx<4**r;xx++){let x=Array.from({length:r},(_,i)=>xx>>(2*i)&3);let row=[];for(let a=0;a<1<<r;a++){let w=1;for(let i=0;i<r;i++)w=mul(w,(a>>i&1)?x[i]:1^x[i]);row.push(w)}assert(!seen.has(row.join(",")));seen.add(row.join(","));for(let i=0;i<r;i++){let v=0;row.forEach((w,a)=>{if(a>>i&1)v^=w});assert(v===x[i]);rank++}}}
 return {opt,evals,bool,parity,rank,failures:0}
}
console.log(check());
