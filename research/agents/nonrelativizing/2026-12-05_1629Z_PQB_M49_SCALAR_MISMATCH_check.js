function check(){
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 let graph=0,linear=0,advice=0,local=0,range=0;
 for(let k=2;k<=4;k++){
  const all=Array.from({length:1<<k},(_,i)=>i), E=all.filter(x=>pop(x)%2===0), O=all.filter(x=>pop(x)%2===1);
  let pairs=[];for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){let mask=0;O.forEach((a,l)=>{if(!((a^E[i])&(a^E[j])))mask|=1<<l});pairs.push([i,j,mask,pop(E[i]^E[j])])}
  for(let f=0;f<(1<<E.length);f++){
   let best=Infinity; const cuts=pairs.filter(([i,j])=>((f>>i)^(f>>j))&1);
   for(let bank=0;bank<(1<<O.length);bank++){
    const direct=cuts.every(p=>bank&p[2]), cover=cuts.filter(p=>p[3]===2).every(p=>bank&p[2]);
    if(direct!==cover)throw Error("graph");graph++;if(direct)best=Math.min(best,pop(bank));
   }
   for(let h=1;h<(1<<k)-1;h++){let target=E.reduce((v,y,i)=>v|((pop(h&y)%2)<<i),0);if(f===target){if(best!==1<<(k-2))throw Error("linear");linear++}}
  }
  for(let y of E)for(let z of E){
   const B=(a,t)=>{let common=(a^y)&(a^z), diff=common||a^t;return Math.log2(diff&-diff)};
   for(let a of O){let i=B(a,y), j=B(a,z);if(!((a^y)&(1<<i))||!((a^z)&(1<<j)))throw Error("legal");if(((a^y)&(a^z))&&i!==j)throw Error("coupling");range++}
   for(let t of E){const ok=Array.from({length:k},(_,i)=>B(t^(1<<i),y)===i).every(Boolean);if(ok!==(t===y))throw Error("local");local++}
   for(let i=0;i<k;i++)if(B(y^(1<<i),y)!==i)throw Error("range");
  }
  for(let s=0;s<=Math.min(1,k-2);s++){
   const C=1<<s, l=s+2,A=1<<(l-1),P=1<<(k-l),M=E.length;
   for(let map=0;map<Math.pow(C,M);map++){
    let cells=Array.from({length:C},()=>Array.from({length:P},()=>[]));let v=map;
    E.forEach(y=>{cells[v%C][y>>l].push(y);v=Math.floor(v/C)});
    let weighted=0;for(const cs of cells){let m=cs.reduce((a,b)=>a+b.length,0),b=cs.filter(c=>c.length>=2).length;weighted+=m*b;}
    if(weighted*C*(A-1)<M*(M-C*P))throw Error("advice");advice++;
   }
  }
 }
 return {graph,linear,advice,local,range};
}
console.log(check());
