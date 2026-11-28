function binaryProbe(F,H,cap=800000,gauge=false){
 let events=0,checks=0,learned=[],closed=false,limit=false;const tick=()=>{if(events===cap)throw Error("CAP");events++};
 const vars=H.map(v=>v+1).sort((a,b)=>a-b),n=vars.length,ix=new Map(vars.map((v,i)=>[v,i])),rows=F.map(c=>c.map(l=>(ix.get(Math.abs(l))+1)*Math.sign(l))),occ=Array.from({length:2*n},()=>[]);
 const index=l=>2*(Math.abs(l)-1)+(l<0?1:0);
 if(gauge&&n)rows.push([1]);for(let [i,c] of rows.entries())for(let l of c)occ[index(l)].push(i);
 function up(guard){let a=new Int8Array(n),remaining=Int32Array.from(rows,c=>c.length),Q=[],head=0;const set=l=>{let j=Math.abs(l)-1,s=Math.sign(l);if(a[j]===-s)return false;if(!a[j]){a[j]=s;Q.push(l)}return true};for(let c of rows){tick();if(!c.length)return {no:true};if(c.length===1&&!set(c[0]))return {no:true}}for(let l of guard)if(!set(l))return {no:true};while(head<Q.length){let l=Q[head++];for(let r of occ[index(-l)]){tick();if(--remaining[r]===0)return {no:true};if(remaining[r]===1){let s=0;for(let u of rows[r]){tick();if(a[Math.abs(u)-1]!==-Math.sign(u))s=u}if(!s||!set(s))return {no:true}}}}return {no:false,a}}
 function add(c){let key=c.join(",");if(learned.some(x=>x.join(",")===key))return;let i=rows.length;rows.push(c);for(let l of c)occ[index(l)].push(i);learned.push(c)}
 // Every imported clause has RUP replay against exact preceding clause prefix.
 function candidate(c){checks++;if(up(c.map(x=>-x)).no){add(c);return true}return false}
 let baseUnits=0,pairTests=0,unitTests=0;
 try{let first=up([]);if(first.no)closed=true;else{baseUnits=first.a.filter(x=>x).length;for(let i=1;i<=n&&!closed;i++)for(let s of [1,-1]){unitTests++;if(candidate([i*s])&&up([]).no){closed=true;break}}for(let i=1;i<=n&&!closed;i++)for(let j=i+1;j<=n&&!closed;j++)for(let a of [1,-1])for(let b of [1,-1]){pairTests++;if(candidate([i*a,j*b])&&up([]).no){closed=true;break}}}}catch(e){if(e.message!=="CAP")throw e;limit=true}
 let acquired=events;let orig=l=>vars[Math.abs(l)-1]*Math.sign(l);return {gauge,baseUnits,unitTests,pairTests,checks,learned:learned.map(c=>c.map(orig)),closed,limit,events:acquired,scope:"guarded when gauge=true; complement symmetry checked by caller"}
}
module.exports={binaryProbe};
