/* Reproduce: node 2026-12-04_1917Z_ALT_WITNESS_CM_SORT_check.js */
function audit() {
 const stats={lists:0,clauses:0,gateTruthRows:0,pairChecks:0,definedIds:0};
 const fn=(op,a,b)=>op==="AND"?(a&b):op==="OR"?(a|b):+(a===b);
 for(const op of ["AND","OR","XNOR"])for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let z=0;z<2;z++){
   let pass=true;for(let u=0;u<2;u++)for(let v=0;v<2;v++)pass&&=(a!==u||b!==v||z===fn(op,u,v));
   if(pass!==(z===fn(op,a,b)))throw Error("gate");stats.gateTruthRows++;
 }
 function build(n){
   const m=2**Math.ceil(Math.log2(n)),w=Math.ceil(Math.log2(n**3+2));
   const stages=[];for(let k=2;k<=m;k*=2)for(let j=k/2;j>=1;j/=2)stages.push([k,j]);
   const L=stages.length,R=m/2,W=m*w,V=(L+1)*W+8*L*R*w+1,zero=V;
   const wire=(l,i,b)=>1+(l===L?0:l+1)*W+i*w+b;
   const aux=(l,r,b,h)=>1+(L+1)*W+(((l*R+r)*w+b)*8+h);
   const pair=(l,r)=>{const [k,j]=stages[l];const i=(Math.floor(r/j)*2*j)+(r%j);return [i,i+j,(i&k)===0]};
   function gate(l,r,g){
     const [i,j,asc]=pair(l,r),b=g<4*w?Math.floor(g/4):Math.floor((g-4*w)/6);
     const a=wire(l,i,b),c=wire(l,j,b),h=g<4*w?g%4:(g-4*w)%6;
     const A=(h)=>aux(l,r,b,h),sel=aux(l,r,0,3);
     if(g<4*w){
       const tail=b+1===w?zero:aux(l,r,b+1,3);
       return [["XNOR",a,c,A(0)],["AND",-a,c,A(1)],["AND",A(0),tail,A(2)],["OR",A(1),A(2),A(3)]][h];
     }
     return [["AND",sel,a,A(4)],["AND",-sel,c,A(5)],["AND",sel,c,A(6)],["AND",-sel,a,A(7)],["OR",A(4),A(5),wire(l+1,asc?i:j,b)],["OR",A(6),A(7),wire(l+1,asc?j:i,b)]][h];
   }
   const G=L*R*10*w,Q=4*G+W+1;
   const bit=(value,b)=>Math.floor(value/2**(w-1-b))%2;
   function clauseAt(q,x){
     if(q>=4*G){
       let k=q-4*G;if(k===W)return [-zero,-zero,-zero];
       const i=Math.floor(k/w),b=k%w,p=wire(0,i,b)*(bit(i<n?x[i]:n**3+1,b)?1:-1);return [p,p,p];
     }
     let g=Math.floor(q/4),l=Math.floor(g/(R*10*w)),r=Math.floor(g/(10*w))%R,h=g%(10*w),u=Math.floor((q%4)/2),v=q%2;
     const [op,a,b,z]=gate(l,r,h);
     return [u?-a:a,v?-b:b,fn(op,u,v)?z:-z];
   }
   const defined=new Set([zero]);for(let i=0;i<m;i++)for(let b=0;b<w;b++)defined.add(wire(0,i,b));
   for(let l=0;l<L;l++){
     const [k,j]=stages[l],direct=[];for(let i=0;i<m;i++)if((i^j)>i)direct.push([i,i^j,(i&k)===0]);
     for(let r=0;r<R;r++){if(String(pair(l,r))!==String(direct[r]))throw Error("pair");stats.pairChecks++;
       for(let g=0;g<10*w;g++){const z=gate(l,r,g)[3];if(defined.has(z))throw Error("duplicate gate definition");defined.add(z);}
     }
   }
   if(defined.size!==V||Math.max(...defined)!==V)throw Error("variable coverage");stats.definedIds+=V;
   function test(x){
     const v=new Uint8Array(V+1),lit=a=>a>0?v[a]:1-v[-a];
     for(let i=0;i<m;i++)for(let b=0;b<w;b++)v[wire(0,i,b)]=bit(i<n?x[i]:n**3+1,b);
     const execute=([op,a,b,z])=>{v[z]=fn(op,lit(a),lit(b));};
     for(let l=0;l<L;l++)for(let r=0;r<R;r++){
       for(let b=w-1;b>=0;b--)for(let h=0;h<4;h++)execute(gate(l,r,4*b+h));
       for(let g=4*w;g<10*w;g++)execute(gate(l,r,g));
     }
     const out=Array.from({length:n},(_,i)=>Array.from({length:w},(_,b)=>v[1+i*w+b]).reduce((a,b)=>2*a+b,0));
     if(String(out)!==String([...x].sort((a,b)=>a-b)))throw Error("sort");
     for(let q=0;q<Q;q++){if(!clauseAt(q,x).some(lit))throw Error("CNF");stats.clauses++;}
     stats.lists++;
   }
   return {test};
 }
 for(let n=2;n<=5;n++){const z=build(n);for(let j=0;j<4**n;j++)z.test(Array.from({length:n},(_,i)=>1+Math.floor(j/4**i)%4));}
 return stats;
}
console.log(JSON.stringify(audit()));
