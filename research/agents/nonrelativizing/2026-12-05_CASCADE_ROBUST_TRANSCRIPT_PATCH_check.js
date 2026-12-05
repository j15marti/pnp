"use strict";
function check(){
 let checks=0, games=0, partials=0, adaptive=0, random=0;
 const ok=(x)=>{checks++;if(!x)throw Error("assertion "+checks)};
 const pc=x=>{let s=0;for(;x;x&=x-1)s++;return s};
 const maskOf=v=>v.reduce((m,b)=>m|(1<<b),0);
 const bits=(m,k)=>Array.from({length:k},(_,i)=>i).filter(i=>m>>i&1);
 const strategies=(rows,k)=>rows.reduce((ss,r)=>ss.flatMap(s=>bits(r,k).map(b=>[...s,b])),[[]]);
 for(let a=1;a<=3;a++)for(let b=1;b<=3;b++){
  const count=(2**b-1)**a;
  for(let code=0;code<count;code++){
   let x=code;const rows=Array.from({length:a},()=>{const t=x%(2**b-1)+1;x=Math.floor(x/(2**b-1));return t});
   const ss=strategies(rows,b),kap=Math.min(...ss.map(s=>pc(maskOf(s))));
   const opt=ss.find(s=>pc(maskOf(s))===kap), O=maskOf(opt);games++;
   for(let sub=0;sub<2**a;sub++)for(const f of ss){
    const ids=bits(sub,a),F=maskOf(ids.map(i=>f[i]));
    const legal=ss.filter(s=>ids.every(i=>s[i]===f[i]));
    const exact=Math.min(...legal.map(s=>pc(maskOf(s))));
    let residual=b+1;
    for(let m=0;m<2**b;m++)if(!(m&F)&&rows.every(r=>r&F||r&m))residual=Math.min(residual,pc(m));
    ok(exact===pc(F)+residual);
    const patch=opt.map((v,i)=>sub>>i&1?f[i]:v);
    ok(patch.every((v,i)=>rows[i]>>v&1));
    ok(pc(maskOf(patch))<=kap+pc(F&~O));partials++;
   }
   for(const f of ss)for(let seed=0;seed<4;seed++){
    function run(s){let i=seed%a, trace=[], z=seed;for(let q=0;q<a+1;q++){let v=s[i];trace.push([i,v]);z=(z*3+v+1)%19;i=(i+v+seed+1)%a;if(z%5===0)break}return {trace,z}}
    let t=run(f),F=maskOf(t.trace.map(x=>x[1])),m=maskOf(f)&~O, d=pc(F&~O);
    let patch=opt.map((v,i)=>t.trace.some(x=>x[0]===i)?f[i]:v);
    ok(JSON.stringify(run(patch))===JSON.stringify(t));ok(pc(maskOf(patch))<=kap+d);adaptive++;
    for(let j=0;j<=pc(m);j++){
     let total=0,match=0;
     for(let J=0;J<2**b;J++)if(!(J&~m)&&pc(J)===j){
      total++;let g=opt.map((v,i)=>(O|J)>>f[i]&1?f[i]:v);
      ok(pc(maskOf(g))<=kap+j);
      if(JSON.stringify(run(g))===JSON.stringify(t))match++;
     }
     let choose=(n,k)=>{if(k<0||k>n)return 0;let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return Math.round(v)};
     ok(total===choose(pc(m),j));ok(match===choose(pc(m)-d,j-d));random++;
    }
   }
  }
 }
 for(let k=1;k<=8;k++){const rows=[1,...Array.from({length:k},(_,i)=>1|(1<<(i+1)))], ss=strategies(rows,k+1);for(let m=0;m<2**k;m++){let f=[0,...Array.from({length:k},(_,i)=>m>>i&1?i+1:0)];ok(pc(maskOf(f))===1+pc(m));ok(ss.some(s=>s.join()==f.join()))}}
 return {checks,games,partials,adaptive,random};
}
console.log(JSON.stringify(check()));
