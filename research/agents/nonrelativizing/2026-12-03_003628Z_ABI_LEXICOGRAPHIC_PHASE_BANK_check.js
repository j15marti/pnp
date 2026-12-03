// ABI-LPB-1 deterministic finite checker; run node FILE.js
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
let seed=314159265;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
const aff=(a,x)=>parity(a.m&x)^a.c;
const phase=(q,x)=>q.reduce((s,m)=>s^((x&m)===m?1:0),0);
function payoff(terms,x){return phase(terms.find(t=>t.a===null||aff(t.a,x)).q,x)}
function signed(terms,x){let z=0n;for(let i=0;i<terms.length;i++){const t=terms[i];if(t.a===null||aff(t.a,x))z+=(phase(t.q,x)?1n:-1n)*(1n<<BigInt(terms.length-1-i))}return Number(z>0n)}
// solve affine system over y after fixing x; return particular solution and null basis
function fiber(rows,x,f,t){
 const a=rows.map(([l,b])=>[((l.m>>>f)&((1<<t)-1)),b^l.c^parity(l.m&x)]);
 const piv=[];let r=0;
 for(let j=0;j<t;j++){let i=a.findIndex((v,i)=>i>=r&&((v[0]>>>j)&1));if(i<0)continue;[a[i],a[r]]=[a[r],a[i]];for(let k=0;k<a.length;k++)if(k!==r&&((a[k][0]>>>j)&1)){a[k][0]^=a[r][0];a[k][1]^=a[r][1]}piv.push(j);r++}
 if(a.some(v=>v[0]===0&&v[1]))return null;
 let y=0;for(let i=0;i<r;i++)y|=a[i][1]<<piv[i];
 const basis=[];for(let j=0;j<t;j++)if(!piv.includes(j)){let v=1<<j;for(let i=0;i<r;i++)if((a[i][0]>>>j)&1)v|=1<<piv[i];basis.push(v)}
 return [y,basis];
}
function project(terms,x,f,t,target){
 const failed=[];
 for(const term of terms){const rows=term.a===null?failed:failed.concat([[term.a,1]]);
 const sol=fiber(rows,x,f,t);
 if(sol){const [y,v]=sol,ev=u=>phase(term.q,x|(u<<f)),q0=ev(y);if(q0===target)return true;
 for(let i=0;i<v.length;i++){if(ev(y^v[i])===target)return true;for(let j=0;j<i;j++)if(ev(y^v[i]^v[j])===target)return true}}
 if(term.a!==null)failed.push([term.a,0]);
 }return false;
}
let projections=0,priority=0,gate=0,selectors=0;
for(let trial=0;trial<3000;trial++){
 const f=rand(4),t=1+rand(4),n=f+t;const mons=[0];for(let i=0;i<n;i++){mons.push(1<<i);for(let j=0;j<i;j++)mons.push((1<<i)|(1<<j))}
 const J=1+rand(6),terms=[];for(let i=0;i<J;i++)terms.push({a:i===J-1?null:{m:rand(1<<n),c:rand(2)},q:mons.filter(()=>rand(101)<45)});
 for(let x=0;x<(1<<f);x++){
 let poss=[false,false];for(let y=0;y<(1<<t);y++){const u=x|(y<<f),b=payoff(terms,u);if(b!==signed(terms,u))throw Error("priority");priority++;poss[b]=true}
 for(let b=0;b<2;b++){if(project(terms,x,f,t,b)!==poss[b])throw Error("projection");projections++}
 }
}
for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let w=0;w<2;w++){
 const bad=((a===0&&w===1)||(a===1&&(w^b)===1));if(bad!==(w!==(a&b)))throw Error("AND guard");gate++;
}
// two gates: u=a AND b, v=NOT u; existential/universal gate owner
for(let a=0;a<2;a++)for(let b=0;b<2;b++){
 let E=false,U=true;
 for(let u=0;u<2;u++)for(let v=0;v<2;v++){
 const e=[u^(a&b),v^u^1];let all=true,any=false;
 for(let z=0;z<4;z++){const idx=(z&1)?0:(z&2)?1:2;
 const A=idx===2?v:1^e[idx],B=idx===2?v:e[idx];
 all&&=!!A;any||=!!B;selectors+=2;}
 E||=all;U&&=any;
 }if(+E!==(1^(a&b))||+U!==(1^(a&b)))throw Error("selectors")
}
console.log(JSON.stringify({projections,priority,gate,selectors,discrepancies:0}));