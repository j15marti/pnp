// NKB-1 native signed-Horn backdoor height-gap checker. Exact integer arithmetic.
function run(){
 const assert=(p,m)=>{if(!p)throw Error(m)};
 function compile(q,k,edges){
  let X=q+4,L=q+2,sg=[],clauses=[],eq=[],pin=[];
  function v(s){sg.push(s);return sg.length-1}
  function add(d,a,b,c,soft=false){assert(new Set([a,b,c]).size===3,"proper");let helpful=[a,b,c].filter((i,j)=>sg[i]!==null&&sg[i]===(j===0?d:-d));assert(helpful.length<=1,"signed Horn");clauses.push({d,a,b,c,soft,help:helpful[0]})}
  function bank(s){let p=[null],r=[null];for(let j=1;j<=X;j++){p.push(v(s));r.push(v(s))}
   if(s===1){for(let j=2;j<=X;j++){add(1,p[j],p[j-1],r[j-1]);add(1,r[j],p[j-1],r[j-1]);add(1,p[j],p[j-1],r[X]);add(1,r[j],r[j-1],p[X])}}
   else{for(let j=X-1;j>=1;j--){add(-1,p[j],p[j+1],r[j+1]);add(-1,r[j],p[j+1],r[j+1]);add(-1,p[j],p[j+1],r[1]);add(-1,r[j],r[j+1],p[1])}}
   return [p,r]}
  let [u,uu]=bank(1),[d,dd]=bank(-1);
  function lift(t,delta){while(delta--){let z=v(1);add(1,z,t,u[X]);t=z}return t}
  for(let i=0;i<k;i++){
   let p=v(null);pin.push(p);eq.push([]);add(1,p,u[1],uu[1]);add(-1,p,d[L],dd[L]);
   for(let a=2;a<=q+1;a++){
    let h=v(1);add(1,h,p,u[a]);h=lift(h,L-a-1);
    let t=v(-1);add(-1,t,p,d[a]);let l=v(1);add(-1,u[a-1],l,t);l=lift(l,L-a);
    let z=v(1);add(1,z,h,l);eq[i][a]=z;
   }
  }
  for(let i=0;i<k;i++)for(let j=i+1;j<k;j++)for(let a=2;a<=q+1;a++)for(let b=2;b<=q+1;b++){
   if(a!==b&&edges.has([Math.min(a,b),Math.max(a,b)].join(",")))continue;
   let z=v(1);add(1,z,eq[i][a],eq[j][b]);add(-1,z,d[X],dd[X],true);
  }
  return {X,L,sg,clauses,eq,pin,u,uu,d,dd}
 }
 function sat(c,y){return c.d*(y[c.a]-y[c.b])>0||c.d*(y[c.a]-y[c.c])>0}
 function pressure(F,pins,cap,soft){
  let y=F.sg.map(s=>s===-1?cap:1); F.pin.forEach((p,i)=>y[p]=pins[i]);
  let changed=true;
  while(changed){changed=false;for(let c of F.clauses){
    if((c.soft&&!soft)||sat(c,y))continue;
    let h=c.help;if(h===undefined)return null;
    let z=h===c.a?(c.d===1?Math.min(y[c.b],y[c.c])+1:Math.max(y[c.b],y[c.c])-1):y[c.a]-c.d;
    if(z<1||z>cap)return null;assert((z-y[h])*F.sg[h]>0,"monotone");y[h]=z;changed=true;
  }}
  assert(F.clauses.every(c=>(c.soft&&!soft)||sat(c,y)),"source replay");return y;
 }
 let stats={graphs:0,instances:0,pinTuples:0,energyChecks:0,anchorChecks:0,equalityChecks:0,gapChecks:0,outOfRangeChecks:0};
 function tuples(q,k,fn,p=[]){if(p.length===k)return fn(p);for(let a=2;a<=q+1;a++)tuples(q,k,fn,p.concat(a))}
 function choose2(n){return n*(n-1)/2}
 for(let q=1;q<=4;q++){
  let pairs=[];for(let i=2;i<=q+1;i++)for(let j=i+1;j<=q+1;j++)pairs.push([i,j].join(","));
  for(let mask=0;mask<2**pairs.length;mask++){
   let E=new Set(pairs.filter((_,i)=>(mask>>i)&1)),omega=0;stats.graphs++;
   for(let z=1;z<2**q;z++){let a=[];for(let i=0;i<q;i++)if(z>>i&1)a.push(i+2);if(a.every((v,i)=>a.slice(i+1).every(w=>E.has([v,w].join(",")))))omega=Math.max(omega,a.length)}
   for(let k=1;k<=Math.min(4,q+1);k++){
    let F=compile(q,k,E),best=Infinity;stats.instances++;
    tuples(q,k,p=>{
     let y=pressure(F,p,F.X,false);assert(y!==null,"hard extension");stats.pinTuples++;
     for(let a=1;a<=F.X;a++)for(let bank of [F.u,F.uu,F.d,F.dd]){assert(y[bank[a]]===a,"anchor");stats.anchorChecks++}
     for(let i=0;i<k;i++)for(let a=2;a<=q+1;a++){assert((y[F.eq[i][a]]===F.L+1)===(p[i]===a),"equal");stats.equalityChecks++}
     let bad=0;for(let i=0;i<k;i++)for(let j=i+1;j<k;j++)if(p[i]===p[j]||!E.has([Math.min(p[i],p[j]),Math.max(p[i],p[j])].join(",")))bad++;
     let energy=F.clauses.filter(c=>c.soft&&!sat(c,y)).length;assert(energy===bad,"energy");stats.energyChecks++;best=Math.min(best,bad);
     if(q<=3){assert((pressure(F,p,F.X,true)!==null)===(bad===0),"decision");assert(pressure(F,p,F.X+1,true)!==null,"upper cap");stats.gapChecks+=2}
    })
    let a=Math.floor(k/omega),r=k%omega;assert(best===(omega-r)*choose2(a)+r*choose2(a+1),"Turan");
    let p=Array(k).fill(2);assert(pressure(F,p,F.X+1,true)!==null,"gap upper");assert(pressure(F,p,F.X-1,false)===null,"gap lower");stats.gapChecks+=2;
    p[0]=1;assert(pressure(F,p,F.X,false)===null,"pin low");p[0]=F.L;assert(pressure(F,p,F.X,false)===null,"pin high");stats.outOfRangeChecks+=2;
   }
  }
 }
 return stats;
}
console.log(JSON.stringify(run(),null,2));
