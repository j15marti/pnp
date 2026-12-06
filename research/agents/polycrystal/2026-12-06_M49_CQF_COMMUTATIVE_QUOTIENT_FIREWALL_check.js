'use strict';
function check(){
 const counts={history:0,zeroBoolean:0,pairRepair:0,sketchNull:0,exactSketch:0};
 function ok(v){if(!v)throw Error("assertion failed")}
 function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&4)a^=7}return c}
 function w(z,b){return b?z:1^z}
 function points(n){return Array.from({length:4**n},(_,v)=>Array.from({length:n},(_,i)=>(v>>(2*i))&3))}
 for(const [m,n] of [[0,3],[1,2],[2,1]])for(let f=0;f<256;f++)for(const z of points(m+n)){
 let actual=0, expected=0;
 for(let a=0;a<2**m;a++){
 let wa=1;for(let i=0;i<m;i++)wa=mul(wa,w(z[i],(a>>i)&1));
 let parity=0;
 for(let b=0;b<2**n;b++)if((f>>(a*2**n+b))&1){
 parity^=1;let p=wa;for(let j=0;j<n;j++){let bit=(b>>j)&1;p=mul(p,mul(w(z[m+j],bit),w(z[m+j],bit^1)))}actual^=p;
 }
 let p=wa;for(let j=0;j<n;j++)p=mul(p,mul(z[m+j],1^z[m+j]));if(parity)expected^=p;
 }
 ok(actual===expected);counts.history++;
 if(z.every(v=>v<2)){ok(actual===0);counts.zeroBoolean++}
 }
 for(const [z,a,b,c,d] of points(5)){
 const original=mul(mul(w(z,0),w(z,0)),a)^mul(mul(w(z,0),w(z,1)),b)^mul(mul(w(z,1),w(z,0)),c)^mul(mul(w(z,1),w(z,1)),d);
 const repaired=mul(w(z,0),a)^mul(w(z,1),d);
 ok((original^repaired)===mul(mul(z,1^z),a^b^c^d));counts.pairRepair++;
 }
 const parity=v=>(v^(v>>1))&1;
 function err(u,ad0,ad1,g0,g1){const v0=(u>>ad0)&1,v1=(u>>(2+ad1))&1;return ((g0>>v0)&1)^parity(u)|((((g1>>v1)&1)^parity(u>>2))<<1)}
 const policies=[];
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let g=0;g<4;g++)for(let h=0;h<4;h++){
 const errors=Array.from({length:16},(_,u)=>err(u,a,b,g,h));
 for(let e=0;e<4;e++){ok(errors.filter(v=>v===e).length===4);counts.sketchNull++}
 policies.push(errors)
 }
 // Two possible sketch values (one bit), arbitrary choice of the better policy per input.
 for(const p of policies)for(const q of policies){ok(p.filter((v,i)=>v===0||q[i]===0).length<=8);counts.exactSketch++}
 return counts
}
console.log(JSON.stringify(check()));
