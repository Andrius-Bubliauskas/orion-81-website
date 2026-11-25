/* (c) 2026 Andrius Bubliauskas. All rights reserved. */
(function () {
	'use strict';
	window.O81B = window.O81B || {};
	var M = Math, K = ['dir', 'color', 'ambient'];
	function wrap(t) { var r = M.round((t - 60 * M.floor(t / 60)) * 1e6) / 1e6; return r >= 60 || r < 0 ? 0 : r; }
	function age(t, t0) { return wrap(t - t0); }
	function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
	function mix(a, b, k) { return a + (b - a) * k; }
	function sstep(a, b, x) { var k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }
	// integer hash to [0, 1)
	function rnd(i, k) {
		var h = M.imul(i | 0, 0x9E3779B1) ^ M.imul((k | 0) + 0x7F4A7C15, 0x85EBCA6B);
		h ^= h >>> 16; h = M.imul(h, 0x7FEB352D);
		h ^= h >>> 15; h = M.imul(h, 0x846CA68B);
		h ^= h >>> 16;
		return (h >>> 0) / 4294967296;
	}
	// rotate v by unit quaternion q
	function qrot(q, qo, v, vo, out, oo) {
		var x = q[qo], y = q[qo + 1], z = q[qo + 2], w = q[qo + 3],
			a = v[vo], b = v[vo + 1], c = v[vo + 2],
			tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a);
		out[oo] = a + w * tx + y * tz - z * ty;
		out[oo + 1] = b + w * ty + z * tx - x * tz;
		out[oo + 2] = c + w * tz + x * ty - y * tx;
	}
	function qmul(a, ao, b, bo, out, oo) {
		var ax = a[ao], ay = a[ao + 1], az = a[ao + 2], aw = a[ao + 3],
			bx = b[bo], by = b[bo + 1], bz = b[bo + 2], bw = b[bo + 3];
		out[oo] = aw * bx + ax * bw + ay * bz - az * by;
		out[oo + 1] = aw * by - ax * bz + ay * bw + az * bx;
		out[oo + 2] = aw * bz + ax * by - ay * bx + az * bw;
		out[oo + 3] = aw * bw - ax * bx - ay * by - az * bz;
	}
	function qaxis(ax, ay, az, ang, out, oo) {
		var s = M.sin(ang / 2);
		out[oo] = ax * s; out[oo + 1] = ay * s; out[oo + 2] = az * s; out[oo + 3] = M.cos(ang / 2);
	}
	function hex(s) {
		s = String(s).trim();
		var m = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(s), h, i, r = [];
		if (!m) return null;
		h = m[1];
		if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
		for (i = 0; i < 3; i++) r.push(parseInt(h.substr(2 * i, 2), 16) / 255);
		return r;
	}
	function fnv(u8, n) {
		var h = 0x811C9DC5, i;
		for (i = 0; i < n; i++) { h ^= u8[i]; h = M.imul(h, 16777619); }
		return ('0000000' + (h >>> 0).toString(16)).slice(-8);
	}
	function lin(c) { return M.pow(c, 2.2); }
	function dsp(c) { return M.pow(c, 1 / 2.2); }
	// off-axis projection
	function proj(P, w, h, dd, yc, ch, cy) {
		var n = 50, f = 30000;
		P[0] = 2 * dd / w; P[5] = 2 * dd / h; P[9] = 2 * yc / ch - 1;
		P[10] = -(f + n) / (f - n); P[11] = -1;
		P[13] = -cy * P[5] - dd * P[9]; P[14] = dd * (f + n) / (f - n) - 2 * f * n / (f - n); P[15] = dd;
	}
	// zone weights
	function zw(w, cy) {
		var u = clamp(-cy / 2000, 0, 4), i = u | 0, fr = u - i;
		w.fill(0); w[i] = 1 - fr; if (fr > 0 && i < 4) w[i + 1] = fr;
		return M.round(u);
	}
	function nmods(ty, me) { return me.mods.length; }
	function mod(ty, me, v) {
		var m = me.mods, k = 0;
		while (k + 1 < m.length && m[k + 1] <= v) k++;
		return k;
	}
	function coreMod(ty, me) { return me.core != null ? me.core : ty.core || 0; }
	var R5 = { HPM: .6, HPE: .9, JIT: 2, REACH: 35, FULL: 8, BH: [6, 12], NEAR: 4, SPR: [15, .2], FLR: .6, HOT: 5, VENT: 2, VENTE: 3, WOUND: 12, SPUT: .5,
		COAST: [3, 8], HULK: [1.3, 4, 4, 12], CAP: [12, 20] };
	var hv = new Float64Array(3), hq = new Float64Array(4), hu = new Float64Array(3);
	// p onto the nearest vertex of a module with ok[m], not x
	function snap(ty, me, p, ok, x) {
		var a = me.pos, md = me.mods, n = nmods(ty, me), m, v, e, d, f, l = 1e30, b = -1;
		for (m = 0; m < n; m++) {
			if (!ok[m] || m === x) continue;
			for (v = md[m]; v < (m + 1 < n ? md[m + 1] : me.n); v++) {
				for (d = 0, e = 3; e--;) { f = a[3 * v + e] - p[e]; d += f * f; }
				if (d < l) { l = d; b = v; }
			}
		}
		snap.v = b;
		if (b < 0) return -1;
		for (e = 3; e--;) p[e] = a[3 * b + e];
		return mod(ty, me, b);
	}
	// component ids: mounts, engines, modules
	function ncomp(ty, me) { return ty.cls == 'S' ? 1 : ty.guns.length + ty.engines.length + nmods(ty, me); }
	function cid(ty, me, c, o) {
		var g = ty.guns.length, e = ty.engines.length, s = ty.cls == 'S';
		o[0] = s || c >= g + e ? 2 : c < g ? 0 : 1;
		o[1] = s ? 0 : c < g ? c : c - g < e ? c - g : c - g - e;
		o[2] = s || c >= g + e ? o[1] : (c < g ? ty.guns[c] : ty.engines[c - g]).mo;
		return o;
	}
	var e1 = new Float64Array(3), e2 = new Float64Array(3), e3 = new Float64Array(3), e4 = new Float64Array(3), e5 = new Float64Array(3), e6 = new Float64Array(3);
	function cx(a, b, o) { o[0] = a[1] * b[2] - a[2] * b[1]; o[1] = a[2] * b[0] - a[0] * b[2]; o[2] = a[0] * b[1] - a[1] * b[0]; }
	function dt(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
	// nearest crossing of the ray g to q (+ len) with the attached modules: o = point, normal, module, distance
	function ray(ty, me, ok, g, q, len, o) {
		var a = me.pos, md = me.mods, n = nmods(ty, me), u = e1, h = e2, s = e3, w = e4, v = e5, b, m, k, e, t0, t1, x, y, z, f, A, kb = -1;
		for (b = e = 0; e < 3; e++) { u[e] = q[e] - g[e]; b += u[e] * u[e]; }
		b = M.sqrt(b) || 1; for (e = 3; e--;) u[e] /= b; b += len;
		for (m = 0; m < n; m++) {
			if (!ok[m]) continue;
			for (t0 = 0, t1 = b, e = 0; e < 3; e++) {
				x = g[e] - me.mc[3 * m + e]; y = me.mh[3 * m + e] + 1;
				if (M.abs(u[e]) < 1e-12) { if (M.abs(x) > y) t1 = -1; continue; }
				z = (-y - x) / u[e]; y = (y - x) / u[e];
				t0 = M.max(t0, M.min(y, z)); t1 = M.min(t1, M.max(y, z));
			}
			if (t0 > t1) continue;
			for (k = md[m] / 3; k < (m + 1 < n ? md[m + 1] : me.n) / 3; k++) {
				for (A = 9 * k, e = 3; e--;) { h[e] = a[A + 3 + e] - a[A + e]; s[e] = a[A + 6 + e] - a[A + e]; v[e] = g[e] - a[A + e]; }
				cx(u, s, w); f = dt(h, w);
				if (M.abs(f) < 1e-12) continue;
				f = 1 / f; x = f * dt(v, w);
				if (x < 0 || x > 1) continue;
				cx(v, h, w); y = f * dt(u, w);
				if (y < 0 || x + y > 1) continue;
				f *= dt(s, w);
				if (f > 1e-4 && f < b) { b = f; kb = k; o[6] = m; }
			}
		}
		if (kb < 0) return 0;
		for (A = 9 * kb, e = 3; e--;) { h[e] = a[A + 3 + e] - a[A + e]; s[e] = a[A + 6 + e] - a[A + e]; o[e] = g[e] + u[e] * b; }
		cx(h, s, w); f = M.sqrt(dt(w, w)) || 1;
		for (e = 3; e--;) o[3 + e] = w[e] / f;
		o[7] = b;
		return 1;
	}
	function hit(ty, P, Q, g, si, out, me, ok) {
		var e, f, l, h = ty.height / 2, c = ty.beam / 2, i = 3, m = -1;
		while (i--) hv[i] = g[i] - P[i];
		hq[0] = -Q[0]; hq[1] = -Q[1]; hq[2] = -Q[2]; hq[3] = Q[3];
		qrot(hq, 0, hv, 0, hu, 0);
		e = hu[1]; f = hu[2]; l = M.sqrt(e * e + f * f);
		if (l < 1e-6) { e = 1; f = 0; } else { e /= l; f /= l; }
		l = 1 / M.sqrt(e * e / (h * h) + f * f / (c * c));
		out[0] = (rnd(16 * si + 1, 1) - 0.5) * 0.8 * ty.len; out[1] = l * e; out[2] = l * f;
		i = 3; while (i--) out[6 + i] = out[i];
		if (me && ok) m = snap(ty, me, out, ok, -1);
		i = 3; while (i--) hv[i] = out[i] * ty.scale;
		qrot(Q, 0, hv, 0, hu, 0);
		i = 3; while (i--) out[3 + i] = P[i] + hu[i];
		return m;
	}
	// blend zone light
	function lblend(l3, w, Z) {
		var c, a, i, m;
		for (c = 0; c < 9; c++) {
			a = K[c / 3 | 0]; l3[a][c % 3] = 0;
			for (i = 0; i < 5; i++) if (w[i] > 0) l3[a][c % 3] += w[i] * Z[i].light[a][c % 3];
		}
		m = M.sqrt(l3.dir[0] * l3.dir[0] + l3.dir[1] * l3.dir[1] + l3.dir[2] * l3.dir[2]) || 1;
		l3.dir[0] /= m; l3.dir[1] /= m; l3.dir[2] /= m;
	}
	window.O81B.core = {
		LOOP: 60, wrap: wrap, age: age, clamp: clamp, mix: mix, sstep: sstep, rnd: rnd,
		qrot: qrot, qmul: qmul, qaxis: qaxis, hex: hex, fnv: fnv, lin: lin, dsp: dsp,
		proj: proj, zw: zw, hit: hit, snap: snap, mod: mod, nmods: nmods, coreMod: coreMod, lblend: lblend,
		ncomp: ncomp, cid: cid, ray: ray, R5: R5
	};
})();
