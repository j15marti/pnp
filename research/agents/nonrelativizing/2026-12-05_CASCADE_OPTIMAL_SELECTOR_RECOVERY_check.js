function check(){
 let checks=0,pairs=0,promised=0,cores=0,near=0;
 function ok(x){checks++;if(!x)throw Error("assertion "+checks)}
 const formulas=[];
 // Literal 2*i+v means variable i equals v. Four units, plus all pairs.
 const clauses=[1,2,4,8,3,5,6,9,10,12];
 for(let mask=0;mask<16;mask++)formulas.push(clauses.slice(0,4).filter((_,j)=>mask>>j&1));
 let seed=7391;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let k=0;k<48;k++)formulas.push(Array.from({length:rnd()%7},()=>clauses[rnd()%clauses.length]));
 const sat=f=>[5,6,9,10].some(a=>f.every(c=>c&a));
 const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
 for(const F of formulas)for(const G of formulas){
  pairs++;let sat0=sat(F),sat1=sat(G),best=7,opts=[];
  for(let mask=0;mask<64;mask++){
   if(!(mask&3)||!(mask&12)||!(mask&48))continue;
   if(!F.every(c=>(mask&32)||(c&mask)))continue;
   if(!G.every(c=>(mask&16)||(c&mask)))continue;
   let z=pc(mask);if(z<best){best=z;opts=[]}if(z===best)opts.push(mask);cores++;
  }
  ok(best===3+Number(!sat0&&!sat1));
  for(const m of opts){ok(!!(m&48));if(best===3){ok(pc(m&48)===1);ok((m&16)?sat0:sat1)}}
  if(sat0!==sat1){promised++;for(const m of opts)ok((m&48)===(sat0?16:32));ok(best===3);ok((5|48)===53);}
 }
 // Each bad selector requires one excess, independently of whether the core is minimal.
 // Enumerate all binary vectors and repetition patterns for up to 8 bits.
 for(let n=1;n<=8;n++)for(let y=0;y<1<<n;y++)for(let a=0;a<1<<n;a++){let errors=pc(y^a);ok(errors<=n);let vol=0;for(let x=0;x<1<<n;x++)if(pc(x)<=errors)vol++;ok(vol>=1&&vol<=1<<n);near++;}
 // Repetition majority, t=3, n=3; fixed y=101.
 for(let mask=0;mask<512;mask++){let y=5,wrong=0,decoded=0;for(let i=0;i<3;i++){let a=(mask>>(3*i))&7;let v=(y>>i)&1;wrong+=v?3-pc(a):pc(a);if(pc(a)>=2)decoded|=1<<i;}ok(2*pc(decoded^y)<=wrong)}
 return {pairs,promised,cores,near,checks};
}
console.log(check());
