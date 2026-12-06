/* PQB-MRV49 supplemental exact finite controls. */
console.log(JSON.stringify((function supportCheck(){
 let seed=0xa3c479,c={banks:0,min_identity:0,support_subsets:0,weak_prefix_recoveries:0};
 function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
 function as(x,s){if(!x)throw Error(s)}
 function H(F,u){let k=0,m=Math.log2(F.length);for(let i=0;i<F.length;i++)if(i.toString(2).padStart(m,"0").startsWith(u))k^=F[i];return k}
 function val(F,B,S,h=[],b=1^H(F,"")){
   if(!S.length)return 0;
   if(h.length===Math.log2(F.length))return S.length*Number(b!==H(F,h.map(x=>x[1]).join("")));
   let best=S.length;for(let p=0;p<2;p++){
     let C=[[],[]];for(let s of S)C[B(s,h,b,p)].push(s);
     best=Math.min(best,val(F,B,C[0],h.concat([[p,0]]),p)+val(F,B,C[1],h.concat([[p,1]]),p^b));
   }return best;
 }
 function route(F,B,S,u,a=null){
   let h=[],b=1^H(F,""),V=S.slice();
   for(let i=0;i<u.length;i++){
     let z=Number(u[i]),child=1^H(F,u.slice(0,i+1)),p=a===null?(z?child^b:child):((a>>i)&1);
     V=V.filter(s=>B(s,h,b,p)===z);h.push([p,z]);b=z?p^b:p;
   }return {V,h,b};
 }
 for(let m=1;m<=3;m++)for(let trial=0;trial<120;trial++){
   let M=2**m,F=Array.from({length:M},()=>rnd(2)),L=1+rnd(5),S=Array.from({length:L},(_,i)=>i),maps=S.map(()=>new Map()),mix=rnd(L+1);
   function B(s,h,b,p){
     if(s<mix)return p!==H(F,h.map(x=>x[1]).join("")+"0")?0:1;
     let a=JSON.stringify([h,b,p]);if(!maps[s].has(a))maps[s].set(a,rnd(2));return maps[s].get(a);
   }
   let paths=Array.from({length:M},(_,i)=>i.toString(2).padStart(m,"0"));
   let sets=paths.map(u=>route(F,B,S,u).V);
   as(Math.min(...sets.map(v=>v.length))===val(F,B,S),"exact minimum");c.min_identity++;
   for(let mask=1;mask<2**L;mask++){
     let A=S.filter(s=>(mask>>s)&1),z=val(F,B,A),q=Math.min(...sets.map(v=>v.filter(s=>A.includes(s)).length));
     as(z===q,"support min identity");c.support_subsets++;
     if(z>0){
       for(let j=1;j<=m;j++)for(let i=0;i<2**j;i++){
         let u=i.toString(2).padStart(j,"0"),b=H(F,u),admit=[false,false];
         for(let a=0;a<2**j;a++){let r=route(F,B,A,u,a);if(val(F,B,r.V,r.h,r.b)>0)admit[r.b]=true;}
         as(admit[1^b]&&!admit[b],"positive suffix admission");
         c.weak_prefix_recoveries++;
       }
     }
   }
   c.banks++;
 }
 return c;
})(),null,2));
