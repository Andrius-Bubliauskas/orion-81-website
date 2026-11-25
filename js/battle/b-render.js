/* (c) 2026 Andrius Bubliauskas. All rights reserved. */
(function () {
'use strict';
var O81B = window.O81B = window.O81B || {};
var gl, ctx, F, core, s, TN, NP, TOT, wd, bt, pr, un, hv, pv, hb, sk, sp, ev, tx, fb, fw, fh, nIn, wk, wv;
var sv, sf, pe, ph, lk, waits, jq, cp, hc, ce, ms, mn;
var LF = [.6, .6, .6, .6, 5, 2, 12];
var tl = new Float32Array(6), cnt, off, cur, pnt, qa = new Float32Array(4), qb = new Float32Array(4), zv = [0, 0, 0, 0, 0];
var SN = 1.2, SW = 3.5, GC = .55, GK = 9, GA = .85, HS = 18, CC = 600, NPR = 9, PI2 = 6.2831853, PP = [0.416, 0.4, 0.376], pc;
var V3 = '#version 300 es\n', PR = 'precision highp float;\n';
var ROT = 'vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}\n';

var VBD = V3 + 'void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}';

var OUT = 'out vec3 vN;out vec3 vW;out vec3 vL;out vec3 vLn;out float vTn;out float vGl;out float vBd;out float vHt;' +
'flat out float vTe;flat out float vA;flat out float vI;flat out float vDk;out float vSd;out vec3 vBc;';
var VHL = V3 + ROT + 'layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in float aTn;' +
'layout(location=3) in float aGl;layout(location=4) in float aBd;layout(location=5) in vec3 aIP;layout(location=6) in float aIS;' +
'layout(location=7) in vec4 aIQ;layout(location=8) in float aIT;layout(location=9) in float aIA;layout(location=10) in float aII;layout(location=14) in float aMd;layout(location=15) in float aIK;' +
'uniform mat4 uVP;uniform float uDk;' + OUT +
'void main(){vec3 w=aIP+rot(aIQ,aP*aIS);vN=rot(aIQ,aN);vW=w;vL=aP*aIS;vLn=aN;vHt=0.;vSd=1.;vBc=vec3(0.);vDk=aIP.z<-250.?uDk:0.;vTn=aTn*255./128.;vGl=aGl*(1.-float((int(aIK+.5)>>int(aMd+.5))&1));vBd=aBd;vTe=aIT;vA=aIA;vI=aII;gl_Position=uVP*vec4(w,1.);}';

var VWR = V3 + ROT + 'layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in float aTn;' +
'layout(location=3) in float aGl;layout(location=4) in float aBd;layout(location=5) in float aMd;layout(location=6) in float aNb;layout(location=7) in float aDs;' +
'uniform mat4 uVP;uniform vec4 uA[52];uniform vec4 uWr,uWs;' + OUT +
'void main(){int k=int(aMd+.5);vec4 T=uA[2*k],q=uA[2*k+1];vec3 p=aP*uWr.x;vec3 w=T.xyz+rot(q,p);vN=rot(q,aN);vW=w;vL=p;vLn=aN;' +
'vHt=aNb<254.5?max(T.w,uA[2*int(aNb+.5)].w):T.w;vSd=aDs;vBc=vec3(gl_VertexID%3==0,gl_VertexID%3==1,gl_VertexID%3==2);vTn=aTn*255./128.;vGl=aGl*(1.-float((int(uWs.y+.5)>>k)&1));vBd=aBd;vTe=uWr.y;vA=uWr.z;vI=uWr.w;vDk=uWs.x;gl_Position=uVP*vec4(w,1.);}';

var BYS = 'const float BY[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);';
var DTH = 'if(vA<1.){ivec2 c=ivec2(gl_FragCoord.xy)&3;if(vA<=(BY[c.y*4+c.x]+.5)/16.)discard;}';
var TNM = 'c=pow(max(c,0.),vec3(1./2.2));vec3 e=max(c-.45,0.);c=min(c,vec3(.45))+.13*(1.-exp(-e/.13));o=vec4(c,1.);}';

var FHL = V3 + PR + 'uniform vec3 uEye,uLD,uLC,uLA,uPaint,uGP;uniform vec3 uTm[2];uniform float uMode,uPl,uPm;' +
'in vec3 vN;in vec3 vW;in vec3 vL;in vec3 vLn;in float vTn;in float vGl;in float vBd;in float vHt;in float vSd;in vec3 vBc;flat in float vTe;flat in float vA;flat in float vI;flat in float vDk;out vec4 o;' + BYS +
'void main(){if(uMode>1.5){float n=vI+1.;o=vec4(n/255.,1.,mod(n*n*37.+n*73.+41.,256.)/255.,1.);return;}' + DTH +
'vec3 n=normalize(vN);vec3 v=normalize(uEye-vW);vec3 tm=uTm[int(vTe+.5)];float b=step(.5,vBd);' +
'vec3 d=min(vec3(1.),mix(uPaint,tm,b)*vTn);float fp=uPm*(uEye.z-vW.z)/uEye.z,fd=uPl*clamp((8./fp-3.)/3.,0.,1.);' +
'if(fd>0.){vec3 an=abs(vLn);vec2 g=(an.y>=an.x&&an.y>=an.z?vL.xz:(an.x>=an.z?vL.zy:vL.xy))/8.;vec2 ce=floor(g),fr=fract(g);' +
'float t=(fract(sin(dot(ce,vec2(11.7461,69.318)))*41719.2873)-.5)*.06;float sd=min(min(fr.x,1.-fr.x),min(fr.y,1.-fr.y))*8.;' +
't=mix(t,-.03,.8*(1.-smoothstep(0.,max(.3,fp),sd)));d*=1.+fd*t;}' +
'vec3 c=pow(d,vec3(2.2))*(uLA+uLC*max(0.,dot(n,uLD)));' +
'c+=vec3(pow(1.-abs(dot(n,v)),3.)*.05)+uGP*(vGl*.5)+pow(tm,vec3(2.2))*(.15*b);' +
'c*=mix(vec3(1.),vec3(.8,.85,1.),vDk);float em=min(vBc.x,min(vBc.y,vBc.z)),sd=max(vSd,em/max(fwidth(em),1e-6)*.0375*(length(dFdx(vL))+length(dFdy(vL)))*(1.-smoothstep(0.,.03,vSd))),sg=(1.-smoothstep(.075,.225,sd))*smoothstep(0.,.12,vHt);if(sg>0.)c+=mix(vec3(1.,.3,.07),vec3(1.,.88,.5),vHt*vHt)*(sg*(vHt*.9+.45));' +
'if(!gl_FrontFacing)c*=.4;' + TNM;

var VCH = V3 + ROT + 'layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in float aSh;' +
'layout(location=3) in vec3 aCP;layout(location=4) in float aCS;layout(location=5) in vec4 aCQ;layout(location=6) in vec3 aCC;' +
'layout(location=7) in float aCG;layout(location=8) in float aCA;layout(location=9) in float aCK;' +
'uniform mat4 uVP;uniform float uMpp,uD;out vec3 vN;flat out vec3 vC;flat out float vG;flat out float vA;' +
'void main(){if(abs(aSh-aCK)>.5){gl_Position=vec4(2.,2.,2.,1.);return;}vN=rot(aCQ,aN);vC=aCC;vG=aCG;vA=aCA;float z=max(aCS,max(14.,7.*uMpp*(uD-aCP.z)/uD));gl_Position=uVP*vec4(aCP+rot(aCQ,aP*z),1.);}';

var FCH = V3 + PR + 'uniform vec3 uLD,uLC,uLA;in vec3 vN;flat in vec3 vC;flat in float vG;flat in float vA;out vec4 o;' + BYS +
'void main(){' + DTH + 'vec3 n=normalize(vN);vec3 c=pow(min(vC*1.25,vec3(1.)),vec3(2.2))*(uLA+uLC*max(.33,dot(n,uLD)));' +
'if(!gl_FrontFacing)c*=.8;c+=vec3(1.,.5,.14)*(vG*1.7);' + TNM;

var VMK = V3 + ROT + 'layout(location=0) in vec3 aP;layout(location=5) in vec3 aIP;layout(location=6) in float aIS;layout(location=7) in vec4 aIQ;' +
'layout(location=8) in float aIT;layout(location=9) in float aIA;layout(location=11) in float aIX;layout(location=13) in float aIV;' +
'uniform mat4 uVP;uniform float uWide;flat out float vX;flat out float vK;flat out float vA;' +
'void main(){vX=aIX;vK=aIT+2.*uWide;vA=aIA*aIV;gl_Position=uVP*vec4(aIP+rot(aIQ,aP*aIS),1.);}';

var FMK = V3 + PR + 'flat in float vX;flat in float vK;flat in float vA;out vec4 o;' +
'void main(){vec4 r=vec4(0.);r[int(vK+.5)]=min(1.,vA*(vK<1.5?.85:.6)*vX);o=r;}';

var FBL = V3 + PR + 'uniform sampler2D uT;uniform vec2 uDir,uStep;uniform float uWt[7];out vec4 o;' +
'void main(){vec2 uv=gl_FragCoord.xy/vec2(textureSize(uT,0));vec4 a=vec4(0.);' +
'for(int i=-6;i<=6;i++){float w=uWt[abs(i)];vec2 k=uDir*float(i);a.rg+=texture(uT,uv+k*uStep.x).rg*w;a.ba+=texture(uT,uv+k*uStep.y).ba*w;}o=a;}';

var FCP = V3 + PR + 'uniform sampler2D uM,uG;uniform vec2 uRes;uniform vec3 uTd[2];uniform vec3 uCap;uniform float uSub;uniform vec4 uCh;out vec4 o;' +
'void main(){vec2 uv=gl_FragCoord.xy/uRes;vec4 m=texture(uM,uv)*uCh,g=texture(uG,uv)*uCh;' +
'float cv=smoothstep(.003,.02,max(max(m.r,m.g),max(m.b,m.a)));vec2 q=vec2(g.r+g.b,g.g+g.a)*(1.-cv*uSub);' +
'q=uCap.x*(1.-exp(-uCap.y*q));vec3 c;if(uSub>.5)c=q.x>=q.y?uTd[0]*q.x:uTd[1]*q.y;else{c=uTd[0]*q.x+uTd[1]*q.y;c*=min(1.,.55/max(max(c.r,c.g),max(c.b,.001)));}' +
'o=vec4(c,uCap.z*max(q.x,q.y)/uCap.x);}';

// a narrow window zooms out (over 2 m a pixel): lines dim as the cube of 2 over m, sparks as its first power; no change at 2 m or less
var VST = V3 + 'layout(location=0) in vec3 aA;layout(location=1) in vec3 aB;layout(location=2) in vec2 aW;layout(location=3) in vec3 aC;' +
'layout(location=4) in vec3 aS;layout(location=5) in float aK;uniform mat4 uVP;uniform vec3 uEye;uniform float uMpp,uD;' +
'out vec2 vU;flat out vec3 vCo;flat out vec3 vSh;' +
'const float AL[6]=float[6](0.,0.,1.,0.,1.,1.);const float AC[6]=float[6](-1.,1.,-1.,1.,1.,-1.);' +
'void main(){int id=gl_VertexID;float al=AL[id],u=AC[id];vec3 p=mix(aA,aB,al);vec3 d=aB-aA;vec3 s=cross(d,uEye-p);float l=length(s);' +
's=l>1e-4?s/l:vec3(1.,0.,0.);float hw=max(aW.x,.7*uMpp*(uD-p.z)/uD);p+=s*(u*hw);float kd=min(1.,2./uMpp);kd*=kd*kd*aK;' +
'vU=vec2(u,mix(1.,1.-aW.y,al));vCo=aC*kd;vSh=aS*kd;gl_Position=uVP*vec4(p,1.);}';

var FST = V3 + PR + 'in vec2 vU;flat in vec3 vCo;flat in vec3 vSh;out vec4 o;' +
'void main(){float u=vU.x;float a=u/.28,b=u/.8;o=vec4((vCo*exp(-a*a)+vSh*exp(-b*b)*(1.-abs(u)))*vU.y,1.);}';

var VSP = V3 + 'layout(location=0) in vec4 aA;layout(location=1) in vec4 aC;layout(location=2) in vec4 aS;uniform mat4 uVP;uniform float uMpp,uD;' +
'out vec2 vUV;flat out vec3 vCo;flat out vec3 vSh;' +
'const float CX[6]=float[6](-1.,1.,-1.,1.,1.,-1.);const float CY[6]=float[6](-1.,-1.,1.,-1.,1.,1.);' +
'void main(){int id=gl_VertexID;vec2 c=vec2(CX[id],CY[id]);float r=max(aA.w,.001);float h=max(r,.8*uMpp*(uD-aA.z)/uD);' +
'vec2 q=c*(h/r);float ca=cos(aS.w),sa=sin(aS.w);vUV=vec2(ca*q.x+sa*q.y,ca*q.y-sa*q.x);float kd=min(1.,2./uMpp);vCo=aC.rgb*aC.a*kd;vSh=aS.xyz;gl_Position=uVP*vec4(aA.xy+c*h,aA.z,1.);}';

var FSP = V3 + PR + 'in vec2 vUV;flat in vec3 vCo;flat in vec3 vSh;out vec4 o;' +
'void main(){float d=length(vUV);int k=int(vSh.x+.5);float a=vSh.y,b=vSh.z,g;' +
'if(k==0){g=mix(exp(-3.*d),exp(-25.*d*d),a)*(1.-smoothstep(.7,1.,d));}' +
'else if(k==1){float w=max(b,.01);float x=(d-a)/w;g=exp(-x*x)*(1.-smoothstep(.9,1.,d));}' +
'else if(k==2){g=1.-smoothstep(.75,1.,d);}' +
'else if(k==4){float e=max(0.,1.-d*d);g=e*e;}' +
'else if(k==5){float w=1.-a,u=clamp((vUV.x-a)/w,0.,1.),y=vUV.y/(w*(.08+.25*u));g=step(a,vUV.x)*exp(-y*y*1.5)*smoothstep(0.,.08,u)*(1.-u)*(1.-u);}' +
'else{float l=max(a,.05);vec2 q=abs(vUV);g=exp(-q.y*q.y*400.)*max(0.,1.-q.x/l)+exp(-q.x*q.x*400.)*max(0.,1.-q.y/l)+.6*exp(-30.*d*d);}' +
'o=vec4(vCo*g,1.);}';

function sh(t, src) {
  var x = gl.createShader(t);
  gl.shaderSource(x, src); gl.compileShader(x);
  return x;
}
function startAll() {
  var d = [[VBD, ctx.scenery.backdrop.frag], [VHL, FHL], [VMK, FMK], [VST, FST], [VSP, FSP], [VBD, FBL], [VBD, FCP], [VWR, FHL], [VCH, FCH]], i, p;
  for (i = 0; i < NPR; i++) {
    sv[i] = sh(gl.VERTEX_SHADER, d[i][0]); sf[i] = sh(gl.FRAGMENT_SHADER, d[i][1]);
    p = gl.createProgram();
    gl.attachShader(p, sv[i]); gl.attachShader(p, sf[i]); gl.linkProgram(p);
    pr[i] = p;
  }
  pe = gl.getExtension('KHR_parallel_shader_compile');
}
function linkOne(i) {
  var ok = gl.getProgramParameter(pr[i], gl.LINK_STATUS);
  if (ok) { gl.deleteShader(sv[i]); gl.deleteShader(sf[i]); return true; }
  gl.getShaderParameter(sv[i], gl.COMPILE_STATUS); gl.getShaderParameter(sf[i], gl.COMPILE_STATUS);
  return false;
}
function linkStep() {
  var i, all = true;
  if (pe && ph === 1) {
    for (i = 0; i < NPR; i++) if (!gl.getProgramParameter(pr[i], pe.COMPLETION_STATUS_KHR)) all = false;
    if (!all && waits < 2000) { waits++; return 2; }
  }
  if (!linkOne(lk++)) return -1;
  if (lk >= NPR) ph = 2;
  return 0;
}
function locs(p, names) {
  var o = {}, a = names.split(' '), i;
  for (i = 0; i < a.length; i++) o[a[i]] = gl.getUniformLocation(p, a[i]);
  return o;
}
function ab(loc, data, size, type, norm) {
  var b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, 0, 0);
  return b;
}
function ia(loc, size, stride, o) {
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, o);
  gl.vertexAttribDivisor(loc, 1);
}
function ib(bytes) {
  var b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.DYNAMIC_DRAW);
  return b;
}
function hullVAO(m, cap) {
  var v = gl.createVertexArray(), b, bf = [];
  gl.bindVertexArray(v);
  bf.push(ab(0, m.pos, 3, gl.FLOAT, false), ab(1, m.nrm, 3, gl.FLOAT, false),
    ab(2, m.tone, 1, gl.UNSIGNED_BYTE, true), ab(3, m.glow, 1, gl.UNSIGNED_BYTE, true), ab(4, m.band, 1, gl.UNSIGNED_BYTE, true));
  b = ib(cap * HS * 4);
  ia(5, 3, 72, 0); ia(6, 1, 72, 12); ia(7, 4, 72, 16); ia(8, 1, 72, 32); ia(9, 1, 72, 36); ia(10, 1, 72, 40); ia(11, 1, 72, 44); ia(13, 1, 72, 64); ia(15, 1, 72, 68);
  gl.bindVertexArray(null);
  return { v: v, b: b, n: m.n, bf: bf };
}
function modsOf(ty, m) {
  var md = new Uint8Array(m.n), i, k;
  for (i = 0; i < m.n; i += 3) {
    k = Math.min(25, core.mod(ty, m, i) | 0);
    md[i] = md[i + 1] = md[i + 2] = k;
  }
  return md;
}
function wreckVAO(h, ty, m, md) {
  var v = gl.createVertexArray(), i, nb = new Uint8Array(m.n), ds = new Uint8Array(m.n), c;
  nb.fill(255); ds.fill(255);
  gl.bindVertexArray(v);
  for (i = 0; i < 5; i++) {
    gl.bindBuffer(gl.ARRAY_BUFFER, h.bf[i]); gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i < 2 ? 3 : 1, i < 2 ? gl.FLOAT : gl.UNSIGNED_BYTE, i > 1, 0, 0);
  }
  ab(5, md, 1, gl.UNSIGNED_BYTE, false);
  c = { v: v, n: m.n, nb: ab(6, nb, 1, gl.UNSIGNED_BYTE, false), ds: ab(7, ds, 1, gl.UNSIGNED_BYTE, true) };
  gl.bindVertexArray(null);
  jq.push({ c: c, pos: m.pos, md: md, nb: nb, ds: ds, sc: ty.scale || 1, n: m.n, ph: 0, i: 0, hd: null, nx: null, mk: 0 });
  return c;
}
function cellh(a, b, c, mk) {
  return (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & mk;
}
function seam() {
  var j = jq[0], n, p, md, hd, nx, mk, i, x, y, z, a, b, c, u, v, w, e, d, bs, bm, q, cs, ops = 0;
  if (!j) return 0;
  n = j.n; p = j.pos; md = j.md; q = j.sc / 20; cs = 20 / j.sc;
  if (!j.hd) {
    for (mk = 1; mk < 2 * n; mk <<= 1);
    j.mk = mk - 1; j.hd = new Int32Array(mk).fill(-1); j.nx = new Int32Array(n);
    j.bb = new Float32Array(156); for (i = 0; i < 26; i++) { j.bb[i * 6] = j.bb[i * 6 + 1] = j.bb[i * 6 + 2] = 1e9; j.bb[i * 6 + 3] = j.bb[i * 6 + 4] = j.bb[i * 6 + 5] = -1e9; }
  }
  hd = j.hd; nx = j.nx; mk = j.mk;
  if (j.ph === 0) {
    for (a = 0; a < 8000 && j.i < n; a++, j.i++) {
      i = j.i;
      e = cellh(Math.floor(p[i * 3] * q), Math.floor(p[i * 3 + 1] * q), Math.floor(p[i * 3 + 2] * q), mk);
      nx[i] = hd[e]; hd[e] = i;
      for (b = 0, e = md[i] * 6; b < 3; b++) { j.bb[e + b] = Math.min(j.bb[e + b], p[i * 3 + b]); j.bb[e + 3 + b] = Math.max(j.bb[e + 3 + b], p[i * 3 + b]); }
    }
    if (j.i >= n) {
      j.ph = 1; j.i = 0; j.rk = new Float32Array(26);
      for (i = 0; i < 26; i++) j.rk[i] = Math.min(1, Math.max(j.bb[i * 6 + 3] - j.bb[i * 6], j.bb[i * 6 + 4] - j.bb[i * 6 + 1], j.bb[i * 6 + 5] - j.bb[i * 6 + 2]) * j.sc / 60) || 1;
    }
    return 0;
  }
  for (; j.i < n && ops < 16000; j.i++) {
    i = j.i; x = p[i * 3]; y = p[i * 3 + 1]; z = p[i * 3 + 2];
    a = Math.floor(x * q); b = Math.floor(y * q); c = Math.floor(z * q);
    bs = cs * cs; bm = 255; ops += 27;
    for (u = -1; u < 2; u++) for (v = -1; v < 2; v++) for (w = -1; w < 2; w++) {
      for (e = hd[cellh(a + u, b + v, c + w, mk)]; e >= 0; e = nx[e]) {
        ops++;
        if (md[e] === md[i]) continue;
        d = (p[e * 3] - x) * (p[e * 3] - x) + (p[e * 3 + 1] - y) * (p[e * 3 + 1] - y) + (p[e * 3 + 2] - z) * (p[e * 3 + 2] - z);
        if (d < bs) { bs = d; bm = md[e]; }
      }
    }
    j.nb[i] = bm; j.ds[i] = bm === 255 ? 255 : Math.min(255, Math.round(Math.sqrt(bs) / cs * 76.5 / Math.max(.05, j.rk[md[i]])));
  }
  if (j.i >= n) {
    gl.bindBuffer(gl.ARRAY_BUFFER, j.c.nb); gl.bufferData(gl.ARRAY_BUFFER, j.nb, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, j.c.ds); gl.bufferData(gl.ARRAY_BUFFER, j.ds, gl.STATIC_DRAW);
    jq.shift();
  }
  return 0;
}
function tri(a, p, q, r, k) {
  var ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
  var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
  a.push(p[0], p[1], p[2], nx / l, ny / l, nz / l, k, q[0], q[1], q[2], nx / l, ny / l, nz / l, k, r[0], r[1], r[2], nx / l, ny / l, nz / l, k);
}
function chipMesh() {
  var a = [], A, B, C, D, E, G, ax, sg, c, f, v, H = [.32, .26, .2], b;
  tri(a, [-.5, -.4, 0], [.5, -.5, .05], [.4, .5, 0], 0); tri(a, [-.5, -.4, 0], [.4, .5, 0], [-.55, .35, -.05], 0);
  A = [-.5, -.15, -.1]; B = [-.5, .15, -.1]; C = [0, -.1, .15]; D = [0, .2, .15]; E = [.5, -.2, -.05]; G = [.5, .05, -.05];
  tri(a, A, B, C, 1); tri(a, B, D, C, 1); tri(a, C, D, E, 1); tri(a, D, G, E, 1);
  A = [-.3, -.4, -.1]; B = [.35, -.3, -.1]; C = [0, .55, -.05]; D = [0, 0, .3];
  tri(a, A, B, C, 2); tri(a, A, B, D, 2); tri(a, B, C, D, 2); tri(a, C, A, D, 2);
  for (ax = 0; ax < 3; ax++) for (sg = -1; sg < 2; sg += 2) {
    f = [];
    for (c = 0; c < 4; c++) {
      v = [0, 0, 0]; v[ax] = sg * H[ax];
      v[(ax + 1) % 3] = (c === 1 || c === 2 ? 1 : -1) * H[(ax + 1) % 3];
      v[(ax + 2) % 3] = (c > 1 ? 1 : -1) * H[(ax + 2) % 3];
      f.push(v);
    }
    tri(a, f[0], f[1], f[2], 3); tri(a, f[0], f[2], f[3], 3);
  }
  cp = { v: gl.createVertexArray(), b: 0, n: a.length / 7 };
  gl.bindVertexArray(cp.v);
  b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
  cp.b = ib(CC * 64);
  ia(3, 3, 64, 0); ia(4, 1, 64, 12); ia(5, 4, 64, 16); ia(6, 3, 64, 32); ia(7, 1, 64, 44); ia(8, 1, 64, 48); ia(9, 1, 64, 52);
  gl.bindVertexArray(null);
}
function step() {
  var i, p, m, n, d;
  if (ph === 0) { startAll(); ph = 1; return 0; }
  if (ph === 1) return linkStep();
  i = s++;
  if (i < NPR) {
    d = i === 0 ? 'uRes uPx uMpp uCamY uT uTheme uQ' :
      i === 1 ? 'uVP uEye uLD uLC uLA uPaint uGP uTm uMode uPl uPm uDk' :
      i === 8 ? 'uVP uLD uLC uLA uMpp uD' :
      i === 7 ? 'uVP uEye uLD uLC uLA uPaint uGP uTm uMode uPl uPm uA uWr uWs' :
      i === 2 ? 'uVP uWide' : i === 5 ? 'uT uDir uStep uWt' : i === 6 ? 'uM uG uRes uTd uCap uSub uCh' :
      i === 3 ? 'uVP uEye uMpp uD' : 'uVP uMpp uD';
    un[i] = locs(pr[i], d);
    return 0;
  }
  i -= NPR;
  if (i < TN) {
    m = ctx.ships.build(i);
    if (!m || !m.n) return -1;
    hv[i] = hullVAO(m, 100);
    p = ctx.ships.types[i].paint;
    for (n = 0; n < 3; n++) bt[i * 3 + n] = p[n];
    wd[i] = ctx.ships.types[i].cls === 'S' ? 0 : 1;
    if (wd[i]) {
      n = modsOf(ctx.ships.types[i], m);
      gl.bindVertexArray(hv[i].v); ab(14, n, 1, gl.UNSIGNED_BYTE, false); gl.bindVertexArray(null);
    }
    wv[i] = wd[i] ? wreckVAO(hv[i], ctx.ships.types[i], m, n) : null;
    return 0;
  }
  i -= TN;
  if (i < NP) {
    m = ctx.scenery.props[i].build();
    pv[i] = m && m.n ? hullVAO(m, 300) : null;
    p = ctx.scenery.props[i].paint || (m && m.paint) || PP;
    for (n = 0; n < 3; n++) pc[i * 3 + n] = p[n];
    return 0;
  }
  i -= NP;
  if (i === 4) { chipMesh(); return 0; }
  if (i > 0) { glowOne(i - 1); return 0; }
  sk = { v: gl.createVertexArray(), b: 0 };
  gl.bindVertexArray(sk.v); sk.b = ib(4096 * 64);
  ia(0, 3, 64, 0); ia(1, 3, 64, 12); ia(2, 2, 64, 24); ia(3, 3, 64, 32); ia(4, 3, 64, 44); ia(5, 1, 64, 56);
  sp = { v: gl.createVertexArray(), b: 0 };
  gl.bindVertexArray(sp.v); sp.b = ib(4096 * 48);
  ia(0, 4, 48, 0); ia(1, 4, 48, 16); ia(2, 4, 48, 32);
  ev = gl.createVertexArray();
  gl.bindVertexArray(null);
  return 0;
}

function hullUni(i) {
  var u = un[i], l = F.light;
  gl.useProgram(pr[i]);
  gl.uniformMatrix4fv(u.uVP, false, F.vp); gl.uniform3fv(u.uEye, F.eye);
  gl.uniform3fv(u.uLD, l.dir); gl.uniform3fv(u.uLC, l.color); gl.uniform3fv(u.uLA, l.ambient);
  gl.uniform3fv(u.uTm, tl); gl.uniform1f(u.uMode, F.mode === 2 ? 2 : 0);
  gl.uniform1f(u.uPm, F.mpp / F.px); gl.uniform1f(u.uPl, 0); gl.uniform1f(u.uDk, 0);
  return u;
}
function drawProps() {
  var f = F, h = f.cssH * f.mpp / 2, y0 = f.bgY - h - 1700, y1 = f.bgY + h + 1700, k, j, i, n, zs = ctx.scenery.zones, it, o, a, q, u, cy, pp, l, w = pnt;
  for (k = 0; k < 5; k++) { cy = -2000 * k; zv[k] = cy >= y0 && cy <= y1; }
  u = hullUni(1);
  for (i = 0; i < pv.length; i++) {
    if (!pv[i]) continue;
    n = 0;
    for (k = 0; k < 5; k++) {
      if (!zv[k]) continue;
      it = zs[k].near;
      for (j = 0; j < it.length && n < 300; j++) {
        o = it[j];
        if (o.prop !== i || (f.tier === 0 && o.p[2] >= 500)) continue;
        a = o.axis; l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1;
        core.qaxis(a[0] / l, a[1] / l, a[2] / l, PI2 * o.turns * f.t / 60, qa, 0);
        core.qmul(qa, 0, o.q, 0, qb, 0);
        q = n * HS; pp = o.p;
        w[q] = pp[0]; w[q + 1] = pp[1] - 2000 * k; w[q + 2] = pp[2]; w[q + 3] = o.s;
        w[q + 4] = qb[0]; w[q + 5] = qb[1]; w[q + 6] = qb[2]; w[q + 7] = qb[3];
        w[q + 8] = 0; w[q + 9] = 1; w[q + 10] = 0;
        n++;
      }
    }
    if (!n) continue;
    gl.uniform3f(u.uPaint, pc[i * 3], pc[i * 3 + 1], pc[i * 3 + 2]);
    gl.uniform3f(u.uGP, Math.pow(pc[i * 3], 2.2), Math.pow(pc[i * 3 + 1], 2.2), Math.pow(pc[i * 3 + 2], 2.2));
    gl.bindBuffer(gl.ARRAY_BUFFER, pv[i].b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, w, 0, n * HS);
    gl.bindVertexArray(pv[i].v); gl.drawArraysInstanced(gl.TRIANGLES, 0, pv[i].n, n);
    R.draws++; R.tris += n * pv[i].n / 3;
  }
}
function hz(a, b) {
  var n = Math.imul(a + 1, 374761393) + Math.imul(b + 1, 668265263) | 0;
  n = Math.imul(n ^ n >>> 13, 1274126177);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}
function rb(i) {
  var s = F.SH[i], r = F.SR[i], h;
  if (!(s > 0) || F.SO[i] > .5) return 0;
  s = Math.min(1, s);
  if (s < .25) { h = hz(i, Math.floor(6 * F.t) % 360); s = h < .3 ? 0 : h < .65 ? s : Math.min(.5, 2.2 * s); }
  return r < 1.5 ? s * r / 1.5 : s;
}
function fillShips(fx) {
  var f = F, i, t, n = f.n, w = hb.w, q, c, P = f.P, Q = f.Q, on = f.on, V = f.V, hd = fx && fx.hid, dk = fx && fx.DK, h;
  for (t = 0; t < TN; t++) { cnt[t] = 0; hc[t] = 0; }
  for (i = 0; i < n; i++) if (on[i] && V[i] > 0) { t = f.ty[i]; cnt[t]++; if (hd && hd[i] === 1) hc[t]++; }
  for (t = 0, c = 0; t < TN; t++) { off[t] = c; cur[t] = c; c += cnt[t]; ce[t] = c; }
  nIn = c;
  for (i = 0; i < n; i++) {
    if (!on[i] || !(V[i] > 0)) continue;
    t = f.ty[i]; h = hd && hd[i] === 1; q = (h ? --ce[t] : cur[t]++) * HS;
    w[q] = P[i * 3]; w[q + 1] = P[i * 3 + 1]; w[q + 2] = P[i * 3 + 2]; w[q + 3] = f.DS[i];
    w[q + 4] = Q[i * 4]; w[q + 5] = Q[i * 4 + 1]; w[q + 6] = Q[i * 4 + 2]; w[q + 7] = Q[i * 4 + 3];
    w[q + 8] = f.tm[i]; w[q + 9] = f.AL[i]; w[q + 10] = i;
    w[q + 11] = rb(i); w[q + 16] = V[i]; w[q + 17] = dk ? dk[i] : 0;
  }
  for (t = 0; t < TN; t++) if (cnt[t]) {
    gl.bindBuffer(gl.ARRAY_BUFFER, hv[t].b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, w, off[t] * HS, cnt[t] * HS);
  }
}
function drawShips(wide) {
  var t, n, u = hullUni(1);
  gl.uniform3f(u.uGP, 1, .75, .45); gl.uniform1f(u.uDk, 1);
  for (t = 0; t < TN; t++) {
    n = cnt[t] - hc[t];
    if (n < 1 || wd[t] !== wide) continue;
    gl.uniform3f(u.uPaint, bt[t * 3], bt[t * 3 + 1], bt[t * 3 + 2]); gl.uniform1f(u.uPl, wd[t]);
    gl.bindVertexArray(hv[t].v); gl.drawArraysInstanced(gl.TRIANGLES, 0, hv[t].n, n);
    R.draws++; R.tris += n * hv[t].n / 3;
  }
}
function drawWrecks(fx) {
  var n = Math.min(fx.nw | 0, 6), W = fx.W, k, b, t, u, c, q;
  if (n < 1 || !W) return;
  u = hullUni(7);
  gl.uniform3f(u.uGP, 1, .75, .45); gl.uniform1f(u.uPl, 1); gl.disable(gl.CULL_FACE);
  for (k = 0; k < n; k++) {
    b = k * 216; t = W[b + 1] | 0;
    if (!(W[b + 3] > 0) || !(t >= 0 && t < TN) || !wv[t] || (F.mode === 2 && (W[b + 4] | 0) !== 0)) continue;
    c = wv[t]; q = ctx.ships.types[t];
    gl.uniform3f(u.uPaint, bt[t * 3], bt[t * 3 + 1], bt[t * 3 + 2]);
    gl.uniform4f(u.uWr, q.scale, W[b + 5], W[b + 3], W[b]);
    gl.uniform4f(u.uWs, W[b + 10] < -250 ? 1 : 0, W[b + 6], 0, 0);
    gl.uniform4fv(u.uA, W, b + 8, 208);
    gl.bindVertexArray(c.v); gl.drawArrays(gl.TRIANGLES, 0, c.n);
    R.draws++; R.tris += c.n / 3;
  }
  gl.enable(gl.CULL_FACE);
}
function drawChips(fx) {
  var n = Math.min(fx.nc | 0, CC), u = un[8], l = F.light;
  if (n < 1 || !fx.C || !cp) return;
  gl.useProgram(pr[8]); gl.disable(gl.CULL_FACE);
  gl.uniformMatrix4fv(u.uVP, false, F.vp); gl.uniform3fv(u.uLD, l.dir); gl.uniform3fv(u.uLC, l.color); gl.uniform3fv(u.uLA, l.ambient);
  gl.uniform1f(u.uMpp, F.mpp); gl.uniform1f(u.uD, F.D);
  gl.bindBuffer(gl.ARRAY_BUFFER, cp.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, fx.C, 0, n * 16);
  gl.bindVertexArray(cp.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, cp.n, n);
  R.draws++; R.tris += n * cp.n / 3;
  gl.enable(gl.CULL_FACE);
}
function mkTex(w, h) {
  var t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function sizeGlow() {
  var w = (F.cw + 1) >> 1, h = (F.ch + 1) >> 1, i, f;
  if (tx[0] && w === fw && h === fh) return;
  for (i = 0; i < 3; i++) { if (tx[i]) { gl.deleteTexture(tx[i]); gl.deleteFramebuffer(fb[i]); } }
  fw = w; fh = h;
  for (i = 0; i < 3; i++) {
    tx[i] = mkTex(w, h); f = fb[i] = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx[i], 0);
  }
  gl.bindTexture(gl.TEXTURE_2D, null);
}
function glowOne(k) {
  var f;
  if (!k) { fw = (gl.drawingBufferWidth + 1) >> 1; fh = (gl.drawingBufferHeight + 1) >> 1; }
  tx[k] = mkTex(fw, fh); f = fb[k] = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx[k], 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, null);
}
function drawMask() {
  var f = F, t, n, u = un[2];
  sizeGlow();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb[0]); gl.viewport(0, 0, fw, fh);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE);
  gl.useProgram(pr[2]); gl.uniformMatrix4fv(u.uVP, false, f.vp);
  for (t = 0; t < TN; t++) {
    n = cnt[t] - hc[t];
    if (n < 1) continue;
    gl.uniform1f(u.uWide, wd[t]);
    gl.bindVertexArray(hv[t].v); gl.drawArraysInstanced(gl.TRIANGLES, 0, hv[t].n, n);
    R.draws++; R.tris += n * hv[t].n / 3;
  }
  gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND);
  u = un[5]; gl.useProgram(pr[5]); gl.bindVertexArray(ev);
  gl.uniform1fv(u.uWt, wk); gl.uniform2f(u.uStep, SN * f.px / 2.2, SW * f.px / 2.2); gl.uniform1i(u.uT, 0);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb[1]); gl.bindTexture(gl.TEXTURE_2D, tx[0]);
  gl.uniform2f(u.uDir, 1 / fw, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb[2]); gl.bindTexture(gl.TEXTURE_2D, tx[1]);
  gl.uniform2f(u.uDir, 0, 1 / fh); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, f.cw, f.ch);
  R.draws += 2; R.tris += 2;
}
function compose(c0, c1, c2, c3) {
  var f = F, u = un[6], m1 = f.mode === 1;
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(pr[6]);
  gl.uniform1i(u.uM, 0); gl.uniform1i(u.uG, 1); gl.uniform2f(u.uRes, f.cw, f.ch); gl.uniform3fv(u.uTd, f.team);
  gl.uniform3f(u.uCap, m1 ? 1 : GC, GK, m1 ? 0 : GA); gl.uniform1f(u.uSub, m1 ? 1 : 0); gl.uniform4f(u.uCh, c0, c1, c2, c3);
  gl.bindVertexArray(ev); gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tx[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tx[2]);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  R.draws++; R.tris++;
  gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
  gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
}
function ps(x, y, z, r, cr, cg, cb, al, k, a, b, an) {
  var o = mn * 12;
  if (o + 12 > ms.length || al <= .002) return;
  ms[o] = x; ms[o + 1] = y; ms[o + 2] = z; ms[o + 3] = r; ms[o + 4] = cr; ms[o + 5] = cg; ms[o + 6] = cb; ms[o + 7] = al;
  ms[o + 8] = k; ms[o + 9] = a || 0; ms[o + 10] = b || 0; ms[o + 11] = an || 0; mn++;
}
function lp(a, b, t) { return a + (b - a) * t; }
function dot(x, y, z, R, cr, cg, cb, al, a) { ps(x, y, z, 4 * R, cr, cg, cb, al, 0, a); }
function marks(fx, room) {
  var G = fx.G, n = Math.min(fx.ng | 0, 256), i, o, k, a, u, f, x, y, z, r, c, T = F.team, mp = F.mpp, sz, cr, cg, cb, al, L, e, d, j, sd;
  mn = 0;
  for (i = 0; i < n && mn < room; i++) {
    o = i * 12; k = G[o + 3] | 0; a = G[o + 4]; sz = G[o + 5];
    L = k === 5 && G[o + 10] > .5 ? 3 : LF[k];
    if (!(a >= 0 && a < L)) continue;
    u = a / L; f = 1 - u; x = G[o]; y = G[o + 1]; z = G[o + 2]; c = (F.tm[G[o + 9] | 0] | 0) * 3;
    cr = lp(T[c], 1, .3); cg = lp(T[c + 1], 1, .3); cb = lp(T[c + 2], 1, .3);
    if (k === 0) dot(x, y, z, Math.max(sz * .5, 1.8 * mp), cr, cg, cb, .55 * f * f, .8);
    else if (k === 1) {
      sd = (G[o + 11] * 65536) | 0; r = Math.max(sz, 3 * mp);
      for (j = 0; j < 4; j++) {
        e = hz(sd, j) * 6.2832; d = r * Math.sqrt(hz(sd, j + 9));
        dot(x + Math.cos(e) * d, y + Math.sin(e) * d, z, Math.max(sz * .1, 1.2 * mp), cr, cg, cb, .5 * f * (1 - .5 * hz(sd, j + 5)), 1);
      }
    } else if (k < 4) {
      r = Math.max(sz * (k === 2 ? 1.6 : 1.05), 3 * mp);
      ps(x, y, z, r, cr, cg, cb, (k === 2 ? .4 : .45) * f * f, 1, lp(.2, .95, u), Math.min(.12, Math.max(.03, 14 / r)));
    }
    else if (k === 4) {
      if (a < .8) { f = a / .8; cg = lp(.92, .5, f); cb = lp(.7, .12, f); cr = 1; al = lp(.7, .55, f); }
      else if (a < 2.5) { f = (a - .8) / 1.7; cr = lp(1, .6, f); cg = lp(.5, .12, f); cb = lp(.12, .05, f); al = lp(.55, .3, f); }
      else { cr = .6; cg = .12; cb = .05; al = .3 * (1 - (a - 2.5) / 2.5); }
      r = Math.max(sz * .5, 2 * mp);
      dot(x, y, z + r, r, cr, cg, cb, al, .7);
    } else if (k === 5) {
      d = G[o + 6]; e = G[o + 7]; r = Math.sqrt(d * d + e * e); sz *= .6 + .4 * Math.min(1, a / .4);
      al = .8 * Math.min(1, a / .08) * f;
      if (r < .2) ps(x, y, z + sz * .1, sz * .25, .82, .86, .95, al, 0, 0);
      else { c = sz * (.2 + .3 * r); ps(x + d * sz * .5, y + e * sz * .5, z + sz * .1, c, .82, .86, .95, al, 5, -r * sz * .5 / c, 0, Math.atan2(e, d)); }
    } else {
      r = Math.max(sz * .5, 1.6 * mp);
      dot(x, y, z + r, r * 1.6, lp(.9, .3, u), lp(.18, .05, u), lp(.05, .03, u), .35 * f, .35);
    }
  }
  return mn;
}
function drawFx(fx) {
  var f = F, u, n, m;
  gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
  n = Math.min(fx.nl | 0, 4096);
  if (n > 0) {
    u = un[3]; gl.useProgram(pr[3]);
    gl.uniformMatrix4fv(u.uVP, false, f.vp); gl.uniform3fv(u.uEye, f.eye); gl.uniform1f(u.uMpp, f.mpp); gl.uniform1f(u.uD, f.D);
    gl.bindBuffer(gl.ARRAY_BUFFER, sk.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, fx.L, 0, n * 16);
    gl.bindVertexArray(sk.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n);
    R.draws++; R.tris += n * 2;
  }
  n = Math.min(fx.ns | 0, 4096);
  m = fx.G ? marks(fx, 4096 - n) : 0;
  if (n + m > 0) {
    u = un[4]; gl.useProgram(pr[4]);
    gl.uniformMatrix4fv(u.uVP, false, f.vp); gl.uniform1f(u.uMpp, f.mpp); gl.uniform1f(u.uD, f.D);
    gl.bindBuffer(gl.ARRAY_BUFFER, sp.b);
    if (n) gl.bufferSubData(gl.ARRAY_BUFFER, 0, fx.S, 0, n * 12);
    if (m) gl.bufferSubData(gl.ARRAY_BUFFER, n * 48, ms, 0, m * 12);
    gl.bindVertexArray(sp.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n + m);
    R.draws++; R.tris += (n + m) * 2;
  }
}

var R = O81B.render = {
  draws: 0, tris: 0,
  init: function (g, c) {
    var i, t;
    gl = g; ctx = c; F = c.F; core = O81B.core; s = 0;
    TN = c.ships.types.length; NP = c.scenery.props.length; TOT = NPR + TN + NP + 5;
    pr = []; un = []; sv = []; sf = []; pe = null; ph = 0; lk = 0; waits = 0; hv = []; pv = []; wv = []; sk = sp = ev = null; tx = []; fb = []; fw = fh = nIn = 0;
    wk = new Float32Array(7); for (i = 0, t = 0; i < 7; i++) { wk[i] = Math.exp(-i * i / 9.68); t += i ? 2 * wk[i] : wk[0]; }
    for (i = 0; i < 7; i++) wk[i] /= t;
    bt = new Float32Array(TN * 3); wd = new Float32Array(TN);
    cnt = new Int32Array(TN); off = new Int32Array(TN); cur = new Int32Array(TN);
    hb = { w: new Float32Array(100 * HS) }; jq = []; cp = null; hc = new Int32Array(TN); ce = new Int32Array(TN);
    pnt = new Float32Array(300 * HS); ms = new Float32Array(1500 * 12); mn = 0; pc = new Float32Array(NP * 3);
    R.draws = 0; R.tris = 0;
  },
  prep: function () {
    var r;
    try { r = s < TOT ? step() : seam(); } catch (e) { return -1; }
    if (r < 0) return -1;
    if (r === 2) return 2;
    return s >= TOT && !jq.length ? 1 : 0;
  },
  frame: function (f, fx) {
    var m = f.mode, u, i;
    F = f; R.draws = 0; R.tris = 0;
    gl.viewport(0, 0, f.cw, f.ch);
    gl.disable(gl.BLEND); gl.disable(gl.DITHER); gl.depthMask(true); gl.disable(gl.CULL_FACE);
    for (i = 0; i < 6; i++) tl[i] = f.team[i];
    if (m === 0 || m === 3) {
      gl.disable(gl.DEPTH_TEST);
      u = un[0]; gl.useProgram(pr[0]);
      gl.uniform2f(u.uRes, f.cw, f.ch); gl.uniform1f(u.uPx, f.px); gl.uniform1f(u.uMpp, f.mpp);
      gl.uniform1f(u.uCamY, f.bgY); gl.uniform1f(u.uT, f.t); gl.uniform1f(u.uTheme, 0); gl.uniform1f(u.uQ, f.tier);
      gl.bindVertexArray(ev); gl.drawArrays(gl.TRIANGLES, 0, 3);
      R.draws = 1; R.tris = 1;
      gl.clear(gl.DEPTH_BUFFER_BIT);
    } else {
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    if (m === 0 || m === 3) drawProps();
    if (m < 3) {
      fillShips(fx);
      if (m === 2) { drawShips(1); if (fx) drawWrecks(fx); drawShips(0); }
      else if (nIn) {
        drawMask();
        if (m === 1) compose(1, 1, 1, 1);
        else { compose(0, 0, 1, 1); drawShips(1); if (fx) drawWrecks(fx); compose(1, 1, 0, 0); drawShips(0); }
      } else if (m === 0) { drawShips(1); if (fx) drawWrecks(fx); drawShips(0); }
    }
    if (m === 0 && fx) { drawChips(fx); drawFx(fx); }
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND); gl.depthMask(true);
  },
  read: function (u8) {
    gl.readPixels(0, 0, F.cw, F.ch, gl.RGBA, gl.UNSIGNED_BYTE, u8);
  }
};
})();
