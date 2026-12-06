const run = function(){
let seed=0xa2b31d9f;
function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
function pop(n){let c=0;while(n){n&=n-1;c++}return c}
function mul(a,b,m){let c=0,mod=[0,3,7,11,19,37][m];while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&(1<<m))a^=mod}return c}
let checks={exhaustivePhase:0,randomPhase:0,nonlinearCache:0,gram:0};
function assert(b,k){if(!b)throw Error(k);checks[k]++}
for(let k=2;k<=4;k++){
let n=1<<k;for(let p=0;p<(1<<(n-1));p++){let c=0;for(let x=0;x<n;x++){let v=0;for(let a=0;a<n-1;a++)if((p>>a&1)&&((x&a)===a))v^=1;c+=1-2*(v^Number(x===n-1))}let b=.5;for(let j=3;j<=k;j++)b=Math.sqrt(.5+.5*b);assert(Math.abs(c)/n<=b+1e-12,"exhaustivePhase")}
}
for(const [m,k] of [[3,3],[4,3],[5,2],[3,4]]){
let F=1<<m,N=1<<(m*k),X=Array.from({length:N},(_,x)=>x),mask=F-1;
let f=X.map(x=>{let a=1;for(let j=0;j<k;j++)a=mul(a,x>>(m*j)&mask,m);return a});
let C=Array.from({length:F},(_,z)=>f.map(a=>1-2*(mul(a,z,m)&1)));
let mon=X.filter(x=>pop(x)<k);
for(let cy of [0,1]){
let b=cy?2**(-m/2):2**(-m);for(let j=3;j<=k;j++)b=Math.sqrt(2**(-m)+(1-2**(-m))*b);
function phase(){if(!cy){let a=Array.from({length:10},()=>mon[rand(mon.length)]);return X.map(x=>a.reduce((r,u)=>r^Number((x&u)===u),0))}let tables=Array.from({length:k},()=>Array.from({length:N/F},()=>rand(2)));return X.map(x=>tables.reduce((r,a,j)=>{let p=(1<<(m*j))-1;return r^a[(x&p)|((x>>(m*(j+1)))<<(m*j))]},0))}
for(let trial=0;trial<20;trial++){
let q=phase(),z=1+rand(F-1);let c=X.reduce((s,x)=>s+C[z][x]*(1-2*q[x]),0);assert(Math.abs(c)/N<=b+1e-12,"randomPhase");
let t=trial%2,g=1+trial%2,states=1<<g;
let A=X.map(x=>rand(states));let V=Array.from({length:states},()=>Array.from({length:F},()=>{if(!t){let out=1-2*rand(2);return X.map(()=>out)}let q=phase(),a=1-2*rand(2),d=1-2*rand(2);return q.map(v=>v?a:d)}));
for(let a=0;a<states;a++){let z=rand(F),w=(z+1+rand(F-1))%F;let c=X.reduce((s,x)=>s+C[z][x]*C[w][x]*V[a][z][x]*V[a][w][x],0);assert(Math.abs(c)/N<=Math.min(1,2**(2*t)*b)+1e-12,"gram")}
let total=0;for(let x of X)for(let z=0;z<F;z++)total+=C[z][x]*V[A[x]][z][x];assert(Math.abs(total)/(N*F)<=Math.sqrt(states*(1/F+(1-1/F)*Math.min(1,2**(2*t)*b)))+1e-12,"nonlinearCache");
}
}
}
return checks;
};
console.log(run());
