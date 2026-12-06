'use strict';
const result = (function checker(){
 const assert=(x,msg="assertion")=>{if(!x)throw Error(msg)};
 const parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p};
 const bit=(x,j)=>Number((x>>BigInt(j))&1n);
 const hi=x=>x.toString(2).length-1;
 function basis(cols){
   let b=new Map();
   for(let j=0;j<cols.length;j++){
     let x=cols[j],a=1n<<BigInt(j);
     while(x){let k=hi(x);if(!b.has(k)){b.set(k,[x,a]);break}
       let [y,c]=b.get(k);x^=y;a^=c}
   }
   const keys=[...b.keys()].sort((a,b)=>b-a);
   const reduce=x=>{let a=0n;for(let k of keys)if(bit(x,k)){let [y,c]=b.get(k);x^=y;a^=c}return [x,a]};
   return {rank:b.size,reduce};
 }
 function insert(h,x){
   if(h.points.length===0){h.points.push(x);return}
   let d=x^h.points[0];
   while(d){let k=hi(d);if(!h.b.has(k)){h.b.set(k,d);h.points.push(x);return}d^=h.b.get(k)}
 }
 function hull(){return {points:[],b:new Map()}}
 function odd(x,m){let a=0n;for(let j=0;j<m;j++){let v=(x>>BigInt(3*j))&7n;v|=BigInt(1^parity(v))<<3n;a|=v<<BigInt(4*j)}return a}
 function evaluate(rows,coef,c,G,K,x){
   let z=0n,t=0n;
   let value=j=>parity(rows[j]&x)^parity(coef[j]&z)^bit(c,j);
   for(let g=0;g<G;g++)if(value(2*g)&value(2*g+1))z|=1n<<BigInt(g);
   for(let j=0;j<K;j++)if(value(2*G+j))t|=1n<<BigInt(j);
   return t;
 }
 function analyze(rows,coef,c,m,G,K){
   let n=3*m,L=2*G+K;
   let cols=Array.from({length:n},(_,i)=>rows.reduce((v,r,j)=>v|(BigInt(bit(r,i))<<BigInt(j)),0n));
   let A=basis(cols);
   if(A.rank<n)return {deficient:true};
   let syn=x=>A.reduce(x)[0], left=x=>A.reduce(x)[1];
   let table=new Map([[0n, {points:[0n],b:new Map()}]]);
   for(let i=0;i<G;i++){
     let ci=coef.reduce((v,r,j)=>v|(BigInt(bit(r,i))<<BigInt(j)),0n);
     let next=new Map();
     for(let [s,h] of table)for(let u=0;u<2;u++)for(let v=0;v<2;v++){
       let f=(BigInt(u)<<BigInt(2*i))^(BigInt(v)<<BigInt(2*i+1))^((u&v)?ci:0n);
       let ns=s^syn(f);if(!next.has(ns))next.set(ns,hull());
       let h2=next.get(ns);for(let r of h.points)insert(h2,r^f);
     }
     table=next;
   }
   let bad=null, feasibleClasses=0;
   for(let [s,h] of table){
     let s0=s^syn(c);
     let tcols=Array.from({length:K},(_,j)=>syn(1n<<BigInt(2*G+j)));
     let tbase=basis(tcols).reduce(s0);
     if(tbase[0])continue;
     feasibleClasses++;
     let rep=h.points[0], d0=odd(left(rep^c),m);
     let varies=0n;for(let r of h.points) varies|=odd(left(r^c),m)^d0;
     for(let j=0;j<m;j++){
       let fixed=[];for(let k=0;k<4;k++)if(!bit(varies,4*j+k))fixed.push(4*j+k);
       // Pack the syndrome constraints above the at-most-four fixed-zero constraints.
       let ttarget=s0<<BigInt(fixed.length);
       for(let k=0;k<fixed.length;k++)if(bit(d0,fixed[k]))ttarget|=1n<<BigInt(k);
       let cc=tcols.map((q,l)=>{
         let d=odd(left((1n<<BigInt(2*G+l))^rep^c),m)^d0;
         let a=q<<BigInt(fixed.length);for(let k=0;k<fixed.length;k++)if(bit(d,fixed[k]))a|=1n<<BigInt(k);
         return a;
       });
       let [rem,t]=basis(cc).reduce(ttarget);
       if(!rem){
         let witnesses=[];
         for(let k=0;k<4;k++){
           let r=h.points.find(r=>!bit(odd(left((t<<BigInt(2*G))^r^c),m),4*j+k));
           assert(r!==undefined,"missing witness");
           witnesses.push(left((t<<BigInt(2*G))^r^c));
         }
         bad={j,t,witnesses};
         break;
       }
     }
     if(bad)break;
   }
   return {deficient:false,bad,table,syn,left,feasibleClasses};
 }
 let seed=497301;
 function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 let cases=0,full=0,def=0,semantic=0,invalid=0,good=0,fibers=0,points=0,witnesses=0,uniform=0,satControls=0;
 function test(rows,coef,c,m,G,K){
   cases++;let n=3*m,N=1<<n;
   let res=analyze(rows,coef,c,m,G,K);
   let br=new Map();
   for(let i=0;i<N;i++){
     let x=BigInt(i),t=evaluate(rows,coef,c,G,K,x);
     if(!br.has(t))br.set(t,[]);
     br.get(t).push(x);
   }
   let bad=false,correct=0;
   for(let [t,xs] of br){
     let common=(1n<<BigInt(4*m))-1n;
     for(let x of xs)common&=odd(x,m);
     let isBad=false;
     for(let j=0;j<m;j++)if(!((common>>BigInt(4*j))&15n))isBad=true;
     bad||=isBad;
     // Exact best decoder by enumerating all 4^m output vectors.
     let max=0;for(let o=0;o<(1<<(2*m));o++){
       let cnt=0;for(let x of xs){let d=odd(x,m);let ok=true;for(let j=0;j<m;j++)if(!bit(d,4*j+((o>>(2*j))&3))){ok=false;break}if(ok)cnt++}
       max=Math.max(max,cnt);
     }correct+=max;
     if(!res.deficient){
       let s=res.syn(c)^res.syn(t<<BigInt(2*G)),h=res.table.get(s);
       assert(h,"missing class");
       let actual=hull();for(let x of xs)insert(actual,x);
       let sample=hull();for(let r of h.points){
         let y=res.left((t<<BigInt(2*G))^r^c);
         assert(evaluate(rows,coef,c,G,K,y)===t,"invalid sample");
         assert(xs.includes(y),"sample not in fiber");
         insert(sample,y);points++;
       }
       assert(sample.b.size===actual.b.size,"wrong affine span rank");
       fibers++;
     }
   }
   if(res.deficient){def++;assert(bad,"deficient exact escape")}
   else{
     full++;assert(Boolean(res.bad)===bad,"semantic mismatch");semantic++;
     if(res.bad){
       invalid++;let {j,t,witnesses:ws}=res.bad;
       for(let k=0;k<4;k++){assert(evaluate(rows,coef,c,G,K,ws[k])===t&&!bit(odd(ws[k],m),4*j+k),"bad obstruction");witnesses++}
     }else good++;
     let s=K+2*G-n, D=Math.max(0,n-K-s);
     let lower=Math.pow(2,-2*s-2)*Math.max(0,1-Math.pow(2,s)*Math.pow(.75,D));
     assert(1-correct/N+1e-10>=lower,"uniform slack inequality");uniform++;
     if(s===0){
       let outCols=Array.from({length:G},(_,i)=>coef.slice(2*G).reduce((v,r,j)=>v|(BigInt(bit(r,i))<<BigInt(j)),0n));
       let d=2*G+basis(outCols).rank;
       let stronger=.25*(1-Math.pow(.75,d));
       assert(1-correct/N+1e-10>=stronger,"independent factor inequality");
     }
   }
 }
 // Random complete formal encoders, including dependent and independent factors.
 for(let i=0;i<420;i++){
   let m=1+rand(3),n=3*m,G=rand(5),K=1+rand(n+2),L=K+2*G;
   let rows=Array.from({length:L},()=>BigInt(rand(1<<n)));
   let coef=Array.from({length:L},(_,j)=>BigInt(rand(1<<(j<2*G?Math.floor(j/2):G))));
   test(rows,coef,BigInt(rand(1<<L)),m,G,K);
 }
 // Force full factor rank and small slack; random triangular gate couplings.
 for(let i=0;i<210;i++){
   let m=1+rand(3),n=3*m,G=1+rand(3),K=Math.max(1,n-2*G+rand(3)),L=K+2*G;
   if(L<n)continue;
   let rows=Array.from({length:L},(_,j)=>j<n?1n<<BigInt(j):BigInt(rand(1<<n)));
   for(let j=L-1;j>0;j--){let k=rand(j+1);[rows[j],rows[k]]=[rows[k],rows[j]]}
   let coef=Array.from({length:L},(_,j)=>BigInt(rand(1<<(j<2*G?Math.floor(j/2):G))));
   test(rows,coef,BigInt(rand(1<<L)),m,G,K);
 }
 // Exact valid nonlinear local encoder and invalid identity-bit deletion controls.
 // Odd d1,d2,d3,d4 encoded via p=d1+d2, q=d3+p(d1+d3).
 test([3n,5n,3n,4n],[0n,0n,0n,1n],0n,1,1,2);
 // Exhaustively test the coNP hardness collision construction for all 8-bit truth tables.
 for(let mask=0;mask<256;mask++){
   let any=false;let seen=new Map();
   for(let x=0;x<64;x++){
     let block=x&7, a=x>>3;
     let t=(block===2&&((mask>>a)&1))?(x^3):x; // odd singleton 0100 -> 1000
     let d=odd(BigInt(x),2);
     if(seen.has(t)&&!(seen.get(t)&d&15n))any=true;
     seen.set(t,d);
   }
   assert(any===(mask!==0),"SAT gate control");satControls++;
 }
 return {cases,full,def,semantic,invalid,good,fibers,points,witnesses,uniform,satControls};
})();
console.log(JSON.stringify(result));
