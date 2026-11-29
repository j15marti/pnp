function verifyGauge(F,D,hash){
 const copy=fs=>fs.map(t=>({vars:t.vars.slice(),rows:t.rows.slice()}));let f=copy(F),base=copy(F),vis=0,projectionVisits=0,ablationVisits=0,ablation=[];
 function gac(fs,pins,abl=false){let domains=new Map();for(let t of fs)for(let v of t.vars)domains.set(v,3);for(let [v,b] of pins)domains.set(v,1<<b);let live=fs.map(t=>t.rows.slice()),change=true;while(change){change=false;for(let j=fs.length-1;j>=0;j--){let t=fs[j],r=live[j].filter(w=>{if(abl)ablationVisits++;else vis++;return t.vars.every((v,i)=>domains.get(v)&(1<<((w>>i)&1)))});if(!r.length)return true;if(r.length!==live[j].length){change=true;live[j]=r}for(let i=0;i<t.vars.length;i++){let mask=0;for(let w of r)mask|=1<<((w>>i)&1);let old=domains.get(t.vars[i]),n=old&mask;if(!n)return true;if(n!==old){domains.set(t.vars[i],n);change=true}}}}return false}
 function comp(fs){for(let t of fs){let all=2**t.vars.length-1,S=new Set(t.rows);for(let w of t.rows){projectionVisits++;if(!S.has(w^all))throw Error("not complement closed")}}}
 let discharged=0,terminal=false;
 if(hash(JSON.stringify(f))!==D.origin)throw Error("origin");
 for(let e of D.events){if(hash(JSON.stringify(f))!==e.before)throw Error("wrong parent");comp(f);if(!f.some(t=>t.vars.includes(e.x))||!f.some(t=>t.vars.includes(e.y))||e.x===e.y)throw Error("invalid carriers");
 let p0=[[e.x,0],[e.y,0]],p1=[[e.x,0],[e.y,1]],a=gac(f,p0),b=gac(f,p1);
 if(a!==e.zeroNo||b!==e.oneNo||!a&&!b)throw Error("guard mismatch");
 ablation.push({x:e.x,y:e.y,zeroNo:gac(base,p0,true),oneNo:gac(base,p1,true)});
 if(e.terminal){if(!a||!b||e!==D.events[D.events.length-1])throw Error("terminal");terminal=true;break}
 if(a&&b||e.s!==Number(a))throw Error("bad equality");
 let next=[];for(let t of f){let v=[...new Set(t.vars.map(x=>x===e.y?e.x:x))].sort((a,b)=>a-b),r=[],S=new Set(t.rows);
 for(let w=0;w<2**v.length;w++){projectionVisits++;let z=0;for(let i=0;i<t.vars.length;i++){let x=t.vars[i],k=x===e.y?(((w>>v.indexOf(e.x))&1)^e.s):((w>>v.indexOf(x))&1);z|=k<<i}if(S.has(z))r.push(w)}
 next.push({vars:v,rows:r})}f=next;if(hash(JSON.stringify(f))!==e.after)throw Error("bad quotient");discharged++;
 }
 if(D.status==="UNSAT"&&!terminal)throw Error("no terminal proof");if(hash(JSON.stringify(f))!==D.finalResidual)throw Error("bad final");
 return {terminal,discharged,vis,projectionVisits,ablationVisits,ablation,finalResidual:D.finalResidual}
}
module.exports={verifyGauge};
