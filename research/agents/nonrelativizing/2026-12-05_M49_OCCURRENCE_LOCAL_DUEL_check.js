function check(){
 let pair=0,duels=0,partial=0,algebra=0,lazy=0;
 const eq=(x,y,msg)=>{if(x!==y)throw Error(msg)};
 const types=[[0,1],[0,0],[1,1],[1,0],[2,1],[2,0]]; // a literal: 0 absent, 1 positive, 2 negative; b sign
 const sat=(c,a,b)=> (c[0]===1&&a===1)||(c[0]===2&&a===0)||b===c[1];
 for(let m=1;m<=3;m++){
  for(let z=0;z<6**m;z++){
   const cs=Array.from({length:m},(_,i)=>types[Math.floor(z/6**i)%6]);
   const root=[0,1].some(a=>[0,1].every(b=>!cs.every(c=>sat(c,a,b))));
   let exists=false;
   for(let mask=0;mask<2**(2*m);mask++){
    const F=(a,i)=>(mask>>(a*m+i))&1;
    let neg=true;for(let a=0;a<2;a++)for(let i=0;i<m;i++)for(let j=0;j<m;j++){
     if(!sat(cs[i],a,F(a,i))||!sat(cs[j],a,F(a,j))||F(a,i)!==F(a,j))neg=false;
    }
    const glob=[0,1].every(a=>[0,1].some(b=>cs.every((c,i)=>sat(c,a,b)&&b===F(a,i))));
    eq(neg,glob,"pair consistency");pair++;exists||=neg;
    for(let a=0;a<2;a++)for(let k=0;k<m;k++)for(let d0=0;d0<=m;d0++)for(let d1=0;d1<=m;d1++){
      const sel=[d0,d1],pos=[0,1].every(b=>sel[b]<m&&!sat(cs[sel[b]],a,b));
      const b=F(a,k);let loser;
      if(!sat(cs[k],a,b))loser="negative";
      else{const i=sel[b];if(i===m)loser="positive";
      else{const bi=F(a,i);loser=bi!==b||!sat(cs[i],a,bi)?"negative":"positive";}}
      eq(loser==="negative"?neg:pos,false,"duel false refutation");duels++;
    }
   }
   eq(exists,!root,"root coverage with full tables");
  }
 }
 // Exhaustive partial transcripts for prefix parity.
 for(let n=1;n<=8;n++)for(let p=0;p<3**n;p++){
   const v=Array.from({length:n},(_,i)=>Math.floor(p/3**i)%3);
   for(let j=1;j<=n;j++){
     let c=[0,0];for(let a=0;a<2**n;a++){
      if(v.every((x,i)=>x===2||x===((a>>i)&1))){
       let par=0;for(let i=0;i<j;i++)par^=(a>>i)&1;c[par]++;
      }
     }
     if(v.slice(0,j).includes(2))eq(c[0],c[1],"parity posterior");
     else if(c[0]&&c[1])throw Error("fixed prefix");partial++;
   }
 }
 // Multilinear evaluation at dyadic subcube midpoints in F_17, n<=8.
 const inv2=9, mod=x=>((x%17)+17)%17;
 for(const n of [2,4,8])for(let a=0;a<2**n;a++)for(let j=0;j<=n;j++){
   let count=0,start=0,rem=j,d=Math.log2(n);
   while(rem){let len=2**Math.floor(Math.log2(rem)),free=Math.log2(len);
     let z=Array.from({length:d},(_,i)=>i<free?inv2:(start>>i)&1);
     let value=0;for(let x=0;x<n;x++){
      let w=1;for(let i=0;i<d;i++)w=mod(w*(((x>>i)&1)?z[i]:1-z[i]));
      value=mod(value+w*((a>>x)&1));
     }
     count=mod(count+value*len);start+=len;rem-=len;
   }
   let want=0;for(let i=0;i<j;i++)want+=(a>>i)&1;
   eq(count,want,"algebraic count");algebra++;
 }
 // Full assignments vs memoized lazy universal branching for adaptive query trees.
 let seed=71;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
 const tree=(d,n)=>d===0||rng(5)===0?{v:rng(2)}:{i:rng(n),z:tree(d-1,n),o:tree(d-1,n)};
 const evalT=(t,a)=>"v"in t?t.v:evalT(((a>>t.i)&1)?t.o:t.z,a);
 const lazyT=(t,map)=>{if("v"in t)return 1<<t.v;if(map.has(t.i))return lazyT(map.get(t.i)?t.o:t.z,map);let r=0;for(let b=0;b<2;b++){map.set(t.i,b);r|=lazyT(b?t.o:t.z,map);map.delete(t.i);}return r;};
 for(let i=0;i<3000;i++){const n=1+rng(8),t=tree(7,n);let r=0;for(let a=0;a<2**n;a++)r|=1<<evalT(t,a);eq(lazyT(t,new Map()),r,"lazy universal");lazy++;}
 return {pair,duels,partial,algebra,lazy,discrepancies:0};
}
console.log(JSON.stringify(check()));
