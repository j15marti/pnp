
function main(compile,corpus,reg,peer){
 const R=[];
 for(const name of ["JOINT-24","RANDOM-3CNF-40"]){
 const c=corpus.instances.find(s=>s.id===name),r=reg.instances.find(s=>s.alias==="EB-"+name),g=compile(c),G=g.network;
 const auth={native:sha(J(G)),map:sha(J(g.source_map)),cnf:sha(c.dimacs),N:J(G).length*8,cnfN:c.dimacs.length*8};
 if(auth.native!==r.sha256||auth.map!==r.source_map_sha256||auth.cnf!==r.source_cnf.sha256||auth.N!==r.N_bits||auth.cnfN!==r.source_cnf.N_bits)throw Error("authentication");
 const out={name,auth,instance:r.instance_id,companion:r.source_cnf.instance_id,cases:[]};
 for(const kind of ["native","cnf"]){
 const start=Date.now(),b=kind==="native"?native(G):{F:cnfFactors(c),roots:c.nvars},E=early(b.F),Z=compress(E.F,"cache",6),V=replay(E.F,Z),I=reindex(Z.F),C=clauses(I.F);
 // Fixed source-only exact baseline. No peer order or labels.
 const H=hall(C),D=solve(C,[],1000000,10000),verify=D.s==="UNSAT"?check(C,D.t):null;
 out.cases.push({kind,roots:b.roots,early:E.stats,projection:Z.stats,projectionReplay:V,hall:{...H},baseline:{status:D.s,work:D.W,tree:D.t,verify},chart:serial(Z.F),trace:Z.compressed,vars:I.vars,ms:Date.now()-start});
 }
 // Only after source-only baseline; peer dependency verification, on exact CNF.
 if(name==="RANDOM-3CNF-40"){
 const C=c.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),seen=new Set(),groups=[];
 for(const ids of peer.packing.cert){
 const deg=new Map();let neg=0;
 for(const id of ids){if(seen.has(id)||!C[id-1]||C[id-1].length!==3)throw Error("peer disjointness/arity");seen.add(id);for(const l of C[id-1]){let x=Math.abs(l);deg.set(x,(deg.get(x)||0)+1);neg+=Number(l<0)}}
 if([...deg.values()].some(v=>v%2)||((ids.length+neg)&1)!==1)throw Error("peer parity");
 const vars=sort([...deg.keys()]),high=vars.filter(v=>deg.get(v)>2),clauses=ids.map(id=>C[id-1]);
 // independent exhaustive exact local optimum when <= 2^16 assignments. All local constraints retained.
 let min=Infinity,evenOnly=Infinity,witness=null,checks=0,feasible=0;
 if(vars.length<=16){for(let w=0;w<2**vars.length;w++){let ds=0,ok=true;for(const row of clauses){let k=0;for(const l of row){checks++;k+=Number(((w>>vars.indexOf(Math.abs(l)))&1)===Number(l>0))}ds+=Number(k%2===0);if(!k)ok=false}evenOnly=Math.min(evenOnly,ds);if(ok){feasible++;if(ds<min){min=ds;witness=w}}}}
 groups.push({ids,vars,high,clauses,neg,enumerated:vars.length<=16,checks,feasible,min:Number.isFinite(min)?min:null,evenOnly:Number.isFinite(evenOnly)?evenOnly:null,witness});
 }
 out.groups=groups;out.unused=C.map((_,i)=>i+1).filter(i=>!seen.has(i));
 // Authenticate provenance map against independent signed transport. Anchor-relative source bits.
 const n=native(G),map=n.map,reps=g.source_map.representative_ports,fp=reps.f,anchor=map[fp[0]],rel={};
 for(let i=1;i<=c.nvars;i++){const [p,s]=reps["x"+i], [root,t]=map[p];rel[i]={port:p,representativeSign:s,root,phase:t^s^anchor[1]^fp[1],anchorRoot:anchor[0]}}
 // Verify every local ternary source map occurrence, both anchor values; duplicate B rows are explicit.
 let portChecks=0;for(let v=0;v<G.types.length;v++){let own=g.source_map.vertex_provenance[v];if(G.types[v]!=="B")continue;let [_,id,j,h,k]=own;let row=g.source_map.ternary_clauses[j];let L=l=>["x"+Math.abs(l),Number(l<0)],expected=h===0?[L(row[0]),L(row[1]),["z"+j,0],["w"+j+"_0",0]]:[["z"+j,1],L(row[2]),["f",0],["w"+j+"_1",0]];
 expected.forEach(([key,s],i)=>{let [p,t]=reps[key],a=map[p],b=map[4*v+i];if(a[0]!==b[0]||(a[1]^t^s)!==b[1])throw Error("port adapter");portChecks++})}
 out.adapter={relative:rel,anchorPort:fp,anchor,portChecks,scope:"source-assisted only"};
 }
 R.push(out);
 }
 return R;
}

// Evaluate with pinned check.js; call main(compile,corpus,registry,peer).
