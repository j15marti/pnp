function hash(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const n=s.length, L=Math.ceil((n+9)/64)*64, bytes=new Uint8Array(L), view=new DataView(bytes.buffer);
 for(let i=0;i<n;i++){let c=s.charCodeAt(i);if(c>127)throw Error("nonASCII");bytes[i]=c}
 bytes[n]=128;view.setUint32(L-8,Math.floor(n/536870912));view.setUint32(L-4,(n*8)>>>0);let w=new Uint32Array(64),R=(v,b)=>(v>>>b)|(v<<(32-b));
 for(let o=0;o<L;o+=64){for(let i=0;i<16;i++)w[i]=view.getUint32(o+4*i);for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10)))>>>0}
 let [a,b,c,d,e,f,g,j]=h;for(let i=0;i<64;i++){let t=(j+(R(e,6)^R(e,11)^R(e,25))+((e&f)^((~e)&g))+K[i]+w[i])>>>0,u=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))>>>0;j=g;g=f;f=e;e=(d+t)>>>0;d=c;c=b;b=a;a=(t+u)>>>0}
 [a,b,c,d,e,f,g,j].forEach((x,i)=>h[i]=(h[i]+x)>>>0)}
 return h.map(x=>x.toString(16).padStart(8,"0")).join("")
}
module.exports=hash;
