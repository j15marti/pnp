function run(){
function cnf(m,B,f,p){
 const w=Math.ceil(Math.log2(m+2)),out=[];let prev=0,ended=false;
 const fail=()=>[[]];
 for(let j=0;j<B && j*w<p.length;j++){
   const s=p.slice(j*w,Math.min((j+1)*w,p.length)),u0=parseInt(s,2),l=u0*2**(w-s.length),u=l+2**(w-s.length)-1;
   if(ended){if(l>m+1||u<m+1)return fail();if(s.length<w)return out;continue;}
   const lo=Math.max(l,prev+1),hi=Math.min(u,m+1);
   if(lo>hi)return fail();
   for(let i=prev+1;i<lo&&i<=m;i++)out.push([-i]);
   if(hi<=m)out.push(Array.from({length:hi-lo+1},(_,i)=>lo+i));
   if(s.length<w)return out;
   if(lo===m+1)ended=true;else prev=lo;
 }
 if(p.length>=B*w){if(!ended)for(let i=prev+1;i<=m;i++)out.push([-i]);for(let i=0;i<p.length-B*w;i++)out.push([(p[B*w+i]==="1"?1:-1)*(m+i+1)]);}
 return out;
}
let tests=0,wrong=0,states=0;
for(let m=1;m<=6;m++)for(let B=0;B<=m;B++)for(let mask=0;mask<2**m;mask++){
 const S=Array.from({length:m},(_,i)=>i+1).filter(i=>mask&(1<<(i-1)));if(S.length>B)continue;
 for(let b=0;b<4;b++){
  const fs=b.toString(2).padStart(2,"0"),w=Math.ceil(Math.log2(m+2)),C=S.concat(Array(B-S.length).fill(m+1)).map(i=>i.toString(2).padStart(w,"0")).join("")+fs;
  const val=i=>i<=m?!!(mask&(1<<(i-1))):fs[i-m-1]==="1";
  const test=p=>{let z=cnf(m,B,2,p).every(c=>c.some(l=>val(Math.abs(l))===(l>0)));tests++;if(z!==C.startsWith(p))wrong++;};
  states++;for(let j=0;j<=C.length;j++){let p=C.slice(0,j);test(p);for(let i=0;i<j;i++)test(p.slice(0,i)+(p[i]==="1"?"0":"1")+p.slice(i+1));}
 }
}
if(wrong)throw Error("prefix mismatch "+wrong);
return {tests,wrong,states};
}
console.log(JSON.stringify(run()));
