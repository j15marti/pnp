function run(){
const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
const bin=(n,k)=>{let b=1;for(let i=1;i<=k;i++)b=b*(n-i+1)/i;return b};
const dim=(n,u)=>Array.from({length:u+1},(_,j)=>bin(n,j)).reduce((a,b)=>a+b,0);
let classes=0, comparisons=0, equality=0, accepting=0, maxRereads=0;
for(let n=1;n<=3;n++){
 const size=1<<n;
 for(let m1=0;m1<size;m1++)for(let m2=0;m2<size;m2++)
 for(let set=1;set<(1<<size);set++){
  const xs=Array.from({length:size},(_,i)=>i).filter(i=>(set>>i)&1);
  const syn=x=>(pc(x&m1)%2)+2*(pc(x&m2)%2);
  const labels=[...new Set(xs.map(syn))]; classes++;
  let u=0;
  for(const a of labels){
   let best=n;
   for(const x of xs.filter(x=>syn(x)===a))
    for(let mask=0;mask<size;mask++)
     if(pc(mask)<best&&xs.every(z=>syn(z)===a||((x^z)&mask)!==0))best=pc(mask);
   u=Math.max(u,best);
  }
  for(let v=u;v<=n;v++){comparisons++;if(labels.length>dim(n,v))throw Error("degree bound");}
 }
}
for(let n=1;n<=8;n++)for(let x=0;x<(1<<n);x++)for(let y=0;y<(1<<n);y++){
 const w=pc(x),minor=w<=n/2?1:0,target=Math.min(w,n-w);
 let count=0,reads=0,ok=true;
 for(let i=0;i<n;i++)if(((y>>i)&1)===minor){
  if(++count>target){ok=false;break;}
  reads++;if(((x>>i)&1)!==minor){ok=false;break;}
 }
 ok=ok&&count===target;
 equality++;if(ok)accepting++;
 if(ok!==(x===y)||reads>Math.floor(n/2))throw Error("equality escape");
 maxRereads=Math.max(maxRereads,reads);
}
return {classes,comparisons,equality,accepting,maxRereads};
}
console.log(JSON.stringify(run()));
