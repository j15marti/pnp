function check(){
let count=0;function ok(x){count++;if(!x)throw Error("assertion "+count)}
const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
let weightChecks=0,flatChecks=0,fiberChecks=0;
for(let n=1;n<=7;n++){
 for(let m=0;m<3**n;m++){
  let a=[],z=m;for(let j=0;j<n;j++){a.push(z%3-1);z=Math.floor(z/3)}
  let f=[0,0,0];for(const v of a)f[v+1]++;
  let c=f.indexOf(Math.max(...f))-1;
  for(let x=0;x<2**n;x++){
   let sum=0,known=0,ones=0,q=0;
   for(let j=0;j<n;j++){let b=x>>j&1;sum+=a[j]*b;if(a[j]!==c){known+=a[j]*b;ones+=b;q++}}
   ok(known+c*(pop(x)-ones)===sum&&q<=n-Math.ceil(n/3));weightChecks++;
  }
 }
}
let xs=Array.from({length:16},(_,i)=>i),cs=Array.from({length:4},(_,j)=>xs.reduce((v,x)=>v|((x>>j&1)<<x),0));
let valid=Array.from({length:65535},(_,i)=>i+1);
for(let m=0;m<81;m++){
 let a=[],z=m;for(let j=0;j<4;j++){a.push(z%3-1);z=Math.floor(z/3)}
 let vals=new Map();for(let x of xs){let v=a.reduce((t,c,j)=>t+c*(x>>j&1),0);vals.set(v,(vals.get(v)||0)|(1<<x))}
 let vm=[...vals.values()],memo=new Map();
 function go(f,q){let key=f*3+q;if(memo.has(key))return memo.get(key);let v=vm.filter(b=>b&f).length<=1||q>0&&cs.some(c=>(f&c)&&(f&~c)&&go(f&c,q-1)&&go(f&~c,q-1));memo.set(key,v);return v}
 valid=valid.filter(f=>{fiberChecks++;return go(f,2)});
}
ok(Math.max(...valid.map(pop))===6);
let seed=1234567;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
for(let n=2;n<=8;n++)for(let t=0;t<100;t++){
 let g=rnd(5),s=rnd(n+1),q=rnd(n+1),gates=[];
 for(let i=0;i<g;i++)gates.push([rnd(2**(n+i+1)),rnd(2**(n+i+1))]);
 let outs=Array.from({length:s},()=>rnd(2**(n+g+1)));
 function evalx(x){let v=(x<<1)|1,op=[];for(let [a,b] of gates){let u=pop(v&a)%2,w=pop(v&b)%2;op.push(u);v|=(u&w)<<(1+n+op.length-1)}return {op,packet:outs.reduce((p,a,i)=>p|((pop(v&a)%2)<<i),0)}}
 let x0=rnd(2**n),base=evalx(x0),mask=0;for(let i=0;i<q;i++)mask|=1<<rnd(n);
 let flat=[];for(let x=0;x<2**n;x++){let e=evalx(x);if(e.packet===base.packet&&e.op.every((v,i)=>v===base.op[i])&&((x^x0)&mask)===0)flat.push(x^x0)}
 ok(flat.length>=2**Math.max(0,n-g-s-pop(mask)));flatChecks++;
 let set=new Set(flat);for(let a of flat)for(let b of flat){ok(set.has(a^b));flatChecks++}
}
return {assertions:count,weightChecks,flatChecks,fiberCandidateChecks:fiberChecks,maxFiber4q2:6,validFiberCounts:valid.reduce((r,f)=>(r[pop(f)]=(r[pop(f)]||0)+1,r),{})}
}
console.log(JSON.stringify(check(),null,2));
