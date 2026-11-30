function run(){
 const A=(x,m)=>{if(!x)throw Error(m)}, S=([l,m,n])=>[[l,4,5],[m,6,7],[n,8,9]]; 
 // signed literals 1..3 are port variables; 4..6 private.
 const sat=(c,x)=>c.some(l=>!!(x&(1<<(Math.abs(l)-1)))===(l>0));
 const block=(p,a,b,c)=>[[p[0],-a,b],[p[1],-b,c],[p[2],a,-c],[a,b,c],[-a,-b,-c]];
 let checks=0,del=0;
 for(let x=0;x<8;x++){
  const F=block([1,2,3],4,5,6);
  let ok=false;
  for(let y=0;y<8;y++){checks++;if(F.every(c=>sat(c,x+8*y)))ok=true}
  A(ok===!!x,"S projection");
  if(!x)for(let d=0;d<5;d++){A(Array.from({length:8},(_,y)=>8*y).some(z=>F.every((c,j)=>j===d||sat(c,z))),"S deletion");del++}
 }
 // guard a=1, y arbitrary: both S blocks feasible; a=0: exact deletion of any one of ten rows possible
 const E=[...block([1,2,2],3,4,5),...block([1,-2,-2],6,7,8)];
 for(let d=-1;d<10;d++){let ok=false;for(let x=0;x<256;x++){if(x&1)continue;checks++;if(E.every((c,j)=>j===d||sat(c,x)))ok=true}A(ok===(d>=0),"guard deletion");if(ok)del++}
 let section=0;
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){
  const t=1- +(a||b),z=0;
  A(a||b||t,"NAE first"); A(!a||!b||!t,"NAE first complement");
  A(Boolean(!t||c||z)===Boolean(a||b||c),"NAE section");
  A(t||!c||!z,"NAE second complement");section+=4;
 }
 return {checks,del,section}
}
console.log(JSON.stringify(run(),null,2));
