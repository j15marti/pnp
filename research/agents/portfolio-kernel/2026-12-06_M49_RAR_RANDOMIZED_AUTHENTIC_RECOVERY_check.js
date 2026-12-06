/* CIRC-M49-RAR finite controls; not asymptotic proof verification. */
function check(){
 const counts={horn:0,unique:0,pair:0,shift:0,predictor:0,margin:0};
 function ok(v){if(!v)throw Error("assertion failure");}
 let seed=234523;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let op=0;op<2;op++)for(let c=0;c<3;c++)for(let d=0;d<3;d++)for(let op2=0;op2<2;op2++){
  let gates=[[a,b,op],[c,d,op2]],v=[0,1];for(let [i,j,o] of gates)v.push(o?v[i]|v[j]:v[i]&v[j]);
  let full=[],horn=[];
  for(let mask=0;mask<16;mask++){let x=Array.from({length:4},(_,i)=>(mask>>i)&1);if(x[0]||!x[1])continue;
   let h=true,f=true;gates.forEach(([i,j,o],t)=>{let z=o?x[i]|x[j]:x[i]&x[j];h&&=z<=x[t+2];f&&=z===x[t+2]});if(h)horn.push(x);if(f)full.push(x);}
  for(let j=0;j<4;j++){ok(horn.some(x=>x[j]===0)===(v[j]===0));counts.horn++;}
  ok(full.length===1&&full[0].every((x,i)=>x===v[i]));counts.unique++;
 }
 // Pair discrepancy bisection; arbitrary paths, not assumed monotone.
 for(let z=0;z<5000;z++){let T=2+rand(30), A=[0],B=[0];for(let t=1;t<=T;t++){A.push(rand(256));B.push(rand(256));}B[T]=A[T]^1;
  let l=0,r=T,k=0;while(r-l>1){let m=(l+r)>>1;if(A[m]===B[m])l=m;else r=m;k++;}
  ok(A[l]===B[l]&&A[r]!==B[r]&&r===l+1&&k<=Math.ceil(Math.log2(T)));
  let j=0;while(((A[r]^B[r])&(1<<j))===0)j++;
  let expected=((A[l]>>j)&1)^((A[l]>>((j+1)%8))&1);
  ok(((A[r]>>j)&1)!==expected||((B[r]>>j)&1)!==expected);counts.pair++;
 }
 // Tiny shift-cover controls. Three shifts, 8 points; size <=2 impossible, size >=7 possible.
 for(let set=0;set<256;set++){let size=0;for(let j=0;j<8;j++)size+=(set>>j)&1;if(size>2&&size<7)continue;
  let cover=false;for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let c=0;c<8;c++){let good=true;for(let j=0;j<8;j++)if(!((set>>(j^a))&1)&&!((set>>(j^b))&1)&&!((set>>(j^c))&1)){good=false;break;}cover||=good;}ok(cover===(size>=7));counts.shift++;
 }
 // Random predictor Hoeffding union-bound controls with small rational probabilities.
 for(let m=1;m<=6;m++)for(let v=0;v<3**m;v++){let z=v, p=[];for(let i=0;i<m;i++){p.push(z%3);z=Math.floor(z/3);}let bad=0;for(let y=0;y<2**m;y++){let score=0;for(let i=0;i<m;i++)score+=((y>>i)&1)?p[i]:2-p[i];if(3*score>4*m)bad++;}ok(bad/2**m<=Math.exp(-m/18)+1e-12);counts.predictor++;}
 for(let n=7;n<=30;n++){let M=2**n,s=Math.floor(M/100);ok((s+1)*Math.LN2-M/18<0);counts.margin++;}
 return counts;
}
console.log(check());
