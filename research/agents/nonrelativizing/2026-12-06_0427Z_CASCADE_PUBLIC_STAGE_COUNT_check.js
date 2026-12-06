function check(){
 let seed=123456789, checks=0, cases=0, admissions=0;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 const ck=(x,m)=>{checks++;if(!x)throw Error(m)};
 const perturb=(v)=>v+((rng()>>>29)&1?1:-1)*Math.floor(v/32);
 for(let v=0;v<4096;v++){let a=perturb(v);ck(32*a>=31*v&&32*a<=33*v,"relative count");ck((a===0)===(v===0),"zero");}
 const patterns=[["max","chance","min","chance"],["chance","min","chance","max"],["max","min","chance"],["chance","chance","chance"],["min","chance","max","chance","min"]];
 const m=4;
 function evaluate(types,leaves,theta,mode,choice={},fixed={}){
  function rec(k,h){
   if(k===types.length){
    const o=leaves[h];const v=o===1?8-theta:o===-1?-theta:0;
    if(mode==="lower"||mode==="upper"){
     const a=types.filter(x=>x==="chance").length;
     const small=31**a,large=33**a;
     return v*((mode==="lower")===(v>=0)?small:large);
    }
    return v;
   }
   let t=types[k],vals=Array.from({length:m},(_,j)=>rec(k+1,h*m+j));
   if(t==="chance"){
    if(mode==="approx"){
     let p=vals.reduce((a,v)=>a+Math.max(v,0),0),q=vals.reduce((a,v)=>a+Math.max(-v,0),0);
     let pp=perturb(p),qq=perturb(q);
     ck(32*pp>=31*p&&32*pp<=33*p&&32*qq>=31*q&&32*qq<=33*q,"node counts");
     return pp-qq;
    }
    return vals.reduce((a,v)=>a+v,0);
   }
   const key=k+":"+h;
   if(Object.prototype.hasOwnProperty.call(fixed,key)) return vals[fixed[key]];
   let v=t==="max"?Math.max(...vals):Math.min(...vals);
   choice[key]=vals.indexOf(v);return v;
  }return rec(0,0);
 }
 for(const types of patterns)for(let trial=0;trial<100;trial++){
  cases++;const leaves=Array.from({length:m**types.length},()=>{let x=(rng()>>>24)%10;return trial%5===0?(x===0?1:0):trial%5===1?(x===0?-1:0):x<3?-1:x<6?1:0});
  const k=types.filter(x=>x==="chance").length,den=32**k;
  for(const theta of [3,5]){
   let choice={},v=evaluate(types,leaves,theta,"approx",choice);
   let lo=evaluate(types,leaves,theta,"lower"),hi=evaluate(types,leaves,theta,"upper");
   ck(lo<=v*den&&v*den<=hi,"perturbed envelope");
   const truev=evaluate(types,leaves,theta===5?6:2,"exact");
   if(theta===5&&truev>0)ck(v>0,"honest row completeness");
   if(theta===3&&truev<0)ck(v<0,"honest col completeness");
   let fixed={};for(const [key,val] of Object.entries(choice)){if(types[Number(key.split(":")[0])]===(theta===5?"max":"min"))fixed[key]=val;}
   if(theta===5&&v>0){admissions++;ck(evaluate(types,leaves,4,"exact",{},fixed)>0,"extracted row soundness");}
   if(theta===3&&v<0){admissions++;ck(evaluate(types,leaves,4,"exact",{},fixed)<0,"extracted col soundness");}
  }
 }
 // Publicly disclosing a single hidden fair coin before the guessing action changes value.
 ck(Math.max(0+1,1+0)===1,"hidden coin numerator");
 ck(Math.max(0,1)+Math.max(1,0)===2,"public coin numerator");
 return {checks,cases,admissions,failures:0};
}
console.log(JSON.stringify(check()));
