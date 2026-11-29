/* T1-29 finite differential checker. Node.js, no dependencies. */
function run(){
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
 function D(n,q){let r=1,c=1;for(let j=1;j<=q;j++){c=c*(n-j+1)/j;r+=c}return r}
 function prefix(x,y,n,seed){
   const routes=[],cache=[];let a=0,bad=false;const x0=x&1;
   for(let i=0;i<n;i++){
     let k=(seed*17+i*11+x0*(i+3)+(seed>>2)*i)%6;
     routes.push(k);
     if(k===0){a|=1<<i;bad ||= ((x^y)>>i&1)!==0}
     if(k===1)cache.push((x>>i)&1);
     if(k===2){a|=1<<i;cache.push((y>>i)&1)}
     if(k===4){a|=1<<i;void((y>>i)&1)}
     if(k===3)void((x>>i)&1);
   }
   return {state:JSON.stringify([routes,cache,bad]),a};
 }
 function suffix(state,x,y,n){
   const [routes,cache,bad]=JSON.parse(state);let j=0,b=0,ok=!bad;
   for(let i=0;i<n;i++){
     let k=routes[i],u=(x>>i)&1,v=(y>>i)&1;
     if(k===0)continue;
     if(k===1)u=cache[j++];else b|=1<<i;
     if(k===2)v=cache[j++];
     ok=ok&&(u===v);
   }
   return {ok,b};
 }
 function groupChecks(diag,n){
   let map=new Map(),products=0,depthCases=0;
   for(const z of diag){if(!map.has(z.state))map.set(z.state,[]);map.get(z.state).push(z)}
   for(const f of map.values()){
     for(const r of f)for(const c of f){
       const C=((r.x^c.x)&c.a)===0,B=((r.x^c.x)&r.b)===0;
       assert((C&&B)===(r.x===c.x),"cross identity");products++;
     }
     for(let p=0;p<=n;p++)for(let q=0;q<=n;q++){
       let count=f.filter(z=>pc(z.a)<=p&&pc(z.b)<=q).length;
       assert(count<=D(n,p)*D(n,q),"rank cap");depthCases++;
     }
   }
   return [products,depthCases,map.size];
 }
 let checks=0,products=0,depthCases=0,algos=0,fibers=0;
 for(let n=1;n<=8;n++)for(let seed=0;seed<12;seed++){
   const diag=[];let lim=1<<n;
   for(let x=0;x<lim;x++){
     let p=prefix(x,x,n,seed),s=suffix(p.state,x,x,n);diag.push({x,state:p.state,a:p.a,b:s.b});
     for(let y=0;y<lim;y++){
       const p=prefix(x,y,n,seed),s=suffix(p.state,x,y,n);
       assert(s.ok===(x===y),"static decision");checks++;
     }
   }
   let [a,b,c]=groupChecks(diag,n);products+=a;depthCases+=b;fibers+=c;algos++;
 }
 function syndrome(x,n){let a=0;for(let i=0;i<n;i++)if((x>>i)&1)a^=i+1;return a}
 function center(x,n){let s=syndrome(x,n);return s?x^(1<<(s-1)):x}
 function decode(c,x,y,n){let diff=c^y; if(pc(diff)>1)return {ok:false,b:0};let b=diff||((1<<n)-1);return {ok:((x^y)&b)===0,b}}
 let ham=[];
 for(const n of [3,7,15]){
   let lim=1<<n,diag=[],total=0,cross=0,centers=new Set(),worst=0;
   for(let x=0;x<lim;x++){
     let c=center(x,n),d=decode(c,x,x,n);assert(d.ok,"diagonal");centers.add(c);
     total+=pc(d.b);worst=Math.max(worst,pc(d.b));diag.push({x,state:String(c),a:0,b:d.b});
     for(let y=0;y<lim;y+=(n===15?509:1)){assert(decode(c,x,y,n).ok===(x===y),"Hamming decoder");cross++}
   }
   assert(centers.size===2**(n-Math.log2(n+1)),"center count");
   assert(total===centers.size*2*n,"expected reads");
   let [a,b,c]=groupChecks(diag,n);products+=a;depthCases+=b;fibers+=c;
   ham.push({n,cacheBits:n-Math.log2(n+1),centers:centers.size,averageReads:total/lim,worstReads:worst,crossChecks:cross});
 }
 let singletonFibers=0,teachingCases=0;
 for(let n=1;n<=3;n++){
   let lim=1<<n;
   for(let fm=1;fm<(1<<lim);fm++){
     let f=Array.from({length:lim},(_,i)=>i).filter(i=>(fm>>i)&1),td=[];
     for(let x of f){
       let min=n;
       for(let j=0;j<lim;j++)if(pc(j)<min&&f.every(y=>y===x||((x^y)&j)!==0))min=pc(j);
       td.push(min);
     }
     for(let q=0;q<=n;q++){assert(td.filter(d=>d<=q).length<=D(n,q),"teaching count");teachingCases++}
     singletonFibers++;
   }
 }
 let pairs=[];
 for(let n of [4,8,16,32,64,128,256,512]){
   const x=Array.from({length:n},(_,i)=>(i*13+Math.floor(i/7))%2);
   for(let flip of [false,true]){
     let y=x.slice();if(flip)y[n-1]^=1;
     const assignment=Array(n).fill(null);let ok=true,reads=0;
     for(let block of [x,y])for(let i=0;i<n;i++){let v=block[i];reads++;if(assignment[i]!==null&&assignment[i]!==v)ok=false;assignment[i]=v}
     assert(ok===!flip,"unit CNF");
     if(ok)assert(x.every((v,i)=>v===assignment[i])&&y.every((v,i)=>v===assignment[i]),"witness");
     const N=2*Math.floor(Math.log2(n))+1+2*n*(Math.ceil(Math.log2(n+1))+1);
     pairs.push({n,N,SAT:ok,signReads:reads});
   }
 }
 return {algos,checks,products,depthCases,fibers,singletonFibers,teachingCases,ham,pairs};
}
console.log(JSON.stringify(run(),null,2));
