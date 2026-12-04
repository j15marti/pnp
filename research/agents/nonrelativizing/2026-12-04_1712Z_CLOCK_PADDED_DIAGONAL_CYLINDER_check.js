// PDC-1 finite semantic control, not a TM timing benchmark.
const assert=(x)=>{if(!x)throw Error("assertion")};
const bin=n=>n.toString(2);
const pref=s=>"1".repeat(s.length)+"0"+s;
function take(s,i){let j=i;while(s[j]==="1")j++;assert(s[j]==="0");let k=j-i;assert(j+1+k<=s.length);return [s.slice(j+1,j+1+k),j+1+k]}
function enc(m,x,t){return pref(m)+pref(bin(x.length))+x+bin(t)}
function dec(s){let [m,i]=take(s,0),[nb,j]=take(s,i),n=parseInt(nb,2);return [m,s.slice(j,j+n),BigInt("0b"+s.slice(j+n))]}
let encs=0, cases=0, ontime=0, holes=0, defaults=[0,0];
for(let m of ["0","1","01","101"]){
 let p=pref(m);
 for(let n=p.length+1;n<=p.length+7;n++){
  for(let j=0;j<2**(n-p.length);j++){
   let x=p+bin(j).padStart(n-p.length,"0"), t=BigInt(n)**5n, b=x.endsWith("1")?1:0;
   let s=enc(m,x,t), [mm,xx,tt]=dec(s);
   assert(mm===m&&xx===x&&tt===t);assert(s.length===2*m.length+1+2*bin(n).length+1+n+bin(t).length);encs++;
   for(let cutoff=1;cutoff<=6;cutoff++)for(let r=0;r<=cutoff+2;r++)for(let v of [0,1,null]){
    let fast=r<=cutoff&&v!==null;
    let actual=fast?1-v:b;
    if(fast){assert(actual!==v);ontime++}
    else{assert(actual===b);holes++;defaults[b]++}
    cases++;
   }
  }
 }
}
console.log(JSON.stringify({encs,cases,ontime,holes,defaults}));
