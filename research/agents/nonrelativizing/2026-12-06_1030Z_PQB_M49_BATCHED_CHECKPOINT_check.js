function check(){
let count=0,capchecks=0,policychecks=0;
const pc=x=>{let c=0;while(x){x&=x-1;c++;}return c;};
const seqs=(r)=>r===0?[[]]:seqs(r-1).flatMap(a=>[0,1,2,3].map(b=>[...a,b]));
for(let T=1;T<=7;T++){
const all=(1<<T)-1;
const memo=new Map();
function optimum(mask,bs){
if(!mask||!bs.length)return 0;
const key=mask+":"+bs.join(",");
if(memo.has(key))return memo.get(key);
let best=0;
for(let qs=0;qs<=all;qs++){
if(pc(qs)>bs[0])continue;
let parts=Array(pc(qs)+1).fill(0);
for(let j=0;j<T;j++)if((mask>>j&1)&&!(qs>>j&1)){
let rank=pc(qs&((1<<j)-1));parts[rank]|=1<<j;
}
let v=pc(mask&qs)+parts.reduce((s,p)=>s+optimum(p,bs.slice(1)),0);
best=Math.max(best,v);
}
memo.set(key,best);return best;
}
for(let r=1;r<=3;r++)for(const bs of seqs(r)){
const L=bs.reduce((p,b)=>p*(b+1),1)-1;
for(let mask=0;mask<=all;mask++){
if(optimum(mask,bs)!==Math.min(pc(mask),L))throw Error("capacity");
capchecks++;
}
const picks=Array.from({length:Math.min(T,L)},(_,i)=>i+1);
function evalPolicy(j,h,selected,rs){
if(!rs.length||!selected.length)return 0;
let b=Math.min(rs[0],selected.length), tail=rs.slice(1);
let gapCap=tail.reduce((p,v)=>p*(v+1),1)-1;
let gaps=[], probes=[], at=0;
for(let i=0;i<b;i++){
const g=Math.min(gapCap,selected.length-at-(b-i));
gaps.push(selected.slice(at,at+g));at+=g;probes.push(selected[at++]);
}
gaps.push(selected.slice(at));
if(gaps.some(g=>g.length>gapCap))throw Error("construction");
if(h&&probes.includes(j))return 1;
let branch=probes.filter(v=>v<j).length;
return evalPolicy(j,h,gaps[branch],tail);
}
let good=0;
for(let j=1;j<=T;j++)for(let h=0;h<=1;h++){let out=evalPolicy(j,h,picks,bs);if(out===h)good++;policychecks++;}
if(good!==T+Math.min(T,L))throw Error("success");
count++;
}
}
return {schedule_cases:count, exhaustive_mask_capacity_checks:capchecks, constructed_policy_world_checks:policychecks, failures:0};
}
console.log(JSON.stringify(check(), null, 2));
