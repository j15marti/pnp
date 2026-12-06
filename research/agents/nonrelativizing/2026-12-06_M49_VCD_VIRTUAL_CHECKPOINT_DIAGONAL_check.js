// Finite controls, not formal proof or physical resource measurement.
function runChecks(){
let seed=0x49a5cd, checks={minima:0,checkpoint:0,event:0,virtual:0,timeout:0,profile:0};
function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
function test(kind,ok){if(!ok)throw Error(kind);checks[kind]++}
function step(s,x){let r=s.r,p=s.p,m=new Map(s.m);let a=(r+p+x[p%x.length])%16;let v=((m.get(a)||0)+r+x[(a+p)%x.length]+1)%8;if(v)m.set(a,v);else m.delete(a);return {r:(r+v+1)%16,p:p+1,m}}
function value(s,a){return a===16?s.r:a===17?s.p:s.m.get(a)||0}
for(let run=0;run<90;run++){
let x=Array.from({length:5+rng(12)},()=>rng(8)), t=5+rng(80),T=t+30, trace=[{r:0,p:0,m:new Map()}];for(let i=0;i<t;i++)trace.push(step(trace[i],x));
let C=trace.reduce((v,s)=>v+1+s.m.size,0);
for(let h=1;h<=Math.min(20,t+2);h++){
let indices=[0],sum=0;for(let j=1;j+h-1<=t;j+=h){let best=j;for(let i=j;i<j+h;i++)if(trace[i].m.size<trace[best].m.size)best=i;indices.push(best);sum+=1+trace[best].m.size}
test("minima",sum*h<=C);
for(let i=0;i<=T;i++){
let target=Math.min(i,t),base=indices.filter(j=>j<=target).at(-1);
test("minima",target-base<=2*h-1);
let s=trace[base];for(let j=base;j<target;j++)s=step(s,x);
for(let a=0;a<18;a++)test("checkpoint",value(s,a)===value(trace[target],a));
}}
let events=Array.from({length:18},()=>[]);for(let i=1;i<=t;i++)for(let a=0;a<18;a++)if(value(trace[i],a)!==value(trace[i-1],a))events[a].push([i,value(trace[i],a)]);
for(let i=0;i<=T;i++)for(let a=0;a<18;a++){let list=events[a],lo=0,hi=list.length;while(lo<hi){let m=(lo+hi)>>1;if(list[m][0]<=i)lo=m+1;else hi=m;}test("event",(lo?list[lo-1][1]:value(trace[0],a))===value(trace[Math.min(i,t)],a))}
}
for(let n=2;n<100;n++){let B=n*n,T=BigInt(n)**9n;test("timeout",T>=BigInt(B)**4n);
let e="101100",x="101"+("0".repeat(n)),tb=T.toString(2);
let lenHeader=z=>{let b=z.toString(2);return "1".repeat(b.length)+"0"+b};
let parts=[lenHeader(e.length),e,lenHeader(x.length),x,lenHeader(tb.length),tb,lenHeader(B),"1".repeat(B)];
let enc=parts.join("");let virtual=i=>{for(let p of parts){if(i<p.length)return p[i];i-=p.length;}return null};for(let j=0;j<enc.length;j++)test("virtual",virtual(j)===enc[j]);}
for(let r=0;r<500;r++){let s=Array.from({length:1+rng(150)},()=>1+rng(10000));let C=s.reduce((a,b)=>a+b,0);for(let h=1;h<=s.length;h++){let a=0;for(let j=0;j+h<=s.length;j+=h)a+=Math.min(...s.slice(j,j+h));test("profile",h*a<=C);}}
return checks;
}
console.log(runChecks());
