// M49-LDR finite controls; run with node. Not a proof of arbitrary protocols.
function check(){
 const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n}, dot=(x,y)=>pc(x&y)&1;
 let algebra=0,cert=0,protocol=0,assertions=0, pairs=0;
 const ck=x=>{assertions++;if(!x)throw Error("failed at "+assertions)};
 for(let m=1;m<=4;m++){
   const N=1<<m, full=Array.from({length:N},(_,i)=>i), sub=[ [0] ], seen=new Set(["0"]);
   for(let i=0;i<sub.length;i++)for(let v=1;v<N;v++)if(!sub[i].includes(v)){
     const s=[...sub[i],...sub[i].map(x=>x^v)].sort((a,b)=>a-b), key=s.join(",");
     if(!seen.has(key)){seen.add(key);sub.push(s)}
   }
   const pat=(D,x)=>D.map(h=>dot(h,x)).join("");
   for(const D of sub){
     for(const a of full){
       const d=Math.min(...D.map(c=>pc(c^a)));
       for(const S of full){
         const sparse=D.some(c=>((c^a)&~S)===0);
         const certificate=full.every(v=>D.some(c=>dot(c,v))||(v&S)!==0||dot(a,v)===0);
         ck(sparse===certificate);cert++;
       }
       const min=Math.min(...full.filter(S=>D.some(c=>((c^a)&~S)===0)).map(pc));
       ck(min===d);
     }
     for(const E of sub)if(D.every(x=>E.includes(x))){
       pairs++;
       const b=Math.round(Math.log2(E.length/D.length));
       const classes=new Map;
       for(const x of full){const key=pat(D,x);if(!classes.has(key))classes.set(key,[]);classes.get(key).push(x)}
       for(const xs of classes.values()){
         const x=xs[0];
         if(!D.some(h=>dot(x,h)))continue;
         for(let k=0;k<=m;k++){
           const light=E.filter(h=>pc(h)<=k);
           if(xs.every(y=>light.some(h=>dot(y,h))))ck(D.some(h=>dot(x,h)&&pc(h)<=(b+1)*k));
           algebra++;
         }
       }
     }
   }
 }
 const profiles=[[0],[1],[2],[3],[1,1],[1,2],[2,1],[2,2],[1,1,1]];
 for(let d=1;d<=8;d++)for(let q=1;q<=d;q++)for(const B of profiles){
   if(d>q*B.reduce((v,b)=>v*(b+1),1))continue;
   const blocks=[];let rem=d-q,off=0;
   while(rem>0){const n=Math.min(q,rem);blocks.push(((1<<n)-1)<<off);off+=n;rem-=n}
   blocks.push(((1<<q)-1)<<off);
   const leafCount=B.reduce((v,b)=>v*(b+1),1);
   while(blocks.length<leafCount)blocks.push(0);
   const omitted=blocks.findIndex(h=>h===(((1<<q)-1)<<off));
   for(let x=0;x<(1<<d);x++){
     const honest=pc(x)&1, parity=blocks.map(h=>dot(h,x));
     // Honest generator reads all but omitted block, infers its parity.
     ck((honest^parity.reduce((s,v,i)=>i===omitted?s:s^v,0))===parity[omitted]);
     function recur(level,start,end,total0,total1){
       ck(total0!==total1);
       if(level===B.length){
         ck(end-start===1);ck(pc(blocks[start])<=q);
         const result=parity[start]===total0?0:1;ck(result===honest);protocol++;return;
       }
       const b=B[level], step=(end-start)/(b+1), hvals=[];
       for(let j=0;j<b;j++)hvals.push(parity.slice(start+j*step,start+(j+1)*step).reduce((s,v)=>s^v,0));
       const ht=honest?total1:total0;
       hvals.push(ht^hvals.reduce((s,v)=>s^v,0));
       for(let msg=0;msg<(1<<b);msg++){
         const dv=Array.from({length:b},(_,i)=>(msg>>i)&1);
         dv.push((honest?total0:total1)^dv.reduce((s,v)=>s^v,0));
         const j=hvals.findIndex((v,i)=>v!==dv[i]);ck(j>=0);
         recur(level+1,start+j*step,start+(j+1)*step,honest?dv[j]:hvals[j],honest?hvals[j]:dv[j]);
       }
     }
     recur(0,0,leafCount,0,1);
   }
 }
 return {pairs,algebra,cert,protocol,assertions};
}
console.log(check());
