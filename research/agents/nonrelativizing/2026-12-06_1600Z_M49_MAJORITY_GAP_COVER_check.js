// M49-MGC finite controls. Not a proof of asymptotics or P=NP.
const assert=(x)=>{if(!x)throw Error("assertion failed")};
let counts={hash:0,ratio:0,cubic:0,quadratic:0,reconstruction:0};
const pop=x=>{let p=0;while(x){x&=x-1;p++}return p};
for(let n=1;n<=3;n++)for(let j=0;j<=2;j++){
 const N=1<<n, maps=1<<(j*(n+1)), hits=new Uint32Array(1<<N);
 for(let h=0;h<maps;h++){
  let mask=0;for(let x=0;x<N;x++){let z=0;for(let i=0;i<j;i++){let r=(h>>(i*(n+1)))&((1<<(n+1))-1);z|=((pop((r&(N-1))&x)+(r>>n))&1)<<i}if(!z)mask|=1<<x}
  for(let s=0;s<(1<<N);s++)if(s&mask)hits[s]++;
 }
 for(let s=0;s<(1<<N);s++){let M=pop(s),B=1<<j;assert(hits[s]*(M+B)>=maps*M);assert(hits[s]*B<=maps*M);counts.hash++}
}
for(let J=1;J<=16;J++)for(let a=1;a<=40;a++)for(let b=1;b<=40;b++){
 const t=32*J,A=BigInt(a)**BigInt(t),B=BigInt(b)**BigInt(t);
 const loA=A.toString(2).length-1,loB=B.toString(2).length-1;
 // every integer l in [log2(A)-2, log2(A)+2], and similarly B
 const exact=(x)=> (x&(x-1n))===0n;
 for(let i=loA-2+(exact(A)?0:1);i<=loA+2;i++)for(let j=loB-2+(exact(B)?0:1);j<=loB+2;j++){
 const d=i-j; if(A>=B*(1n<<32n))assert(d>=24);if(B>=A*(1n<<32n))assert(d<=-24);
 if(d>=24)assert(A>B*(1n<<16n));if(d<=-24)assert(B>A*(1n<<16n));counts.ratio++;
 }
}
let seed=123456789;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
for(let trial=0;trial<256;trial++){
 let n=3,g=1+rnd(4), gates=[];for(let i=0;i<g;i++)gates.push([rnd(3),rnd(n+i),rnd(n+i)]);
 const gate=(t,a,b)=>t===0?(a&b):t===1?(a^b):(1^a);
 let gap=0, cubic=0;for(let x=0;x<(1<<n);x++){
  let bits=Array.from({length:n},(_,i)=>(x>>i)&1);for(let [t,a,b] of gates)bits.push(gate(t,bits[a],bits[b]));gap+=1-2*bits[n+g-1];
  for(let z=0;z<(1<<g);z++){
   let v=Array.from({length:n+g},(_,i)=>i<n?(x>>i)&1:(z>>(i-n))&1);
   let f=0;for(let i=0;i<g;i++){let [t,a,b]=gates[i];f|=(v[n+i]^gate(t,v[a],v[b]))<<i}
   for(let y=0;y<(1<<g);y++)cubic+=1-2*(v[n+g-1]^(pop(y&f)&1));
  }
 }
 assert(cubic===(1<<g)*gap);counts.cubic++;
}
for(let n=1;n<=6;n++){let terms=Array.from({length:n},(_,i)=>1<<i);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)terms.push((1<<i)|(1<<j));for(let t=0;t<128;t++){
 let q=terms.filter(()=>rnd(11)<5);if(rnd(2))q.push(0);let gap=0;for(let x=0;x<(1<<n);x++){let p=0;for(let z of q)p^=+((x&z)===z);gap+=1-2*p}
 let e=0;while(true){let pair=q.find(z=>pop(z)===2);if(pair===undefined)break;
 let a=pair&-pair,b=pair^a,A=[],B=[],C=[];for(let z of q){if(z===pair)continue;if(z&a)A.push(z^a);else if(z&b)B.push(z^b);else C.push(z)}
 let set=new Set(C);for(let x of A)for(let y of B){let z=x|y;if(set.has(z))set.delete(z);else set.add(z)}q=[...set];e++;
 }
 let predicted=q.some(z=>z!==0)?0:(q.includes(0)?-1:1)*(1<<(n-e));assert(predicted===gap);counts.quadratic++;
}}
for(let n=1;n<=6;n++)for(let p=0;p<3**n;p++){let a=[],v=p;for(let i=0;i<n;i++){a.push(v%3);v=Math.floor(v/3)}
 for(let y=0;y<(1<<n);y++){let residual=[],errors=[],j=0;for(let i=0;i<n;i++){let bit=(y>>i)&1;if(a[i]===2)residual.push(bit);else{if(a[i]!==bit)errors.push(j);j++}}
  let out=0,r=0,c=0;for(let i=0;i<n;i++){let bit=a[i]===2?residual[r++]:a[i]^(+errors.includes(c++));out|=bit<<i}assert(out===y);counts.reconstruction++;
 }}
console.log(JSON.stringify(counts));
