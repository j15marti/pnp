// PQB-LSC49 robust-precision controls; Node.js, no dependencies.
function pop(x){let n=0;while(x){x&=x-1;n++}return n}
let cases=0,strict=0;
for(let n=1;n<=4;n++){
 const u=1<<n,all=(1<<u)-1;
 for(let t=1;t<=n;t++){
  const masks=Array.from({length:u},(_,x)=>Array.from({length:u},(_,j)=>j).filter(j=>pop(j)===t).map(j=>{
   let v=0;for(let y=0;y<u;y++)if(((x^y)&j)===0)v|=1<<y;return v
  }));
  for(let S=1;S<=all;S++){
   let definable=true;
   for(let x=0;x<u;x++)if(!(S>>x&1)&&!masks[x].some(v=>(v&S)===0)){definable=false;break}
   if(!definable)continue;
   for(let b=0;b<=1;b++){
    let g=0,bad=0,jSum=0;
    for(let x=0;x<u;x++)if(S>>x&1){
     if(pop(x)%2!==b){bad++;continue}
     g++;for(let i=0;i<n;i++)if(!(S>>(x^(1<<i))&1))jSum++;
    }
    if(!g)continue;
    if(jSum+ n*bad<n*g)throw Error('edge count');
    if(Math.log2(g)>n-jSum/(g*t)+1e-9)throw Error('average coding');
    cases++;
    if(g>bad){
     if(Math.log2(g)>n-(1-bad/g)*n/t+1e-9)throw Error('precision');
     strict++;
    }
   }
  }
 }
}
console.log(JSON.stringify({cases,strict}));
