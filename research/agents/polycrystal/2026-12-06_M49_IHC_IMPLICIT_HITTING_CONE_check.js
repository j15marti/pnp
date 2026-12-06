function check(){
let cases=0,sets=0,roots=0,labels=0,paths=0;
const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
for(let n=1;n<=3;n++)for(let m=0;m<=2;m++){
if(n+m>4)continue;
const rows=1<<(n+m), N=2*n+m+1, lim=1<<N;
for(let F=0;F<(1<<rows);F++){
const good=(x,y)=>(F>>(x+(y<<n)))&1;
const base=[];for(let i=0;i<n;i++)base.push(3<<(2*i));
for(let x=0;x<(1<<n);x++)for(let y=0;y<(1<<m);y++)if(!good(x,y)){
let v=(1<<(2*n+m))|(y<<(2*n));for(let i=0;i<n;i++)v|=1<<(2*i+1-((x>>i)&1));base.push(v);}
let truth=false;for(let x=0;x<(1<<n);x++){let ok=true;for(let y=0;y<(1<<m);y++)ok&&=!!good(x,y);truth||=ok;}
let tau=N+1;
for(let s=0;s<lim;s++){let hits=base.every(e=>!!(s&e));if(hits)tau=Math.min(tau,pc(s));sets++;}
if(tau!==n+(truth?0:1))throw Error("gap");
for(let x=0;x<(1<<n);x++){
let s=0;for(let i=0;i<n;i++)s|=1<<(2*i+((x>>i)&1));
let miss=base.filter(e=>!(s&e));if(miss.length!==Array.from({length:1<<m},(_,y)=>y).filter(y=>!good(x,y)).length)throw Error("missed count");
for(let e of miss){if(good(x,(e>> (2*n))&((1<<m)-1)))throw Error("bad witness");paths++;}
}
cases++;
// Test source lift only on small representative fixtures.
if(F<32&&n<=2){for(let t=0;t<4;t++){
let E=base.slice(), neg=[0];let off=N;
for(let j=0;j<2;j++){E.push(1<<(off+2*j+((t>>j)&1)));neg.push(1<<(off+2*j+1-((t>>j)&1)));}
let min=N+5;
for(let s=0;s<(1<<(N+4));s++){if(!E.every(e=>s&e))continue;min=Math.min(min,pc(s));if(pc(s)===tau+2){if(neg.some(v=>s&v))throw Error("minimum footprint extra");for(let j=0;j<2;j++){let bit=(s>>(off+2*j+1))&1;if(bit!==((t>>j)&1))throw Error("decode");labels++;}}}
if(min!==tau+2)throw Error("lift gap");
roots++;
}}
}}
return {cases,sets,roots,labels,paths};
}
console.log(JSON.stringify(check()));
