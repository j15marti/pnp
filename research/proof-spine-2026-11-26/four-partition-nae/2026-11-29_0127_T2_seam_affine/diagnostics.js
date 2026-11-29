const fs=require('node:fs');
function diagnostics(data,corpus){
const pop=x=>{let k=0;while(x){k^=1;x&=x-1}return k};
function spectral(F,anchor){
let eqs=new Map(),transforms=0,checks=0,localPeriods=0,vars=new Set(F.flatMap(f=>f.v));vars.add(anchor);
function add(x){while(x){let p=x&-x;if(eqs.has(p))x^=eqs.get(p);else{eqs.set(p,x);break}}}
add(1n<<BigInt(anchor));
for(let f of F){if(!f.r.length)return {empty:true};let n=2**f.v.length,A=[];
for(let a=0;a<n;a++){let w=f.r.reduce((s,r)=>s+(pop(a&r)?-1:1),0);transforms+=f.r.length;if(w){A.push(a);let x=0n;f.v.forEach((v,j)=>{if((a>>j)&1)x|=1n<<BigInt(v)});add(x)}}
for(let h=0;h<n;h++){let p=A.every(a=>!pop(a&h)),q=f.r.every(r=>f.r.includes(r^h));checks+=f.r.length;if(p!==q)throw Error("period");if(p&&h)localPeriods++}}
return {globalPeriodDim:vars.size-eqs.size,localNonzeroPeriods:localPeriods,transforms,checks}}
function close(F,a){let M=new Map([[a,0]]),R=F.map(f=>({...f,r:f.r.slice()}));let change=true,scans=0;while(change){change=false;for(let f of R){f.r=f.r.filter(w=>{scans++;return f.v.every((v,j)=>!M.has(v)||M.get(v)===((w>>j)&1))});if(!f.r.length)return {R:null,scans};for(let j=0;j<f.v.length;j++){let v=f.v[j],b=(f.r[0]>>j)&1;if(!M.has(v)&&f.r.every(w=>((w>>j)&1)===b)){M.set(v,b);change=true}}}}return {R,scans}}
function feedback(dimacs){
let L=dimacs.trim().split("\n"),n=+L.shift().split(" ")[2],F=L.map(x=>x.trim().split(/\s+/).map(Number).slice(0,-1));let railChecks=0,tableChecks=0;
let rows=F.map(C=>{let T=0n,B=0n;for(let l of C){let p=1n<<BigInt(Math.abs(l)-1);if(l>0)T|=p;else B|=p}return {T,B}});
for(let [i,C] of F.entries()){let pos=C.filter(x=>x>0).length,neg=C.length-pos;let {T,B}=rows[i];if(T&B)continue;for(let l of C){let p=1n<<BigInt(Math.abs(l)-1);if(!((l>0?T:B)&p))throw Error("table");railChecks++}if(pos+neg!==C.length)throw Error("count")}
function score(x){let violated=0,zero=0;for(let i=0;i<F.length;i++){let k=0,s=0;for(let l of F[i]){tableChecks++;let b=Boolean(x&(1n<<BigInt(Math.abs(l)-1)));if(b===(l>0)){let v=l>0?1:-1;k+=v*v;s+=v}}if(!k)violated++;else if(s%3===0)zero++;let {T,B}=rows[i];if((k>0)!==Boolean((x&T)|((~x)&B)))throw Error("rail mismatch");railChecks++;}return [violated,zero]}
let tests=[];for(let init of [0n,(1n<<BigInt(n))-1n])for(let mode of ["table","residue"]){let x=init,a=score(x),start=a[0],moves=[],changed=0;while(a[0]){let best=null,first=null;for(let v=0;v<n;v++){let y=x^(1n<<BigInt(v)),b=score(y);if(b[0]>=a[0])continue;if(!first||b[0]<first.b[0])first={v,y,b};if(!best||b[0]<best.b[0]||(mode==="residue"&&b[0]===best.b[0]&&b[1]<best.b[1]))best={v,y,b}}if(!best)break;if(best.v!==first.v)changed++;x=best.y;a=best.b;moves.push(best.v+1)}tests.push({initial:init===0n?"false":"true",mode,start,end:a[0],moves,changed})}return {tests,railChecks,tableChecks}}
return data.results.map(r=>{let x=corpus.instances.find(x=>x.id===r.id),F=r.pre,sp=[{stage:"pre",...spectral(F,r.anchor)}],scans=0;let z=close(F,r.anchor);scans+=z.scans;F=z.R;if(F)sp.push({stage:"rootGAC",...spectral(F,r.anchor)});for(let [i,gone] of r.proof.entries()){for(let [j,w] of gone)F[j].r=F[j].r.filter(v=>v!==w);sp.push({stage:"postExclusions"+i,...spectral(F,r.anchor)});let z=close(F,r.anchor);scans+=z.scans;F=z.R;if(!F){sp.push({stage:"terminal",empty:true});break}sp.push({stage:"postGAC"+i,...spectral(F,r.anchor)})}return {id:r.id,spectral:sp,spectralClosureScans:scans,feedback:feedback(x.dimacs)}})
}
console.log(JSON.stringify(diagnostics(JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));
