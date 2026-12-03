function check(){
 const counts={fibers:0,restrictedGames:0,minimalFalseSets:0,randomGames:0,tightOmissions:0,tailHistories:0};
 let seed=1543; function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
 function assert(x,msg){if(!x)throw Error(msg);}
 function bits(x,n){return Array.from({length:n},(_,i)=>(x>>(n-1-i))&1);}
 function siblingDepth(row){
   let m=Math.log2(row.length); let best=0;
   for(let e=0;e<row.length;e++)if(!row[e]){
     let n=0;
     for(let i=0;i<m;i++){
       const shift=m-1-i, sibling=(e>>shift)^1;
       let exists=false;for(let a=0;a<row.length;a++)if(row[a]&&(a>>shift)===sibling){exists=true;break;}
       n+=Number(exists);
     }
     best=Math.max(best,n);
   }
   return best;
 }
 function cylinders(row){
   if(row.every(x=>x))return 1;
   if(row.every(x=>!x))return 0;
   const h=row.length/2;return cylinders(row.slice(0,h))+cylinders(row.slice(h));
 }
 for(let m=0;m<=4;m++)for(let mask=0;mask<2**(2**m);mask++){
   const row=Array.from({length:2**m},(_,i)=>(mask>>i)&1);
   const d=siblingDepth(row),c=cylinders(row),B=row.reduce((a,b)=>a+b,0);
   assert(d<=B,"depth vs count");
   if(c>0&&c<row.length+1&&!row.every(Boolean)){assert(d>=1&&c<=2**(d-1),"cylinder bound");}
   if(d===1&&!row.every(Boolean)&&B>0)assert(c===1,"prefix cylinder");
   counts.fibers++;
 }
 function game(prefix,F,subset){
   const U=prefix.filter(x=>x==="A").length,E=prefix.length-U;
   function rec(i,u,e,ui,ei,ss){
     if(!ss.length)return true;
     if(i===prefix.length)return !!F[u][e];
     if(prefix[i]==="E")return rec(i+1,u,e*2,ui,ei+1,ss)||rec(i+1,u,e*2+1,ui,ei+1,ss);
     const shift=U-ui-1;
     return rec(i+1,u*2,e,ui+1,ei,ss.filter(x=>!(x>>shift&1)))&&rec(i+1,u*2+1,e,ui+1,ei,ss.filter(x=>x>>shift&1));
   }
   return rec(0,0,0,0,0,subset);
 }
 function inspect(prefix,F,exhaustive){
   let U=prefix.filter(x=>x==="A").length;
   let us=Array.from({length:2**U},(_,i)=>i);
   let D=F.map(siblingDepth);
   function verify(S){
     assert(S.every(i=>!F[i].every(Boolean)),"full row in minimal refutation");
     assert(S.reduce((s,i)=>s+2**(-D[i]),0)<=1,"weighted inequality");
     assert(S.length<=2**Math.max(...D),"max depth inequality");
     counts.minimalFalseSets++;
   }
   if(exhaustive){
     for(let mask=1;mask<2**us.length;mask++){
       const S=us.filter(i=>mask>>i&1);
       counts.restrictedGames++;
       if(!game(prefix,F,S)&&S.every(i=>game(prefix,F,S.filter(j=>j!==i))))verify(S);
     }
   }else{
     counts.randomGames++;
     if(game(prefix,F,us))return;
     let S=us.slice();
     for(let i of us){let T=S.filter(j=>j!==i);if(!game(prefix,F,T))S=T;}
     assert(S.every(i=>game(prefix,F,S.filter(j=>j!==i))),"minimalization");
     verify(S);
   }
 }
 for(let n=0;n<=3;n++)for(let p=0;p<2**n;p++){
   const prefix=bits(p,n).map(x=>x?"E":"A");
   const U=prefix.filter(x=>x==="A").length,E=n-U;
   for(let mask=0;mask<2**(2**n);mask++){
     const F=Array.from({length:2**U},(_,u)=>Array.from({length:2**E},(_,e)=>(mask>>(u*2**E+e))&1));
     inspect(prefix,F,true);
   }
 }
 for(let t=0;t<1200;t++){
   const n=4+rnd(4),prefix=Array.from({length:n},()=>((rnd(65536)>>>8)&1)?"E":"A");
   const U=prefix.filter(x=>x==="A").length,E=n-U;
   const F=Array.from({length:2**U},()=>Array.from({length:2**E},()=>Number((rnd(65536)>>>8)%7<3)));
   inspect(prefix,F,false);
 }
 function base(B,u,e){
   let ub=bits(u,B),eb=bits(e,B),i=ub.findIndex((x,j)=>x!==eb[j]);
   return Number(i>=0&&eb.slice(i+1).every(x=>!x));
 }
 for(let B=1;B<=6;B++){
   const prefix=Array.from({length:B},()=>["E","A"]).flat(),us=Array.from({length:2**B},(_,i)=>i);
   const F=us.map(u=>us.map(e=>base(B,u,e)));
   assert(!game(prefix,F,us),"tight root");
   assert(F.every(r=>siblingDepth(r)===B),"tight depth");
   for(let u of us){assert(game(prefix,F,us.filter(v=>v!==u)),"tight omitted");counts.tightOmissions++;}
   for(let q=2;q<=5;q++){
     const ts=Array.from({length:2**q},(_,i)=>i);
     for(let u of us){
       const row=us.flatMap(e=>ts.map(t=>base(B,u,e)*Number((t>>(q-1))||((t&((1<<(q-1))-1))===((1<<(q-1))-1)))));
       assert(row.reduce((a,b)=>a+b,0)===B*(2**(q-1)+1),"tail multiplicity");
       assert(siblingDepth(row)===B+1,"tail depth");
       counts.tailHistories++;
     }
   }
 }
 return counts;
}
console.log(JSON.stringify(check(),null,2));
