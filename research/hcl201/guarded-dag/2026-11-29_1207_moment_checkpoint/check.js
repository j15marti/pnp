function check(){
 let profiles=0,cases=0,residues=0,intervals=0,weightChecks=0,capFailures=0;
 const assert=(x,m)=>{if(!x)throw Error(m)};
 function test(e){
  profiles++;
  for(let p=1;p<=4;p++){
   const w=e.map(x=>x**(p-1)),P=[0];for(const x of w)P.push(P.at(-1)+x);
   const H=e.reduce((a,x)=>a+x**p,0), S=Math.max(...w), C=P.at(-1);
   for(const B of [...new Set([S,S+1,2*S,C,Math.max(S,Math.floor(C/2)),C+1])]){
    cases++;let total=0,min=Infinity;
    for(let r=0;r<B;r++){
     residues++;
     const select=[0];let sum=0;
     for(let t=1;t<e.length;t++){
      const delta=(r-P[t]%B+B)%B;
      if(delta<w[t]){select.push(t);sum+=e[t]}
      // independent explicit residue containment check
      let hit=false;for(let q=r;q<C;q+=B){if(P[t]<=q&&q<P[t+1]){hit=true;break}}
      assert(hit===(delta<w[t]),"threshold mismatch");weightChecks++;
     }
     select.push(e.length);
     for(let i=1;i<select.length;i++){const cost=P[select[i]]-P[select[i-1]];assert(cost<=B+S,"gap");intervals++}
     total+=sum;min=Math.min(min,sum);
    }
    assert(total<=H,"average");assert(min*B<=H,"existence");
   }
  }
 }
 function gen(e,n){if(!n){test(e);return}for(let i=1;i<=4;i++)gen([...e,i],n-1)}
 for(let n=1;n<=6;n++)gen([],n);
 // Exact algebra checks by reduced fractions.
 function gcd(a,b){while(b){[a,b]=[b,a%b]}return a<0n?-a:a}
 const F=(a,b=1n)=>{a=BigInt(a);b=BigInt(b);let g=gcd(a,b);return [a/g,b/g]};
 const add=(a,b)=>F(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
 const mul=(a,b)=>F(a[0]*b[0],a[1]*b[1]);
 const div=(a,b)=>F(a[0]*b[1],a[1]*b[0]);
 const le=(a,b)=>a[0]*b[1]<=b[0]*a[1];
 const eq=(a,b)=>le(a,b)&&le(b,a);
 const sub=(a,b)=>add(a,F(-b[0],b[1]));
 const max=(...x)=>x.reduce((a,b)=>le(a,b)?b:a);
 const str=a=>a[0]+"/"+a[1];
 let algebra=0;
 for(let dn=10;dn<=30;dn++)for(let hn=10;hn<=30;hn++)for(let sn=0;sn<=10;sn++){
  const d=F(dn,10),h=F(hn,10),s0=F(sn,10);
  let f=F(1),dp=F(1);
  for(let p=1;p<=8;p++){
   const s=le(s0,div(h,F(p)))?s0:div(h,F(p));
   const b=max(mul(F(p-1),s),div(h,add(F(1),f)));
   const fn=div(mul(d,f),add(F(1),f));dp=mul(dp,d);
   const e=max(mul(d,sub(h,b)),mul(d,mul(f,b)),mul(dp,s));
   assert(le(b,h),"b range");assert(eq(e,max(mul(fn,h),mul(dp,s))),"recurrence");algebra++;
   f=fn;
  }
 }
 // example d=3/2, s=1/5, H2 exponent 3/2
 const d=F(3,2),s=F(1,5),h=F(3,2),f1=div(d,F(2)),f2=div(mul(d,f1),add(F(1),f1));
 assert(eq(mul(f2,h),F(27,28)),"example");
 return {profiles,cases,residues,intervals,weightChecks,algebra,example:{d:str(d),s:str(s),eta:str(h),f2:str(f2),bound:str(mul(f2,h)),floor:str(mul(mul(d,d),s))},errors:capFailures};
}
console.log(JSON.stringify(check(), null, 2));
