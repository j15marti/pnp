function main(random40) {
let seed=71924; function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
function assert(x,m){if(!x)throw Error(m);}
function basisAdd(B,x){for(let i=B.length-1;i>=0;i--){if(!((x>>>i)&1))continue;if(B[i])x^=B[i];else{B[i]=x;return true;}}return false;}
function reverse(cols,d){let B=Array(d).fill(0),keep=[];for(let i=cols.length-1;i>=0;i--)if(basisAdd(B,cols[i]))keep.unshift(i);return keep;}
function qeval(cols,Q,F,s,i=0){if(i===cols.length)return F[s];let a=qeval(cols,Q,F,s,i+1),b=qeval(cols,Q,F,s^cols[i],i+1);return Q[i]?a&b:a|b;}
function span(cols){let S=new Set([0]);for(const c of cols)for(const x of [...S])S.add(x^c);return S;}
let comparisons=0,pointwise=0,removed=0,rankChecks=0;
function trial(cols,Q,F,d,b){let K=reverse(cols,d),C=K.map(i=>cols[i]),P=K.map(i=>Q[i]);let S=span(cols);assert(S.size===2**K.length,"rank");rankChecks++;removed+=cols.length-K.length;
let map=new Map([...S].map(x=>[x^b,F[x^b]]));for(let y=0;y<2**cols.length;y++){let s=b;for(let i=0;i<cols.length;i++)if((y>>>i)&1)s^=cols[i];assert(map.get(s)===F[s],"lookup");pointwise++;}
for(let s=0;s<2**d;s++){assert(qeval(cols,Q,F,s)===qeval(C,P,F,s),"reverse quotient");comparisons++;}
}
for(let f=0;f<16;f++)for(let c0=0;c0<4;c0++)for(let c1=0;c1<4;c1++)for(let q=0;q<4;q++)trial([c0,c1],[q&1,q>>1],Array.from({length:4},(_,i)=>(f>>i)&1),2,0);
for(let t=0;t<1500;t++){let d=1+rng(6),m=1+rng(8);trial(Array.from({length:m},()=>rng(2**d)),Array.from({length:m},()=>rng(2)),Array.from({length:2**d},()=>rng(2)),d,rng(2**d));}
assert(qeval([1,1],[0,1],[0,1],0)===0&&qeval([1],[0],[0,1],0)===1,"bad forward E/A");
assert(qeval([1,1],[1,0],[0,1],0)===1&&qeval([1],[1],[0,1],0)===0,"bad forward A/E");
let flipChecks=0;for(let d=1;d<=10;d++){let S=2**d;for(let j=0;j<S;j++){let F=Array(S).fill(0);F[j]=1;assert(F.some(Boolean),"existential flip");F.fill(1);F[j]=0;assert(!F.every(Boolean),"universal flip");flipChecks+=2;}}
let prism=[];for(let n of [4,6,8,10,12]){let cnt=0;for(let x=0;x<2**n;x++){let ok=true;for(let i=0;i<n;i++){let a=(x>>((i+n-1)%n))&1,b=(x>>i)&1,c=(x>>((i+1)%n))&1;let table=[0,1,1,0,1,0,0,0];if(table[a+2*b+4*c]!==1){ok=false;break;}}if(ok)cnt++;}assert(cnt===(n%3===0?3:0),"prism");prism.push([n,cnt]);}
let h=2166136261;for(const c of random40.dimacs)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;assert(h.toString(16).padStart(8,"0")===random40.checksum_fnv1a32,"source hash");assert(random40.dimacs.length*8===random40.encoded_bits_ascii,"source length");
let clauses=random40.dimacs.trim().split("\n").filter(l=>l&&!l.startsWith("p")&&!l.startsWith("c")).map(l=>l.trim().split(/\s+/).map(Number).filter(Boolean));let calls=0;
function dpll(F){calls++;while(true){if(F.some(c=>c.length===0))return false;if(!F.length)return true;let u=F.find(c=>c.length===1);if(!u)break;let v=u[0];F=F.filter(c=>!c.includes(v)).map(c=>c.filter(x=>x!==-v));}let v=F[0][0];return dpll([...F,[v]])||dpll([...F,[-v]]);}
assert(!dpll(clauses),"random40 UNSAT");let tableChecks=0;
for(let t=0;t<256;t++){let x=Array(41).fill(0).map(()=>rng(2));for(let c of clauses){let index=0;for(let i=0;i<c.length;i++)index|=x[Math.abs(c[i])]<<i;let bad=0;for(let i=0;i<c.length;i++)if(c[i]<0)bad|=1<<i;assert((index!==bad)===c.some(l=>l>0?x[l]:!x[-l]),"clause affine lookup");tableChecks++;}}
return {comparisons,pointwise,rankChecks,removed,flipChecks,prism,random40:{bits:random40.encoded_bits_ascii,hash:random40.checksum_fnv1a32,clauses:clauses.length,calls,tableChecks}};
}

// Node.js: node check.js path/to/pinned/benchmarks.json
const corpus=JSON.parse(require("fs").readFileSync(process.argv[2],"utf8"));
console.log(JSON.stringify(main(corpus.instances.find(x=>x.id==="RANDOM-3CNF-40")),null,2));
