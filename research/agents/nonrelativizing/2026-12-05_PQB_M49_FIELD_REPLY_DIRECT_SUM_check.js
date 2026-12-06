function checker(){
let state=947123;const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
const irr=[0,3,7,11,19,37,67];
function mul(a,b,d){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&(1<<d))a^=irr[d]}return r}
function rank(cols){const basis=new Map();for(let x of cols){while(x){let p=x.toString(2).length-1;if(basis.has(p))x^=basis.get(p);else{basis.set(p,x);break}}}return basis.size}
function col(mask,bank){let out=0n,offset=0n;for(const {d,p} of bank){let v=1;for(let i=0;i<p.length;i++)if(mask>>i&1)v=mul(v,p[i],d);out|=BigInt(v)<<offset;offset+=BigInt(d)}return out}
function test(m,l,bank){let all=[],nuis=[];for(let j=0;j<1<<(m+l);j++){let c=col(j,bank);all.push(c);if((j&((1<<m)-1))!==((1<<m)-1))nuis.push(c)}let t=rank(all),r=t-rank(nuis),w=bank.reduce((a,b)=>a+b.d,0);if((m+1)*r>t||t>w)throw Error("rank bound");return r}
let mixed=0,exact=0,scalar=0,upper=0;
for(let m=1;m<=4;m++)for(let l=0;l<=3;l++)for(let z=0;z<300;z++){let bank=Array.from({length:1+rnd(8)},()=>{let d=1+rnd(5);return {d,p:Array.from({length:m+l},()=>rnd(1<<d))}});test(m,l,bank);mixed++}
for(let m=1;m<=4;m++){let d=m+1;let lim=1<<d;for(let z=0;z<lim**m&&z<20000;z++){let a=z,p=[];for(let i=0;i<m;i++){p.push(a%lim);a=Math.floor(a/lim)}test(m,0,[{d,p}]);scalar++}
for(let l=0;l<=3;l++){let bank=Array.from({length:1<<l},(_,j)=>({d,p:[...Array(m).fill(2),...Array.from({length:l},(_,i)=>j>>i&1)]}));if(test(m,l,bank)!==1<<l)throw Error("upper bound");upper++;
for(let j=0;j<1<<(m+l);j++){let bit=(j&((1<<m)-1))===((1<<m)-1)?1:0;for(let z=0;z<1<<l;z++){let v=1;for(let i=0;i<m+l;i++)if(j>>i&1)v=mul(v,bank[z].p[i],d);let exp=bit&&(((j>>m)&z)===(j>>m))?1:0;if((v>>m&1)!==exp)throw Error("coefficient");exact++}}
}}
if((mul(2,2,3)^2)===0)throw Error("noncanonical control");
return {mixed,scalar,upper,exact,noncanonical:1,failures:0}
}
console.log(JSON.stringify(checker()));
