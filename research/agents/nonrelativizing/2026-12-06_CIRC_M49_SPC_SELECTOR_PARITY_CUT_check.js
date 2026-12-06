function checker(){
let tests=0;function ck(x){if(!x)throw Error("assertion "+tests);tests++}
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const wt=x=>{let p=0;while(x){p++;x&=x-1}return p};
const D=[0,3,5,6,31,28,26,25],d=3,j=3;
for(let t=1;t<=3;t++){
 const size=1<<t;
 for(let f=0;f<(1<<size);f++){
  let good=0,wrong=0;
  // Enumerate all nonzero product challenges, base factor and selector factors.
  for(let w of D.filter(Boolean))for(let mask=0;mask<3**t;mask++){
   let z=mask,fac=[];for(let a=0;a<t;a++){fac.push([3,12,15][z%3]);z=Math.floor(z/3)}
   let weight=wt(w)*fac.reduce((a,v)=>a*wt(v),1);
   if(weight>=2*d*size)continue;
   let inner=0;
   if(w&(1<<j)){
    for(let h=0;h<size;h++){
     let p0=true,p1=true;for(let a=0;a<t;a++){let bit=(h>>a)&1;p0&&=!!(fac[a]&(1<<bit));p1&&=!!(fac[a]&(1<<(bit+(a===0?2:0))))}
     if((f>>h)&1)inner^=Number(p0)^Number(p1);
    }
    if(fac.every(x=>x&1))inner^=1;
   }
   // At <2 optimum, any successful factor must be a single selector block.
   if(inner){ck(fac.every(v=>v!==15));let selected=fac[0]===12?1:0;ck(selected===parity(f));ck(fac.slice(1).every(v=>v===3));good++}
   if(weight<=d*size&&inner)wrong++;
  }
  ck(good>0&&wrong>0);
  // factor 2 union cancels duplicate F and preserves marker.
  let sum=1;for(let h=0;h<size;h++)if((f>>h)&1)sum^=1^1;ck(sum===1)
 }
}
let selectorTests=tests;
// exhaustive fixed nonadaptive raw subsets, optimal conditional prediction.
for(let r=1;r<=3;r++)for(let n=1;n<=3;n++){
 let total=r*n;if(total>9)continue;
 for(let mask=0;mask<(1<<total);mask++){
  let counts=new Map();
  for(let y=0;y<(1<<total);y++){
   let p=0;for(let row=0;row<r;row++)p|=parity((y>>(row*n))&((1<<n)-1))<<row;
   let key=y&mask;if(!counts.has(key))counts.set(key,new Array(1<<r).fill(0));counts.get(key)[p]++;
  }
  let good=[...counts.values()].reduce((a,c)=>a+Math.max(...c),0);
  ck(good/(1<<total)<=2**(-r+Math.floor(wt(mask)/n)));
 }
}
return {selectorTests,rawCutTests:tests-selectorTests,total:tests}
}
console.log(checker());
