function audit(){
 let traces=0,checks=0,offtraceWeak=0;
 const states=[0,1,2];
 for(let code=0;code<81;code++){
  const maps=Array.from({length:4},(_,i)=>{let a=(code+i*17)%27;return states.map(()=>{let x=a%3;a=Math.floor(a/3);return x})});
  for(const start of states){
   const actual=[start];for(let t=0;t<4;t++)actual.push(maps[t][actual[t]]);
   const off=[];for(let t=0;t<4;t++)for(const c of states)if(c!==actual[t])off.push([t,c]);
   for(let mask=0;mask<256;mask++){
    const available=maps.map((_,t)=>states.map(c=>c===actual[t]));
    off.forEach(([t,c],i)=>{available[t][c]=!!(mask&(1<<i))});
    const strong=(t,len,c,d)=>{if(len===1)return available[t][c]&&maps[t][c]===d;const half=len/2;return states.some(m=>weak(t,half,c,m)&&weak(t+half,half,m,d))};
    const weak=(t,len,c,d)=>!states.some(y=>y!==d&&strong(t,len,c,y));
    for(const len of [1,2,4])for(let t=0;t<4;t+=len)for(const d of states){
     const truth=actual[t+len]===d;
     if(strong(t,len,actual[t],d)!==truth||weak(t,len,actual[t],d)!==truth)throw Error("promise composition");
     checks+=2;
    }
    for(const [t,c] of off)if(!available[t][c]&&states.every(d=>weak(t,1,c,d)))offtraceWeak++;
    traces++;
   }
  }
 }
 const results=[];let brute=0;
 const combos=(xs,r)=>{let o=[];function rec(i,z){if(z.length===r){o.push(z.slice());return}for(let j=i;j<=xs.length-(r-z.length);j++){z.push(xs[j]);rec(j+1,z);z.pop()}}rec(0,[]);return o};
 for(const n of [6,12,18,24,60]){
  const phase=[0,1,2].map(p=>Array.from({length:n},(_,i)=>+(i%3===p)));
  if(n<=18){let count=0;for(let a=0;a<2**n;a++){brute++;let ok=true;for(let i=0;i<n;i++)if(((a>>i)&1)+((a>>((i+1)%n))&1)+((a>>((i+2)%n))&1)!==1){ok=false;break}if(ok){count++;if(!phase.some(p=>p.every((v,i)=>v===((a>>i)&1))))throw Error("unexpected witness")}}if(count!==3)throw Error("count")}
  const dist=(a,b)=>a.reduce((s,x,i)=>s+(x!==b[i]),0);
  for(let r=1;r<=Math.min(3,n/3);r++){
   const one=combos(Array.from({length:n/3},(_,i)=>3*i+1),r),two=combos(Array.from({length:n/3},(_,i)=>3*i+2),r);
   let prev=Array(n).fill(0),greedy=0,Q=0;
   for(let j=0;j<one.length;j++)for(const pins of [one[j],two[j]]){
    const valid=phase.filter(p=>pins.every(i=>p[i]===0));
    if(valid.length!==2||!valid.includes(phase[0]))throw Error("common");
    valid.sort((a,b)=>dist(a,prev)-dist(b,prev)||a.join("").localeCompare(b.join("")));
    greedy+=dist(valid[0],prev);prev=valid[0];Q++;
   }
   if(greedy!==n/3+(Q-1)*2*n/3)throw Error("greedy cost");
   results.push({n,r,Q,greedy,optimal:n/3});
  }
 }
 return {traces,checks,offtraceWeak,brute,results};
}
console.log(JSON.stringify(audit(), null, 2));
