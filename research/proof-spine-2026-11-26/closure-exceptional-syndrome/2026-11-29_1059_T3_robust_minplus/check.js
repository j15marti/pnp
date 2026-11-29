"use strict";
function checks(){
  const assert=(b)=>{if(!b)throw Error("check failed")};
  const wt=x=>{let s=0;while(x){x&=x-1;s++}return s};
  const dist=(x,y)=>wt(x^y);
  let approximationPairs=0,centerTermEvaluations=0,smallThresholdTerms=0,anticodeSubsets=0,pinAssignments=0,pinnedPairs=0,rampProfiles=0;
  const results=[];
  for(let k=1;k<=7;k++){
    const n=1<<k;
    for(let r=0;r<=k;r++){
      let worst=0;
      const stride=1<<r;
      for(let x=0;x<n;x++)for(let y=0;y<n;y++){
        let v=Infinity;
        for(let z=0;z<n;z+=stride){v=Math.min(v,dist(x,z)+dist(y,z)-r);centerTermEvaluations++}
        const e=Math.abs(v-dist(x,y));assert(e<=r);worst=Math.max(worst,e);approximationPairs++;
      }
      results.push({k,r,terms:n/stride,worst});
    }
  }
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++)for(let d=-2;d<=2;d++){
    assert(!(a+c<=0&&b+d<=0&&a+d>0&&b+c>0));smallThresholdTerms++;
  }
  for(let k=1;k<=4;k++){
    const n=1<<k; const mx=Array(k+1).fill(0);
    for(let mask=1;mask<(1<<n);mask++){
      const set=[];for(let x=0;x<n;x++)if(mask>>x&1)set.push(x);
      let diameter=0;for(const x of set)for(const y of set)diameter=Math.max(diameter,dist(x,y));
      for(let D=diameter;D<=k;D++)mx[D]=Math.max(mx[D],set.length);
      anticodeSubsets++;
    }
    for(let D=0;D<=k;D++){let ball=0;for(let x=0;x<n;x++)if(wt(x)<=D)ball++;assert(mx[D]<=ball)}
    for(let x=0;x<n;x++)for(let y=0;y<n;y++){
      let satisfiable=false;
      for(let u=0;u<n;u++)for(let v=0;v<n;v++){
        let ok=true;
        for(let i=0;i<k;i++){const a=u>>i&1,b=v>>i&1;ok=ok&&(!a||!!b)&&(!!a||!b)&&a===(x>>i&1)&&b===(y>>i&1)}
        satisfiable ||= ok;pinAssignments++;
      }
      assert(satisfiable===(x===y));pinnedPairs++;
    }
  }
  function walk(s,cm,peak,t){if(t===8){assert(cm>=peak*(peak+1)/2);rampProfiles++;return}
    for(const d of [-1,0,1])if(s+d>=0)walk(s+d,cm+s+d,Math.max(peak,s+d),t+1);
  }walk(0,0,0,0);
  return {approximationPairs,centerTermEvaluations,smallThresholdTerms,anticodeSubsets,pinAssignments,pinnedPairs,rampProfiles,results};
}
console.log(JSON.stringify(checks(),null,2));
