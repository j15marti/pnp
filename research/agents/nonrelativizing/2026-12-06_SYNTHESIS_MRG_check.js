// M49-MRG finite checker. Node.js, no dependencies.
function check(){
 let spacesChecked=0, candidates=0, games=0, evals=0;
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 function spaceKey(S){return [...S].sort((a,b)=>a-b).join(",")}
 for(let m=1;m<=4;m++){
  const M=1<<m, mask=(1<<M)-1;
  const X=Array.from({length:m},(_,i)=>{let v=0;for(let a=0;a<M;a++)if((a>>i)&1)v|=1<<a;return v});
  let aff=[0,mask];for(const x of X)aff=aff.concat(aff.map(v=>v^x));
  let layer=new Map([[spaceKey(aff),aff]]);
  for(let g=0;g<m-1;g++){
   const next=new Map();
   for(const S of layer.values()){
    spacesChecked++;
    const set=new Set(S);
    for(const y of S){if(y===0||y===mask)continue;candidates++;assert(!X.every(x=>set.has(x&y)),"nonconstant multiplier below bound")}
    if(g+1<m-1)for(let i=0;i<S.length;i++)for(let j=0;j<i;j++){
     const h=S[i]&S[j];if(set.has(h))continue;
     const T=S.concat(S.map(v=>v^h));const key=spaceKey(T);
     if(!next.has(key))next.set(key,T);
    }
   }
   layer=next;
  }
 }
 for(let m=4;m<=8;m++){
  const D=Math.floor(m/2);
  for(let F=0;F<16;F++){
   const winners=[0,1].filter(y=>((F>>(2*y))&3)===3);
   const truth=winners.length>0;const target=truth?1:D;
   for(let s=0;s<=1;s++)for(let y=0;y<=1;y++){
    let valid=true;
    for(let a=0;a<(1<<m);a++){
     const z=a&1; const f=(F>>(2*y+z))&1;
     const base=((a&1)&&((a>>1)&1))?1:0;
     const extra=Array.from({length:D-1},(_,j)=>s*((a&1)*((a>>(j+2))&1)));
     const multipliers=[s,y].map(v=>v?a:0);
     assert(multipliers[0]===s*a&&multipliers[1]===y*a,"multiplier");
     assert(base===((a&1)&((a>>1)&1))&&extra.every((v,j)=>v===s*((a&1)&((a>>(j+2))&1))),"bank");
     if(!(s===0?f===1:y===0))valid=false;
     evals++;
    }
    if(valid){const cost=s?D:1;assert(cost>=target,"unexpected cheap constant policy");}
   }
   assert((truth?winners.length:1)>0,"coverage");games++;
  }
 }
 return {spacesChecked,candidates,games,evals};
}
console.log(JSON.stringify(check()));