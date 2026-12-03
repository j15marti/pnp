const result=(function main(){
 let seed=0x31a7b89d;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
 function pop(x){let n=0;for(;x;x&=x-1)n++;return n}
 function poly(m,d,q){let terms=[];for(let j=0;j<1<<m;j++)if(pop(j)<=d&&rnd(5)===0){let a=1+rnd(q-1);terms.push([j,a])}return terms}
 function ev(p,x,q){let v=0;for(const [j,a] of p)if((j&x)===j)v=(v+a)%q;return v}
 function mul(a,b,e,mod){let r=0;while(b){if(b&1)r^=a;b>>>=1;a<<=1;if(a&(1<<e))a^=mod}return r}
 const counts={adaptiveTables:0,adaptiveFibers:0,oddFieldFibers:0,extensionFibers:0,sharpness:0,decoderChecks:0};
 for(let m=2;m<=9;m++)for(let j=0;j<60;j++){
  const p=poly(m,1+rnd(3),2),a=poly(m,1+rnd(3),2),b=poly(m,1+rnd(3),2),c=poly(m,1+rnd(3),2);
  const deg=p=>p.reduce((d,[v])=>Math.max(d,pop(v)),0);const map=new Map();
  for(let x=0;x<1<<m;x++){let u=ev(p,x,2),v=ev(u?a:b,x,2),w=ev(c,x,2),key=`${u}${v}${w}`,d=deg(p)+deg(u?a:b)+deg(c);let r=map.get(key)||[m+1,d];r[0]=Math.min(r[0],pop(x));map.set(key,r);counts.adaptiveTables++}
  for(const [w,d] of map.values()){if(w>d)throw Error("adaptive");counts.adaptiveFibers++}
  for(const q of [3,5,7]){let p1=poly(m,1+rnd(2),q),p2=poly(m,1,q),d=(q-1)*(deg(p1)+deg(p2)),f=new Map();for(let x=0;x<1<<m;x++){let key=`${ev(p1,x,q)},${ev(p2,x,q)}`;f.set(key,Math.min(f.get(key)??m+1,pop(x)))}for(const w of f.values()){if(w>d)throw Error("odd");counts.oddFieldFibers++}}
  for(const [e,mod] of [[2,7],[3,11]]){let q=1<<e, coeff=Array.from({length:m},()=>rnd(q)),f=new Map();for(let x=0;x<1<<m;x++){let y=0;for(let i=0;i<m;i++)if(x>>i&1)y^=mul(coeff[i],1,e,mod);f.set(y,Math.min(f.get(y)??m+1,pop(x)))}for(const w of f.values()){if(w>e)throw Error("extension");counts.extensionFibers++}}
 }
 for(let m=1;m<=12;m++)for(let d=1;d<=m;d++){let min=m+1,mask=(1<<d)-1;for(let x=0;x<1<<m;x++)if((x&mask)===mask)min=Math.min(min,pop(x));if(min!==d)throw Error("sharp");counts.sharpness++}
 for(let m=1;m<=8;m++)for(let j=0;j<20;j++){let a=Math.floor(m/2),b=m-a,table=Array.from({length:1<<m},()=>rnd(2));let sparse=table.flatMap((v,i)=>v?[i]:[]);for(let x=0;x<1<<m;x++){let left=x>>b,right=x&((1<<b)-1);let z=sparse.some(i=>(i>>b)===left&&(i&((1<<b)-1))===right);if(+z!==table[x])throw Error("decoder");counts.decoderChecks++}}
 return counts
})();
console.log(JSON.stringify(result,null,2));
