// AFEC-DIC-1/2 exhaustive finite checker; run node on this file.
function check(){
let systems=0,certificates=0,accepted=0,relaxed=0,errors=0;
for(let code=0;code<4096;code++){
 const cells=Array.from({length:4},(_,i)=>(code>>(3*i))&7);
 const next=(i,s,a)=>(cells[2*i+s]>>a)&1;
 const ans=(i,s)=>(cells[2*i+s]>>2)&1;
 let actual=0;for(let i=0;i<2;i++)actual=next(i,actual,ans(i,actual));
 systems++;
 for(let masks=0;masks<64;masks++){
  const I=[masks&3,(masks>>2)&3,(masks>>4)&3];
  for(let b=0;b<2;b++){
   certificates++;
   let valid=(I[0]&1)!==0 && (I[2]&~(1<<b))===0;
   let skipped=false;
   for(let i=0;i<2;i++)for(let s=0;s<2;s++)if((I[i]>>s)&1){
    const v0=(I[i+1]>>next(i,s,0))&1,v1=(I[i+1]>>next(i,s,1))&1;
    if(v0&&v1){skipped=true;continue;}
    if(!(ans(i,s)?v1:v0))valid=false;
   }
   if(valid){accepted++;if(skipped)relaxed++;if(actual!==b)errors++;}
  }
 }
}
let tables=0,maskChecks=0,pointChecks=0,yes=0,no=0;
const pop=x=>{let c=0;while(x){c+=x&1;x>>>=1;}return c;};
for(const [m,n] of [[1,1],[1,2],[2,1]]){
 const width=2*m+n,total=1<<width;
 for(let F=0;F<(1<<(1<<(m+n)));F++){
  tables++;
  const f=(y,z)=>(F>>((y<<n)|z))&1;
  let q=false;for(let y=0;y<(1<<m);y++){let a=true;for(let z=0;z<(1<<n);z++)a&&=!!f(y,z);q||=a;}
  const out=(v)=>{
   let pairs=true,exact=true,y=0;
   for(let j=0;j<m;j++){const l=(v>>(2*j))&1,r=(v>>(2*j+1))&1;pairs&&=!!(l||r);exact&&=l!==r;y|=l<<j;}
   return pairs&&(!exact||!!f(y,v>>(2*m)));
  };
  if(!out(total-1))errors++;
  let exists=false;
  for(let mask=0;mask<total;mask++)if(pop(mask)<=m){
   maskChecks++;let good=true;
   for(let v=0;v<total;v++)if((v&mask)===mask){pointChecks++;if(!out(v))good=false;}
   exists||=good;
  }
  if(q)yes++;else no++;
  if(q!==exists)errors++;
 }
}
return {systems,certificates,accepted,relaxed,tables,maskChecks,pointChecks,yes,no,errors};
}
const r=check();console.log(JSON.stringify(r));if(r.errors)process.exitCode=1;
