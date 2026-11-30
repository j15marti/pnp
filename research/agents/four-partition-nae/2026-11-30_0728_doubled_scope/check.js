// Independent exact ring replay. Node.js or plain V8. No external dependencies.
function verify(){
 let words=0,checks=0,local=0;
 for(let b=3;b<=8;b++){
  let v=2*b,n=3*b,F=[];
  for(let i=0;i<v;i++){
   let a=(i+v-1)%v+1,c=i+1,z=v+(i%b)+1;
   F.push([-a,c,z],[-a,c,-z]);
  }
  const count=new Map();for(const C of F)for(const l of C)count.set(l,(count.get(l)||0)+1);
  if(count.size!==2*n||[...count.values()].some(x=>x!==2))throw Error("balance");
  for(let t of [0,2]){
   const p=Array(v).fill(0);if(t)p[0]=p[1]=1;
   let H=Array(b+1).fill(0);
   for(let mask=0;mask<(1<<v);mask++){
    words++;if(mask&2)continue;
    const x=Array.from({length:v},(_,i)=>(mask>>i)&1);
    const d=x.map((q,i)=>q^x[(i+v-1)%v]);
    if(Array.from({length:b},(_,i)=>p[i]^d[i]^p[i+b]^d[i+b]).some(Boolean))continue;
    for(let i=0;i<b;i++)x.push(p[i]^d[i]);
    let e=0;for(const C of F){if(C.every(l=>!(x[Math.abs(l)-1]^(l<0))))e++;}
    H[e]++;
   }
   let z=1;for(let j=0;j<=b-t;j++){if(H[j+t/2]!==2**t*z)throw Error("histogram");z=z*(b-t-j)/(j+1);}
   if(H.reduce((a,c)=>a+c,0)!==2**b)throw Error("multiplicity");
   checks++;
  }
 }
 // Any arbitrary cost table on a parity tetrahedron has an exact linear character expansion.
 for(let p=0;p<=1;p++){
  let states=Array.from({length:8},(_,x)=>x).filter(x=>((x^(x>>1)^(x>>2))&1)===p);
  for(let j=0;j<81;j++){
   let costs=states.map((_,i)=>Math.floor(j/3**i)%3);
   let c=costs.reduce((a,b)=>a+b,0);
   let A=[0,1,2].map(i=>states.reduce((s,x,k)=>s+costs[k]*(1-2*((x>>i)&1)),0));
   for(let k=0;k<4;k++){let x=states[k];if(c+A.reduce((s,a,i)=>s+a*(1-2*((x>>i)&1)),0)!==4*costs[k])throw Error("linearization");local++;}
  }
 }
 return {words,checks,local};
}

console.log(JSON.stringify(verify()));
