function check(){
 let seed=7331, counts={partitions:0,weightedBounds:0,avoidance:0,prefixChecks:0};
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const pow=n=>1n<<BigInt(n);
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const frac=(a,b=1n)=>{let g=gcd(a,b);return [a/g,b/g]};
 const plus=(a,b)=>frac(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
 const le=(a,b)=>a[0]*b[1]<=b[0]*a[1];
 const sqrt=x=>{let l=0n,h=1n;while(h*h<=x)h*=2n;while(h-l>1n){let m=(l+h)/2n;if(m*m<=x)l=m;else h=m}return l};
 for(let n=3;n<=6;n++){
 const N=2**n, E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)E.push([i,j]);
 const d=E.length;let k=1;while(k*(k-1)/2<Math.ceil(d/3))k++;
 const U=pow(n-k);
 const ids=es=>[...new Set(es.flat())].sort((a,b)=>a-b);
 const project=(x,v)=>v.reduce((a,j,i)=>a+((x>>j)&1)*2**i,0);
 const make=(mask,mode)=>{
 const A=ids(E.filter((_,i)=>(mask>>i)&1)),B=ids(E.filter((_,i)=>!((mask>>i)&1)));
 const boundary=A.filter(i=>B.includes(i)).length;
 assert(boundary>=k,"boundary");
 const arr=v=>Array.from({length:2**v.length},()=>BigInt(mode===0?rand(2)*(rand(4)===0?1:0):rand(5)));
 let a=arr(A),b=arr(B);
 if(!a.some(x=>x))a[0]=1n;if(!b.some(x=>x))b[0]=1n;
 const sum=a=>a.reduce((s,x)=>s+x,0n);
 const ma=sum(a),mb=sum(b), Q=ma*mb;
 return {A,B,a,b,Q,ma,mb};
 };
 let masks=[];for(let mask=1;mask<(1<<d)-1;mask++){
 let j=mask.toString(2).replaceAll("0","").length;
 if(3*j>=d&&3*j<=2*d){masks.push(mask);let A=ids(E.filter((_,i)=>(mask>>i)&1)),B=ids(E.filter((_,i)=>!((mask>>i)&1)));assert(A.filter(i=>B.includes(i)).length>=k,"partition");counts.partitions++;}
 }
 for(let trial=0;trial<700;trial++){
 const g=1+rand(4), rs=Array.from({length:g},()=>make(masks[rand(masks.length)],trial%3===0?1:0));
 let mass=rs.reduce((s,r)=>s+r.Q,0n),valid=0n;
 for(let x=0;x<N;x++){
 let q=rs.reduce((s,r)=>s+r.a[project(x,r.A)]*r.b[project(x,r.B)],0n);
 if(q>0n)valid++;
 }
 assert(valid*valid<=BigInt(g)*U*mass,"mass bound");counts.weightedBounds++;
 if(BigInt(g)*mass>=pow(n+k))continue;
 const scale=pow(mass.toString(2).length+n+2*n+10);
 for(const r of rs){
 const aa=pow(n-r.A.length)*r.ma,bb=pow(n-r.B.length)*r.mb;
 r.t=sqrt(scale*scale*bb/aa);assert(r.t>0n,"scale");
 }
 const side=(v,a,p,len)=>{let missing=0;for(let j=len;j<n;j++)if(!v.includes(j))missing++;
 let s=0n;for(let idx=0;idx<a.length;idx++){let ok=true;for(let j=0;j<v.length;j++)if(v[j]<len&&((idx>>j)&1)!==((p>>v[j])&1)){ok=false;break}if(ok)s+=a[idx];}return s*pow(missing);};
 const potential=(p,len)=>rs.reduce((s,r)=>plus(s,plus(frac(r.t*side(r.A,r.a,p,len),2n*scale),frac(scale*side(r.B,r.b,p,len),2n*r.t))),[0n,1n]);
 let p=0, cur=potential(0,0);
 assert(cur[0]<BigInt(N)*cur[1],"root potential");
 for(let len=0;len<n;len++){
 let l=potential(p,len+1),r=potential(p+(1<<len),len+1);
 assert(le(plus(l,r),cur),"superadditive");counts.prefixChecks++;
 if(le(l,r))cur=l;else{p+=1<<len;cur=r;}
 assert(cur[0]<pow(n-len-1)*cur[1],"strict descent");
 }
 assert(rs.reduce((s,r)=>s+r.a[project(p,r.A)]*r.b[project(p,r.B)],0n)===0n,"missing coefficient");
 counts.avoidance++;
 }
 }
 return counts;
}
console.log(check());
