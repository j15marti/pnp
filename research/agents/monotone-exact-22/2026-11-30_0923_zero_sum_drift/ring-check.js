function ringReplay(){
 let ok=(c,m)=>{if(!c)throw Error(m||"assert")};
 function F(n){let f=[];for(let i=0;i<n;i++)f.push([i+1,-((i+1)%n+1),-((i+2)%n+1)]);for(let i=0;i<n;i+=3)f.push([i+1,i+2,i+3]);return f}
 function stat(f,x,der=false){let e=0,t=0,d=der?new Int8Array(x.length):null,h=der?new Int8Array(x.length):null;for(let c of f){let v=c.map(l=>+(x[Math.abs(l)-1]===+(l>0))),a=v[0]+v[1]+v[2];e+=+(a===0);t+=+(a%2===0);if(der)for(let j=0;j<3;j++){let i=Math.abs(c[j])-1;d[i]+=+(a===1&&v[j]===1)-+(a===0);h[i]+=a%2?1:-1}}return {e,t,d,h}}
 function transfer(n,pins){
  let out=new Map(),ops=0;const add=(M,key,v)=>{M.set(key,(M.get(key)||0n)+v);ops++};const allow=(i,x)=>!pins.has(i)||pins.get(i)===x;
  function cost(a,b,c,i){let s=a+2-b-c,j=a+b+c;return [+(s===0)+(i%3===0&&j===0),+(s%2===0)+(i%3===0&&j%2===0)]}
  for(let a of [0,1])for(let b of [0,1]){if(!allow(0,a)||!allow(1,b))continue;let M=new Map([[`${a},${b},0,0`,1n]]);
   for(let i=2;i<n;i++){let L=new Map();for(let [key,v] of M){let [u,w,e,t]=key.split(",").map(Number);for(let z of [0,1])if(allow(i,z)){let [de,dt]=cost(u,w,z,i-2);add(L,`${w},${z},${e+de},${t+dt}`,v)}}M=L}
   for(let [key,v] of M){let [u,w,e,t]=key.split(",").map(Number),[e1,t1]=cost(u,w,a,n-2),[e2,t2]=cost(w,a,b,n-1);add(out,`${e+e1+e2},${t+t1+t2}`,v)}
  }
  return {out,ops};
 }
 let small=[],comparisons=0,dpOps=0;
 for(let n of [6,12,18,30,60,120]){
  let f=F(n);
  for(let [label,pins] of [["ROOT",new Map()],["guarded NO",new Map([[0,0],[1,1],[2,1]])]]){
   let {out,ops}=transfer(n,pins);dpOps+=ops;
   let total=[...out.values()].reduce((s,x)=>s+x,0n);ok(total===2n**BigInt(n-pins.size),"total");
   let min=Math.min(...[...out.keys()].map(k=>+k.split(",")[0]));ok(min===(pins.size?1:0),"min");
   let count=out.get(`${n/6},${2*n/3}`)||0n;if(!pins.size)ok(count>=2n**BigInt(n/6),"central pack");
   if(n<=12){let H=new Map();for(let x=0;x<2**n;x++){let w=Uint8Array.from({length:n},(_,i)=>(x>>i)&1);if([...pins].some(([i,v])=>w[i]!==v))continue;let {e,t}=stat(f,w),k=`${e},${t}`;H.set(k,(H.get(k)||0n)+1n)}ok(H.size===out.size&&[...H].every(([k,v])=>out.get(k)===v),"hist replay");comparisons+=H.size}
   small.push({n,label,min,centralCount:String(count),bins:out.size,ops});
  }
 }
 let growing=[];
 for(let n of [600,6000,60000,120000]){
  let f=F(n),x=Uint8Array.from({length:n},(_,i)=>+(i%6===1)),z=stat(f,x,true);ok(z.e===n/6&&z.t===2*n/3,"center");ok(z.d.every((v,i)=>v!==0||z.h[i]!==0),"no neutral");
  let selected=new Uint8Array(n),y=x.slice();
  for(let i=0;i<n;i+=6){ok(z.d[i]+z.d[i+3]===0&&z.h[i]+z.h[i+3]===0,"opposite");selected[i]=selected[i+3]=1;y[i]^=1;y[i+3]^=1}
  ok(f.every(c=>c.reduce((s,l)=>s+selected[Math.abs(l)-1],0)<=1),"independent");let a=stat(f,y);ok(a.e===z.e&&a.t===z.t,"union");
  let s="p cnf "+n+" "+f.length+"\n"+f.map(c=>c.join(" ")+" 0\n").join("");
  growing.push({n,m:f.length,N:s.length*8,e:z.e,t:z.t,neutral:0,independentPairs:n/6,universalFloor:Math.max(0,Math.ceil((n-31900)/1287))});
 }
 return {small,growing,comparisons,dpOps};
}
console.log(JSON.stringify(ringReplay(),null,2));
