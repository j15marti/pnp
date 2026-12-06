const run = function(){
let seed=123456789, checks={phase:0,tree:0,gram:0,cache:0,game:0,derivative:0};
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function mul(a,b,m){const mod={1:3,2:7,3:11,4:19,5:37}[m];let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&(1<<m))a^=mod}return r}
function pc(n){let r=0;while(n){n&=n-1;r++}return r}
function ok(a,k){if(!a)throw Error(k);checks[k]++}
function biasBound(m,k,cy){let a=2**(-m);let v=cy?Math.sqrt(a):a;for(let j=3;j<=k;j++)v=Math.sqrt(a+(1-a)*v);return v}
for(const [m,k] of [[1,2],[1,3],[1,4],[2,2],[2,3],[2,4],[3,2],[3,3],[4,2],[5,2]]){
const N=1<<(m*k),F=1<<m,mask=F-1, all=Array.from({length:N},(_,x)=>x);
const prod=all.map(x=>{let r=1;for(let j=0;j<k;j++)r=mul(r,(x>>(m*j))&mask,m);return r});
const chars=Array.from({length:F},(_,z)=>prod.map(a=>1-2*(mul(a,z,m)&1)));
const monos=all.filter(x=>pc(x)<k);
function polynomial(){let a=Array.from({length:Math.min(10,monos.length)},()=>monos[rand(monos.length)]);return x=>a.reduce((r,b)=>r^Number((x&b)===b),0)}
function cylinder(){let j=rand(k), table=Array.from({length:N/F},()=>rand(127)&1),low=(1<<(m*j))-1;return x=>table[(x&low)|((x>>(m*(j+1)))<<(m*j))]}
for(const cy of [false,true]){
const gen=cy?cylinder:polynomial, b=biasBound(m,k,cy);
for(let rep=0;rep<30;rep++){
let a=gen(), c=gen(), z=1+rand(F-1), corr=0;for(let x of all)corr+=chars[z][x]*(1-2*(a(x)^c(x)));ok(Math.abs(corr)/N<=b+1e-12,"phase");
let t=rand(3), g=rand(3);
function tree(){const q=Array.from({length:(1<<t)-1},gen);const outs=Array.from({length:1<<t},()=>1-2*(rand(127)&1));return all.map(x=>{let j=0;for(let d=0;d<t;d++)j=2*j+1+q[j](x);return outs[j-((1<<t)-1)]})}
const V=Array.from({length:1<<g},()=>Array.from({length:F},()=>tree()));
for(let a=0;a<(1<<g);a++){
let z=rand(F),w=(z+1+rand(F-1))%F,corr=0;
for(let x of all)corr+=chars[z][x]*chars[w][x]*V[a][z][x]*V[a][w][x];
ok(Math.abs(corr)/N<=Math.min(1,2**(2*t)*b)+1e-12,"gram");
let s=0;for(let x of all)s+=chars[1][x]*V[a][1][x];ok(Math.abs(s)/N<=Math.min(1,2**t*b)+1e-12,"tree")
}
const cache=all.map(x=>rand(1<<g));let s=0;for(let x of all)for(let z=0;z<F;z++)s+=chars[z][x]*V[cache[x]][z][x];
ok(Math.abs(s)/(N*F)<=Math.sqrt(2**g*(1/F+(1-1/F)*Math.min(1,2**(2*t)*b)))+1e-12,"cache")
}
}
for(let x of all)for(let i=0;i<F;i++){
let truth=chars[i][x]===-1;let R=(a,b)=>b!==Number(chars[a][x]===-1)||(a===i&&b===1);
let yes=Array.from({length:F},(_,a)=>R(a,0)&&R(a,1)).some(Boolean);ok(yes===truth,"game");
if(!yes)for(let a=0;a<F;a++)ok(!R(a,Number(chars[a][x]===-1)),"game")
}
for(let rep=0;rep<10;rep++){
let q=polynomial(), inds=Array.from({length:k},(_,i)=>i);let x=rand(N),d=0;for(let u=0;u<(1<<k);u++){let y=x;for(let j=0;j<k;j++)if((u>>j)&1)y^=1<<inds[j];d^=q(y)}ok(d===0,"derivative")
}
}
return checks;
};
console.log(run());
