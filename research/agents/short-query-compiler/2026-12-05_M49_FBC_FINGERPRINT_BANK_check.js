// M49-FBC finite semantics. node this-file.js
function check() {
 const C={root:0,linear:0,bank:0,distance:0,certificate:0};
 function ok(b,k){if(!b)throw Error(k);C[k]++}
 function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&16)a^=19}return r}
 function evalP(v,z,m){let r=0;for(let i=m-1;i>=0;i--)r=mul(r,z)^((v>>i)&1);return r}
 function parity(v){let r=0;while(v){r^=v&1;v>>=1}return r}
 function mask(z,j,m){let r=0,p=1;for(let i=0;i<m;i++){r|=((p>>j)&1)<<i;p=mul(p,z)}return r}
 for(let m=1;m<=8;m++)for(let v=1;v<(1<<m);v++){
  let roots=0;
  for(let z=0;z<16;z++){let y=evalP(v,z,m);roots+=y===0;for(let j=0;j<4;j++)ok(((y>>j)&1)===parity(v&mask(z,j,m)),"linear")}
  ok(roots<=m-1,"root");
 }
 function degree(f,n){let a=f.slice();for(let j=0;j<n;j++)for(let i=0;i<a.length;i++)if(i&(1<<j))a[i]^=a[i^(1<<j)];let d=-1;for(let i=0;i<a.length;i++)if(a[i]){let w=0,z=i;while(z){w+=z&1;z>>=1}d=Math.max(d,w)}return d}
 for(let n=1;n<=4;n++)for(let x=1;x<(1<<(1<<n));x++){const f=Array.from({length:1<<n},(_,i)=>(x>>i)&1),d=degree(f,n);ok(f.reduce((a,b)=>a+b,0)>=(1<<(n-d)),"distance")}
 let seed=20261205;
 function rng(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k}
 for(let z=0;z<1200;z++){
  let n=1+rng(5),m=1+rng(8),t=1+rng(5),clauses=Array.from({length:m},()=>Array.from({length:1+rng(3)},()=>[rng(n),rng(2)]));
  let pts=Array.from({length:t},()=>rng(16)),masks=pts.flatMap(p=>Array.from({length:4},(_,j)=>mask(p,j,m))),surv=[],comp=Array.from({length:m},()=>[]);
  for(let a=0;a<(1<<n);a++){
   let f=clauses.reduce((v,c,i)=>v|(c.every(([j,b])=>((a>>j)&1)===b)?1<<i:0),0);
   let alive=pts.every(p=>evalP(f,p,m)===0),prev=1,b=0;
   for(const r of masks){b^=prev?r:0;prev&=1^parity(f&r)}
   ok(alive===!!prev,"bank");ok(parity(f&b)===(1^prev),"certificate");surv.push(prev);
   for(let i=0;i<m;i++)comp[i].push((b>>i)&1);
  }
  for(let i=0;i<m;i++)ok(degree(comp[i],n)<=3*(masks.length-1),"certificate");
 }
 return C;
}
console.log(check());
