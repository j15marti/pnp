function check(){
let checked=0, anchorSolutions=0;
const sat=(s,a,b,c)=>s*(a-b)>0||s*(a-c)>0;
const r=(s,e)=>2+s*e;
for(let mask=0;mask<256;mask++){
 const e=Array.from({length:8},(_,i)=>(mask>>i)&1);
 const z=e.map((v,i)=>r(i<4?1:-1,v));
 let ok=true;
 for(const k of [0,4]){
  let s=k===0?1:-1,o=4-k;
  for(const [a,b,c] of [[k,k+1,k+2],[k+3,k+1,k],[k+1,k,o],[k+2,k,o]]) ok&&=sat(s,z[a],z[b],z[c]);
 }
 if(ok){anchorSolutions++;if(!e[0]||!e[3]||e[1]||!e[4]||!e[7]||e[5])throw Error("anchor");}
 checked++;
}
for(let s of [1,-1])for(let a=0;a<2;a++)for(let b=0;b<2;b++){
 let possible=false;
 for(let m=0;m<8;m++){
  let x=r(s,m&1),p=r(-s,(m>>1)&1),f=r(-s,(m>>2)&1),u=r(s,a),v=r(s,b);
  possible ||= sat(s,x,u,v)&&sat(-s,p,u,v)&&sat(-s,f,p,r(-s,1));checked++;
 }
 if(possible!==(a!==b))throw Error("pair");
}
for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){
 let possible=false;
 for(let m=0;m<32;m++){
  let [d,e,k,p,f]=Array.from({length:5},(_,i)=>r(i<3?-1:1,(m>>i)&1));
  let ok=sat(-1,d,r(1,b),r(1,c))&&sat(-1,e,1,r(1,a))&&sat(-1,k,d,e)&&sat(1,p,d,e)&&sat(1,f,p,3);
  possible ||= ok;checked++;
 }
 if(possible!==Boolean(a||b||c))throw Error("clause");
}
return {checked,anchorSolutions}
}
console.log(check());
