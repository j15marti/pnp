// PQB-LSC49 finite controls; run with Node.js. No dependencies.
let checks={cnfSets:0,isolatedBounds:0,thresholdBounds:0,exactCountBounds:0,blockCover:0,adversary:0};
function pop(x){let n=0;while(x){x&=x-1;n++}return n}
function ok(x,msg){if(!x)throw Error(msg)}
for(let n=1;n<=4;n++){
 let u=1<<n,all=(1<<u)-1,weights=Array.from({length:u},(_,x)=>pop(x));
 for(let t=1;t<=n;t++){
  let masks=Array.from({length:u},(_,x)=>{
   let a=[];for(let j=0;j<u;j++)if(pop(j)===t){
    let v=0;for(let y=0;y<u;y++)if(((x^y)&j)===0)v|=1<<y;a.push(v)
   }return a
  });
  for(let S=0;S<=all;S++){
   let definable=true;for(let x=0;x<u;x++)if(!(S>>x&1)&&!masks[x].some(v=>(v&S)===0)){definable=false;break}
   if(!definable)continue;
   checks.cnfSets++;
   let iso=Array(n+1).fill(0),ws=Array(n+1).fill(0),sz=pop(S);
   for(let x=0;x<u;x++)if(S>>x&1){
    let j=0;for(let b=0;b<n;b++)if(!(S>>(x^(1<<b))&1))j++;
    for(let i=0;i<=j;i++)iso[i]++;
    ws[weights[x]]++;
   }
   for(let j=0;j<=n;j++){ok(iso[j]<=2**(n-j/t)+1e-9,'PPZ');checks.isolatedBounds++}
   if(sz){
    let lo=ws.findIndex(v=>v>0),hi=ws.findLastIndex(v=>v>0);
    ok(ws[lo]<=2**(n-lo/t)+1e-9,'threshold lower');
    ok(ws[hi]<=2**(n-(n-hi)/t)+1e-9,'threshold upper');checks.thresholdBounds+=2;
    if(lo===hi){ok(sz<=2**(n-n/t)+1e-9,'exact count');checks.exactCountBounds++}
   }
   if(n<=3){
    let D=all^S;
    for(let fixed=0;fixed<u;fixed++)for(let a=0;a<u;a++)if((a&fixed)===a){
     let cube=0;for(let y=0;y<u;y++)if((y&fixed)===a)cube|=1<<y;
     if(!(cube&D))continue;
     let witness=false;
     for(let x=0;x<u;x++)if(cube&D&(1<<x)){
      if(masks[x].some(v=>(v&S)===0)){witness=true;break}
     }
     ok(witness,'adversary');checks.adversary++;
    }
   }
  }
 }
}
for(let n=1;n<=10;n++)for(let t=1;t<=n;t++){
 let m=Math.ceil(n/t),seen=new Map();
 for(let x=0;x<(1<<n);x++){
  let a=0;for(let i=0;i<m;i++){let width=Math.min(t,n-i*t);a|=(pop((x>>(i*t))&((1<<width)-1))%2)<<i}
  ok(pop(a)%2===pop(x)%2,'block parity');
  seen.set(a,(seen.get(a)||0)+1);checks.blockCover++;
 }
 ok(seen.size===2**m,'cover count');
 for(let s of seen.values())ok(s===2**(n-m),'cell size');
 for(let b=0;b<2;b++)ok([...seen.keys()].filter(a=>pop(a)%2===b).length===2**(m-1),'one label cover')
}
console.log(JSON.stringify(checks));
