function independent(){
 const edgesets=[[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],[[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5]]];
 let seed=731,words=0,terms=0,states=0,cases=0;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>31;}
 function evaluate(edges,signs,guard,z){
  const n=edges.length,v=1+Math.max(...edges.flat()),p=3*v,a=6n+2n*z,b=2n*z-2n;let ports=Array.from({length:v},()=>[]),ext=[],fixed=[],twist=0,adj=Array.from({length:p},()=>[]);
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){const u=edges[i][j];ports[u].push([i,signs[2*i+j]]);}
  const loc=Array.from({length:n},()=>[]);for(let u=0;u<v;u++)for(let j=0;j<3;j++){let [i,s]=ports[u][j];loc[i].push([3*u+j,s]);}
  const add=(i,j,w)=>{adj[i].push([j,w]);adj[j].push([i,w]);};
  for(let u=0;u<v;u++)for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)add(3*u+i,3*u+j,a*b);
  for(let i=0;i<n;i++){const [[u,s],[w,t]]=loc[i];if(i in guard){fixed.push([u,s^guard[i]],[w,t^guard[i]]);}else{const k=s^t;twist^=k;ext.push(i);add(u,w,k?-a*a:a*a);}}
  const memo=new Map([[0,1n]]);
  function pm(mask){if(memo.has(mask))return memo.get(mask);states++;let i=0;while(!(mask&(1<<i)))i++;let sum=0n;for(const [j,w] of adj[i])if(mask&(1<<j))sum+=w*pm(mask^(1<<i)^(1<<j));memo.set(mask,sum);return sum;}
  let val=0n;
  for(let y=0;y<1<<fixed.length;y++){terms++;let phase=twist,mask=(1<<p)-1,d=0;for(let j=0;j<fixed.length;j++){const [u,s]=fixed[j];if(y&(1<<j))phase^=s;else{mask^=1<<u;d++;}}val+=(phase?-1n:1n)*a**BigInt(d)*pm(mask);}
  const den=a**BigInt(2*v)*2n**BigInt(3*v-ext.length);if(val%den)throw Error("division");
  let brute=0n;for(let x=0;x<1<<n;x++){if(Object.entries(guard).some(([i,b])=>((x>>+i)&1)!==b))continue;words++;let e=0;for(const c of ports){const t=c.map(([i,s])=>((x>>i)&1)^s);e+=+(t.every(b=>b===t[0]));}brute+=z**BigInt(e);}
  if(val/den!==brute)throw Error("mismatch");cases++;
 }
 for(const E of edgesets)for(let k=0;k<12;k++){const signs=Array.from({length:2*E.length},rand),guard={};for(let j=0;j<k%4;j++)guard[j]=rand();for(const z of [0n,1n,2n,1n<<BigInt(E.length+1)])evaluate(E,signs,guard,z);}
 return {cases,words,terms,matching_states:states};
}
console.log(JSON.stringify(independent()));
