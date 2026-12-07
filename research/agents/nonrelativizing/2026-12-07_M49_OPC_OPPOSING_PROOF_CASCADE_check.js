/* M49-OPC finite controls; run with node. */
function run(){
 const wt=x=>{let c=0;for(;x;x&=x-1)c++;return c}, parity=x=>wt(x)&1;
 let checks=0,counts={closure:0,cert:0,block:0,interactive:0}, example=null;
 function ok(b,k){checks++;counts[k]++;if(!b)throw Error(k+" failed");}
 for(let m=1;m<=4;m++){const N=1<<m;
 for(let q=1;q<=m;q++){const masks=Array.from({length:N},(_,s)=>s).filter(s=>wt(s)<=q);
 for(let tag=0;tag<2;tag++){const side=Array.from({length:N},(_,x)=>x).filter(x=>parity(x)===tag);
 for(let bits=1;bits<(1<<side.length);bits++){let A=side.filter((_,i)=>(bits>>i)&1);let hull=Array.from({length:N},(_,y)=>y).filter(y=>masks.every(s=>A.some(x=>((x^y)&s)===0)));
 if(hull.every(y=>parity(y)===tag))ok(BigInt(hull.length)**BigInt(q)<=2n**BigInt(m*(q-1)),"closure");
 }}
 }}
 for(let m=1;m<=3;m++){let N=1<<m;
 for(let enc=0;enc<(1<<N);enc++)for(let q=0;q<=m;q++){
 let masks=Array.from({length:N},(_,s)=>s).filter(s=>wt(s)<=q), hit=0;
 for(let x=0;x<N;x++)for(let a=0;a<N;a++){
 let c=(enc>>x)&1;
 if(masks.some(s=>Array.from({length:N},(_,y)=>y).every(y=>((enc>>y)&1)!==c||((x^y)&s)!==0||parity((x^y)&a)===0)))hit++;
 }
 ok(hit<=2*N*masks.reduce((t,s)=>t+(1<<wt(s)),0),"cert");
 }}
 for(let m=1;m<=8;m++)for(let q=1;q<=m;q++){let t=Math.ceil(m/q), msgs=1<<(t-1);
 const bp=(x,j)=>parity((x>>>(j*q))&((1<<Math.min(q,m-j*q))-1));
 const proof=(x)=>{let h=0;for(let j=0;j<t-1;j++)h|=bp(x,j)<<j;return h};
 const get=(h,tag,j)=>j<t-1?(h>>j)&1:tag^parity(h);
 for(let x=0;x<(1<<m);x++)for(let lie=0;lie<msgs;lie++){
 let tag=parity(x),hon=proof(x),j=0;while(j<t&&get(hon,tag,j)===get(lie,1-tag,j))j++;
 ok(j<t&&get(hon,tag,j)===bp(x,j)&&get(lie,1-tag,j)!==bp(x,j),"block");
 }}
 for(let m=1;m<=8;m++)for(let x=0;x<(1<<m);x++)for(let lie=0;lie<(1<<Math.ceil(Math.log2(m)));lie++){
 let l=0,r=m,depth=0,tag=parity(x),claims=[tag,1-tag];
 while(r-l>1){let mid=Math.floor((l+r)/2),left=parity((x>>l)&((1<<(mid-l))-1)),falseLeft=(lie>>depth)&1;
 if(left!==falseLeft){claims=[left,falseLeft];r=mid;}else{claims=[claims[0]^left,claims[1]^falseLeft];l=mid;}depth++;}
 ok(claims[0]===((x>>l)&1)&&claims[1]!==claims[0]&&depth<=Math.ceil(Math.log2(m)),"interactive");
 }
 return {checks,counts,example};
}
console.log(JSON.stringify(run()));
