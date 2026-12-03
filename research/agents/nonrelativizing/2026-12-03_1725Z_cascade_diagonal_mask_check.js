"use strict";
function check() {
  let comparisons=0, frontier=0, maxwin=0,minlose=0, boundchecks=0;
  let seed=123456789; const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
  function brute(rows,i,s){if(i===rows.length)return s===0;const [q,a,b]=rows[i],u=brute(rows,i+1,s&~a),v=brute(rows,i+1,s&~b);return q?u&&v:u||v}
  function pruned(rows,i,s,stat){if(!s)return true;if(i===rows.length)return false;const [q,a,b]=rows[i],u=s&~a,v=s&~b;
    if((u&v)===u)return pruned(rows,i+1,q?v:u,stat);
    if((u&v)===v)return pruned(rows,i+1,q?u:v,stat);
    stat.branches++;if(!(pop(u)<pop(s)&&pop(v)<pop(s)))throw Error("loss");
    const x=pruned(rows,i+1,u,stat),y=pruned(rows,i+1,v,stat);return q?x&&y:x||y;
  }
  for(let t=0;t<2000;t++){const r=1+rng()%8, d=1+rng()%8, all=(1<<r)-1,rows=Array.from({length:d},()=>[(rng()>>>24)&1,(rng()>>>16)&all,(rng()>>>16)&all]);for(let s=0;s<=all;s++){const stats={branches:0};if(brute(rows,0,s)!==pruned(rows,0,s,stats))throw Error("decision");comparisons++;if(stats.branches>2**pop(s)-1)throw Error("branch bound");boundchecks++}}
  for(const m of [1,2,4]){
    const r=4*m,all=(1<<r)-1,rows=[];
    for(let i=0;i<m;i++)rows.push([0,1<<(2*i),1<<(2*i+1)]);
    for(let bit=0;2**bit<m;bit++){let a=0,b=0;for(let i=0;i<m;i++){const pair=3<<(2*m+2*i);if((i>>bit)&1)a|=pair;else b|=pair;}rows.push([0,a,b]);}
    const vals=new Uint8Array(all+1);let w=0,l=0;
    for(let s=0;s<=all;s++){let A=true,B=false;for(let i=0;i<m;i++){if(((s>>(2*i))&3)===3)A=false;if(((s>>(2*m+2*i))&3)===0)B=true;}const v=brute(rows,0,s);if(v!==(A&&B))throw Error("gadget");vals[s]=+v;frontier++;}
    for(let s=0;s<=all;s++){let extremal=true;for(let i=0;i<r;i++){const b=1<<i;if(vals[s]&&!(s&b)&&vals[s|b])extremal=false;if(!vals[s]&&(s&b)&&!vals[s&~b])extremal=false;}if(extremal){if(vals[s])w++;else l++;}}
    if(w!==m*2**m||l!==m+2**m)throw Error("antichain count");maxwin+=w;minlose+=l;
  }
  let qbf=0;for(let t=0;t<1000;t++){const n=1+rng()%6,m=1+rng()%8,all=(1<<m)-1,qs=Array.from({length:n},()=>rng()>>>31),clauses=Array.from({length:m},()=>Array.from({length:1+rng()%3},()=>[rng()%n,rng()>>>31]));const rows=qs.map((q,i)=>{let a=0,b=0;clauses.forEach((c,j)=>{if(c.some(([v,p])=>v===i&&p===0))a|=1<<j;if(c.some(([v,p])=>v===i&&p===1))b|=1<<j;});return[q,a,b]});
    function direct(i,x){if(i===n)return clauses.every(c=>c.some(([v,p])=>((x>>v)&1)===p));const a=direct(i+1,x),b=direct(i+1,x|(1<<i));return qs[i]?a&&b:a||b;}
    if(direct(0,0)!==brute(rows,0,all))throw Error("CNF adapter");qbf++;
    for(let s=0;s<=all;s++){let p=true;for(let address=0;address<2**Math.ceil(Math.log2(m));address++)p=p&&!((s>>address)&1);if(p!==(s===0))throw Error("selector");}
  }
  return {comparisons,boundchecks,frontier,maxwin,minlose,qbf,failures:0};
}
console.log(JSON.stringify(check(),null,2));
