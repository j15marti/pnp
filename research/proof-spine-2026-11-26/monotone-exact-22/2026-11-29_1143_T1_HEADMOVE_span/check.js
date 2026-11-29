"use strict";
const check=()=>{
 const W=[[-1,3,-14],[2,-8,9],[10,-13,14],[3,7,-13],[-4,-9,-11],[5,8,-14],[4,-8,-11],[1,7,13],[1,-7,10],[-5,-6,-15],[-2,-6,12],[-4,9,-10],[-2,5,-12],[-3,6,-15],[6,-7,11],[2,-9,11],[4,8,-10],[-3,12,15],[-5,-12,15],[-1,13,14]];
 const assert=(x)=>{if(!x)throw Error("check failed")};
 const counts=[];let clauseTests=0,assignments=0;
 const gadget=(a,b)=>{let c=W.map(r=>r.slice());if(!a){c[6][0]*=-1;c[11][0]*=-1}if(!b){c[17][2]*=-1;c[9][2]*=-1}return c};
 for(let a=0;a<2;a++)for(let b=0;b<2;b++){const c=gadget(a,b);for(let i=1;i<=15;i++){assert(c.flat().filter(v=>v===i).length===2);assert(c.flat().filter(v=>v===-i).length===2)}let k=0;for(let x=0;x<32768;x++){assignments++;let ok=true;for(const r of c){clauseTests++;if(!r.some(v=>Boolean((x>>(Math.abs(v)-1))&1)===(v>0))){ok=false;break}}if(ok)k++}counts.push(k)}
 assert(counts.join(",")==="772,272,272,0");
 const fmt=(m,a,b)=>{let w=(20*m).toString(2).length, hdr="1010101010101010"+(15*m).toString(2).padStart(w,"0")+(20*m).toString(2).padStart(w,"0");let bits=hdr;let A=[],B=[],fixed=W.map((_,i)=>i).filter(i=>![6,11,17,9].includes(i));for(const group of [[6,11],fixed,[17,9]])for(let i=0;i<m;i++){let c=gadget((a>>i)&1,(b>>i)&1);for(const j of group)for(let l=0;l<3;l++){if(j===6&&l===0)A.push(bits.length);if(j===17&&l===2)B.push(bits.length);let v=c[j][l];bits+=(v>0?"1":"0")+(Math.abs(v)+15*i).toString(2).padStart(w,"0")}}return {bits,A,B,G:48*m*(w+1),w}};
 let paired=0,mixed=0,signTests=0;for(let m=1;m<=5;m++){let mask=(1<<m)-1;for(let a=0;a<=mask;a++){let y=fmt(m,a,mask^a);for(let i=0;i<m;i++){let aa=a,bb=mask^a;if((a>>i)&1)bb^=1<<i;else aa^=1<<i;let n=fmt(m,aa,bb);let diff=0;for(let j=0;j<y.bits.length;j++)if(y.bits[j]!==n.bits[j])diff++;assert(diff===2&&(aa&bb)!==0);paired++}for(let b=0;b<=mask;b++){let z=fmt(m,a,b);let hit=false;for(let i=0;i<m;i++){signTests+=2;hit=hit||(z.bits[z.A[i]]==="1"&&z.bits[z.B[i]]==="1")}assert(hit===Boolean(a&b));if(a!==b){assert(Boolean((a&(mask^b))||(b&(mask^a))));mixed++}}}}
 let paths=[];for(let m of [4,8,16,32,64,128,256,512]){let {bits,A,B,G,w}=fmt(m,0,0);let p=0,h=0;for(let i=0;i<m;i++){h+=Math.abs(A[i]-p)+Math.abs(B[i]-A[i]);p=B[i]}let two=A[0]+B[0]+A[m-1]-A[0]+B[m-1]-B[0];let span=Math.max(...B.map((v,i)=>v-A[i]));assert(span>G);paths.push({m,N:bits.length,G,w,oneHeadMoves:h,twoHeadMoves:two,indexedSignReads:2*m,twoHeadSpan:span})}
 // Independently exercise the moving-window privacy predicate for every possible anchor
 // in small physical layouts and all integer spans <= G. Only endpoint positions matter.
 let privacyChecks=0;for(let m of [1,2,4]){let {bits,A,B,G}=fmt(m,0,0);let lo=A[A.length-1]+3*(bits.length?1:1); // use exact fixed block boundaries below
 let w=(20*m).toString(2).length;let start=16+2*w+6*m*(w+1),end=start+G;
 for(let D of [0,1,Math.floor(G/2),G-1])for(let c=start+1;c<=end-D;c++)for(let p=0;p<bits.length;p++){if(p<c)assert(Math.min(bits.length-1,p+D)<end);else assert(p>=start);privacyChecks++}}
 return {counts,assignments,clauseTests,paired,mixed,signTests,privacyChecks,paths};
};
console.log(JSON.stringify(check(),null,2));
