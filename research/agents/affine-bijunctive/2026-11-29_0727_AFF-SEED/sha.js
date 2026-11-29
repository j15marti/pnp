function sha256(s){
 const K=[],h=[];
 for(let p=2;K.length<64;p++){
 let prime=true;for(let j=2;j*j<=p;j++)if(p%j===0){prime=false;break}
 if(prime){if(h.length<8)h.push((Math.sqrt(p)%1*4294967296)>>>0);K.push((Math.cbrt(p)%1*4294967296)>>>0)}
 }
 const w=new Uint32Array(64),rr=(x,n)=>(x>>>n)|(x<<(32-n)),len=s.length,padded=Math.ceil((len+9)/64)*64;
 function byte(i){if(i<len)return s.charCodeAt(i);if(i===len)return 128;if(i>=padded-8)return Math.floor(len*8/2**(8*(padded-1-i)))&255;return 0}
 for(let o=0;o<padded;o+=64){
 for(let j=0;j<16;j++){let i=o+4*j;w[j]=(byte(i)<<24)|(byte(i+1)<<16)|(byte(i+2)<<8)|byte(i+3)}
 for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];let a=rr(x,7)^rr(x,18)^(x>>>3),b=rr(y,17)^rr(y,19)^(y>>>10);w[j]=(w[j-16]+a+w[j-7]+b)>>>0}
 let [a,b,c,d,e,f,g,z]=h;
 for(let j=0;j<64;j++){let t=(z+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))|0;z=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}
 [a,b,c,d,e,f,g,z].forEach((v,j)=>h[j]=(h[j]+v)>>>0)
 }
 return h.map(x=>x.toString(16).padStart(8,"0")).join("");
}
module.exports=sha256;
