// Node.js exact finite enumeration; entropy arithmetic uses 1e-9 tolerance.
function checker(){
const H=a=>{const c=new Map();for(const x of a)c.set(x,(c.get(x)||0)+1);let h=0;for(const v of c.values()){let p=v/a.length;h-=p*Math.log2(p)}return h};
const hb=p=>p===0||p===1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p);
let tests={models:0,records:0,cuts:0,entropy:0,traceSupports:0,positiveRamp:0};
const check=(v,msg)=>{if(!v)throw Error(msg)};
function audit(n,a,b,pol,valid,p,guess){
 const by=[[],[]], size=1<<n;
 for(let u=0;u<2;u++) for(let c=0;c<size;c++){
  let adv=c&((1<<a)-1), known=adv, seen=(1<<a)-1, path=[],lens=[0], t=0;
  while(t<Math.ceil((n-a)/b)){
   if(t>0&&pol===1&&((known+u)&1)===1)break;
   if(t>0&&pol===2&&((known^(known>>2)^u)&3)===0)break;
   // Adaptive order: choose low or high unseen index depending on known parity.
   let indices=[];for(let j=a;j<n;j++)if(!(seen&(1<<j)))indices.push(j);
   if((known+u)&1)indices.reverse();
   let reply=0; for(let i=0;i<Math.min(b,indices.length);i++){let j=indices[i],v=(c>>j)&1;reply|=v<<i;seen|=1<<j;known|=v<<j}
   path.push(reply);t++;lens.push(t*b);
  }
  let fill=guess(known,seen,u,n),w=valid.output(fill),ok=valid.test(c,w);
  by[u].push({c,adv,t,w,ok,lens,path});tests.records++;
 }
 const all=by.flat(),avg=(arr,f)=>arr.reduce((s,x)=>s+f(x),0)/arr.length;
 let beta=avg(all,x=>+x.ok), d=beta*Math.log2(1/p)-hb(beta);
 let I=avg(by,x=>H(x.map(y=>y.w))),ht=avg(by,x=>H(x.map(y=>y.t)));
 let et=avg(all,x=>x.t), cm=avg(all,x=>x.lens.reduce((s,v)=>s+v,0)),L=Math.max(0,d-a-ht);
 check(I+1e-9>=d,"KL");check(a+b*et+1e-9>=I,"transcript entropy");tests.entropy+=2;
 let ramp=0,cap=Math.max(...all.map(x=>x.t));for(let j=0;j<=cap+2;j++){
  let mem=avg(all,x=>j<=x.t?x.lens[x.t-j]:0);
  check(a+ht+mem+b*j+1e-9>=I,"reverse cut");
  check(mem+1e-9>=Math.max(0,L-b*j),"ramp");ramp+=Math.max(0,L-b*j);tests.cuts+=2;
 }
 check(cm+1e-9>=ramp&&cm+1e-9>=L*L/(2*b),"CM");if(L>0)tests.positiveRamp++;
 tests.models++;
}
let exact={output:x=>x,test:(c,w)=>c===w};
for(let n=3;n<=10;n++)for(let a=0;a<=Math.min(n-1,3);a++)for(let b=1;b<=3;b++)for(let pol=0;pol<3;pol++)audit(n,a,b,pol,exact,2**(-n),(k,s,u,n)=>k|((u?((1<<n)-1):0)&~s));
// Actual GF(8) trace suffix x*c1+x^2*c2+x^3*c3; all 4-point supports.
function mul(a,b){let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&8)a^=11}return z}
function tr(a){let s=a^mul(a,a)^mul(mul(a,a),mul(a,a));check(s===0||s===1,"trace");return s}
let masks=[];for(let c=0;c<512;c++){let mask=0;for(let x=0;x<8;x++){let z=mul(c&7,x)^mul((c>>3)&7,mul(x,x))^mul((c>>6)&7,mul(mul(x,x),x));mask|=tr(z)<<x}masks.push(mask)}
const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
let supports=[];let max=0;
for(let s=0;s<256;s++)if(pop(s)===4){supports.push(s);let count=masks.filter(x=>(x&s)===0||(x&s)===s).length;check(count<=512/4,"suffix cover");max=Math.max(max,count);tests.traceSupports++}
let valid={output:c=>supports.find(s=>(masks[c]&s)===0||(masks[c]&s)===s),test:(c,s)=>(masks[c]&s)===0||(masks[c]&s)===s};
for(let a=0;a<=2;a++)for(let b=1;b<=3;b++)for(let pol=0;pol<3;pol++)audit(9,a,b,pol,valid,max/512,(k,s,u,n)=>k|((u?511:0)&~s));
return {...tests,maxTraceWitnessFraction:max/512,discrepancies:0};
}
console.log(JSON.stringify(checker(), null, 2));
