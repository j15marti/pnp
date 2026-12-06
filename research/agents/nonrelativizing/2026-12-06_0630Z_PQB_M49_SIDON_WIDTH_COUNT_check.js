function check(){
let ct={cases:0,assignmentChecks:0,weightChecks:0,dpChecks:0};let seed=1234567;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
function evalGate(g,a){let [op,u,v]=g,x=(a>>u)&1,y=(a>>v)&1;return op===0?x&y:op===1?x^y:1^x;}
for(let t=0;t<240;t++){let m=1+rand(4),s=1+rand(4),q=s+1,d=m+s+q,g=[];for(let i=0;i<s;i++)g.push([rand(3),rand(m+i),rand(m+i)]);let accepted=0;for(let x=0;x<(1<<m);x++){let a=x;for(let i=0;i<s;i++)a|=evalGate(g[i],a)<<(m+i);accepted+=(a>>(m+s-1))&1;}
let weight=0;for(let a=0;a<(1<<(m+s));a++){let r=0;for(let i=0;i<s;i++)r|=(evalGate(g[i],a)^((a>>(m+i))&1))<<i;r|=(1^((a>>(m+s-1))&1))<<s;for(let u=0;u<(1<<q);u++){weight+=parity(u&r);ct.assignmentChecks++;}}if((2**d-2*weight)!==2**q*accepted)throw Error("gap");ct.weightChecks++;ct.cases++;
}
for(let t=0;t<200;t++){let m=1+rand(8),w=1+rand(5),mat=Array.from({length:m},()=>Array.from({length:2},()=>Array.from({length:w},()=>rand(1<<w))));let trans=(v,A)=>A.reduce((z,r,i)=>z^(((v>>i)&1)?r:0),0);let init=rand(1<<w),end=rand(1<<w),counts=new Map([[init,1]]);for(let A of mat){let c=new Map();for(let [v,n] of counts)for(let b=0;b<2;b++){let r=trans(v,A[b]);c.set(r,(c.get(r)||0)+n);}counts=c;}let dp=0;for(let [v,n] of counts)dp+=n*parity(v&end);let direct=0;for(let x=0;x<(1<<m);x++){let v=init;for(let i=0;i<m;i++)v=trans(v,mat[i][(x>>i)&1]);direct+=parity(v&end);}if(dp!==direct)throw Error("width count");ct.dpChecks++;}
return ct;
}
console.log(JSON.stringify(check(),null,2));
