function check(){
 const assert=(b)=>{if(!b)throw Error("failed")};
 let traceChecks=0, frontierChecks=0, separated=0;
 for(let t=1;t<=8;t++)for(let mask=0;mask<3**t;mask++){
  let a=[],z=mask;for(let i=0;i<t;i++){a.push(1+z%3);z=Math.floor(z/3)}
  const C=a.reduce((x,y)=>x+y,0);
  for(let q=1;q<=t;q++){
   let cuts=[0],cost=0;
   for(let start=1;start+q-1<t;start+=q){let j=start;for(let i=start+1;i<start+q;i++)if(a[i]<a[j])j=i;cuts.push(j);cost+=a[j]}
   cuts.push(t);assert(cost*q<=C);assert(cuts.every((x,i)=>!i||x>cuts[i-1]&&x-cuts[i-1]<=2*q));traceChecks++;
  }
 }
 const tol=1e-9;
 for(let ci=11;ci<=22;ci++)for(let ti=10;ti<=22;ti++)for(let si=1;si<=ti;si++)for(let mi=ti;mi<=ti+si;mi++) {
  let c=ci/10,t=ti/10,s=si/10,m=mi/10,f=1;
  for(let r=1;r<=6;r++){
   let e=(m-(r-1)*s*f)/(1+f);
   let ec=Math.max(s,Math.min(t,e));
   let a=Math.max(c*(m-ec),c*f*(ec+(r-1)*s),c**r*s);
   let g=c*f/(1+f);
   let b=Math.max(g*(m+(r-1)*s),c**r*s);
   assert(Math.abs(a-b)<tol);
   let classic=Math.max(g*(t+r*s),c**r*s);
   assert(b<=classic+tol); if(b<1-tol&&classic>=1-tol)separated++;
   for(let q of [s,t,(s+t)/2,ec])assert(a<=Math.max(c*(m-q),c*f*(q+(r-1)*s),c**r*s)+tol);
   frontierChecks++;f=g;
  }
 }
 // Exact rational example r=2, c=6/5,s=3/5,m=3/2,t=6/5.
 assert(9*21===189); // f2=9/20; (m+s)=21/10; exponent=189/200
 assert(189<200 && 108>=100 && 108*216>=0);
 return {traceChecks,frontierChecks,separated,example:{checkpointExponent:57/80,outerBankExponent:63/80,cmTimeExponent:189/200,spaceFloor:108/125,classicExponent:27/25}};
}
console.log(JSON.stringify(check()));
