// Independent selected-edge enumeration, no BFS or distance recurrence in reference.
function num(s) {return s.flatMap((w,v)=>w<0?[]:[[2*v,2*w,2*w+1],[2*v+1,2*w,2*w+1]])}
function direct(n,C) {
 let best=Infinity, count=0;
 for(let mask=0;mask<2**C.length;mask++){
   count++;const out=Array.from({length:n},()=>[]),deg=Array(n).fill(0),r=Array(n).fill(1);
   C.forEach(([a,b,c],j)=>{const v=(mask>>j)&1?c:b;out[v].push(a);deg[a]++});
   let q=deg.flatMap((d,v)=>d===0?[v]:[]),p=0;
   while(p<q.length){let v=q[p++];for(const u of out[v]){r[u]=Math.max(r[u],r[v]+1);if(--deg[u]===0)q.push(u)}}
   if(p===n)best=Math.min(best,Math.max(...r));
 }
 return [best,count];
}
function ranks(n,C){
 const r=Array(n).fill(Infinity),center=new Map(C.map(c=>[c[0],c.slice(1)]));
 for(let v=0;v<n;v++)if(!center.has(v))r[v]=1;
 for(let t=1;t<=n;t++){let s=r.slice();for(const [a,b,c] of C)s[a]=Math.min(s[a],1+Math.min(r[b],r[c]));for(let v=0;v<n;v++)r[v]=s[v]}
 return Math.max(...r)
}
let cases=0,selected=0;
function test(n,C){let [h,count]=direct(n,C);if(h!==ranks(n,C))throw Error('mismatch');cases++;selected+=count;}
for(let k=1;k<=4;k++){
 function rec(s){if(s.length===k){test(2*k,num(s));return}for(let w=-1;w<k;w++)if(w!==s.length)rec([...s,w])}rec([]);
}
for(let n=3;n<=4;n++){
 function rec(v,C){if(v===n){test(n,C);return}rec(v+1,C);for(let b=0;b<n;b++)for(let c=b+1;c<n;c++)if(b!==v&&c!==v)rec(v+1,[...C,[v,b,c]])}
 rec(0,[]);
}
const answer={cases,selected,discrepancies:0};if(typeof console!=='undefined')console.log(answer);