function count(dimacs,K,cap=12,reverse=false,scalar=false){
 const lines=dimacs.trim().split("\n"), [n,m]=lines.shift().split(" ").slice(2).map(Number), F=lines.map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));
 if(!Number.isSafeInteger(K*K*2))throw Error("cap too large");
 const occ=Array.from({length:n+1},()=>new Set()),fac=new Map(),alive=new Uint8Array(n+1).fill(1),buckets=Array.from({length:cap+1},()=>new Set()),width=new Int32Array(n+1).fill(-1);
 let next=0,reads=0,ops=0,score=0,inc=0,live=0,peak=0,generated=0,drop=0,constant=[1,0],eliminated=0,maxWidth=0,support=0;
 function mul(a,b,c,d){ops+=4;return [Math.min(K,a*c),Math.min(K,a*d+b*c)]}
 function add(s,t){
  for(let p=s.length-1;p>=0;p--){let bit=1<<p,eq=true;for(let i=0;i<(1<<s.length);i++)if(!(i&bit)){support++;if(t[2*i]!==t[2*(i|bit)]||t[2*i+1]!==t[2*(i|bit)+1]){eq=false;break}}
   if(eq){let nt=new Float64Array(t.length/2);for(let j=0;j<nt.length/2;j++){let i=(j&(bit-1))|((j&~(bit-1))<<1);nt[2*j]=t[2*i];nt[2*j+1]=t[2*i+1]}s=s.filter((_,j)=>j!==p);t=nt;drop++}}
  if(!s.length){constant=mul(...constant,...t);return}
  let id=next++;fac.set(id,{s,t});live+=t.length;peak=Math.max(peak,live);for(let v of s)occ[v].add(id);
 }
 function remove(id){let f=fac.get(id);for(let v of f.s)occ[v].delete(id);live-=f.t.length;fac.delete(id)}
 for(let c of F){let s=c.map(Math.abs).sort((a,b)=>a-b),t=new Float64Array(2*(1<<s.length));for(let j=0;j<t.length/2;j++)t[2*j+ +!c.some(l=>Boolean(j&(1<<s.indexOf(Math.abs(l))))===(l>0))]=1;add(s,t)}
 function scope(v){score++;let S=new Set();for(let id of occ[v])for(let u of fac.get(id).s){inc++;if(u!==v)S.add(u)}return [...S].sort((a,b)=>a-b)}
 function refresh(v){if(!alive[v])return;if(width[v]>=0&&width[v]<=cap)buckets[width[v]].delete(v);width[v]=scope(v).length;if(width[v]<=cap)buckets[width[v]].add(v)}
 for(let v=1;v<=n;v++)refresh(v);
 while(eliminated<n){let k=buckets.findIndex(b=>b.size);if(k<0)break;let v=buckets[k].values().next().value;if(reverse)for(let u of buckets[k])v=u;
  let s=scope(v),ids=[...occ[v]],fs=ids.map(id=>fac.get(id)),u=[v,...s],maps=fs.map(f=>f.s.map(z=>u.indexOf(z))),t=new Float64Array(2*(1<<k));if(s.length!==k)throw Error("stale");
  let y=scalar?new Uint8Array(n+1):null;
  for(let j=0;j<t.length/2;j++)for(let b=0;b<2;b++){let a=2*j+b,p=1,q=0;if(scalar){y[v]=b;for(let z=0;z<k;z++)y[s[z]]=(j>>z)&1}
   for(let z=0;z<fs.length;z++){let idx=0;if(scalar){let power=1;for(let w of fs[z].s){idx+=power*y[w];power*=2}}else for(let w=0;w<maps[z].length;w++)idx|=((a>>maps[z][w])&1)<<w;
    let f=fs[z].t;[p,q]=mul(p,q,f[2*idx],f[2*idx+1]);reads++;
   }t[2*j]=Math.min(K,t[2*j]+p);t[2*j+1]=Math.min(K,t[2*j+1]+q);ops+=2;
  }
  maxWidth=Math.max(maxWidth,k);generated+=t.length;buckets[k].delete(v);alive[v]=0;for(let id of ids)remove(id);add(s,t);for(let z of s)refresh(z);eliminated++;
 }
 return {n,m,K,cap,eliminated,maxWidth,count:eliminated===n?constant:null,reads,ops,score,inc,peakLiveCoefficients:peak,generated,drop,support};
}
module.exports=count;
if(require.main===module){const fs=require('fs');console.log(JSON.stringify(count(fs.readFileSync(process.argv[2],'utf8'),Number(process.argv[3]),Number(process.argv[4]||12)),null,2));}
