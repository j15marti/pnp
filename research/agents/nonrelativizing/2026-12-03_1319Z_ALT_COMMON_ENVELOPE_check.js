function run(){
let n=4,M=1<<n,full=(1<<M)-1;
function cl(mask,kind){let R=mask;while(true){let S=R,arr=[];for(let x=0;x<M;x++)if(R>>x&1)arr.push(x);for(let a of arr)for(let b of arr)for(let c of arr){let t=kind==="A"?a^b^c:(a&b)|(a&c)|(b&c);S|=1<<t;}if(S===R)return R;R=S;}}
function closed(R,kind){let a=[];for(let x=0;x<M;x++)if(R>>x&1)a.push(x);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)for(let k=j+1;k<a.length;k++){let x=a[i],y=a[j],z=a[k],t=kind==="A"?x^y^z:(x&y)|(x&z)|(y&z);if(!(R>>t&1))return false;}return true;}
function env(R){if(!R)return 0;let S=full;for(let i=0;i<n;i++)for(let j=i;j<n;j++){let vals=0;for(let x=0;x<M;x++)if(R>>x&1)vals|=1<<(((x>>i)^(i===j?0:x>>j))&1);if(vals===3)continue;for(let x=0;x<M;x++)if(!(vals>>(((x>>i)^(i===j?0:x>>j))&1)&1))S&=~(1<<x);}return S;}
let A=0,B=0,both=0,checks=0,errors=0;
for(let R=0;R<=full;R++){let a=closed(R,"A"),b=closed(R,"B");if(a){A++;checks++;if(cl(R,"B")!==env(R))errors++;}if(b){B++;checks++;if(cl(R,"A")!==env(R))errors++;}if(a&&b){both++;checks++;if(env(R)!==R)errors++;}}
n=2;M=1<<n;full=(1<<M)-1;let pairs=0,certificateComparisons=0,losses=0,compatibleLosses=0;
for(let childType of ["A","B"]){let parentType=childType==="A"?"B":"A";for(let child=0;child<=full;child++)if(closed(child,childType))for(let parent=0;parent<=full;parent++)if(closed(parent,parentType)){pairs++;let E=env(child);let rootUnsat=(parent&E)===0;let exactUnsat=(parent&child)===0;let exists=false;for(let msg=0;msg<=full;msg++)if(closed(msg,parentType)&&(msg&child)===child){certificateComparisons++;if((msg&parent)===0)exists=true;}if(exists!==rootUnsat||rootUnsat&&!exactUnsat)errors++;if(exactUnsat&&!rootUnsat){losses++;if(E===child)compatibleLosses++;}}}
return {relations:65536,A,B,both,checks,pairs,certificateComparisons,losses,compatibleLosses,errors};
}
console.log(JSON.stringify(run(),null,2));
