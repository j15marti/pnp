function jointCheck(){
 let state=123456789,random=n=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n};
 const par=x=>{let p=0;while(x){x&=x-1;p^=1}return p};
 let stats={fibers:0,anchorChallengePairs:0,actualPathBlockers:0,rareBoundaryCases:0};
 for(let b of [1,2])for(let q of [1,2]){let m=3,n=m*b,N=2**n,blocks=Array.from({length:m},(_,j)=>((1<<b)-1)<<(j*b)),B=[];for(let i=0;i<2**m;i++)if(i.toString(2).replace(/0/g,"").length===q)B.push(blocks.reduce((s,v,j)=>s|((i>>j)&1?v:0),0));
 for(let r=0;r<80;r++){let d=35+random(66),S=Array.from({length:N},(_,i)=>i).filter(()=>random(100)<d);if(!S.length)continue;stats.fibers++;let total=0,good=0;
 for(let x of S){let fibers=B.map(mask=>S.filter(z=>(z&mask)===(x&mask)));for(let y=0;y<N;y++){let compatible=fibers.map(a=>a.find(z=>par((x^z)&y)===1));let all=compatible.every(v=>v!==undefined);if(all){good++;let chosen=random(B.length),z=compatible[chosen];if((x&B[chosen])!==(z&B[chosen])||par(x&y)===par(z&y))throw Error("path certificate");stats.actualPathBlockers++}total++}}
 let upper=B.reduce((s,z)=>s+new Set(S.map(x=>x&z)).size,0);
 if(good<N*(S.length-upper))throw Error("joint bound");stats.anchorChallengePairs+=total;
 }}
 for(let b=2;b<=12;b++){let A=2**b,E=[];for(let j=1;j<A;j++)E.push([0,j],[j,0]);E.push([0,0],[1,1]);let l=new Map(),r=new Map();for(let [i,j] of E){l.set(i,(l.get(i)||0)+1);r.set(j,(r.get(j)||0)+1)}if(E.length!==2*A||E.filter(([i,j])=>l.get(i)>1&&r.get(j)>1).length!==4)throw Error("rare boundary");stats.rareBoundaryCases++}
 return stats;
}
console.log(JSON.stringify(jointCheck()));
