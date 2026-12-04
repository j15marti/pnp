function check(){
 const n=4, mask=(1<<n)-1;
 function run(start,kind,target){
   let m=Array.from({length:n},(_,i)=>(start>>i)&1), seen=new Set(), first=[], written=new Set();
   function access(a,write){if(!seen.has(a)){seen.add(a);first.push([a,m[a]]);}let v=m[a]; if(write!==undefined){m[a]=write;written.add(a);}return v;}
   const r=access(0), s=access(1+r);
   if(kind===0){access(1+r,1-s);access(2+s,r);}
   else if(kind===1){access(3, s^r);access(0,1-r);}
   else {access(2+r, s);access(1+r, r);}
   const out=m.reduce((a,v,i)=>a|(v<<i),0);
   const val=access(target);
   return {first,out,val,written};
 }
 let games=0, challenges=0, discrepancies=0, broken=0;
 for(let k=0;k<3;k++)for(let start=0;start<=mask;start++)for(let end=0;end<=mask;end++){
   let ok=true, faulty=true, expected=run(start,k,0).out===end;
   for(let target=0;target<n;target++)for(let alt=0;alt<=mask;alt++){
     const tr=run(alt,k,target);
     const mismatch=tr.first.some(([a,v])=>((start>>a)&1)!==v);
     const match=tr.val===((end>>target)&1);
     const accept=mismatch||match;
     if(!accept)ok=false;
     if(tr.written.has(target)&&!accept)faulty=false;
     challenges++;
   }
   games++;if(ok!==expected)discrepancies++;if(faulty&&!expected)broken++;
 }
 return {games,challenges,discrepancies,false_accept_without_untouched_cell_check:broken};
}
console.log(JSON.stringify(check()));
