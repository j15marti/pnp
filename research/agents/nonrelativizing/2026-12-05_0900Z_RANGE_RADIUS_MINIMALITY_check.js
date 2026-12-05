function main(){
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 const wt=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const bin=(n,k)=>{let z=1;for(let i=1;i<=k;i++)z=z*(n-i+1)/i;return Math.round(z)};
 const rank=(cols)=>{let b=[];for(let x of cols){while(x){let j=31-Math.clz32(x);if(b[j])x^=b[j];else{b[j]=x;break}}}return b.filter(Boolean).length};
 const synd=(cols,x)=>cols.reduce((a,c,i)=>a^((x>>i&1)?c:0),0);
 let stats={fixedRadiusControls:0,quantifiedControls:0,localPlateauChecks:0,codeMatrices:0,rankBounds:0,explicitRangeChecks:0,minimizationControls:0,onePassFailures:0,anchorLogicChecks:0};
 // Every fixed radius through four, all combinations of F/G status.
 for(let r=1;r<=4;r++)for(let f=0;f<2;f++)for(let g=0;g<2;g++){
   let y=(1<<r)-1,range=new Set();
   for(let x=0;x<=y;x++)if(x===y?g:x===0?f:true)range.add(x);
   let local=!range.has(y);for(let x=0;x<y;x++)local&&=range.has(x);
   assert(local===Boolean(f&&!g),"DP reduction");
   if(!g)for(let x=0;x<y;x++)if(wt(y^x)<r)assert(range.has(x),"promised shallower");
   stats.fixedRadiusControls++;
 }
 // Every Boolean relation on 2 universal and 2 existential bits (16 table entries).
 for(let table=0;table<65536;table++){
   let ok=true;for(let x=0;x<4;x++)ok&&=Boolean((table>>(4*x))&15);
   for(let k=1;k<=3;k++){
     let y=(1<<(k+2))-1,tagmask=(1<<k)-1,range=new Set();
     for(let x=0;x<=y;x++)if(x!==y&&((x&tagmask)!==0||((table>>(4*(x>>k)))&15)!==0))range.add(x);
     assert(!range.has(y),"known avoider");
     assert((range.size===y)===ok,"Pi2 reduction");
     for(let x=0;x<y;x++)if(wt(y^x)<k){assert(range.has(x),"plateau");stats.localPlateauChecks++}
     stats.quantifiedControls++;
   }
 }
 // Exhaustive parity-check matrices through length four.
 for(let w=1;w<=4;w++){
   let best=Array(w+1).fill(w+1),y=(1<<w)-1;
   for(let q=1;q<=w;q++)for(let a=0;a<2**(q*w);a++){
     let cols=Array.from({length:w},(_,i)=>(a>>(q*i))&((1<<q)-1)),rankA=rank(cols);
     let dist=w+1;
     for(let x=1;x<=y;x++)if(!synd(cols,x))dist=Math.min(dist,wt(x));
     stats.codeMatrices++;
     for(let r=1;r<=w&&r<dist;r++){
       let ball=0;for(let j=0;j<=Math.floor(r/2);j++)ball+=bin(w,j);
       assert(rankA>=r&&2**rankA>=ball,"Singleton/Hamming");
       best[r]=Math.min(best[r],rankA);stats.rankBounds++;
       for(let z=0;z<=y;z++)if(wt(y^z)>0&&wt(y^z)<=r){assert(synd(cols,y^z)!==0,"range neighbor");stats.explicitRangeChecks++}
     }
   }
   assert(best[1]===1&&best[w]===w,"endpoint optimal");
   if(w>=2)assert(best[2]===Math.ceil(Math.log2(w+1)),"distance three optimum");
 }
 // Exhaustive known-avoider descent for all ranges over 3 bits.
 for(let w=1;w<=3;w++){
   const y=(1<<w)-1;
   for(let R=0;R<2**(y+1);R++)for(let initial=0;initial<=y;initial++)if(!(R>>initial&1)){
     const missing=z=>!(R>>z&1);
     let mask=initial;
     for(let i=0;i<w;i++)if(mask>>i&1){
       const sub=mask^(1<<i);
       if(Array.from({length:y+1},(_,z)=>z).some(z=>(z&sub)===z&&missing(z)))mask=sub;
     }
     assert(missing(mask),"existence descent result");
     for(let z=0;z<=y;z++)if(z!==mask&&(z&mask)===z)assert(!missing(z),"inclusion minimal");
     let naive=initial;
     for(let i=0;i<w;i++)if(naive>>i&1&&missing(naive^(1<<i)))naive^=1<<i;
     if(Array.from({length:w},(_,i)=>i).some(i=>(naive>>i&1)&&missing(naive^(1<<i))))stats.onePassFailures++;
     stats.minimizationControls++;
   }
 }
 // Anchor logic: only unchanged anchor is governed by original payload relation.
 for(let h=0;h<16;h++)for(let table=0;table<16;table++){
   let k=2,a=1,w=k+a,y=(1<<w)-1,covered=(v,x)=>v!==h|| (x!==y&&((x&3)!==0||((table>>(2*(x>>2)))&3)!==0));
   for(let v=0;v<16;v++)if((v&h)===v)for(let x=0;x<=y;x++){
     if(v!==h)assert(covered(v,x),"changed anchor");
     else if(x===y)assert(!covered(v,x),"target");
     else assert(covered(v,x)===Boolean((x&3)!==0||((table>>(2*(x>>2)))&3)),"payload");
     stats.anchorLogicChecks++;
   }
 }
 return stats;
}
console.log(JSON.stringify(main(),null,2));
