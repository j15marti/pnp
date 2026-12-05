const check = function(){
let checks={syndromeMomentEqualities:0,syndromeFibers:0,randomBankFamilies:0,isolatedTargets:0,failedBankAttempts:0};
let seed=0x9e3779b9;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
function assert(ok,msg){if(!ok)throw Error(msg)}
function par(x){x^=x>>>16;x^=x>>>8;x^=x>>>4;return (0x6996>>>(x&15))&1}
function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&8)a^=11}return c}
function matrix(a){let r=0;for(let j=0;j<3;j++){let v=mul(a,1<<j);for(let i=0;i<3;i++)r|=((v>>i)&1)<<(3*i+j)}return r}
function outer(a,b){let r=0;for(let i=0;i<3;i++)if(a&(1<<i))r|=b<<(3*i);return r}
const code=[1,2,4].map(matrix);function y(z){return code.reduce((v,m,i)=>v|(par(z&m)<<i),0)}
for(let iter=0;iter<200;iter++){let N=3+rnd(8),rows=Array.from({length:N},()=>outer(1+rnd(7),1+rnd(7)));if(iter<32){N=9;rows=Array.from({length:9},(_,i)=>1<<i)}let bits=Array.from({length:N},()=>rnd(2)),mom=Array.from({length:8},()=>[0,0,0]),fiber=Array(8).fill(0);for(let z=0;z<512;z++){let s=y(z),l=rows.reduce((v,r,i)=>v+(par(r&z)^bits[i]),0);if(l===0)fiber[s]++;for(let j=0;j<=2;j++)mom[s][j]+=l**j}for(let s=1;s<8;s++)for(let j=0;j<3;j++){assert(mom[s][j]===mom[0][j],"coset moments");checks.syndromeMomentEqualities++}let J=fiber.filter(x=>x>0).length;if(J<8){let mass=fiber.reduce((a,b)=>a+b,0)/512;assert(mass<=J/8*((N-1)/(N+1))**2+1e-12,"syndrome density");checks.syndromeFibers++}}
function hash(t,d,l,z){let o=0;for(let i=0;i<l;i++){let v=0;for(let j=0;j<d;j++)v^=((z>>j)&1)&((t>>(i-j+d-1))&1);o|=v<<i}return o}
for(let iter=0;iter<100;iter++){let d=6,s=3,l=4,J=d+s+3,sets=Array.from({length:1<<s},()=>{let a=new Set;while(a.size<8)a.add(rnd(1<<d));return [...a]});let bank;for(let k=0;k<100;k++){bank=Array.from({length:J},()=>rnd(1<<(d+l-1)));if(sets.every(A=>A.every(z=>bank.some(t=>A.every(v=>v===z||hash(t,d,l,z)!==hash(t,d,l,v))))))break;checks.failedBankAttempts++;bank=null}assert(bank!==null,"bank exists");checks.randomBankFamilies++;checks.isolatedTargets+=sets.length*sets[0].length}
return checks
};
console.log(JSON.stringify(check(),null,2));
