/* (c) 2026 Andrius Bubliauskas. All rights reserved. */
(function () {
'use strict';
window.O81B = window.O81B || {};
var DG = .0174533, TP = 6.2832, NL = 4096, NS = 4096, M = Math, rnd, age, qrot, sstep, qmul, qaxis, clamp;
var CS, core, ch, sh, TY, L, S, nl = 0, ns = 0, nc = 0, gl = [], so, N = 0, NB = 0, SC, SG, BC, step = 0, sc = 0, ready = 0, bt;
var WC = [], WB = [], WS = [], WE = [], ap = new Float32Array(6);
var rk = new Float32Array(12), RM = [], tw = new Float32Array(3), t2 = new Float32Array(3), bv = new Float32Array(3), wv = new Float32Array(3);
var MP = 1.9, hc = new Float32Array(3), DX = new Float32Array([-1, 0, 0]), TC = null;
var NK = 0, KB = [], BKI = [], BV = [], WW, CP, hid, HB, HL = [], NH = 0, MC = [];
var ta = new Float64Array(4), tq = new Float64Array(4), q1 = new Float64Array(4), q2 = new Float64Array(4);
var u1 = new Float64Array(3), u2 = new Float64Array(3), u3 = new Float64Array(3), hp = new Float64Array(9), u4 = new Float64Array(3), u5 = new Float64Array(3), u6 = new Float64Array(3), u7 = new Float64Array(3), u8 = new Float64Array(3), KR = new Float64Array(17), KI = new Int32Array(17), at = new Uint8Array(26);
var fx = { L: null, S: null, W: null, C: null, hid: null, nl: 0, ns: 0, nw: 0, nc: 0, init: init, prep: prep, build: build };
function pL(a, b, c, d, e, f, w, tl, cr, cg, cb, sr, sg, sb, k) {
	if (nl >= NL || k <= .002) return;
	var o = nl++ * 16, i;
	for (i = 0; i < 15; i++) L[o + i] = arguments[i];
	L[o + 15] = 0;
}
function pS(x, y, z, r, cr, cg, cb, k, sp, a, b) {
	if (ns >= NS || k <= .002) return;
	var o = ns++ * 12, i;
	for (i = 0; i < 11; i++) S[o + i] = arguments[i] || 0;
	S[o + 11] = 0;
}
function far(x, y, z, m, F) {
	if (!F.eye || !F.cssH) return 0;
	var d = F.eye[2] - z, w;
	if (!(d > 1)) d = 1;
	w = d * .26795;
	return M.abs(x) > w * F.cssW / F.cssH + m || M.abs(y - F.camY - (F.bgY - F.camY) * d / F.eye[2]) > w + m;
}
function wp(P, Q, i, p, s) {
	qrot(Q, i * 4, p, 0, tw, 0);
	wv[0] = P[i * 3] + tw[0] * s; wv[1] = P[i * 3 + 1] + tw[1] * s; wv[2] = P[i * 3 + 2] + tw[2] * s;
}
function ln(x, y, z) { return M.sqrt(x * x + y * y + z * z); }
function du(s) { return s.dur > .05 ? s.dur : .05; }
function eo(g) { return 1 - (1 - g) * (1 - g); }
function lp(a, b, f) { return a + (b - a) * f; }
function tyOf(i) { return sh.index[ch.roster[i].type] | 0; }
function init(c) {
	core = O81B.core; rnd = core.rnd; age = core.age; qrot = core.qrot; qmul = core.qmul; qaxis = core.qaxis; sstep = core.sstep; clamp = core.clamp; ch = c.choreo; sh = c.ships; TY = sh.types;
	L = fx.L = new Float32Array(NL * 16); S = fx.S = new Float32Array(NS * 12);
	nl = ns = nc = fx.nl = fx.ns = fx.nc = 0; fx.K = [];
	so = {};
	var i, j, g, l;
	gl = [];
	WW = fx.W = new Float32Array(1296); fx.nw = 0; CP = fx.C = new Float32Array(9600);
	for (i = 0; i < sh.types.length; i++) {
	g = TY[i].guns || []; l = [[], [], [], []];
	for (j = 0; j < g.length; j++) if (l[g[j].kind]) l[g[j].kind].push(g[j]);
	gl.push(l);
	g = TY[i].engines || []; RM[i] = 0;
	for (j = 0; j < g.length; j++) if (g[j].r > RM[i]) RM[i] = g[j].r;
	}
	CS = ch.shots; N = CS.length; NB = ch.booms.length; RM.length = sh.types.length;
	SC = new Float32Array(N * 14 + 1); SG = new Float32Array(N + 1); BC = new Float32Array(NB * 14 + 1);
	HB = new Float64Array(N * 24 + 1); hid = fx.hid = new Uint8Array(ch.N); HL = []; NH = 0; MC = [];
	KB = []; BKI = [];
	for (i = 0; i < NB; i++) {
	g = ch.booms[i]; BKI[i] = g.br === 1 && g.size > 0 ? KB.push(i) - 1 : -1;
	}
	NK = KB.length; BV = [];
	for (i = 0; i < NK; i++) BV.push(new Float64Array(584));
	step = sc = bt = 0; ready = 0; WC.length = WB.length = WS.length = WE.length = 0;
}
function gp(i, k, gun, t, o, oo) {
	ch.state(i, t, so);
	var ti = tyOf(i), l = gl[ti][k];
	wp(so.p, so.q, 0, l[gun % l.length].p, TY[ti].scale);
	o[oo] = wv[0]; o[oo + 1] = wv[1]; o[oo + 2] = wv[2];
}
function tp(i, t, o, oo) {
	ch.state(i, t, so);
	o[oo] = so.p[0]; o[oo + 1] = so.p[1]; o[oo + 2] = so.p[2];
}
function shotPrep(si) {
	var s = CS[si], o = si * 14, n = s.n || 1, k = s.kind, t0 = s.t0, d = du(s), gap, gb, ta, tb, ty, a, l;
	SC[o + 12] = 0;
	l = k >= 0 && k <= 3 ? gl[tyOf(s.from)][k] : null;
	if (!l || !l.length) return;
	gap = k === 0 ? .04 + .16 * rnd(si, 1) : k === 2 ? .09 : M.min(.07, d / n);
	SG[si] = gap;
	if (k === 1) { gb = ta = tb = t0 + d; }
	else { gb = t0 + (n - 1) * gap; ta = t0 + d; tb = gb + d; }
	gp(s.from, k, s.gun, t0, SC, o); gp(s.from, k, s.gun, gb, SC, o + 3);
	tp(s.to, ta, SC, o + 6); tp(s.to, tb, SC, o + 9);
	SC[o + 12] = TY[tyOf(s.from)].scale || 1;
	ty = TY[tyOf(s.to)]; a = ty.shield;
	SC[o + 13] = 1.5 * M.max(a[0], a[1], a[2]) * ty.scale;
	if (s.hit) hitPrep(si);
}
function boomPrep(bi) {
	var b = ch.booms[bi], o = bi * 14, ty = TY[tyOf(b.ship)], k;
	ch.state(b.ship, b.t - .0667, so);
	BC[o + 3] = so.p[0]; BC[o + 4] = so.p[1]; BC[o + 5] = so.p[2];
	ch.state(b.ship, b.t - .0333, so);
	for (k = 0; k < 3; k++) { BC[o + 3 + k] = (so.p[k] - BC[o + 3 + k]) / .0334; BC[o + k] = so.p[k] + BC[o + 3 + k] * .0333; }
	for (k = 0; k < 4; k++) BC[o + 6 + k] = so.q[k];
	BC[o + 10] = ty.len * ty.scale * .5; BC[o + 12] = b.t; BC[o + 13] = b.size;
}
function num(a, b) { return a - b; }
function evs(m, l) {
	var i, k;
	for (i = 0; i < l.length; i++) {
	k = l[i].carrier * 8 + (l[i].bay & 7);
	(m[k] = m[k] || []).push(core.wrap(l[i].t));
	}
}
function waves() {
	var m = {}, i, c, k, ts, n, g, mi, gap, st, u, idx;
	evs(m, ch.launches || []); evs(m, ch.docks || []);
	for (c in m) {
	ts = m[c].sort(num); n = ts.length; g = -1; mi = 0;
	for (i = 0; i < n; i++) {
		gap = i < n - 1 ? ts[i + 1] - ts[i] : ts[0] + 60 - ts[n - 1];
		if (gap > g) { g = gap; mi = i; }
	}
	if (g <= 3) { WC.push(c >> 3); WB.push(c & 7); WS.push(0); WE.push(1e9); continue; }
	st = (mi + 1) % n; u = [];
	for (k = 0; k < n; k++) { idx = (st + k) % n; u.push(ts[idx] + (idx < st ? 60 : 0)); }
	st = 0;
	for (k = 1; k <= n; k++) {
		if (k === n || u[k] - u[k - 1] > 3) { WC.push(c >> 3); WB.push(c & 7); WS.push(u[st] - 1.5); WE.push(u[k - 1] + 1.5); st = k; }
	}
	}
}
function nrm(a) {
	var l = ln(a[0], a[1], a[2]);
	if (l > 1e-9) { a[0] /= l; a[1] /= l; a[2] /= l; } else { a[0] = 1; a[1] = a[2] = 0; }
	return l;
}
function cp(d, o, s, p, n) { while (n--) d[o + n] = s[p + n]; }
function vel(a, t, o, k) {
	var i;
	ch.state(a, t - .0667, so); cp(o, k, so.p, 0, 3);
	ch.state(a, t - .0333, so); for (i = 0; i < 3; i++) o[k + i] = (so.p[i] - o[k + i]) * 30;
}
function st(a, t) { ch.state(a, t, so); cp(u4, 0, so.p, 0, 3); cp(q1, 0, so.q, 0, 4); }
function hitPrep(si, ok) {
	var s = CS[si], o = si * 14, r = si * 24, ty = tyOf(s.to), T = TY[ty], sc = T.scale, k, i, e, f, h, c, v, sm = T.cls === 'S';
	var tl = core.wrap(s.t0 + du(s)), n = rnd(16 * si + 2, 1);
	st(s.to, tl); vel(s.to, tl, HB, r + 6);
	for (i = 0; i < 3; i++) u1[i] = SC[o + i];
	v = core.hit(T, u4, q1, u1, si, hp, sh.build(ty), ok);
	cp(HB, r + 21, hp, 0, 3); cp(HB, r, hp, 3, 3);
	h = T.height / 2; c = T.beam / 2;
	u1[0] = 0; u1[1] = hp[7] / (h * h); u1[2] = hp[8] / (c * c); nrm(u1);
	qrot(q1, 0, u1, 0, HB, r + 3);
	k = s.kind; n = sm ? 1 + (3 * n | 0) : k === 1 ? 4 + (3 * n | 0) : k === 2 ? 5 + (4 * n | 0) : k === 3 ? 2 + (3 * n | 0) : 1 + (3 * n | 0);
	e = HB[r + 3]; f = HB[r + 4]; h = HB[r + 5];
	if (M.abs(h) < .9) { u1[0] = f; u1[1] = -e; u1[2] = 0; } else { u1[0] = 0; u1[1] = h; u1[2] = -f; }
	nrm(u1); cp(HB, r + 18, u1, 0, 3);
	HB[r + 9] = tl; HB[r + 10] = n; HB[r + 11] = T.len * sc; HB[r + 12] = ty; HB[r + 13] = s.kind; HB[r + 17] = sm;
	if (s.hit === 1 && T.cls < 'S') for (i = 0; i < 3; i++) { SC[o + 9 + i] += HB[r + i] - SC[o + 6 + i]; SC[o + 6 + i] = HB[r + i]; }
	return v;
}
function fr(sp, m, t) {
	for (var j = 0, B, a; j < NK; j++) { B = BV[j]; a = age(t, B[3]); if (B[0] === sp && a < B[5] && a >= B[168 + m * 16]) return 1; }
}
function gfix(si) {
	var s = CS[si], o = si * 14, k = s.kind, f = s.from, g, a = [], j;
	if (!SC[o + 12]) return;
	g = gl[tyOf(f)][k];
	for (j = 0; j < g.length; j++) if (!fr(f, g[j].mo, s.t0)) a.push(j);
	if (a.length === g.length) return;
	if (!a.length) SC[o + 12] = 0;
	else { j = a[s.gun % a.length]; gp(f, k, j, s.t0, SC, o); gp(f, k, j, k === 1 ? s.t0 + du(s) : s.t0 + ((s.n || 1) - 1) * SG[si], SC, o + 3); }
}
function mcOf(ty) {
	var m = MC[ty], T = TY[ty], me, n, v, k, i, p, mt, j, g, d, x;
	if (m) return m;
	me = sh.build(ty); n = core.nmods(T, me); m = MC[ty] = new Float64Array(224); p = me.pos; mt = (T.engines || []).concat(gl[ty][0], gl[ty][1], gl[ty][2], gl[ty][3]);
	for (v = 0; v < me.n; v++) {
	k = core.mod(T, me, v) * 4; m[k + 3]++;
	for (j = 0; j < mt.length; j++) {
		g = mt[j];
		for (d = i = 0; i < 3; i++) { x = p[v * 3 + i] - g.p[i]; d += x * x; }
		if (!(d >= g.d)) { g.d = d; g.mo = k >> 2; }
	}
	for (i = 0; i < 3; i++) m[k + i] += p[v * 3 + i];
	}
	for (k = 0; k < n; k++) {
	for (i = 0; i < 3; i++) m[k * 4 + i] /= m[k * 4 + 3] || 1;
	for (j = 0; j < 3; j++) m[140 + k * 3 + j] = me.mh[k * 3 + j];
	i = m[112 + k] = me.ma ? me.ma[k] : m[k * 4 + 3];
	if (i > m[109]) m[109] = i;
	}
	m[104] = n; m[105] = core.coreMod(T, me);
	return m;
}
function freeMod(B, bi, mc, m, h, fo) {
	var p = 168 + m * 16, sp = B[0], sc = TY[B[1]].scale, big = B[6], tm = B[3] + fo, c = m * 4, k = mc[105] * 4, g = 140 + m * 3, i, w, l, x, y, z, s, a, e, f, hm = 1;
	st(sp, tm); vel(sp, tm, B, p + 1);
	for (i = 0; i < 3; i++) { u1[i] = mc[c + i] - h[i]; u2[i] = mc[c + i] - mc[k + i]; u5[i] = -u1[i] * sc; }
	nrm(u1); nrm(u2);
	for (x = i = 0; i < 3; i++) { u1[i] += u2[i]; x += u1[i] * u2[i]; }
	for (x = M.min(0, x), i = 0; i < 3; i++) u1[i] -= x * u2[i];
	nrm(u1);
	w = (1 - mc[112 + m] / mc[109]) * (.85 + .3 * rnd(bi * 64 + m, 43));
	w = big ? M.min(12, 8 + 4 * w) : M.min(20, 4 + 16 * w);
	qrot(q1, 0, u1, 0, u6, 0);
	for (i = 0; i < 3; i++) { u7[i] = w * u1[i]; u6[i] *= w; u8[i] = mc[g + i] * sc; hm = M.max(hm, u8[i]); u8[i] *= u8[i]; }
	x = u5[1] * u7[2] - u5[2] * u7[1]; y = u5[2] * u7[0] - u5[0] * u7[2]; z = u5[0] * u7[1] - u5[1] * u7[0];
	u7[0] = x / M.max(1, (u8[1] + u8[2]) / 3); u7[1] = y / M.max(1, (u8[0] + u8[2]) / 3); u7[2] = z / M.max(1, (u8[0] + u8[1]) / 3);
	qrot(q1, 0, u2, 0, u8, 0);
	z = B[p + 3]; y = clamp(z + u6[2], -2, 2) - z; u6[2] = y;
	x = ln(u8[0], u8[1], 0); l = ln(u6[0], u6[1], 0); w = big ? M.sqrt(M.max(0, w * w - y * y)) : M.max(l, -y * u8[2] / x);
	if (x > 1e-6 && l > 1e-6) {
	i = u6[0] / l; k = u6[1] / l; e = u8[0] / x; f = u8[1] / x; l = i * e + k * f; a = M.min(1, -y * u8[2] / (x * w));
	if (l < a) {
	i -= l * e; k -= l * f; l = ln(i, k, 0); s = M.sqrt(1 - a * a);
	i = l > 1e-6 ? a * e + s * i / l : e; k = l > 1e-6 ? a * f + s * k / l : f;
	}
	u6[0] = i * w; u6[1] = k * w;
	}
	B[p + 1] += u6[0]; B[p + 2] += u6[1]; B[p + 3] = z + y;
	x = M.max(0, u6[0] * u8[0] + u6[1] * u8[1] + u6[2] * u8[2]);
	s = M.min(M.max(nrm(u7), DG), .95 * x / hm);
	qrot(q1, 0, u7, 0, B, p + 4);
	B[p + 7] = s;
	for (i = 0; i < 3; i++) u2[i] = mc[c + i] * sc;
	qrot(q1, 0, u2, 0, B, p + 8);
	for (i = 0; i < 3; i++) B[p + 8 + i] += u4[i];
	cp(B, p + 11, q1, 0, 4); B[p] = fo;
}
function sn(ty, x) { cp(u2, 0, u3, 0, 3); return core.snap(TY[ty], sh.build(ty), u2, at, x); }
function kPrep(j) {
	var B = BV[j], bi = KB[j], b = ch.booms[bi], sp = b.ship, ty = tyOf(sp), sc = TY[ty].scale, big = b.size > 1, mc = mcOf(ty), nm = mc[104];
	var i, k, n = 0, u, lw = big ? 12.1 : 2.1, r0, r, ar = ch.arrivals || [], d = 30, m, p, D0, s, z, sm = 0;
	for (i = 0; i < N; i++) {
	s = CS[i];
	if (!(s.k && s.hit && s.to === sp && HB[i * 24 + 10] > 0)) continue;
	u = age(b.t, HB[i * 24 + 9]); u = u > 59.94 ? 60 - u : -u;
	if (u < -lw || n > 15) continue;
	for (k = n++; k > 0 && KR[k - 1] > u; k--) { KR[k] = KR[k - 1]; KI[k] = KI[k - 1]; }
	KR[k] = u; KI[k] = i;
	}
	r0 = n && KR[0] < 0 ? KR[0] : 0; D0 = -r0;
	for (i = 0; i < ar.length; i++) if (ar[i].ship === sp) { u = age(ar[i].t, b.t); if (u > .01 && u < d) d = u; }
	B[0] = sp; B[1] = ty; B[2] = nm; B[3] = core.wrap(b.t + r0); B[4] = D0; B[5] = D0 + d; B[6] = big; B[8] = n;
	for (m = 0; m < 26; m++) { B[168 + m * 16] = 1e9; at[m] = m < nm; }
	for (i = 0; i < n; i++) {
	r = KI[i] * 24; p = 16 + i * 8; u = KR[i] - r0;
	m = hitPrep(KI[i], at);
	B[p] = u; cp(B, p + 1, HB, r, 3); cp(B, p + 4, HB, r + 6, 3);
	B[p + 7] = big ? 25 + 30 * rnd(bi * 64 + i, 31) : 10 + 12.5 * rnd(bi * 64 + i, 31);
	cp(u3, 0, HB, r + 21, 3);
	if (m === mc[105]) m = sn(ty, m);
	fx.K.push({si:KI[i],ship:sp,tl:HB[r+9],x:HB[r],y:HB[r+1],z:HB[r+2],m:m});
	if (m >= 0) { at[m] = 0; freeMod(B, bi, mc, m, u3, u < D0 ? u : D0); }
	}
	for (k = 0; k < 3; k++) u3[k] = n ? HB[KI[n - 1] * 24 + 21 + k] : 0;
	for (i = 0, k = 0; k < nm; k++) i += at[k];
	i = i < 4 ? 0 : M.min(2 + (3 * rnd(256 * bi + 3, 1) | 0), i - 3);
	for (; i > 0; i--) {
	m = sn(ty, mc[105]);
	if (m < 0) break;
	at[m] = 0; freeMod(B, bi, mc, m, u3, D0);
	}
	st(sp, B[3] + D0); vel(sp, B[3] + D0, B, 155); B[157] = clamp(B[157], -2, 2);
	u2[0] = u2[1] = u2[2] = 0;
	for (m = 0; m < nm; m++) if (at[m]) {
	sm += mc[m * 4 + 3]; for (i = 0; i < 3; i++) u2[i] += mc[m * 4 + i] * mc[m * 4 + 3];
	}
	for (i = 0; i < 3; i++) u1[i] = u2[i] / sm * sc;
	cp(B, 158, u1, 0, 3); qrot(q1, 0, u1, 0, B, 148);
	for (i = 0; i < 3; i++) B[148 + i] += u4[i];
	cp(B, 151, q1, 0, 4);
	z = 2 * rnd(bi * 64 + 60, 40) - 1; u = TP * rnd(bi * 64 + 60, 41); r = M.sqrt(1 - z * z);
	B[144] = r * M.cos(u); B[145] = r * M.sin(u); B[146] = z;
	B[147] = ((big ? 1.3 : 4) + (big ? 2.7 : 8) * rnd(bi * 64 + 61, 42)) * DG;
}
function prep() {
	if (ready) return 1;
	if (bt < TY.length) { sh.build(bt++); return 0; }
	var end = step + 48, tot = N + NB, k, i, m, t;
	while (step < end && step < tot) {
	if (step < N) shotPrep(step); else boomPrep(step - N);
	step++;
	}
	if (step >= tot) {
	if (step < tot + 2 * NK) {
		k = step++ - tot;
		if (k & 1) kPrep(k >> 1); else mcOf(tyOf(ch.booms[KB[k >> 1]].ship));
		return 0;
	}
	for (end = sc + 24; sc < end && sc < N; sc++) if (HB[sc * 24 + 10] > 0 && !CS[sc].k) {
		k = CS[sc].to; t = mcOf(tyOf(k));
		for (m = 0; m < 26; m++) at[m] = m < t[104] && !fr(k, m, HB[sc * 24 + 9]);
		hitPrep(sc, at);
	}
	if (sc < N) return 0;
	for (i = 0; i < N; i++) { if (HB[i * 24 + 10] > 0) HL.push(i); gfix(i); }
	HL.sort(function (p, q) { return HB[p * 24 + 9] - HB[q * 24 + 9]; });
	NH = HL.length;
	waves(); ready = 1; return 1;
	}
	return 0;
}
var HK = [1, .85, .55, 1, .55, .18, .9, .35, .1, .5, .12, .05];
function heat(u) {
	var i = u < .4 ? 0 : u < 1 ? 3 : 6, k = i ? i > 3 ? M.min(1, (u - 1) / 1.5) : (u - .4) / .6 : u * 2.5, j;
	for (j = 0; j < 3; j++) hc[j] = lp(HK[i + j], HK[i + 3 + j], k);
}
function pm(n) { return n * MP; }
function cap(n) { n *= MP; return n > 30 ? 30 : n; }
function flash(x, y, z, a, d, rm, k) {
	if (a < 0 || a >= d) return;
	var f = 1 - a / d;
	pS(x, y, z, rm * (.6 + .4 * f), .95, .95, 1, k * f, 0, .7, 0);
	pS(x, y, z, rm, 1, 1, 1, k * f * .8, 3, .9, 0);
}
function gas(x, y, z, a, rm, km, gt, dur) {
	var g, r, k, f;
	if (a < 0 || a >= dur) return;
	g = M.min(1, a / gt); r = rm * (.12 + .88 * eo(g));
	f = 1 - a / dur; k = km * sstep(0, .15, a) * f * (.3 + .7 * f);
	heat(a);
	pS(x, y, z, r, hc[0], hc[1], hc[2], k * .62, 4);
	pS(x, y, z, r * .55, hc[0], hc[1], hc[2], k * .38, 4);
}
function dirv(bi, m, out) {
	var z = rnd(bi * 64 + m, 5) * 2 - 1, p = rnd(bi * 64 + m, 4) * TP, r = M.sqrt(1 - z * z);
	out[0] = r * M.cos(p); out[1] = r * M.sin(p); out[2] = z;
}
function blast(x, y, z, ab, r, lf, km) {
	var u = ab / lf, f = 1 - u, g = ab < .12 ? 1 : 1 - sstep(.12, .45, ab), h = M.min(1, ab / .4), rc = M.min(30, r * .5);
	if (u >= 1) return;
	pS(x, y, z, r * 3, 1, .6, .25, km * .4 * sstep(0, .15, ab) * (1 - sstep(.5, 1, u)), 4);
	pS(x, y, z, r * (.55 + .45 * eo(M.min(1, ab / .25))), 1, .45, .1, km * .85 * sstep(0, .06, ab) * (1 - sstep(.45, 1, u)), 4);
	pS(x, y, z, r * 1.7, 1, .4, .08, km * .45 * sstep(0, .08, ab) * f, 0, .5, 0);
	pS(x, y, z, rc, 1, lp(.92, .55, h), lp(.65, .12, h), km * .9 * g * (ab < .12 ? 1 - ab * 3.2 : .6), 4);
}
function wreck(F, j) {
	var B = BV[j], wa = age(F.t, B[3]), D0 = B[4], sp = B[0], ty = TY[B[1]], sc = ty.scale, big = B[6], nm = B[2], n = B[8], km = big && F.cssW < 500;
	var i, m, p, o, ab = wa - D0, a, x, y, z, w, mc = MC[B[1]];
	if (wa >= B[5]) return;
	hid[sp] = 1;
	for (i = 0; i < n; i++) {
	p=16+i*8;a=wa-B[p];
	if(a<0||a>=.9)continue;
	x = B[p + 1] + B[p + 4] * a * .5; y = B[p + 2] + B[p + 5] * a * .5; z = B[p + 3] + B[p + 6] * a * .5;
	blast(x, y, z, a, B[p + 7], .5 + .4 * rnd(sp * 64 + i, 7), km ? B[p] < D0 ? .6 : .54 : 1);
	}
	if (fx.nw >= 6) return;
	if (ab < 0) { cp(u3, 0, F.P, sp * 3, 3); cp(q1, 0, F.Q, sp * 4, 4); }
	else {
	qaxis(B[144], B[145], B[146], B[147] * ab, ta, 0); qmul(ta, 0, B, 151, q1, 0);
	cp(u1, 0, B, 158, 3); qrot(q1, 0, u1, 0, u2, 0);
	for (i = 0; i < 3; i++) u3[i] = B[148 + i] + B[155 + i] * ab - u2[i];
	}
	if (far(u3[0], u3[1], u3[2], ty.len * sc + 25 * wa + 100, F)) return;
	o = fx.nw++ * 216;
	WW[o] = sp; WW[o + 1] = B[1]; WW[o + 2] = nm; WW[o + 3] = ab < 0 ? F.AL[sp] : clamp((B[5] - wa) / 4, 0, 1); WW[o + 4] = ab >= 0; WW[o + 5] = F.tm[sp];
	for (m = 0; m < nm; m++) {
	w = o + 8 + m * 8; p = 168 + m * 16; a = wa - B[p];
	if (a < 0) { cp(WW, w, u3, 0, 3); cp(WW, w + 4, q1, 0, 4); WW[w + 3] = 0; continue; }
	qaxis(B[p + 4], B[p + 5], B[p + 6], B[p + 7] * a, ta, 0); qmul(ta, 0, B, p + 11, tq, 0);
	for (i = 0; i < 3; i++) u1[i] = mc[m * 4 + i] * sc;
	qrot(tq, 0, u1, 0, u2, 0);
	for (i = 0; i < 3; i++) WW[w + i] = B[p + 8 + i] + B[p + 1 + i] * a - u2[i];
	cp(WW, w + 4, tq, 0, 4); WW[w + 3] = clamp(1 - a / 6, 0, 1) * sstep(0, .25, a);
	}
}
function chip(F, si, r, j, a) {
	var b = si * 32 + j, kd = HB[r + 13], sm = HB[r + 17], th = .873 * rnd(b, 21), ph = TP * rnd(b, 22), s = M.sin(th);
	var c1 = M.cos(ph) * s, c2 = M.sin(ph) * s, ct = M.cos(th), vs = 15 + 45 * rnd(b, 23), i, o, x, y, z, q, e, f, g, h, pc;
	e = HB[r + 3]; f = HB[r + 4]; g = HB[r + 5]; h = HB[r + 18];
	u1[0] = ct * e + c1 * h + c2 * (f * HB[r + 20] - g * HB[r + 19]);
	u1[1] = ct * f + c1 * HB[r + 19] + c2 * (g * h - e * HB[r + 20]);
	u1[2] = ct * g + c1 * HB[r + 20] + c2 * (e * HB[r + 19] - f * h);
	x = HB[r] + (HB[r + 6] + vs * u1[0]) * a; y = HB[r + 1] + (HB[r + 7] + vs * u1[1]) * a;
	z = HB[r + 2] + clamp(HB[r + 8] + vs * u1[2], -2, 2) * a;
	if (far(x, y, z, 60, F)) return;
	g = 2 * rnd(b, 24) - 1; ph = TP * rnd(b, 25); h = M.sqrt(1 - g * g);
	qaxis(h * M.cos(ph), h * M.sin(ph), g, TP * rnd(b, 27) + (30 + 150 * rnd(b, 26)) * DG * a, q2, 0);
	q = rnd(b, 30); o = nc++ * 16; pc = TY[HB[r + 12]].paint;
	CP[o] = x; CP[o + 1] = y; CP[o + 2] = z;
	CP[o + 3] = sm ? M.max(3, HB[r + 11] * (.07 + .09 * q)) : kd === 0 ? 6 + 4 * q : 6 + (kd === 3 ? 16 : 24) * q * q;
	cp(CP, o + 4, q2, 0, 4); cp(CP, o + 8, pc, 0, 3);
	CP[o + 11] = clamp(1 - a / 1.5, 0, 1); CP[o + 12] = clamp((10 - a) / 4, 0, 1); CP[o + 13] = rnd(b, 31) * 4 | 0; CP[o + 14] = si; CP[o + 15] = j;
}
function tlk(k) { return HB[HL[k] * 24 + 9]; }
function chips(F) {
	var t = age(F.t, 0), lo = 0, hi = NH, e, k, i, a, j, r, n0, cn;
	nc = 0;
	while (lo < hi) { k = (lo + hi) >> 1; if (tlk(k) <= t) lo = k + 1; else hi = k; }
	e = lo ? lo - 1 : NH - 1;
	for (k = 0; k < NH; k++) {
	i = (e - k + NH) % NH; a = age(t, tlk(i));
	if (a >= 10) break;
	r = HL[i] * 24; n0 = HB[r + 10]; cn = F.tier === 0 ? (n0 + 1) >> 1 : n0;
	for (j = 0; j < cn; j++) { if (nc >= 600) return; chip(F, HL[i], r, j, a); }
	}
}
function boom(F, bi) {
	if (BKI[bi] >= 0) return;
	var o = bi * 14, a = age(F.t, BC[o + 12]), sz = BC[o + 13], x, y, z, i, m, hl, nc, sp, k, f, g, R;
	if (a >= (sz ? 4.6 : 2.1)) return;
	x = BC[o] + BC[o + 3] * .5 * a; y = BC[o + 1] + BC[o + 4] * .5 * a; z = BC[o + 2] + BC[o + 5] * .5 * a;
	hl = BC[o + 10];
	if (sz === 0) {
	R = 22 * M.sqrt(hl / 30); R = pm(R < 24 ? 24 : R > 30 ? 30 : R);
	flash(x, y, z, a, .06, cap(14), .95);
	gas(x, y, z, a, R, .55, .5, 1.5);
	if (a < 1.2) {
		nc = 12 + ((rnd(bi, 3) * 8) | 0); if (F.tier === 0) nc >>= 1;
		g = a / 1.2; f = eo(g);
		for (m = 0; m < nc; m++) {
		dirv(bi, m, bv); sp = pm(30 + 40 * rnd(bi * 64 + m, 6)) * f;
		heat(a * .5); k = .6 * (1 - g * g);
		pS(x + bv[0] * sp, y + bv[1] * sp, z + bv[2] * sp, pm(1.3), hc[0], hc[1], hc[2], k, 2);
		}
	}
	return;
	}
}
function aim(si, s, o, j, n) {
	var f = n > 1 ? j / (n - 1) : 0, sx = lp(SC[o], SC[o + 3], f), sy = lp(SC[o + 1], SC[o + 4], f), ex = lp(SC[o + 6], SC[o + 9], f), ey = lp(SC[o + 7], SC[o + 10], f), dx, dy, l2, m;
	if (!s.hit) {
	dx = ex - sx; dy = ey - sy; l2 = ln(dx, dy, 0) || 1;
	m = SC[o + 13] * (rnd(si, 2) < .5 ? -1 : 1) / l2;
	ex -= dy * m; ey += dx * m;
	}
	ap[0] = sx; ap[1] = sy; ap[2] = lp(SC[o + 2], SC[o + 5], f); ap[3] = ex; ap[4] = ey; ap[5] = lp(SC[o + 8], SC[o + 11], f);
}
function laser(F, si, s, a, o, cn) {
	var n = s.n || 1, d = du(s), gap = SG[si], j, ab, sx, sy, sz, ex, ey, ez, dx, dy, dz, D, sp, dt, hd, tl, ux, uy, uz, f;
	var len, c = TC, i3 = F.tm[s.from] * 3, r, g, b;
	r = .5 + .5 * c[i3]; g = .5 + .5 * c[i3 + 1]; b = .5 + .5 * c[i3 + 2];
	for (j = 0; j < n; j++) {
	ab = a - j * gap;
	if (ab < 0) break;
	if (ab > d + 3) continue;
	aim(si, s, o, j, n);
	sx = ap[0]; sy = ap[1]; sz = ap[2]; ex = ap[3]; ey = ap[4]; ez = ap[5];
	dx = ex - sx; dy = ey - sy; dz = ez - sz; D = ln(dx, dy, dz) || 1;
	sp = D / d; dt = s.hit ? D : D + sp * .4;
	len = sp * .03; if (len < pm(6)) len = pm(6);
	hd = sp * ab; tl = hd - len;
	if (ab < .04) pS(sx, sy, sz, pm(3), .9, .95, 1, .8 * (1 - ab / .04), 3, .8, 0);
	if (s.hit && ab >= d && ab < d + .26) {
		f = ab - d;
		if (cn) { if (f < .06) pS(ex, ey, ez, pm(3), 1, .6, .3, .8 * (1 - f / .06), 2, .6, 0); }
		else if (f < .06) pS(ex, ey, ez, pm(4), r, g, b, .9, 3, .9, 0);
		else pS(ex, ey, ez, pm(3), c[i3], c[i3 + 1], c[i3 + 2], .5 * (1 - (f - .06) / .2), 0, .5, 0);
	}
	if (tl >= dt) continue;
	if (hd > dt) hd = dt;
	if (tl < 0) tl = 0;
	ux = dx / D; uy = dy / D; uz = dz / D;
	if (cn) pL(sx + ux * hd, sy + uy * hd, sz + uz * hd, sx + ux * tl, sy + uy * tl, sz + uz * tl, pm(1.8), .8, 1, .8, .6, .9, .25, .1, 1);
	else pL(sx + ux * hd, sy + uy * hd, sz + uz * hd, sx + ux * tl, sy + uy * tl, sz + uz * tl, pm(3.2), .8, 1, 1, 1, c[i3] * .9, c[i3 + 1] * .9, c[i3 + 2] * .9, 1);
	}
}
function rail(si, s, a, o) {
	var d = du(s), f, r, p, gx, gy, gz, ad, dx, dy, dz, D, k;
	if (a < d) {
	f = a / d; gx = lp(SC[o], SC[o + 3], f); gy = lp(SC[o + 1], SC[o + 4], f); gz = lp(SC[o + 2], SC[o + 5], f);
	r = pm(3 + 6 * f); p = .7 + .3 * M.sin(a * 20 + si);
	pS(gx, gy, gz, r, .624, .78, 1, .4 * p, 0, .4, 0);
	pS(gx, gy, gz, r * .4, .8, .9, 1, .15 * p, 0, .7, 0);
	return;
	}
	ad = a - d; gx = SC[o + 3]; gy = SC[o + 4]; gz = SC[o + 5];
	if (ad < .16) {
	k = ad < .04 ? 1 : 1 - (ad - .04) / .12; r = cap(12);
	pS(gx, gy, gz, r * (.7 + .3 * k), .95, .9, 1, .95 * k, 0, .8, 0);
	pS(gx, gy, gz, r, .95, .9, 1, .8 * k, 3, .9, 0);
	}
	if (ad < .3) {
	k = ad / .3; r = pm(20) * eo(k);
	pS(gx, gy, gz, r / .9 + 1, .7, .65, 1, .35 * (1 - k), 1, .9, .08);
	}
	if (ad < .6) {
	dx = SC[o + 6] - gx; dy = SC[o + 7] - gy; dz = SC[o + 8] - gz; D = ln(dx, dy, dz);
	if (D > 1) {
		k = pm(300) / D + 1;
		pL(gx, gy, gz, gx + dx * k, gy + dy * k, gz + dz * k, pm(3.5), .6, .55, .5, 1, .4, .35, .8, .55 * M.pow(1 - ad / .6, 1.5));
	}
	}
	if (s.hit && ad < .06) flash(SC[o + 6], SC[o + 7], SC[o + 8], ad, .06, cap(6), .9);
}
function bz(u, a, b, c, d, e, f, g, h, i) {
	var v = 1 - u, p = v * v, q = 2 * u * v, r = u * u;
	bv[0] = p * a + q * d + r * g; bv[1] = p * b + q * e + r * h; bv[2] = p * c + q * f + r * i;
}
function rpos(ab, d) {
	var e = ab > d ? ab - d : 0;
	if (ab < 0) ab = 0;
	bz(ab > d ? 1 : ab / d, rk[0], rk[1], rk[2], rk[3], rk[4], rk[5], rk[6], rk[7], rk[8]);
	bv[0] += rk[9] * e; bv[1] += rk[10] * e; bv[2] += rk[11] * e;
}
function rocket(si, s, a, o) {
	var n = s.n || 1, d = du(s), j, ab, f, gx, gy, gz, tx, ty, tz, dx, dy, dz, l2, D, off, cx, cy, cz, e, fb, tf, x, y, z, ai, g;
	for (j = 0; j < n; j++) {
	ab = a - j * .09;
	if (ab < 0) break;
	if (ab > d + 1.4) continue;
	f = n > 1 ? j / (n - 1) : 0;
	gx = lp(SC[o], SC[o + 3], f); gy = lp(SC[o + 1], SC[o + 4], f); gz = lp(SC[o + 2], SC[o + 5], f);
	tx = lp(SC[o + 6], SC[o + 9], f); ty = lp(SC[o + 7], SC[o + 10], f); tz = lp(SC[o + 8], SC[o + 11], f);
	dx = tx - gx; dy = ty - gy; dz = tz - gz;
	l2 = ln(dx, dy, 0) || 1; D = ln(l2, dz, 0) || 1;
	off = D * (.06 + .06 * rnd(si * 16 + j, 4)) * ((j & 1) ? 1 : -1);
	cx = (gx + tx) / 2 - dy / l2 * off; cy = (gy + ty) / 2 + dx / l2 * off; cz = (gz + tz) / 2;
	rk[0] = gx; rk[1] = gy; rk[2] = gz; rk[3] = cx; rk[4] = cy; rk[5] = cz; rk[6] = tx; rk[7] = ty; rk[8] = tz;
	rk[9] = 2 * (tx - cx) / d; rk[10] = 2 * (ty - cy) / d; rk[11] = 2 * (tz - cz) / d;
	e = s.hit ? d : d + .5;
	if (ab < e) {
		fb = ab > d ? 1 - (ab - d) / .5 : 1;
		rpos(ab, d); x = bv[0]; y = bv[1]; z = bv[2];
		rpos(ab - pm(10) * d / D, d);
		pL(x, y, z, bv[0], bv[1], bv[2], pm(2.2), 1, 1, .85, .6, 1, .5, .2, .9 * fb);
		pS(x, y, z, pm(3), 1, .9, .7, .9 * fb, 2);
		pS(x, y, z, pm(8), 1, .55, .25, .5 * fb, 0, .4, 0);
	}
	if (ab < e + .8) {
		tf = ab > d ? 1 - (ab - d) / (e - d + .8) : 1;
		rpos(ab < e ? ab : e, d); x = bv[0]; y = bv[1]; z = bv[2];
		rpos(ab - .8, d);
		pL(x, y, z, bv[0], bv[1], bv[2], pm(1.6), .9, .8, .6, .45, .5, .35, .25, .4 * tf);
	}
	if (s.hit && ab >= d && ab < d + .4) {
		ai = ab - d; g = ai / .4;
		flash(tx, ty, tz, ai, .1, cap(10), .9);
		pS(tx, ty, tz, pm(3 + 21 * (eo(g))), 1, .6, .3, .6 * (1 - g), 1, .85, .08);
	}
	}
}
function build(F) {
	var t = F.t, i, j, n = F.n, dd, s, a, o, ty, es, en, ds, al, thr, len, x, y, z, w, c, k, bs, b, ar, lc, ar2;
	nl = 0; ns = 0; fx.nw = 0; fx.nc = 0; hid.fill(0);
	TC = F.team; MP = F.mpp > 0 ? F.mpp : 1.9;
	for (i = 0; i < n; i++) {
	if (!(F.V[i] > 0)) continue;
	ty = TY[F.ty[i]]; es = ty.engines; ds = F.DS[i]; al = F.AL[i];
	if (far(F.P[i * 3], F.P[i * 3 + 1], F.P[i * 3 + 2], (26.4 * RM[F.ty[i]] + .5 * ty.len) * ds * 1.2, F)) continue;
	thr = M.pow(clamp(F.TH[i], 0, 1), .8);
	qrot(F.Q, i * 4, DX, 0, t2, 0);
	for (j = 0; j < es.length; j++) {
		en = es[j]; if (fr(i, en.mo, t)) continue;
		wp(F.P, F.Q, i, en.p, ds);
		x = wv[0]; y = wv[1]; z = wv[2];
		len = 2 * en.r * (8 + 52 * thr) * ds * .22; lc = .6 * ty.len * ds;
		len = len * (.25 + .75 * thr); if (len > lc) len = lc;
		w = en.r * ds * .9;
		if (F.D && F.mpp) {
		dd = F.D - z; if (!(dd > 1)) dd = 1;
		lc = (ty.cls === 'L' ? 3.6 : ty.cls === 'M' ? 2.7 : 1.8) * F.mpp * dd / F.D;
		if (w > lc) w = lc;
		}
		k = al * (.3 + .7 * thr); lc = .55 + .45 * thr;
		pL(x, y, z, x + t2[0] * len, y + t2[1] * len, z + t2[2] * len, w, 1, .95 * lc, .95 * lc, lc, .225, .25, .475, k);
		lc = w * 1.5; if (lc > en.r * ds * 1.6) lc = en.r * ds * 1.6;
		pS(x, y, z, lc, .7, .75, 1, .3 * k, 0, .4, 0);
	}
	}
	if (!ready) { fx.nl = nl; fx.ns = ns; return; }
	fx.nc = 0;
	for (i = 0; i < N; i++) {
	s = CS[i]; a = age(t, s.t0);
	if (a > s.dur + (s.n || 1) * .2 + 3) continue;
	o = i * 14;
	if (!SC[o + 12]) continue;
	if (s.kind === 0) laser(F, i, s, a, o, 0);
	else if (s.kind === 1) rail(i, s, a, o);
	else if (s.kind === 2) rocket(i, s, a, o);
	else laser(F, i, s, a, o, 1);
	}
	for (i = 0; i < NB; i++) boom(F, i);
	for (i = 0; i < NK; i++) wreck(F, i);
	chips(F); fx.nc = nc;
	for (i = 0; i < WC.length; i++) {
	c = WC[i]; if (!(F.V[c] > 0)) continue;
	a = age(t, WS[i]); dd = WE[i] - WS[i];
	if (a >= dd) continue;
	k = dd >= 60 ? .5 : .5 * sstep(0, .4, a) * sstep(0, .4, dd - a);
	ds = F.DS[c]; b = (TY[F.ty[c]].bays || [])[WB[i]];
	if (b) {
		wp(F.P, F.Q, c, b.p, ds);
		qrot(F.Q, c * 4, b.d, 0, t2, 0);
		pS(wv[0] + t2[0] * 4, wv[1] + t2[1] * 4, wv[2] + t2[2] * 4, pm(12 * ds / 1.32), 1, .98, .92, k * .6, 4);
		pS(wv[0], wv[1], wv[2], pm(5), 1, .98, .92, k * .4, 4);
	}
	}
	ar = ch.arrivals || [];
	for (i = 0; i < ar.length; i++) {
	a = age(t, ar[i].t);
	c = ar[i].ship;
	if (a >= 1.5 || !(F.V[c] > 0)) continue;
	k = sstep(0, .15, a); ds = F.DS[c]; ty = TY[F.ty[c]]; es = ty.engines;
	qrot(F.Q, c * 4, DX, 0, t2, 0);
	dd = ty.len * ds * .4; ar2 = .7 * k * (1 - sstep(.4, 1.5, a));
	bs = .45 * k * (1 - sstep(.5, 1.5, a)); if (bs > .7 / es.length) bs = .7 / es.length;
	for (j = 0; j < es.length; j++) {
		en = es[j]; wp(F.P, F.Q, c, en.p, ds);
		x = wv[0]; y = wv[1]; z = wv[2];
		w = en.r * ds * .9; if (w > pm(2.5)) w = pm(2.5);
		pL(x, y, z, x + t2[0] * dd, y + t2[1] * dd, z + t2[2] * dd, w, .9, .85, .85, 1, .3, .3, .7, ar2);
		pS(x, y, z, pm(10), .85, .8, 1, bs, 4);
		if (a < .3) pS(x, y, z, pm(4), 1, 1, 1, .9 * (1 - a / .3), 3, .8, 0);
	}
	}
	fx.nl = nl; fx.ns = ns;
}
O81B.fx = fx;
})();
