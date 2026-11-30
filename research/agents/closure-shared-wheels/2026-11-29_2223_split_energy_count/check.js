function run(){
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 const bit=(x,i)=>(x>>>(i-1))&1;
 const E=(F,x)=>F.reduce((e,c)=>e+Number(c.every(l=>bit(x,Math.abs(l))!==+(l>0))),0);
 const check=(p,m)=>{if(!p)throw Error(m)};
 const local=[];
 for(let u=0;u<8;u++){let h=[0,0];for(let x=0;x<8;x++){let e=E(S([4,5,6],1,2,3),x|(u<<3));check(e<=1,"local degree");h[e]++}let j=u.toString(2).replace(/0/g,"").length;check(h[0]===2*j&&h[1]===8-2*j,"local formula");local.push(h);}
 let seed=221129;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 function randomF(n){for(let t=0;t<100000;t++){let a=[];for(let v=1;v<=n;v++)a.push(v,v,-v,-v);for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}let f=[];for(let i=0;i<a.length;i+=3)f.push(a.slice(i,i+3));if(f.every(c=>new Set(c.map(Math.abs)).size===3))return f}throw Error("generator cap")}
 function lift(F,n){return F.flatMap((c,i)=>S(c,n+3*i+1,n+3*i+2,n+3*i+3))}
 function verify(F,n,guards){let m=F.length,B=lift(F,n),nn=n+3*m;let hist=guards.map(()=>Array(m+1).fill(0)),direct=guards.map(()=>Array(m+1).fill(0));let localVisits=0,words=0,checks=0;
 let degrees=Array.from({length:nn},()=>[0,0]);for(const c of B){check(new Set(c.map(Math.abs)).size===3,"proper");for(const l of c)degrees[Math.abs(l)-1][+(l<0)]++}check(degrees.every(d=>d[0]===2&&d[1]===2),"balance");
 for(let x=0;x<2**n;x++){for(let gi=0;gi<guards.length;gi++){let g=guards[gi];if(g.some(([v,b])=>v<=n&&bit(x,v)!==b))continue;let poly=[1];for(let i=0;i<m;i++){let h=[0,0];for(let y=0;y<8;y++){let a=n+3*i+1;localVisits++;if(g.some(([v,b])=>v>=a&&v<a+3&&bit(y,v-a+1)!==b))continue;let e=0;const truth=F[i].map(l=>bit(x,Math.abs(l))===+(l>0)?1:0);let u=truth[0]+2*truth[1]+4*truth[2];e=E(S([4,5,6],1,2,3),y|(u<<3));h[e]++}let q=Array(poly.length+1).fill(0);poly.forEach((p,j)=>{q[j]+=p*h[0];q[j+1]+=p*h[1]});poly=q}poly.forEach((v,j)=>hist[gi][j]+=v)}}
 if(nn<=15){for(let x=0;x<2**nn;x++){let e=E(B,x);words++;for(let i=0;i<guards.length;i++)if(guards[i].every(([v,b])=>bit(x,v)===b))direct[i][e]++}}
 for(let i=0;i<guards.length;i++){let r=guards[i].length,floor=2**Math.max(0,m-r);for(let j=0;j<=m;j++){check(hist[i][j]===0||hist[i][j]>=floor,"floor");if(nn<=15)check(hist[i][j]===direct[i][j],"direct");checks++}}
 // independently verify min source energy and full no-guard interval
 let min=m;for(let x=0;x<2**n;x++)min=Math.min(min,E(F,x));check(hist[0].findIndex(x=>x>0)===min&&hist[0].slice(min).every(x=>x>0),"unconditional interval");
 return {n,m,nn,min,guardCount:guards.length,words,localVisits,checks,source:F,rootHistogram:hist[0]};
 }
 let cases=[];for(let n of [3,6])for(let i=0;i<6;i++){let F=randomF(n),nn=n+3*F.length;let g=[[]];for(let j=0;j<12;j++){let a=1+rnd(nn),b=1+rnd(nn);g.push([[a,rnd(2)]]);if(a!==b)g.push([[a,rnd(2)],[b,rnd(2)]])}cases.push(verify(F,n,g));}
 return {local,cases,totalDirectWords:cases.reduce((a,c)=>a+c.words,0),totalLocalVisits:cases.reduce((a,c)=>a+c.localVisits,0),totalBinChecks:cases.reduce((a,c)=>a+c.checks,0)};
}
console.log(JSON.stringify(run(),null,2));
