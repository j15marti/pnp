'use strict';
// M49-PRC finite consistency checker; not an asymptotic proof.
function check(){
 const counts={majority:0,cover:0,amplification:0,checkpoint:0,overflow:0};
 const ok=(v,k)=>{if(!v)throw Error(k+" failure");counts[k]++};
 const pop=x=>{let p=0;while(x){p+=x&1;x>>>=1}return p};
 // All 4-index, 2-random-bit-outcome programs (two equally likely outcomes).
 for(let f=0;f<256;f++){
   let maj=0;for(let i=0;i<4;i++)if(((f>>(2*i))&1)+((f>>(2*i+1))&1)>1)maj|=1<<i;
   for(let y=0;y<16;y++){
     let errors=0;for(let i=0;i<4;i++)for(let r=0;r<2;r++)errors+=(((f>>(2*i+r))^(y>>i))&1);
     const dist=pop(maj^y);
     ok(errors>=dist,"majority");
     if(dist>1)ok(errors>1,"majority");
   }
 }
 // Exhaustive two-shift checks on 3-bit seed cubes.
 for(let mask=0;mask<256;mask++)for(let a=0;a<8;a++)for(let b=a+1;b<8;b++){
   let cover=true;for(let z=0;z<8;z++)if(!((mask>>(z^a)&1)||(mask>>(z^b)&1)))cover=false;
   if(pop(mask)>=7)ok(cover,"cover");
   if(pop(mask)<=1)ok(!cover,"cover");
 }
 // The analytic Hoeffding bound is 2^(-t/512).
 for(let n=5;n<=100;n++)for(const r of [2,3,7,n]){
   const M=1n<<BigInt(n),A=M/16n,U=M**BigInt(r),d=BigInt(n)+U,x=d+A+2n;
   const lg=x.toString(2).length,t=8192n*BigInt(lg),m=t*d,L=m+A+2n;
   const deltaDen=1n<<(t/512n);
   ok(2n*L<deltaDen,"amplification");
   ok(L>m+A+1n,"amplification");
 }
 // Deterministic irregular-output traces. Restore only a selected snapshot.
 let seed=987654321;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let run=0;run<120;run++){
   const T=20+(rand()%100), ops=[];
   for(let t=0;t<T;t++)ops.push([rand()%12,rand()%4,rand()%5===0]);
   function step(mem,count,t){const [a,v,emit]=ops[t];const old=mem.get(a)||0;const b=(old+v)%4;if(b)mem.set(a,b);else mem.delete(a);return emit?[(b+count+t)&1,count+1]:[null,count]}
   const states=[],out=[];let mem=new Map(),count=0;
   for(let t=0;t<T;t++){states.push({t,mem:new Map(mem),count});let [b,next]=step(mem,count,t);count=next;if(b!==null)out.push(b)}
   const cm=states.reduce((s,q)=>s+q.mem.size+1,0);
   for(let h=1;h<=T+3;h++){
     const cuts=[states[0]];let P=0;
     for(let j=0;j+h<=T;j+=h){let q=states[j];for(let t=j+1;t<j+h;t++)if(states[t].mem.size<q.mem.size)q=states[t];cuts.push(q);P+=q.mem.size+1}
     cuts.sort((a,b)=>a.t-b.t);ok(h*P<=cm,"checkpoint");
     for(let i=0;i<out.length;i++){
       let q=cuts[0];for(const c of cuts)if(c.count<=i)q=c;
       let m2=new Map(q.mem),c=q.count,steps=0,got=null;
       for(let t=q.t;t<T;t++){const [b,next]=step(m2,c,t);steps++;if(b!==null&&c===i){got=b;break}c=next}
       ok(got===out[i],"checkpoint");ok(steps<=2*h,"checkpoint");
     }
   }
 }
 // Probability algebra in sixteenths: (1/16)P(small) <= error+P(small,timeout).
 for(let s=0;s<=16;s++)for(let z=0;z<=s;z++)for(let e=0;e<=16;e++)
   if(s<=16*(e+z))ok(16-s+z>=1-e,"overflow");
 return {...counts,total:Object.values(counts).reduce((x,y)=>x+y,0)}
}
console.log(JSON.stringify(check(),null,2));
