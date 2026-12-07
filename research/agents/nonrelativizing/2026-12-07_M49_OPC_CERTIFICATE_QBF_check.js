/* Finite QBF reduction controls; run with node. */
function run(){
 const wt=x=>{let c=0;for(;x;x&=x-1)c++;return c};
 let checks=0,instances=0;
 for(let n=1;n<=2;n++)for(let k=1;k<=2;k++){
 const A=1<<n,B=1<<k,rows=A*B;
 if(rows>8)continue;
 const m=2*n+k+n+1;
 const mask=(1<<(2*n))-1;
 const allS=Array.from({length:1<<m},(_,s)=>s).filter(s=>wt(s)<=n);
 for(let table=0;table<(1<<rows);table++){
 const bad=[];
 for(let j=0;j<=n;j++){
 const tag=1<<(2*n+k+j);
 for(let i=0;i<n;i++)bad.push(tag|(3<<(2*i)));
 for(let u=0;u<A;u++)for(let b=0;b<B;b++)if(!((table>>(u*B+b))&1)){
 let pair=0;for(let i=0;i<n;i++)pair|=1<<(2*i+1-((u>>i)&1));
 bad.push(tag|pair|(b<<(2*n)));
 }
 }
 const win=Array.from({length:A},(_,u)=>u).some(u=>Array.from({length:B},(_,b)=>b).every(b=>(table>>(u*B+b))&1));
 let found=false;
 for(const s of allS){
 const sound=bad.every(x=>(x&s)!==0);
 if(sound){found=true;if(wt(s)!==n||s&~mask)throw Error("nonpair certificate");let u=0;for(let i=0;i<n;i++){let p=(s>>(2*i))&3;if(p!==1&&p!==2)throw Error("invalid pair");if(p===2)u|=1<<i;}if(!Array.from({length:B},(_,b)=>b).every(b=>(table>>(u*B+b))&1))throw Error("invalid action");}
 checks++;
 }
 if(found!==win)throw Error("QBF mismatch");
 instances++;checks++;
 }
 }
 return {instances,checks};
}
console.log(JSON.stringify(run()));
