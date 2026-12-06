'use strict';
function check(){
 const pop=x=>{let r=0;while(x){x&=x-1;r++;}return r;},odd=x=>x|((1^(pop(x)&1))<<3);
 const assert=(v,m)=>{if(!v)throw Error(m);};
 let cases=0,points=0,overlap=[];
 for(let m=1;m<=5;m++){
   const N=1<<(3*m),p=Array.from({length:N},(_,x)=>{let t=0;for(let j=0;j<m;j++)if(pop(odd((x>>(3*j))&7))===1)t++;return 4**t;});
   const e2=Array.from({length:m},(_,j)=>3<<(3*j)).reduce((a,b)=>a|b,0);
   let o=0;for(let x=0;x<N;x++)o+=Math.min(p[x],p[x^e2]);overlap.push([o,20**m]);if(m>=3)assert(o*4**m>=20**m*3**m,"overlap block inequality");
   for(let k=1;k<=m;k++)for(let h=0;h<=k;h++){
     let e=0;for(let j=0;j<k;j++)e|=(j<h?7:3)<<(3*j);
     let U=0,V=0;for(let x=0;x<N;x++){let y=x^e;if(x>=y)continue;let bad=false;for(let j=0;j<m;j++)if((odd((x>>(3*j))&7)&odd((y>>(3*j))&7))===0){bad=true;break;}if(bad){U++;V+=Math.min(p[x],p[y]);}points++;}
     const D=8*N*0+23*N*20**m; // exact common denominator
     const loss=8*U*20**m+15*V*N;
     assert(23*loss>=4*D,"mixed rank-deficiency pair loss");
     if(h===0&&m===k&&k===2)assert(V*5===20**m,"two-block biased loss");
     cases++;
   }
 }
 return {cases,points,overlap};
}
console.log(JSON.stringify(check(),null,2));
