// Finite controls only; RST and diagonalization are the asymptotic proof.
function check(){
 let transcript=0,guards=0,ledger=0;
 const val=(mask,i)=>((mask>>i)&1)!==0;
 // Deterministic depth-2 oracle-reply trees: root and both child query indices, four leaf labels.
 // DNF from accepting paths, CNF from rejecting paths. Contradictory repeated-query paths never match.
 for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)for(let f=0;f<16;f++)for(let x=0;x<8;x++){
   const d=val(x,a)?1:0,e=val(x,d?c:b)?1:0;
   const expected=val(f,2*d+e);
   let D=false,C=true;
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
     const consistent=(val(x,a)===(i===1))&&(val(x,i?c:b)===(j===1));
     if(val(f,2*i+j))D ||=consistent; else C &&=!consistent;
   }
   if(D!==expected||C!==expected)throw Error("transcript");
   transcript++;
 }
 // First-invalid neutral guard; compare exact ragged trees with power-of-two address ranges.
 const walk=(f,qs,mask,padded)=>{
   const rec=(i,index,invalid)=>{
     if(i===f.length)return invalid===null?val(mask,index):invalid;
     const E=qs[i],lim=padded?2**Math.ceil(Math.log2(f[i])):f[i];
     let out=!E;
     for(let j=0;j<lim;j++){
       const next=invalid!==null?invalid:j>=f[i]?!E:null;
       const v=rec(i+1,index*f[i]+j,next);
       out=E?(out||v):(out&&v);
     }
     return out;
   };return rec(0,0,null);
 };
 for(const f of [[3,2],[2,3],[3,3],[2,3,2],[3,2,2],[2,2,3],[2,2,2,2]]) {
   const m=f.reduce((a,b)=>a*b,1);
   for(let p=0;p<2;p++){
     const qs=f.map((_,i)=>(i+p)%2===0);
     for(let mask=0;mask<2**m;mask++){
       if(walk(f,qs,mask,false)!==walk(f,qs,mask,true))throw Error("guard");
       guards++;
     }
   }
 }
 // For a<s^J, at most J-1 nonconstant nested padded decoders.
 // Check exact integer threshold via exponent a=A/4 and strict inequality A<4*s^J.
 for(let k=2;k<=24;k++)for(let ell=0;ell<=k;ell++)for(let opposite=0;opposite<2;opposite++){
   if(ell===0&&!opposite)continue;
   const d0=ell===0?2:ell+1,allowed=k-1+opposite;
   const J=Math.max(0,1+Math.floor((allowed-d0)/2));
   for(let s=2;s<=5;s++){
     const cap=4*s**J;
     for(const A of [0,1,2,3,Math.max(0,cap-1),Math.floor(cap/2)]){
       if(A>=cap)continue;
       if(A<4){ledger++;continue;} // direct slice unreadable
       let nested=0;while(A>=4*s**(nested+1))nested++;
       if(nested>J-1||d0+2*nested>allowed)throw Error("depth");
       ledger++;
     }
   }
 }
 return {transcript,guards,ledger,discrepancies:0};
}
console.log(check());
