// M49-LRC finite controls. node this-file.js
function check(){
let tests=0; const ok=x=>{tests++;if(!x)throw Error("assertion "+tests)};
const parity=x=>{let y=0;while(x){y^=1;x&=x-1;}return y};
const H=(h,u)=>1-2*parity(h&u);
let M=4,L=2; let totals=[];
for(let enc=0;enc<16;enc++){
 for(let g=0;g<3**(L*M);g++){
  let v=g,tab=[];for(let i=0;i<L*M;i++){tab.push(v%3-1);v=Math.floor(v/3);}
  let C=0,A=0;
  for(let h=0;h<M;h++)for(let u=0;u<M;u++){let x=tab[((enc>>h)&1)*M+u];C+=H(h,u)*x;A+=Math.abs(x);}
  ok(C*C<=L*M*A);if(g%41===0)totals.push([C,A]);
 }
}
for(let i=0;i<totals.length;i++){let [c,a]=totals[i],[d,b]=totals[(i*101+7)%totals.length];ok((c+d)**2<=2*L*M*(a+b));}
for(let m=1;m<=7;m++){
 let M=2**m;
 for(let u=0;u<M;u++)for(let v=0;v<M;v++){let s=0;for(let h=0;h<M;h++)s+=H(h,u)*H(h,v);ok(s===(u===v?M:0));}
 for(let k=1;k<=m;k++){
  let size=2**(k-1);
  for(let h=0;h<M;h++)for(let u=0;u<M;u++){
   let A=0,C=0;
   for(let r=0;r<M;r++)if((u^r)<size){
    A++;let msg=parity(h&r),basis=h&(size-1);
    let out=1-2*(msg^parity(basis&(u^r))); C+=out*H(h,u);
   }
   ok(A===size&&C===size);
  }
 }
}
// Relative error using true masses (3,1) or (1,3) and eta=1/4.
// scaled estimates: [3p,5p] vs target 4p.
for(let p of [1,3])for(let wp=3*p;wp<=5*p;wp++)
 for(let lp=3*(4-p);lp<=5*(4-p);lp++){
  ok(Math.abs((wp-lp)-4*(2*p-4))<=4);
  ok((wp>lp)===(p===3));
 }
return tests;
}
console.log(check()+" assertions; zero failures");
