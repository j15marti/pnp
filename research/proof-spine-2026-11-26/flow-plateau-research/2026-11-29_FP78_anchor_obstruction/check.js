// FP78 independent exhaustive original-clause audit, packet recovery and growing telescoping controls
function audit(){
 const pop=x=>{let c=0;for(;x;x&=x-1)c++;return c};
 const build=(k,odd)=>{let packets=[],n=4*k-3;for(let j=0;j<3;j++)for(let i=0;i<k;i++){let v=[i+1];if(i>0)v.push(k+j*(k-1)+i);if(i<k-1)v.push(k+j*(k-1)+i+1);let rhs=Number(i===k-1&&j===2&&odd);let clauses=[];for(let a=0;a<2**v.length;a++)if((pop(a)&1)!==rhs)clauses.push(v.map((x,t)=>(a>>t&1)?-x:x));packets.push({v,rhs,clauses})}let clauses=packets.flatMap(p=>p.clauses),dimacs=`p cnf ${n} ${clauses.length}\n`+clauses.map(c=>c.join(" ")+" 0\n").join("");return {n,packets,clauses,dimacs}};
 const rows=[];let totalAssignments=0,totalClauseCalls=0,totalPairs=0;
 for(let k=2;k<=5;k++)for(let odd of [false,true]){
 let {n,packets,clauses,dimacs}=build(k,odd),B=2**k,h=Array(B).fill(Infinity),w=Array(B);
 for(let a=0;a<2**n;a++){let e=0;for(let c of clauses){totalClauseCalls++;if(!c.some(l=>Boolean(a>>(Math.abs(l)-1)&1)===(l>0)))e++}let b=a&(B-1);if(e<h[b]){h[b]=e;w[b]=a}totalAssignments++}
 for(let b=0;b<B;b++)if(h[b]!== (odd?1+(pop(b)&1):3*(pop(b)&1)))throw Error("energy");
 let mandatory=0;
 if(odd){for(let b=0;b<B;b++){let cover=[];for(let a=0;a<B;a++){let d=pop(a^b);totalPairs++;if(Math.abs(h[a]-h[b])>d)throw Error("Lipschitz");if(h[a]-d>0)cover.push(a)}if(!cover.length)throw Error("cover");if(pop(b)&1){if(cover.length!==1||cover[0]!==b)throw Error("mandatory");mandatory++}if(!cover.some(a=>pop(a)&1))throw Error("odd cover")}}
 // Independent source packet extraction: group by ordered sorted variable IDs and falsifying patterns.
 let groups=new Map();for(const c of clauses){let s=[...c].sort((a,b)=>Math.abs(a)-Math.abs(b)),key=s.map(Math.abs).join(",");if(!groups.has(key))groups.set(key,[]);groups.get(key).push(s)}
 let eq=[];for(const cs of groups.values()){let v=cs[0].map(Math.abs),p=cs.map(c=>c.reduce((s,l)=>s^(l<0?1:0),0));if(cs.length!==2**(v.length-1)||new Set(cs.map(c=>c.join(","))).size!==cs.length||!p.every(x=>x===p[0]))throw Error("packet");eq.push([v.reduce((m,i)=>m|(1<<(i-1)),0),1^p[0]])}
 let basis=new Map(),contradiction=false;for(let [mask,rhs] of eq){while(mask){let i=31-Math.clz32(mask);if(!basis.has(i)){basis.set(i,[mask,rhs]);break}let [m,r]=basis.get(i);mask^=m;rhs^=r}if(!mask&&rhs)contradiction=true}if(contradiction!==odd)throw Error("GE");
 rows.push({k,odd,n,clauses:clauses.length,N_bits:dimacs.length*8,exactMin:Math.min(...h),mandatory,sourcePackets:eq.length,rank:basis.size,witness:w[0],allResponses:h});
 }
 // growing symbolic cases: validate source extraction without enumerating states, via packet parity sum
 const growing=[];for(let k of [8,16,32,64,128,256,512])for(let odd of [false,true]){let {n,packets,clauses,dimacs}=build(k,odd);let allzero=clauses.filter(c=>c.every(l=>l>0)).length;if(allzero!==Number(odd))throw Error("witness");for(let j=0;j<3;j++){let vars=new Set(),rhs=0;for(let p of packets.slice(j*k,(j+1)*k)){rhs^=p.rhs;for(let i of p.v){if(vars.has(i))vars.delete(i);else vars.add(i)}}if(vars.size!==k||[...vars].some(i=>i>k)||rhs!==Number(j===2&&odd))throw Error("telescoping")}growing.push({k,odd,n,clauses:clauses.length,N_bits:dimacs.length*8,witnessEnergy:allzero,lower:odd?1:0,log2Mandatory:odd?k-1:null})}
 return {rows,totalAssignments,totalClauseCalls,totalPairs,growing}
}
console.log(JSON.stringify(audit(),null,2));
