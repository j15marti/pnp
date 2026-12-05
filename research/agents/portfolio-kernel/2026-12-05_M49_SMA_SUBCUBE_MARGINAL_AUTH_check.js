function check(){
const pc=x=>{let c=0;while(x){x&=x-1;c++}return c}, choose=(n,k)=>{let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return Math.round(a)};
function rows(n,t){let N=1<<n, a=[];for(let f=0;f<N;f++)if(pc(f)===t){for(let b=0;b<N;b++)if(!(b&f)){let r=[];for(let x=0;x<N;x++)r.push(Number((x&~f)===b));a.push(r)}}return a}
function rank(a,p){a=a.map(r=>r.slice());let k=0;for(let j=0;j<a[0].length&&k<a.length;j++){let i=k;while(i<a.length&&!a[i][j])i++;if(i===a.length)continue;[a[i],a[k]]=[a[k],a[i]];let inv=1;while(a[k][j]*inv%p!==1)inv++;for(let h=j;h<a[k].length;h++)a[k][h]=a[k][h]*inv%p;for(let l=k+1;l<a.length;l++){let z=a[l][j];for(let h=j;h<a[l].length;h++)a[l][h]=((a[l][h]-z*a[k][h])%p+p)%p}k++}return k}
let ranks=0, distances=0, families=0, anchors=0;
const assert=(x,msg)=>{if(!x)throw Error(msg)};
for(let n=1;n<=6;n++)for(let t=1;t<=n;t++){let N=1<<n, a=rows(n,t), R=0;for(let j=0;j<=n-t;j++)R+=choose(n,j);assert(rank(a,3)===R,"rank");ranks++;let b=a.slice();for(let x=0;x<N;x++)if(pc(x)<t)b.push(Array.from({length:N},(_,i)=>Number(i===x)));assert(rank(b,3)===N,"anchors");anchors++}
for(let n=1;n<=3;n++)for(let t=1;t<=n;t++){let N=1<<n,a=rows(n,t),min=N+1;for(let u=1;u<3**N;u++){let z=u, d=[];for(let i=0;i<N;i++){d.push([0,1,-1][z%3]);z=Math.floor(z/3)}if(a.every(r=>r.reduce((s,v,i)=>s+v*d[i],0)%3===0)){min=Math.min(min,d.filter(Boolean).length)}distances++}assert(min===2**(n-t+1),"distance")}
for(let n=1;n<=5;n++)for(let t=1;t<=Math.min(n,4);t++){let N=1<<n,M=1<<(t-1),a=rows(n,t);for(let z=0;z<2**M;z++){let y=Array.from({length:N},(_,x)=>(pc(x)&1)^((z>>(x&(M-1)))&1));assert(a.every(r=>r.reduce((s,v,i)=>s+v*y[i],0)===2**(t-1)),"fiber invisibility");families++}}
return {rankChecks:ranks,anchorChecks:anchors,signedDifferenceChecks:distances,fiberFamilies:families};
}
console.log(check());
