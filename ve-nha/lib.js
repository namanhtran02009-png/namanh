import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,p)=>a+(b-a)*p,ramp=(t,a,b)=>clamp((t-a)/(b-a));
export const ease=p=>{p=clamp(p);return p*p*p*(p*(p*6-15)+10)},outC=p=>1-Math.pow(1-clamp(p),3);
export const back=p=>{p=clamp(p);return 1+2.4*Math.pow(p-1,3)+1.4*Math.pow(p-1,2)};
export const bounce=p=>{p=clamp(p);const n=7.5625,d=2.75;if(p<1/d)return n*p*p;if(p<2/d)return n*(p-=1.5/d)*p+.75;if(p<2.5/d)return n*(p-=2.25/d)*p+.9375;return n*(p-=2.625/d)*p+.984375};
export const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lerp(k[i-1][1],k[i][1],ease((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1]};
// Vector keyframes as a Hermite spline, so the camera never stops at a key.
export const spline=(t,k)=>{const n=k.length-1;if(t<=k[0][0])return k[0].slice(1);if(t>=k[n][0])return k[n].slice(1);let i=0;while(t>=k[i+1][0])i++;const h=k[i+1][0]-k[i][0],p=(t-k[i][0])/h;
  const m=(j,c)=>{if(j==0||j==n)return 0;const a=(k[j][c]-k[j-1][c])/(k[j][0]-k[j-1][0]),b=(k[j+1][c]-k[j][c])/(k[j+1][0]-k[j][0]);return a*b<=0?0:2*a*b/(a+b)}; // monotone: no overshoot
  return k[i].slice(1).map((v,q)=>{const c=q+1,p2=p*p,p3=p2*p;return(2*p3-3*p2+1)*v+(p3-2*p2+p)*h*m(i,c)+(-2*p3+3*p2)*k[i+1][c]+(p3-p2)*h*m(i+1,c)})};
const mats={};export const M=(col,rough=.75,o={})=>{const k=col+rough+JSON.stringify(o);return mats[k]??=new THREE.MeshStandardMaterial({color:col,roughness:rough,...o})};
export const add=(g,geo,mat,x=0,y=0,z=0,o={})=>{const m=new THREE.Mesh(geo,typeof mat=='string'?M(mat):mat);m.position.set(x,y,z);m.castShadow=o.cast??true;m.receiveShadow=true;if(o.rot)m.rotation.set(...o.rot);if(o.s)m.scale.set(...o.s);g.add(m);return m};
// box by its base centre: y is the bottom
export const box=(g,w,h,d,mat,x,y,z,o={})=>add(g,o.r===0?new THREE.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,2,Math.min(o.r??.03,w/2.01,h/2.01,d/2.01)),mat,x,y+h/2,z,o);
export const cyl=(g,r1,r2,h,mat,x,y,z,o={})=>add(g,new THREE.CylinderGeometry(r1,r2,h,o.seg||24),mat,x,y+h/2,z,o);
export const ball=(g,r,mat,x,y,z,o={})=>add(g,new THREE.SphereGeometry(r,20,14),mat,x,y,z,o);
export const cv=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return[e,e.getContext('2d')]};
const soft=(()=>{const[e,c]=cv(128,128),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128);return new THREE.CanvasTexture(e)})();
export const blobMat=(col,op,add=false)=>new THREE.MeshBasicMaterial({map:soft,color:col,transparent:true,opacity:op,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,toneMapped:!add});
export const softTex=soft;
