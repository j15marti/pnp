// M49-UHC finite controls; run with Node.js. Not asymptotic verification.
console.log(JSON.stringify((function checker(){
 let counts={graphResidues:0,edgePins:0,inducedRecurrences:0,bruteHost:0},bad=0;
 function assert(x,k){counts[k]++;if(!x){bad++;throw Error(k)}}
 function pairs(n){let p=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)p.push([i,j,(1<<i)|(1<<j)]);return p}
 function isCount(n,p,g,s){let v=0;for(let a=0;a<1<<n;a++){if(a&~s)continue;let ok=true;for(let e=0;e<p.length;e++)if((g>>e&1)&&((a&p[e][2])===p[e][2])){ok=false;break}v+=Number(ok)}return v}
 function hostCount(n,p,g,pin=0){let v=0n;for(let a=0;a<1<<n;a++){if((a&pin)!==pin)continue;let uncovered=0;for(let e=0;e<p.length;e++)if((g>>e&1)&&!(a&p[e][2]))uncovered++;v+=1n<<BigInt((n+1)*uncovered)}return v}
 function bruteHost(n,p,g){let edges=[],nv=n;for(let e=0;e<p.length;e++)if(g>>e&1){for(let j=0;j<n+1;j++){edges.push((1<<nv)|(1<<p[e][0]),(1<<nv)|(1<<p[e][1]));nv++}}let c=0n;for(let a=0;a<1<<nv;a++)if(edges.every(e=>(a&e)!==e))c++;return c}
 for(let n=1;n<=5;n++){let p=pairs(n),all=(1<<n)-1,mod=1n<<BigInt(n+1);
 for(let g=0;g<1<<p.length;g++){
 assert(hostCount(n,p,g)%mod===BigInt(isCount(n,p,g,all)),"graphResidues");
 for(let e=0;e<p.length;e++)assert(hostCount(n,p,g,all^p[e][2])%mod===BigInt(4-(g>>e&1)),"edgePins");
 if(n<=3)assert(hostCount(n,p,g)===bruteHost(n,p,g),"bruteHost");
 if(n<=4){for(let s=1;s<=all;s++){for(let i=0;i<n;i++)if(s>>i&1){let nb=0;for(let e=0;e<p.length;e++)if((g>>e&1)&&(p[e][2]>>i&1))nb|=p[e][2];assert(isCount(n,p,g,s)===isCount(n,p,g,s&~(1<<i))+isCount(n,p,g,s&~(1<<i)&~nb),"inducedRecurrences")}}}
 }}
 return {counts,bad,total:Object.values(counts).reduce((a,b)=>a+b,0)};
})(),null,2));
