export const clamp01=x=>Math.min(1,Math.max(0,x));
export const sm=(a,b,x)=>{
 const t=clamp01((x-a)/(b-a));
 return t*t*(3-2*t);
};
export const mix=(a,b,t)=>a+(b-a)*t;
export const arm=(h,e,w)=>({h,e,w});
export function mixArm(a,b,t){
 const lerp=(v,w)=>v.map((x,i)=>mix(x,w[i],t));
 return arm(lerp(a.h,b.h),lerp(a.e,b.e),lerp(a.w,b.w));
}
