"use strict";
function checker(){
 let seed=491405; function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed} 
 function pop(x){let c=0;while(x){x&=x-1;c++}return c}
 function sign(k,h,X,Z){let mask=(1<<k)-1,x=X>>k,y=X&mask,u=Z>>k,v=Z&mask;let p=pop((x^v)&(y^u))&1;return (p||(h&&x===v))?-1:1}
 let growth=[], rowPairs=0, entries=0, sumChecks=0;
 for(let k=1;k<=5;k++){let D=1<<(2*k),r=1<<k,mat=[0,1].map(h=>Array.from({length:D},(_,z)=>Int8Array.from({length:D},(_,x)=>sign(k,h,x,z))));let changes=0;
 for(let z=0;z<D;z++){let sums=[0,0],cols=[0,0];for(let x=0;x<D;x++){let a=mat[0][z][x],b=mat[1][z][x];if(a<b)throw Error("monotone");changes+=a!==b;entries++;sums[0]+=a;sums[1]+=b;cols[0]+=mat[0][x][z];cols[1]+=mat[1][x][z]}if(sums[0]!==r||sums[1]!==-r||cols[0]!==r||cols[1]!==-r)throw Error("sum");sumChecks+=4}
 for(let h=0;h<2;h++){let pairs=[];if(k<=4){for(let i=0;i<D;i++)for(let j=i;j<D;j++)pairs.push([i,j])}else{for(let i=0;i<D;i++)pairs.push([i,i]);for(let i=0;i<2000;i++)pairs.push([rand()%D,(rand()>>>10)%D])}
 for(let [i,j] of pairs){let dot=0;for(let x=0;x<D;x++)dot+=mat[h][i][x]*mat[h][j][x];if(dot!==(i===j?D:0))throw Error("gram");rowPairs++}}
 if(changes!==D*r)throw Error("tightness");growth.push({k,D,changes,fraction:changes/(D*D)})}
 let had=[];for(let mask=0;mask<65536;mask++){let rows=[mask&15,(mask>>4)&15,(mask>>8)&15,(mask>>12)&15];if(rows.every((r,i)=>rows.slice(i+1).every(s=>pop(r^s)===2)))had.push(mask)}
 let ordered=0,tight=0,maxChanges=0;for(let a of had)for(let b of had)if((a&b)===a){let d=pop(a^b);ordered++;maxChanges=Math.max(maxChanges,d);if(d===8)tight++}
 if(maxChanges!==8)throw Error("4x4 optimum");
 function rank(cols){let a=cols.map(c=>c.map(BigInt)),r=0;if(!a.length)return 0;for(let j=0;j<a[0].length&&r<a.length;j++){let i=r;while(i<a.length&&a[i][j]===0n)i++;if(i===a.length)continue;[a[r],a[i]]=[a[i],a[r]];for(let k=r+1;k<a.length;k++)if(a[k][j]!==0n){let v=a[k][j],p=a[r][j];for(let l=j;l<a[k].length;l++)a[k][l]=p*a[k][l]-v*a[r][l]}r++}return r}
 let frameChecks=0,strictRank=0,dpNodes=0,maxRatio=0;
 for(let trial=0;trial<160;trial++){let D=16,M=3+(rand()%3),A=(rand()>>>8)&65535;if(!A)A=1;let banks=Array.from({length:M},()=> (rand()>>>8)&65535);if(trial%4===0)banks[1]=banks[0];let pts=Array.from({length:D},(_,x)=>x).filter(x=>(A>>x)&1);
 let targets=Array.from({length:D},(_,z)=>pts.reduce((s,x)=>s|((sign(2,trial%2,x,z)<0?1:0)<<x),0));
 for(let q=0;q<=M;q++){let cols=[];for(let m=0;m<(1<<M);m++)if(pop(m)<=q){let v=A;for(let i=0;i<M;i++)if((m>>i)&1)v&=banks[i];cols.push(pts.map(x=>(v>>x)&1))}
 let r=rank(cols);if(r<Math.min(cols.length,pts.length))strictRank++;
 let coverage=0;for(let target of targets){let memo=new Map();function dp(s,b){if(!s)return 0;if((s&target)===0||(s&target)===s)return pop(s);if(!b)return 0;let key=s*8+b;if(memo.has(key))return memo.get(key);dpNodes++;let best=0;for(let v of banks){let t=s&v;if(t&&t!==s)best=Math.max(best,dp(t,b-1)+dp(s^t,b-1))}memo.set(key,best);return best}coverage+=dp(A,q)}
 if(coverage>D*r)throw Error("rank frame");maxRatio=Math.max(maxRatio,coverage/(D*r));frameChecks++}}
 let games=0;for(let base=0;base<16;base++){let G=[0,1].some(a=>[0,1].every(b=>(base>>(2*a+b))&1));for(let X=0;X<16;X++)for(let Z=0;Z<16;Z++){let e=(X>>2)===(Z&3),p=sign(2,0,X,Z)<0;let R=(a,b)=>p||(e&&Boolean((base>>(2*a+b))&1));let root=[0,1].some(a=>[0,1].every(b=>R(a,b)));let dual=[0,1].every(a=>[0,1].some(b=>!R(a,b)));if(root!==Boolean(p||(e&&G))||dual===root||root!==(sign(2,+G,X,Z)<0))throw Error("game");games++}}
 return {seed:491405,growth,rowPairs,entries,sumChecks,hadamard4:had.length,orderedPairs:ordered,tightPairs:tight,maxChanges,frameChecks,strictRank,dpNodes,maxRatio,games};
}
console.log(JSON.stringify(checker(),null,2));
