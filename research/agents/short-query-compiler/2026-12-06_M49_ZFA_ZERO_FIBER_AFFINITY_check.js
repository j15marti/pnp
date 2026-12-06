function main(){
 let counts={liftRank:0,fiber:0,refuters:0,affineIdentity:0,puncture:0,offset:0};
 const par=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const span=rows=>{let s=[0];for(const x of rows)if(!s.includes(x))s=s.concat(s.map(y=>x^y));return s};
 const rank=rows=>Math.log2(span(rows).length);
 const ok=(v,k)=>{if(!v)throw Error("failed "+k);counts[k]++};
 let seed=123456789;const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
 const q=(u,v,a,n)=>{let z=0;for(let i=0;i<n;i++)z|=par(u&(v>>>i))<<i;return z};
 for(let a=1;a<=7;a++)for(let n=1;n<=6;n++)for(let l=1;l<(1<<n);l++)ok(rank(Array.from({length:a},(_,j)=>l<<j))===a,"liftRank");
 for(let n=1;n<=3;n++)for(let r=0;r<=2;r++){
   let a=n+r+1,m=r+2,t=2*a+n-1,N=t+m,mask=(1<<t)-1;
   for(let trial=0;trial<20;trial++){
    let A=Array.from({length:r},()=>rand()&((1<<N)-1));
    let At=A.map(x=>x&mask),Az=A.map(x=>x>>>t);
    let seen=Array(1<<n).fill(-1);
    for(let u=0;u<(1<<a);u++)for(let v=0;v<(1<<(a+n-1));v++){
      let x=u|(v<<a);if(At.every(row=>!par(row&x)))seen[q(u,v,a,n)]=x;
    }
    ok(seen.every(x=>x>=0),"fiber");
    let zs=Array.from({length:1<<m},(_,i)=>i).filter(z=>z&&Az.every(row=>!par(row&z)));
    ok(zs.length>=3,"fiber");let z1=zs[0],z2=zs[1];
    for(let w=0;w<(1<<n);w++){
      let F=x=>{let t0=x&mask;return (x>>>t)===0&&q(t0&((1<<a)-1),t0>>>a,a,n)===w?1:0};
      let points=[seen[w],seen[w]^(z1<<t),seen[w]^(z2<<t),seen[w]^((z1^z2)<<t)];
      ok(points.every(x=>A.every(row=>!par(row&x)))&&points.reduce((s,x)=>s^F(x),0)===1,"refuters");
    }
   }
 }
 const subs=n=>{let by=new Map([["0",[0]]]);for(let i=1;i<(1<<n);i++)for(const S of Array.from(by.values()))if(!S.includes(i)){let T=S.concat(S.map(x=>x^i)).sort((a,b)=>a-b);by.set(T.join(","),T)}return Array.from(by.values())};
 const ar=(f,n,ss)=>{let best=0;for(const L of ss){let d=Math.log2(L.length);if(d<=best)continue;let yes=true;outer:for(let x=0;x<(1<<n);x++)for(let u of L)for(let v of L)if(f(x)^f(x^u)^f(x^v)^f(x^u^v)){yes=false;break outer}if(yes)best=d}return n-best};
 for(let n=1;n<=2;n++)for(let m=1;m<=3;m++){
  let ss=subs(n),st=subs(n+m);
  for(let tab=1;tab<(1<<(1<<n));tab++){
   let f=x=>(tab>>>x)&1;let per=0;for(let v=0;v<(1<<n);v++)if(Array.from({length:1<<n},(_,x)=>f(x)===f(x^v)).every(Boolean))per++;
   let rf=n-Math.log2(per),ra=ar(f,n,ss);
   let F=x=>(x>>>n)===0?f(x&((1<<n)-1)):0;
   ok(ar(F,n+m,st)===m+Math.min(ra,rf-1),"affineIdentity");
  }
 }
 for(let N=3;N<=9;N++)for(let trial=0;trial<100;trial++){
   let H=span(Array.from({length:1+rand()%3},()=>1+rand()%((1<<N)-1)));
   let d=Math.min(...H.filter(Boolean).map(x=>{let c=0;while(x){c++;x&=x-1}return c}));
   let K=0;for(let i=0;i<d-1;i++)K|=1<<(rand()%N);
   let P=H.map(x=>x&~K);ok(new Set(P).size===H.length,"puncture");
   ok(P.filter(Boolean).every(x=>{let c=0,t=x,k=K,h=0;while(t){c++;t&=t-1}while(k){h++;k&=k-1}return c>=d-h}),"puncture");
 }
 for(let L=1;L<=64;L++)for(let m=1;m<=64;m++){
   let c=Array(L).fill(0);for(let o=0;o<m;o++){c[0]++;for(let j=o||m;j<L;j+=m)c[j]++}
   ok(c[0]===m&&c.slice(1).every(x=>x===1)&&c.reduce((s,x)=>s+x,0)===L+m-1,"offset");
 }
 return {counts,total:Object.values(counts).reduce((a,b)=>a+b,0)};
}
console.log(JSON.stringify(main()));
