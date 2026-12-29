
import { Dt as e, Ft as t, G as n, H as r, It as i, J as a, K as o, Nt as s, Ot as c, Sr as l, Vt as u, a as d, an as f, bn as p, i as m, n as h, o as g, r as _, s as v, t as y, vn as b, xn as x } from "./xlsx-ops-DJeZwjrk.js";
// src/collab/hosts.ts
var S = /* @__PURE__ */ new WeakMap(), C = /* @__PURE__ */ new WeakMap();
function w(e, t, n) {
	let r = S.get(e);
	r || S.set(e, r = /* @__PURE__ */ new Map()), r.set(t, n);
	for (let r of C.get(e)?.get(t) ?? []) r(n);
	return () => {
		r.get(t) === n && r.delete(t);
	};
}
function T(e, t) {
	return S.get(e)?.get(t);
}
function E(e, t, n) {
	let r = C.get(e);
	r || C.set(e, r = /* @__PURE__ */ new Map());
	let i = r.get(t);
	i || r.set(t, i = /* @__PURE__ */ new Set()), i.add(n);
	let a = T(e, t);
	return a && n(a), () => i.delete(n);
}
var D = /* @__PURE__ */ new WeakMap();
function ee(e) {
	let t = D.get(e);
	return t || D.set(e, t = {
		peers: ne,
		peerFns: /* @__PURE__ */ new Set(),
		localFns: /* @__PURE__ */ new Set()
	}), t;
}
function te(e, t) {
	let n = ee(e);
	n.peers = t;
	for (let e of n.peerFns) e();
}
var ne = [];
function re(e) {
	return D.get(e)?.peers ?? ne;
}
function ie(e, t) {
	let n = ee(e);
	return n.peerFns.add(t), () => n.peerFns.delete(t);
}
function ae(e, t) {
	for (let n of D.get(e)?.localFns ?? []) n(t);
}
function oe(e, t) {
	let n = ee(e);
	return n.localFns.add(t), () => n.localFns.delete(t);
}
var se = /* @__PURE__ */ new WeakMap(), ce = /* @__PURE__ */ new WeakMap(), le = (e) => se.get(e);
function ue(e, t) {
	t ? se.set(e, t) : se.delete(e);
	for (let t of ce.get(e) ?? []) t();
}
function de(e, t) {
	let n = ce.get(e);
	return n || ce.set(e, n = /* @__PURE__ */ new Set()), n.add(t), () => {
		n.delete(t);
	};
}
// src/react/edit/rich.ts
var fe = (e) => e.t === "text" ? e.text.length : 1, O = (e) => e.reduce((e, t) => e + fe(t), 0), k = (e) => e.a.pa === e.f.pa && e.a.o === e.f.o, A = (e, t) => e.replace(/(\d+)$/, (e) => String(Number(e) + t));
function j(e) {
	return e.map((e) => e.t === "text" ? e.text : "￼").join("");
}
var pe = (e, t) => (e?.length ?? 0) === (t?.length ?? 0) && (!e || e.every((e, n) => t[n] === e)), me = (e, t) => e.t === "text" && t.t === "text" && e.href === t.href && e.lk === t.lk && s(e.s, t.s) && s(e.d, t.d) && pe(e.cm, t.cm) && s(e.tc, t.tc) && e.rp === t.rp;
function he(e, t) {
	let n, r, i = 0;
	for (let a of e) {
		let e = fe(a);
		if (i < t && t <= i + e && (n = a.cm), i <= t && t < i + e) {
			r = a.cm;
			break;
		}
		i += e;
	}
	let a = n?.filter((e) => r?.includes(e));
	return a?.length ? a : void 0;
}
function ge(e, t) {
	if (pe(e.cm, t)) return e;
	let n = { ...e };
	return t?.length ? n.cm = t : delete n.cm, n;
}
function M(e) {
	let t = [];
	for (let n of e) {
		if (n.t === "text" && !n.text) continue;
		let e = t[t.length - 1];
		e && me(e, n) ? t[t.length - 1] = {
			...e,
			text: e.text + n.text
		} : t.push(n);
	}
	return t;
}
function N(e, t) {
	let n = [], r = [], i = 0;
	for (let a of e) {
		let e = fe(a);
		if (i + e <= t) n.push(a);
		else if (i >= t) r.push(a);
		else {
			let e = t - i;
			n.push({
				...a,
				text: a.text.slice(0, e)
			}), r.push({
				...a,
				text: a.text.slice(e)
			});
		}
		i += e;
	}
	return [n, r];
}
function _e(e, t, n) {
	return N(N(e, n)[0], t)[1];
}
function ve(e, t) {
	if (e === t) return null;
	let n = 0;
	for (; n < e.length && n < t.length && e[n] === t[n];) n++;
	let r = 0;
	for (; r < e.length - n && r < t.length - n && e[e.length - 1 - r] === t[t.length - 1 - r];) r++;
	return {
		at: n,
		del: e.length - n - r,
		ins: t.length - n - r
	};
}
function ye(e, t, n) {
	let r = j(t), i = ve(r, j(n));
	if (!i) return null;
	let a = ve(r, j(e)), o = i.at;
	if (a) {
		if (a.at + a.del <= i.at) o = i.at - a.del + a.ins;
		else if (a.at < i.at + i.del) return null;
	}
	let [s, c] = N(e, o), [, l] = N(c, i.del);
	return {
		runs: M([
			...s,
			..._e(n, i.at, i.at + i.ins),
			...l
		]),
		at: o + i.ins
	};
}
function P(e, t) {
	let [n, r] = N(e, t);
	for (let e = n.length - 1; e >= 0; e--) if (n[e].t === "text") return n[e];
	return r.find((e) => e.t === "text");
}
function be(e, t) {
	let n = 0, r = [];
	for (let t of e) {
		let e = fe(t);
		r.push({
			a: n,
			b: n + e,
			href: t.t === "text" ? t.href : void 0
		}), n += e;
	}
	let i = e.findIndex((e, n) => e.t === "text" && r[n].a < t && t <= r[n].b);
	i < 0 && (i = e.findIndex((e) => e.t === "text"));
	let a = i >= 0 ? r[i].href : void 0;
	if (!a || t < r[i].a || t > r[i].b) return null;
	let o = i, s = i;
	for (; o > 0 && r[o - 1].href === a;) o--;
	for (; s < r.length - 1 && r[s + 1].href === a;) s++;
	return [r[o].a, r[s].b];
}
function xe(e, t, n, r, i) {
	if (!n) return e;
	let [a, o] = N(e, t), s = P(e, t), c = {
		t: "text",
		...s ?? i ?? {},
		...r ?? {},
		text: n
	};
	return r?.tc || delete c.tc, r?.s && s?.s && (c.s = {
		...s.s,
		...r.s
	}), (r?.d || s?.d) && (c.d = {
		...s?.d ?? {},
		...r?.d ?? {}
	}), c.d && !Object.keys(c.d).length && delete c.d, c = ge(c, he(e, t)), M([
		...a,
		c,
		...o
	]);
}
function Se(e, t, n) {
	return n <= t ? e : M([...N(e, t)[0], ...N(e, n)[1]]);
}
function Ce(e, t, n, r, i) {
	let [a, o] = N(e, t), [s, c] = N(o, n - t), l = s.map((e) => e.t !== "text" && e.t !== "img" || !!e.cm?.includes(r) === i ? e : ge(e, i ? [...e.cm ?? [], r] : e.cm.filter((e) => e !== r)));
	return M([
		...a,
		...l,
		...c
	]);
}
function we(e, t, n, r, i) {
	let [a, o] = N(e, t), [s, c] = N(o, n - t), l = s.map((e) => e.t === "text" ? {
		...e,
		s: {
			...e.s ?? {},
			...r
		},
		d: {
			...e.d ?? {},
			...i
		}
	} : e);
	return M([
		...a,
		...l,
		...c
	]);
}
function Te(e, t) {
	if (t <= 0) return 0;
	let n = Intl.Segmenter;
	if (n) {
		let r = 0;
		for (let i of new n(void 0, { granularity: "grapheme" }).segment(e.slice(0, t))) r = i.index;
		return r;
	}
	let r = e.charCodeAt(t - 1);
	return r >= 56320 && r <= 57343 && t >= 2 ? t - 2 : t - 1;
}
function Ee(e, t) {
	if (t >= e.length) return e.length;
	let n = Intl.Segmenter;
	if (n) for (let r of new n(void 0, { granularity: "grapheme" }).segment(e.slice(t))) return t + r.segment.length;
	let r = e.charCodeAt(t);
	return r >= 55296 && r <= 56319 ? t + 2 : t + 1;
}
// src/react/edit/input.ts
var De = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End",
	"PageUp",
	"PageDown"
]), Oe = /* @__PURE__ */ new Set([
	"Shift",
	"Control",
	"Alt",
	"Meta",
	"AltGraph",
	"CapsLock",
	"NumLock",
	"ScrollLock",
	"Fn",
	"FnLock",
	"Hyper",
	"Super",
	"Symbol",
	"SymbolLock",
	"OS"
]);
function F(e, t) {
	let n = e.cmp(t.a.pa, t.f.pa);
	return n < 0 || n === 0 && t.a.o <= t.f.o ? [t.a, t.f] : [t.f, t.a];
}
var I = (e) => ({
	a: e,
	f: e
}), L = (e, t) => e.a.pa === t.a.pa && e.a.o === t.a.o && e.f.pa === t.f.pa && e.f.o === t.f.o;
function ke(e, t) {
	let [n, r] = F(e, t);
	if (n.pa === r.pa) {
		let t = e.para(n.pa);
		return t ? {
			pas: [n.pa],
			paras: [e.withRuns(t, Se(t.runs, n.o, r.o))],
			at: n
		} : null;
	}
	let i = e.span(n.pa, r.pa);
	if (!i) {
		let t = e.deleteAcross?.(n, r), i = t && e.para(t.pa);
		return t && i ? {
			pas: [t.pa],
			paras: [i],
			at: t,
			applied: !0
		} : null;
	}
	let a = e.para(i[0]), o = e.para(i[i.length - 1]), s = M([...N(a.runs, n.o)[0], ...N(o.runs, r.o)[1]]);
	return {
		pas: i,
		paras: [e.join(a, o, s)],
		at: n
	};
}
function R(e, t, n) {
	let r = ke(e, t);
	r && !r.applied && e.replace(r.pas, r.paras, I(r.at), n);
}
function Ae(e, t) {
	if (!k(t)) return ke(e, t);
	let n = e.para(t.a.pa);
	return n ? {
		pas: [t.a.pa],
		paras: [n],
		at: t.a
	} : null;
}
function je(e, t, n, r = {}, i) {
	let a = Ae(e, t);
	if (!a) return;
	let o = a.paras[0], s = a.at.o, [c, l] = N(o.runs, s), u = P(o.runs, s) ?? e.defaultRun?.(o), d = u?.tc ? (({ tc: e, ...t }) => t)(u) : u, f = he(o.runs, s), p = (e) => e.map((e) => ge(e.t === "text" && !e.s && d ? {
		...d,
		...e,
		s: d.s,
		src: d.src
	} : e, f));
	if (n.length === 1) {
		let t = p(n[0]), i = M([
			...c,
			...t,
			...l
		]);
		e.replace(a.pas, [e.withRuns(o, i)], I({
			pa: a.at.pa,
			o: s + O(t)
		}), {
			label: "paste",
			...r
		});
		return;
	}
	let m = [], h = e.withRuns(o, M([...c, ...p(n[0])]));
	i?.[0] && (h = i[0](h));
	for (let t = 1; t < n.length; t++) {
		let r = t === n.length - 1, a = p(n[t]), [o, s] = e.split(h, h.runs, M([...a, ...r ? l : []]), !r);
		m.push(o), h = i?.[t] ? i[t](s) : s;
	}
	m.push(h), e.replace(a.pas, m, I({
		pa: A(a.at.pa, m.length - 1),
		o: O(p(n[n.length - 1]))
	}), {
		label: "paste",
		...r
	});
}
function z(e, t, n, r) {
	let i = Ae(e, t);
	if (!i) return;
	let a = e.pendingStyle?.();
	e.clearPending?.();
	let o = i.paras[0], s = i.at.o, c = n.replace(/\r\n?/g, "\n").split("\n");
	if (c.length === 1 || r?.label === "linebreak" || e.keepsLines?.(o)) {
		let t = c.length > 1 ? c.join("\n") : n, l = xe(o.runs, s, t, a, e.defaultRun?.(o));
		e.replace(i.pas, [e.withRuns(o, l)], I({
			pa: i.at.pa,
			o: s + t.length
		}), {
			label: "type",
			...r
		});
		return;
	}
	let l = a ? {
		...P(o.runs, s) ?? e.defaultRun?.(o) ?? {},
		...a
	} : void 0;
	je(e, t, c.map((e) => e ? [{
		...l ?? {},
		t: "text",
		text: e
	}] : []), r);
}
function Me(e, t) {
	let n = k(t) ? (() => {
		let n = e.para(t.a.pa);
		return n ? {
			pas: [t.a.pa],
			paras: [n],
			at: t.a
		} : null;
	})() : ke(e, t);
	if (!n) return;
	let r = n.paras[0];
	if (k(t) && !O(r.runs) && e.enterAtEmpty?.(t.a.pa, r)) return;
	if (e.keepsLines?.(r)) {
		let i = j(r.runs), a = n.at.o;
		if (k(t) && a === i.length && i.endsWith("\n") && e.leaveLines?.(t.a.pa, r)) return;
		let o = i.lastIndexOf("\n", a - 1) + 1;
		z(e, t, "\n" + (k(t) ? /^[ \t]*/.exec(i.slice(o, a))[0] : ""), { label: "linebreak" });
		return;
	}
	let [i, a] = N(r.runs, n.at.o), [o, s] = e.split(r, i, a, n.at.o >= O(r.runs));
	e.replace(n.pas, [o, s], I({
		pa: A(n.at.pa, 1),
		o: 0
	}), { label: "enter" });
}
function Ne(e, t, n = !1) {
	if (!k(t)) return R(e, t);
	let { pa: r, o: i } = t.a, a = e.para(r);
	if (!a) return;
	if (i > 0) {
		let t = j(a.runs), o = Te(t, i);
		if (n) {
			let e = /(\S+\s*|\s+)$/.exec(t.slice(0, i));
			e && (o = i - e[0].length);
		}
		e.replace([r], [e.withRuns(a, Se(a.runs, o, i))], I({
			pa: r,
			o
		}), { label: "delete" });
		return;
	}
	if (e.backspaceAtStart?.(r, a)) return;
	let o = e.prev(r), s = o ? e.para(o) : void 0;
	if (!o || !s) return;
	let c = e.join(s, a, M([...s.runs, ...a.runs]));
	e.replace([o, r], [c], I({
		pa: o,
		o: O(s.runs)
	}), { label: "merge" });
}
function Pe(e, t, n = !1) {
	if (!k(t)) return R(e, t);
	let { pa: r, o: i } = t.a, a = e.para(r);
	if (!a) return;
	if (i < O(a.runs)) {
		let t = j(a.runs), o = Ee(t, i);
		if (n) {
			let e = /^(\s*\S+|\s+)/.exec(t.slice(i));
			e && (o = i + e[0].length);
		}
		e.replace([r], [e.withRuns(a, Se(a.runs, i, o))], I({
			pa: r,
			o: i
		}), { label: "delete" });
		return;
	}
	let o = e.next(r), s = o ? e.para(o) : void 0;
	if (!o || !s) return;
	let c = e.join(a, s, M([...a.runs, ...s.runs]));
	e.replace([r, o], [c], I({
		pa: r,
		o: i
	}), { label: "merge" });
}
var Fe = (e, t) => {
	let n = e.parentElement?.closest("[data-o]");
	return n && n !== t && t.contains(n) ? n : null;
};
function Ie(e, t) {
	let n = (e && (e.nodeType === 1 ? e : e.parentElement))?.closest("[data-o]");
	if (!n || !t.contains(n)) return null;
	for (let e = Fe(n, t); e; e = Fe(n, t)) n = e;
	return n;
}
function Le(e) {
	let t = Number(e.dataset.o);
	return e.hasAttribute("data-obj") ? t + 1 : e.hasAttribute("data-empty") ? t : t + (e.textContent?.length ?? 0);
}
var Re = (e) => Array.from(e.querySelectorAll("[data-o]")).filter((t) => !Fe(t, e)), B = (e) => [Number(e.dataset.from ?? 0), e.dataset.to === void 0 ? Infinity : Number(e.dataset.to)];
function ze(e, t, n, r = !1) {
	let i = null;
	for (let a of e.querySelectorAll(`[data-pa="${t}"]`)) {
		let [e, t] = B(a);
		n >= e && n <= t && !(r && i) && (i = a);
	}
	return i;
}
function Be(e, t, n) {
	let r = t && (t.nodeType === 1 ? t : t.parentElement)?.closest("[data-pa]");
	return !!r && !!n && e.contains(r) && r.dataset.to !== void 0 && n.o === Number(r.dataset.to);
}
function Ve(e, t, n, r) {
	let i = [];
	for (let a of e.querySelectorAll(`[data-pa="${t}"]`)) {
		let [e, t] = B(a), o = Math.max(n, e), s = Math.min(r, t);
		if (s < o || s === o && r > n) continue;
		let c = We(a, o), l = We(a, s), u = document.createRange();
		u.setStart(c[0], c[1]), u.setEnd(l[0], l[1]), i.push(u);
	}
	return i;
}
function He(e, t, n) {
	let r = (t.nodeType === 1 ? t : t.parentElement)?.closest("[data-pa]");
	if (!r && t === e) {
		let t = null;
		for (let r = e.childNodes[n] ?? null; r && !t; r = r.nextSibling) r.nodeType === 1 && (t = r.matches("[data-pa]") ? r : r.querySelector("[data-pa]"));
		if (t) return {
			pa: t.dataset.pa,
			o: Number(t.dataset.from ?? 0)
		};
		let r = e.querySelectorAll("[data-pa]"), i = r[r.length - 1];
		if (!i) return null;
		let a = Re(i);
		return {
			pa: i.dataset.pa,
			o: a.length ? Le(a[a.length - 1]) : Number(i.dataset.from ?? 0)
		};
	}
	if (!r || !e.contains(r)) return null;
	let i = r.dataset.pa;
	if (!Ie(t, r)) {
		let e = document.createRange();
		e.setStart(t, n), e.collapse(!0);
		let a = Number(r.dataset.from ?? 0);
		for (let t of Re(r)) if (e.comparePoint(t, t.childNodes.length) < 0) a = Le(t);
		else break;
		return {
			pa: i,
			o: a
		};
	}
	let a = Ie(t, r), o = Number(a.dataset.o);
	if (a.hasAttribute("data-empty")) return {
		pa: i,
		o
	};
	if (a.hasAttribute("data-obj")) return {
		pa: i,
		o: n > 0 || t !== a ? o + 1 : o
	};
	if (t.nodeType === 3) {
		let e = 0, r = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
		for (let a = r.nextNode(); a; a = r.nextNode()) {
			if (a === t) return {
				pa: i,
				o: o + e + Math.min(n, (a.textContent ?? "").length)
			};
			e += a.textContent?.length ?? 0;
		}
		return {
			pa: i,
			o: o + e
		};
	}
	if (t !== a) {
		let e = (t.ownerDocument ?? document).createRange();
		return e.setStart(a, 0), e.setEnd(t, n), {
			pa: i,
			o: o + e.toString().length
		};
	}
	let s = 0;
	for (let e = 0; e < Math.min(n, a.childNodes.length); e++) s += a.childNodes[e].textContent?.length ?? 0;
	return {
		pa: i,
		o: o + s
	};
}
function Ue(e, t, n = !1) {
	let r = ze(e, t.pa, t.o, n);
	return r && We(r, t.o);
}
function We(e, t) {
	let n = { o: t }, r = Re(e);
	if (!r.length) return [e, e.childNodes.length];
	let i;
	for (let e of r) {
		let t = Number(e.dataset.o), r = Le(e);
		if (n.o >= t && n.o <= r && (i = e, n.o < r || !e.hasAttribute("data-obj"))) break;
	}
	i ??= r[r.length - 1];
	let a = Number(i.dataset.o);
	if (i.hasAttribute("data-obj") || i.hasAttribute("data-empty")) {
		let e = i.parentNode, t = Array.prototype.indexOf.call(e.childNodes, i);
		if (i.hasAttribute("data-empty")) {
			let n = i.firstChild;
			return n ? [n, 0] : [e, t];
		}
		return [e, n.o > a ? t + 1 : t];
	}
	let o = Math.max(0, n.o - a), s = document.createTreeWalker(i, NodeFilter.SHOW_TEXT), c = null;
	for (let e = s.nextNode(); e; e = s.nextNode()) {
		let t = e.textContent?.length ?? 0;
		if (o <= t) return [e, o];
		o -= t, c = e;
	}
	return c ? [c, c.textContent?.length ?? 0] : [i, 0];
}
function Ge(e) {
	let t = e.getRootNode();
	return typeof ShadowRoot < "u" && t instanceof ShadowRoot && typeof t.getSelection == "function" ? t.getSelection() : (e.ownerDocument ?? document).getSelection();
}
function Ke(e) {
	let t = e.getRootNode(), n = Ge(e);
	if (!n) return null;
	if (typeof ShadowRoot < "u" && t instanceof ShadowRoot && n.anchorNode && !e.contains(n.anchorNode)) {
		let e = n.getComposedRanges?.call(n, { shadowRoots: [t] })[0];
		if (e) return {
			anchorNode: e.startContainer,
			anchorOffset: e.startOffset,
			focusNode: e.endContainer,
			focusOffset: e.endOffset
		};
	}
	let r = (e) => e?.nodeType === 1 && e.tagName === "TR";
	if (n.rangeCount > 1 || r(n.anchorNode) || r(n.focusNode)) {
		let e = n.getRangeAt(0), t = n.getRangeAt(n.rangeCount - 1), [r, i] = qe(e.startContainer, e.startOffset, !1), [a, o] = qe(t.endContainer, t.endOffset, !0);
		return {
			anchorNode: r,
			anchorOffset: i,
			focusNode: a,
			focusOffset: o
		};
	}
	return n;
}
function qe(e, t, n) {
	if (e.nodeType !== 1 || e.tagName !== "TR") return [e, t];
	let r = e.childNodes[n ? t - 1 : t]?.querySelectorAll?.("[data-pa]"), i = r?.length ? r[n ? r.length - 1 : 0] : void 0;
	return i ? [i, n ? i.childNodes.length : 0] : [e, t];
}
var Je = /* @__PURE__ */ new WeakMap();
function Ye(e) {
	let t = Je.get(e), n = t?.formatSelection();
	e.focus({ preventScroll: !0 }), n && t?.restore(n);
}
var Xe = class {
	host;
	root = null;
	composing = null;
	justComposed = "";
	raf = 0;
	last = null;
	get lastSel() {
		return this.last;
	}
	set lastSel(e) {
		this.last = e, this.expected = null;
	}
	formatTarget = null;
	attachedRoot = null;
	commandSelection = null;
	formatting = !1;
	override = null;
	acts = 0;
	onAct = () => {
		this.acts++;
	};
	expected = null;
	seen = null;
	missedSel = !1;
	upstream = !1;
	constructor(e) {
		this.host = e;
	}
	attach(e) {
		this.root !== e && (this.detach(), this.attachedRoot !== e && this.clearSelection(), this.attachedRoot = e, this.root = e, Je.set(e, this), e.addEventListener("beforeinput", this.onBeforeInput), e.addEventListener("compositionstart", this.onCompStart), e.addEventListener("compositionend", this.onCompEnd), e.addEventListener("keydown", this.onKeyDown), e.addEventListener("mousedown", this.onMouseDown), e.addEventListener("pointerdown", this.onAct), e.addEventListener("focus", this.onFocus), e.addEventListener("copy", this.onCopy), e.addEventListener("cut", this.onCopy), document.addEventListener("selectionchange", this.onSelChange), this.missedSel && (this.missedSel = !1, this.onSelChange()));
	}
	detach() {
		let e = this.root;
		e && (Je.get(e) === this && Je.delete(e), e.removeEventListener("beforeinput", this.onBeforeInput), e.removeEventListener("compositionstart", this.onCompStart), e.removeEventListener("compositionend", this.onCompEnd), e.removeEventListener("keydown", this.onKeyDown), e.removeEventListener("mousedown", this.onMouseDown), e.removeEventListener("pointerdown", this.onAct), e.removeEventListener("focus", this.onFocus), e.removeEventListener("copy", this.onCopy), e.removeEventListener("cut", this.onCopy), document.removeEventListener("selectionchange", this.onSelChange), this.raf && (this.missedSel = !0), cancelAnimationFrame(this.raf), this.raf = 0, this.root = null, this.expected = null, this.seen = null);
	}
	clearSelection() {
		this.override = null, this.formatTarget = null, this.lastSel = null, this.expected = null, this.seen = null;
	}
	get focused() {
		let e = this.root, t = e?.getRootNode()?.activeElement;
		return !!e && (t === e || !!t && e.contains(t));
	}
	get isComposing() {
		return !!this.composing;
	}
	readSel() {
		let e = this.root, t = e ? Ke(e) : null;
		if (!e || !t || !t.anchorNode || !t.focusNode || !e.contains(t.anchorNode) || !e.contains(t.focusNode)) return null;
		let n = He(e, t.anchorNode, t.anchorOffset), r = He(e, t.focusNode, t.focusOffset);
		return n && r && (this.seen = t.anchorNode, this.upstream = Be(e, t.focusNode, r)), n && r ? {
			a: n,
			f: r
		} : null;
	}
	expect(e) {
		this.expected = e;
	}
	get caret() {
		return this.expected ?? this.last;
	}
	live() {
		return this.commandSelection ?? this.override?.model ?? this.expected ?? this.sel();
	}
	repair() {
		let e = this.root, t = this.override;
		if (e && t && !this.composing) {
			let n = e.getRootNode().activeElement, r = this.readSel();
			return n !== e || this.acts !== t.acts || r && L(r, t.dom) ? !1 : this.selectAll();
		}
		let n = this.seen;
		if (!e || this.composing || this.override || !n || n.isConnected || !this.lastSel) return !1;
		let r = Ke(e);
		return !r?.anchorNode || !e.contains(r.anchorNode) || this.readSel() ? !1 : (this.seen = null, this.restore(this.lastSel, !1));
	}
	sel() {
		return this.commandSelection ?? this.override?.model ?? this.readSel() ?? this.lastSel;
	}
	activeHost() {
		let e = this.root;
		if (!e) return null;
		let t = e.ownerDocument.activeElement;
		for (; t?.shadowRoot?.activeElement;) t = t.shadowRoot.activeElement;
		if (!t || e.contains(t)) return null;
		let n = e;
		for (;;) {
			if (t.contains(n)) return null;
			let e = n.getRootNode();
			if (!(e instanceof ShadowRoot)) return t;
			n = e.host;
		}
	}
	withFormatSelection(e, t) {
		this.commandSelection = e, this.formatting = !0, this.lastSel = e;
		try {
			t();
		} finally {
			this.commandSelection = null, this.formatting = !1;
		}
	}
	formatSelection() {
		let e = this.activeHost() ? this.override?.model ?? (this.formatTarget && this.lastSel) : this.override?.model ?? this.readSel();
		return e && this.host.para(e.a.pa) && this.host.para(e.f.pa) ? e : null;
	}
	selectAll() {
		let e = this.root, t = this.host.all?.();
		if (!e || !t) return !1;
		let n = Array.from(e.querySelectorAll("[data-pa]")).filter((t) => {
			let n = t.closest("[contenteditable=\"false\"]");
			return this.host.para(t.dataset.pa) && !(n && e.contains(n));
		}), r = n[0], i = n[n.length - 1], a = r && i ? {
			a: {
				pa: r.dataset.pa,
				o: B(r)[0]
			},
			f: {
				pa: i.dataset.pa,
				o: Math.min(B(i)[1], O(this.host.para(i.dataset.pa).runs))
			}
		} : t;
		return this.restore(a), this.override = {
			model: t,
			dom: this.readSel() ?? a,
			acts: this.acts
		}, this.host.onSelection?.(t), !0;
	}
	get selectingAll() {
		return !!this.override;
	}
	renewSelectAll() {
		let e = this.host.all?.();
		return !this.override || !e ? null : (this.override = {
			...this.override,
			model: e
		}, e);
	}
	reflow() {
		let e = this.expected ?? this.last;
		if (!this.focused || this.composing || this.override || !e) return !1;
		let t = this.readSel();
		return t && L(t, e) || t && (t.a.pa !== e.a.pa || t.f.pa !== e.f.pa) ? !1 : this.restore(e, !1);
	}
	restore(e, t = !this.formatting || "preserve") {
		let n = this.root;
		if (!n || !e) return !1;
		let r = n.getRootNode().activeElement;
		if (t === "preserve" && r !== n && !n.contains(r)) return this.lastSel = e, !0;
		let i = this.override, a = i && (L(e, i.dom) || L(e, i.model)) ? i : null;
		a && (e = a.dom), this.override = null;
		let o = this.upstream && k(e), s = Ue(n, e.a, o), c = Ue(n, e.f, o);
		if (!s || !c) return a ? (this.override = a, !0) : (this.last = e, this.expected = e, !1);
		t === !0 && r !== n && !n.contains(r) && n.focus({ preventScroll: !0 });
		let l = Ge(n);
		try {
			l?.setBaseAndExtent(s[0], s[1], c[0], c[1]);
		} catch {}
		return this.lastSel = e, this.expected = null, this.formatTarget = a ? a.model : e, this.override = a, !0;
	}
	rangeSel(e) {
		if (!e || !this.root) return null;
		let t = He(this.root, e.startContainer, e.startOffset), n = He(this.root, e.endContainer, e.endOffset);
		return t && n ? {
			a: t,
			f: n
		} : null;
	}
	onBeforeInput = (e) => {
		let t = e.inputType;
		if (this.composing || t === "insertCompositionText") return;
		if (t === "deleteCompositionText" || t === "insertFromComposition") {
			if (e.cancelable && e.preventDefault(), t === "insertFromComposition" && e.data && e.data !== this.justComposed) {
				let t = this.live();
				t && z(this.host, t, e.data, { remount: !0 });
			}
			this.justComposed = "";
			return;
		}
		e.preventDefault();
		let n = this.rangeSel(e.getTargetRanges?.()[0]), r = this.live();
		if (!r) return;
		let i = this.host;
		switch (t) {
			case "insertText":
			case "insertReplacementText": {
				let a = e.data ?? e.dataTransfer?.getData("text/plain") ?? "";
				z(i, t === "insertReplacementText" && n ? n : r, a);
				break;
			}
			case "insertParagraph":
				Me(i, r);
				break;
			case "insertLineBreak":
				z(i, r, "\n", { label: "linebreak" });
				break;
			case "insertFromPaste":
			case "insertFromDrop":
			case "insertFromYank": {
				if (e.dataTransfer && i.pasteRich?.(t === "insertFromDrop" && n ? n : r, e.dataTransfer)) break;
				let a = e.dataTransfer?.getData("text/plain") ?? e.data ?? "";
				a && z(i, r, a);
				break;
			}
			case "deleteContentBackward":
				Ne(i, r);
				break;
			case "deleteWordBackward":
				Ne(i, r, !0);
				break;
			case "deleteContentForward":
				Pe(i, r);
				break;
			case "deleteWordForward":
				Pe(i, r, !0);
				break;
			case "deleteSoftLineBackward":
			case "deleteHardLineBackward":
			case "deleteSoftLineForward":
			case "deleteHardLineForward":
			case "deleteByCut":
			case "deleteByDrag":
			case "deleteContent":
			case "deleteEntireSoftLine":
				k(r) ? n && !k(n) && R(i, n) : R(i, r);
				break;
			case "historyUndo":
				i.undo();
				break;
			case "historyRedo":
				i.redo();
				break;
			case "formatBold":
				i.toggle?.("b");
				break;
			case "formatItalic":
				i.toggle?.("i");
				break;
			case "formatUnderline": i.toggle?.("u");
		}
	};
	onCompStart = () => {
		this.composing = this.live();
	};
	onCompEnd = (e) => {
		let t = this.composing;
		this.composing = null, t && (this.justComposed = e.data ?? "", e.data ? z(this.host, t, e.data, { remount: !0 }) : z(this.host, t, "", { remount: !0 }), setTimeout(() => this.justComposed = "", 0), this.host.composed?.());
	};
	onKeyDown = (e) => {
		this.keyDown(e), !Oe.has(e.key) && !e.defaultPrevented && this.acts++;
	};
	keyDown(e) {
		if (e.isComposing || this.composing) return;
		let t = e.metaKey || e.ctrlKey, n = e.key.toLowerCase();
		if (this.host.shortcut?.(e)) e.preventDefault();
		else {
			if (t && !e.altKey) {
				if (n === "z") {
					e.preventDefault(), e.shiftKey ? this.host.redo() : this.host.undo();
					return;
				}
				if (n === "y") {
					e.preventDefault(), this.host.redo();
					return;
				}
				if (n === "a" && !e.shiftKey) {
					this.selectAll() && e.preventDefault();
					return;
				}
				if (n === "b" || n === "i" || n === "u") {
					e.preventDefault(), this.host.toggle?.(n);
					return;
				}
			}
			if (De.has(e.key) && (this.expected = null), (e.key === "ArrowRight" || e.key === "ArrowLeft") && !t && !e.altKey && this.crossPart(e.key === "ArrowRight" ? 1 : -1, e.shiftKey)) e.preventDefault();
			else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && !t && !e.shiftKey && !e.altKey) {
				let t = this.live();
				t && k(t) && this.host.arrow?.(t, e.key === "ArrowRight" ? 1 : -1) && e.preventDefault();
			} else if (e.key === "Tab" && !t) {
				e.preventDefault();
				let t = this.live();
				if (!t) return;
				!this.host.tab?.(t, e.shiftKey) && !e.shiftKey && z(this.host, t, "	");
			}
		}
	}
	crossPart(e, t) {
		let n = this.root, r = n && Ke(n), i = r?.focusNode && (r.focusNode.nodeType === 1 ? r.focusNode : r.focusNode.parentElement)?.closest("[data-pa]");
		if (!n || !i || !n.contains(i) || i.dataset.from === void 0 && i.dataset.to === void 0) return !1;
		let a = this.readSel(), o = a && this.host.para(a.f.pa);
		if (!a || !o || !t && !k(a)) return !1;
		let [s, c] = B(i), l = j(o.runs), u;
		if (e === 1 && c !== Infinity && a.f.o >= c) u = Ee(l, c);
		else if (e === -1 && s > 0 && a.f.o <= s) u = Te(l, s);
		else return !1;
		let d = {
			pa: a.f.pa,
			o: u
		};
		if (!this.restore(t ? {
			a: a.a,
			f: d
		} : I(d))) return !1;
		let f = Ge(n)?.focusNode, p = f && document.createRange();
		if (p && f) {
			p.setStart(f, Ge(n).focusOffset);
			let e = p.getBoundingClientRect(), t = n.parentElement;
			for (; t && !/(auto|scroll)/.test(getComputedStyle(t).overflowY);) t = t.parentElement;
			let r = t?.getBoundingClientRect();
			t && r && e.height && (e.bottom > r.bottom - 8 ? t.scrollTop += e.bottom - r.bottom + 48 : e.top < r.top + 8 && (t.scrollTop -= r.top - e.top + 48));
		}
		return !0;
	}
	pressed = -1e9;
	onMouseDown = () => {
		this.acts++, this.expected = null, this.pressed = performance.now();
	};
	onFocus = () => {
		performance.now() - this.pressed < 100 || this.composing || this.override || !this.lastSel || this.readSel() || this.restore(this.lastSel, !1);
	};
	onCopy = (e) => {
		let t = this.live();
		e.clipboardData && t && !k(t) && this.host.copy?.(t, e.clipboardData, e.type === "cut") && e.preventDefault();
	};
	onSelChange = () => {
		this.raf ||= requestAnimationFrame(() => {
			this.raf = 0;
			let e = this.readSel(), t = this.activeHost(), n = this.override, r = this.root?.getRootNode()?.activeElement;
			if (n && (t && this.formatTarget || (e ? L(e, n.dom) : this.root === r))) {
				this.formatTarget = n.model, this.host.onSelection?.(n.model);
				return;
			}
			this.override = null;
			let i = t ? this.formatSelection() : e;
			i && this.expected && L(i, this.expected) && (this.expected = null), i && !this.expected && (this.lastSel = i), this.formatTarget = this.expected ?? i, this.host.onSelection?.(this.expected ?? i);
		});
	};
}, Ze = (e) => e.map((e) => e.t === "text" && !e.s.vanish && e.tc?.k !== "del" ? e.text : "").join(""), Qe = /courier|mono|consolas|menlo|fira code|source code/i, $e = /^[\da-zA-Z]{1,4}[.)]$/;
function et(e, t) {
	let n = [];
	for (let t of e) {
		if (!t.text) continue;
		let e = n[n.length - 1];
		e && (e.key === t.key || !t.text.trim()) ? e.text += t.text : e && !e.text.trim() ? (e.key = t.key, e.text += t.text) : n.push({
			key: t.key,
			text: t.text
		});
	}
	if (!n.some((e) => e.text.trim())) return "";
	for (let e = 1; e < n.length; e++) {
		let t = /^\s+/.exec(n[e].text);
		t && (n[e - 1].text += t[0], n[e].text = n[e].text.slice(t[0].length));
	}
	return n[0].text = n[0].text.trimStart(), n[n.length - 1].text = n[n.length - 1].text.trimEnd(), n.map((e) => `${t ? "" : e.key}\u0001${e.text.replace(/\s+/g, " ")}`).join("");
}
var tt = (e) => e === "IMG" || e.startsWith("CODE|") ? e : e.slice(e.indexOf("|", e.indexOf("|") + 1) + 1).split("").map((e) => e.slice(e.indexOf("") + 1)).join("").replace(/\s+/g, " ").trim(), nt = (e) => (e ?? "").replace("#", "").toLowerCase(), rt = (e) => ({
	key: "m",
	text: e.delim + e.tex + e.delim
}), it = (e, t) => `CODE|${e}|${t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\uFFFE\uFFFF]/g, "")}`;
function at(e) {
	if (e.image) return "IMG";
	if (e.code !== void 0) return it(e.code, e.runs.map((e) => e.text).join(""));
	let t = (e) => e.href ? "a" + e.href : "", n = et(e.runs.map((e) => {
		if (e.math) return rt(e.math);
		let n = e.set ?? {}, r = t(e);
		return {
			key: [
				n.b ? "b" : "",
				n.i ? "i" : "",
				n.strike ? "s" : "",
				!r && n.u && n.u !== "none" ? "u" : "",
				n.font && Qe.test(n.font) ? "c" : "",
				r,
				!r && n.color ? "k" + nt(n.color) : "",
				n.hl ? "h" + nt(n.hl) : ""
			].join(""),
			text: e.text
		};
	}), !!e.heading);
	return n ? `${e.heading ?? 0}|${e.list ?? ""}|${n}` : "";
}
function ot(e) {
	if (e.t !== "p") return "TABLE" + Math.random();
	let t = e;
	if (t.code !== void 0) return it(t.code, Ze(t.runs));
	let n = t.ps.outline, r = n !== void 0 && n < 6, i = t.marker ? $e.test(t.marker.text.trim()) ? "number" : "bullet" : "", a = [], o = !1;
	for (let e of t.runs) {
		if (e.t === "img") {
			e.tc?.k !== "del" && (o = !0);
			continue;
		}
		if (e.t !== "text" && e.t !== "ref" || e.tc?.k === "del" || e.s.vanish) continue;
		if (e.t === "ref" && e.math) {
			a.push(rt(e.math));
			continue;
		}
		let t = e.t === "text" && e.href ? "a" + e.href : "", n = e.s, r = [
			n.b ? "b" : "",
			n.i ? "i" : "",
			n.strike || n.dstrike ? "s" : "",
			!t && n.u && n.u !== "none" ? "u" : "",
			n.font && Qe.test(n.font) ? "c" : "",
			t,
			!t && n.color && n.color !== "auto" ? "k" + nt(n.color) : "",
			n.hl && n.hl !== "none" ? "h" + nt(n.hl) : ""
		].join("");
		a.push({
			key: r,
			text: e.text
		});
	}
	if (o && !a.length) return "IMG";
	let s = et(a, r);
	return s ? `${r ? n + 1 : 0}|${i}|${s}` : "";
}
var st = (e) => e.match(/[^\r\n]*(?:\r\n|\r|\n)|[^\r\n]+$/g) ?? [], ct = /^\s*(?:[-*+]|\d+[.)])\s/;
function lt(e, t) {
	let i = st(e), a = [], o = "", s = "", c = () => {
		o && a.push(o), o = "", s = "";
	}, l = !1;
	for (let e = 0; e < i.length; e++) {
		let a = i[e], u = !a.trim();
		!u && l && (ct.test(s) && (ct.test(a) || /^(?: {2,}|\t)/.test(a)) || /^\s*>/.test(s) && /^\s*>/.test(a) || c()), l = u && !!o;
		let d = n(a);
		if (d) {
			t && c();
			let n = e + 1;
			for (; n < i.length && !r(i[n], d);) n++;
			if (o || (s = a), o += i.slice(e, n + 1).join(""), e = n, t) {
				for (; e + 1 < i.length && !i[e + 1].trim();) o += i[++e];
				c();
			}
			continue;
		}
		let f = /^\s{0,3}#{1,6}\s/.test(a) || /^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(a);
		if (t && f && c(), o || (s = a), o += a, t && f) {
			for (; e + 1 < i.length && !i[e + 1].trim();) o += i[++e];
			c();
		}
	}
	return c(), a;
}
function ut(e) {
	if (!/^﻿?---[ \t]*(\r\n|\r|\n|$)/.test(e[0] ?? "")) return e;
	let t = "";
	for (let n = 0; n < e.length; n++) if (t += e[n], /(^|[\r\n])(---|\.\.\.)[ \t]*(\r\n|\r|\n|$)/.test(t.replace(/^﻿?---[ \t]*(\r\n|\r|\n)/, ""))) return [t, ...e.slice(n + 1)];
	return e;
}
var dt = /* @__PURE__ */ new Set(/* @__PURE__ */ "P.DIV.H1.H2.H3.H4.H5.H6.LI.TR.BLOCKQUOTE.PRE.SECTION.ARTICLE.HEADER.FOOTER.UL.OL.TABLE.TBODY.THEAD.DL.DT.DD.FIGURE.HR.HEAD.SCRIPT.STYLE.MAIN.NAV.ASIDE.FORM.FIELDSET.DETAILS.ADDRESS.CENTER.NOSCRIPT.TEMPLATE.BODY.HTML".split(".")), ft = /* @__PURE__ */ new Set([
	"DIV",
	"SECTION",
	"ARTICLE",
	"MAIN",
	"HEADER",
	"FOOTER",
	"NAV",
	"ASIDE",
	"CENTER",
	"BODY",
	"HTML"
]), pt = /* @__PURE__ */ new Set([
	"AREA",
	"BASE",
	"BR",
	"COL",
	"EMBED",
	"HR",
	"IMG",
	"INPUT",
	"LINK",
	"META",
	"PARAM",
	"SOURCE",
	"TRACK",
	"WBR"
]), mt = /* @__PURE__ */ new Set([
	"SCRIPT",
	"STYLE",
	"TEXTAREA",
	"TITLE",
	"XMP",
	"IFRAME",
	"NOEMBED",
	"NOFRAMES",
	"NOSCRIPT"
]), ht = /* @__PURE__ */ new Set([
	"ADDRESS",
	"ARTICLE",
	"ASIDE",
	"BLOCKQUOTE",
	"DIV",
	"DL",
	"FIGURE",
	"FOOTER",
	"FORM",
	"H1",
	"H2",
	"H3",
	"H4",
	"H5",
	"H6",
	"HEADER",
	"HR",
	"MAIN",
	"NAV",
	"OL",
	"P",
	"PRE",
	"SECTION",
	"TABLE",
	"UL"
]);
function gt(e, t) {
	let n = e.length, r = /* @__PURE__ */ new Set(), i = [], a = [], o = -1, s = 0, c = (e) => {
		o >= 0 && r.add(e), o = -1;
	};
	for (; s < n;) {
		let l = e.indexOf("<", s), u = l < 0 ? n : l;
		if (u > s && !i.length && o < 0 && /\S/.test(e.slice(s, u)) && (r.add(s + (e.slice(s, u).length - e.slice(s, u).trimStart().length)), o = s), l < 0) break;
		if (s = l, e.startsWith("<!--", s)) {
			let t = e.indexOf("-->", s + 4);
			s = t < 0 ? n : t + 3;
			continue;
		}
		let d = e[s + 1];
		if (d === "!" || d === "?") {
			let t = e.indexOf(">", s);
			s = t < 0 ? n : t + 1;
			continue;
		}
		let f = d === "/", p = /^[A-Za-z][^\s/>]*/.exec(e.slice(s + (f ? 2 : 1), s + 66));
		if (!p) {
			s++;
			continue;
		}
		let m = s + (f ? 2 : 1) + p[0].length;
		for (let t = ""; m < n; m++) {
			let n = e[m];
			if (t) n === t && (t = "");
			else if (n === "\"" || n === "'") t = n;
			else if (n === ">") break;
		}
		let h = Math.min(m + 1, n), g = p[0].toUpperCase();
		if (f) {
			let e = i.lastIndexOf(g);
			e >= 0 ? (i.length = e, !i.length && o < 0 && r.add(h)) : !i.length && t && a[a.length - 1] === g ? (a.pop(), c(s), r.add(s), r.add(h)) : !i.length && dt.has(g) && (c(s), r.add(s), r.add(h)), s = h;
		} else {
			if (i.length && i[i.length - 1] === "P" && ht.has(g) && (i.pop(), i.length || r.add(s)), !i.length) {
				if (dt.has(g)) {
					if (c(s), r.add(s), t && ft.has(g)) {
						a.push(g), r.add(h), s = h;
						continue;
					}
				} else o < 0 && (r.add(s), o = s);
			}
			if (mt.has(g)) {
				let t = RegExp(`</${g}[\\s/>]`, "ig");
				t.lastIndex = h;
				let a = t.exec(e);
				s = a && e.indexOf(">", a.index) + 1 || n, !i.length && dt.has(g) && r.add(s);
			} else pt.has(g) ? !i.length && dt.has(g) && r.add(h) : i.push(g), s = h;
		}
	}
	let l = [...r].filter((e) => e > 0 && e < n).sort((e, t) => e - t), u = [], d = 0;
	for (let t of l) t > d && u.push(e.slice(d, t)), d = t;
	return d < n && u.push(e.slice(d)), u;
}
function _t(e, t) {
	let n = (e) => t === "markdown" ? a(e, !1) : o(e, !1), r = (e) => n(e).map(at).filter(Boolean), i = r(e), s = t === "markdown" ? [ut(lt(e, !0)), ut(lt(e, !1))] : [gt(e, !0), gt(e, !1)];
	for (let t of s) {
		if (t.join("") !== e) continue;
		let n = t.map((e) => ({
			text: e,
			sigs: r(e)
		})), a = n.flatMap((e) => e.sigs);
		if (a.length !== i.length || a.some((e, t) => tt(e) !== tt(i[t]))) continue;
		let o = 0;
		for (let e of n) e.sigs = i.slice(o, o + e.sigs.length), o += e.sigs.length;
		return n;
	}
	return null;
}
function vt(e, t) {
	let n = new Int32Array(t.length).fill(-1), r = 0;
	for (; r < e.length && r < t.length && e[r] === t[r];) n[r] = r, r++;
	let i = e.length, a = t.length;
	for (; i > r && a > r && e[i - 1] === t[a - 1];) i--, a--, n[a] = i;
	let o = i - r, s = a - r;
	if (o * s > 4e6) return null;
	let c = s + 1, l = new Int32Array((o + 1) * c);
	for (let n = o - 1; n >= 0; n--) for (let i = s - 1; i >= 0; i--) l[n * c + i] = e[r + n] === t[r + i] ? l[(n + 1) * c + i + 1] + 1 : Math.max(l[(n + 1) * c + i], l[n * c + i + 1]);
	for (let i = 0, a = 0; i < o && a < s;) e[r + i] === t[r + a] ? n[r + a++] = r + i++ : l[(i + 1) * c + a] >= l[i * c + a + 1] ? i++ : a++;
	return n;
}
var yt = /^\s{0,3}(#{1,6}(\s|$)|[-*+]\s|\d+[.)]\s|```|~~~|\||<|([-*_])(\s*\3){2,}\s*$|=+\s*$)/;
function bt(e) {
	if (!/^\s*>/.test(e.text)) return null;
	let t = [], n = [], r = "";
	for (let i of st(e.text)) {
		let e = /^\s*>/.test(i);
		if (e && /\S/.test(i.replace(/^\s*>/, ""))) n.push(t.length > 0 && !r), t.push({
			pre: r,
			line: i
		}), r = "";
		else if (e || !i.trim()) r += i;
		else if (t.length && !r && !yt.test(i)) n.push(!0), t.push({
			pre: "",
			line: i
		});
		else return null;
	}
	if (t.length === e.sigs.length) return {
		rows: t,
		tail: r
	};
	let i = [];
	return t.forEach((e, t) => {
		n[t] ? i[i.length - 1].line += e.line : i.push({ ...e });
	}), i.length === e.sigs.length ? {
		rows: i,
		tail: r
	} : null;
}
function xt(e, t, n) {
	return t([e.t === "p" ? {
		...e,
		runs: e.runs.map((e) => e.t === "text" ? {
			...e,
			s: {
				...e.s,
				i: void 0
			}
		} : e)
	} : e]).replace(/\s+$/, "").split(/\r?\n/).map((e) => e ? `> ${e}` : ">").join(n) + n;
}
function St(e, t, n, r) {
	let i = _t(e, t);
	if (!i) return null;
	let a = [], o = [];
	i.forEach((e, t) => e.sigs.forEach((e) => {
		a.push(e), o.push(t);
	}));
	let s = n.map((e) => ({
		b: e,
		sig: ot(e)
	})).filter((e) => e.sig), c = vt(a, s.map((e) => e.sig));
	if (!c) return null;
	let l = new Uint8Array(a.length), u = new Int32Array(a.length).fill(-1);
	c.forEach((e, t) => {
		e >= 0 && (l[e] = 1, u[e] = t);
	});
	let d = i.map((e, t) => {
		let n = o.flatMap((e, n) => e === t ? [n] : []);
		return n.every((e, t) => l[e] && (t === 0 || u[e] === u[n[t - 1]] + 1));
	}), f = /* @__PURE__ */ new Map(), p = 0;
	i.forEach((e, t) => {
		e.sigs.length || f.set(p, [...f.get(p) ?? [], t]), p += e.sigs.length;
	});
	let m = /\r\n/.test(e) ? "\r\n" : /\r/.test(e) && !/\n/.test(e) ? "\r" : "\n", h = i.map((e) => t === "markdown" ? bt(e) : null), g = i.map((e, t) => o.indexOf(t)), _ = /* @__PURE__ */ new Set(), v = (e, t) => {
		if (_.has(e)) return;
		_.add(e);
		let n = h[o[e]].rows[e - g[o[e]]].pre + (t ?? "");
		n && b.push({ v: n });
	}, y = (e) => {
		let t = o[e];
		h[t] && !d[t] && e === g[t] + h[t].rows.length - 1 && h[t].tail && b.push({ v: h[t].tail });
	}, b = [], x = /* @__PURE__ */ new Set(), S = (e) => {
		for (let t of f.get(e) ?? []) b.push({ v: i[t].text });
		f.delete(e);
	}, C = (e) => {
		let t = b[b.length - 1];
		t && "b" in t ? t.b.push(e) : b.push({ b: [e] });
	}, w = 0, T = 0;
	for (S(0); w < a.length || T < s.length;) if (T < s.length && c[T] < 0) w < a.length && !l[w] && h[o[w]] && !d[o[w]] ? v(w, xt(s[T++].b, r, m)) : C(s[T++].b);
	else if (w < a.length && !l[w]) h[o[w]] && !d[o[w]] && (v(w, null), y(w)), S(++w);
	else if (w < a.length && T < s.length) {
		let e = o[w];
		d[e] ? (x.has(e) || b.push({ v: i[e].text }), x.add(e)) : h[e] ? (v(w, h[e].rows[w - g[e]].line), y(w)) : C(s[T].b), S(++w), T++;
	} else break;
	for (let e of [...f.keys()]) S(e);
	let E = "";
	for (let e of b) {
		let n = "v" in e ? e.v : r(e.b).replace(/\r?\n/g, m);
		"b" in e ? (n = n.replace(/\s+$/, "") + m + (t === "markdown" ? m : ""), E && !/(\r\n|\r|\n)$/.test(E) && (E += m), E && t === "markdown" && !/(\r\n|\r|\n)(\r\n|\r|\n)$/.test(E) && (E += m)) : E && !/(\r\n|\r|\n)$/.test(E) && /^\S/.test(n) && t === "markdown" && (E += m + m), E += n;
	}
	let D = b[b.length - 1];
	return D && "b" in D && (E = E.replace(/(\r\n|\r|\n)+$/, /(\r\n|\r|\n)$/.test(e) ? m : "")), E;
}
// src/react/file/text.ts
var Ct = (e) => e.map((e) => e.t === "text" || e.t === "ref" ? e.s.vanish || e.tc?.k === "del" ? "" : e.t === "ref" && e.math ? c(e.math) : e.text : "").join(""), wt = (e) => e.filter((e) => e.t === "p").map((e) => Ct(e.runs)).join(" ").replace(/\s+/g, " ").trim();
function Tt(e, t) {
	let n = [];
	return e.rows.map((e) => {
		let r = [], i = () => {
			for (; n[r.length] > 0;) n[r.length]--, r.push("");
		};
		for (let a of e.cells) {
			i();
			let e = r.length, o = Math.max(1, a.colSpan || 1);
			r.push(t(a.blocks));
			for (let e = 1; e < o; e++) r.push("");
			if (a.rowSpan > 1) for (let t = 0; t < o; t++) n[e + t] = a.rowSpan - 1;
		}
		return i(), r;
	});
}
function Et(e) {
	let t = [];
	for (let n of e) if (n.t === "p") t.push((n.marker ? n.marker.text + (n.marker.tab ? "	" : " ") : "") + Ct(n.runs));
	else if (n.t === "tbl") for (let e of Tt(n, wt)) t.push(e.join("	"));
	return t.join("\n") + "\n";
}
var Dt = (e) => e.replace(/([\\`*[\]<>~])/g, "\\$1").replace(/_+/g, (t, n) => t.length === 1 && /\w/.test(e[n - 1] ?? "") && /\w/.test(e[n + 1] ?? "") ? t : t.replace(/_/g, "\\_")).replace(/\$/g, "");
function Ot(t, n) {
	let r = (e) => n.length ? e.replace(/\u0004(\d+)\u0004/g, (e, t) => n[Number(t)]) : e;
	if (!t.includes("")) return r(t);
	let i = [], a = "";
	for (let e of t.split(/(\u0004\d+\u0004)/)) {
		let t = /^\u0004(\d+)\u0004$/.exec(e);
		if (!t) a += e.replace(/\u0003/g, "$");
		else {
			let e = n[Number(t[1])];
			i.push([a.length, a.length + e.length]), a += e;
		}
	}
	let o = e(a), s = o.length === i.length && o.every((e, t) => e.start === i[t][0] && e.end === i[t][1]);
	return r(t.replace(/\u0003/g, s ? "$" : "\\$"));
}
var kt = (e) => e.replace(/^(\s*)(#{1,6}(?=\s)|>|[-+*](?=\s)|\d+(?=[.)]\s)|(?:[-*_]\s*){3,}$)/, (e, t, n) => /^\d/.test(n) ? `${t}${n}\\` : `${t}\\${n}`), At = /courier|mono|consolas|menlo|fira code|source code/i;
function jt(e, t) {
	let n = e.text.replace(/\t/g, " ").replace(/\n/g, "  \n"), r = n.trim();
	if (!r) return n;
	let i = (e.s.b && !t ? "**" : "") + (e.s.i && !t ? "*" : ""), a = e.s.strike ? "~~" : "", o = n.slice(0, n.indexOf(r[0])), s = n.slice(n.lastIndexOf(r[r.length - 1]) + 1);
	return `${o}${a}${i}${e.s.font && At.test(e.s.font) ? `\`${r.replace(/`/g, "``")}\`` : Dt(r)}${[...i].reverse().join("")}${a}${s}`;
}
function Mt(e, t = !1, n) {
	let r = "", i = 0, a = [];
	for (; i < e.length;) {
		let o = e[i];
		if (o.t === "img" && o.tc?.k !== "del" && n?.has(o.target)) i++, r += `![${Dt(o.alt ?? "")}](${n.get(o.target)})`;
		else if (o.t === "ref" && o.math && o.tc?.k !== "del") i++, r += `\u0004${a.push(c(o.math)) - 1}\u0004`;
		else if (o.t !== "text" && o.t !== "ref" || o.tc?.k === "del") i++;
		else if (o.t === "text" && p(o.href)) {
			let n = "", a = o.href;
			for (; i < e.length && e[i].t === "text" && e[i].href === a;) {
				let r = e[i++];
				r.tc?.k !== "del" && !r.s.vanish && (n += jt(r, t));
			}
			r += `[${n}](${a.replace(/[()\s]/g, encodeURIComponent)})`;
		} else i++, o.s.vanish || (r += jt(o, t));
	}
	return Ot(r.replace(/\*\*\*\*/g, ""), a);
}
function Nt(e) {
	let t = Tt(e, (e) => Dt(wt(e)).replace(/\u0003/g, "\\$").replace(/\|/g, "\\|")).map((e) => e.map((e) => e || " "));
	if (!t.length) return "";
	let n = Math.max(...t.map((e) => e.length)), r = (e) => `| ${Array.from({ length: n }, (t, n) => e[n] ?? " ").join(" | ")} |`;
	return [
		r(t[0]),
		`|${" --- |".repeat(n)}`,
		...t.slice(1).map(r)
	].join("\n");
}
function Pt(e, t) {
	let n = 3;
	for (let e of t.matchAll(/^[ \t]*(`{3,})/gm)) n = Math.max(n, e[1].length + 1);
	let r = "`".repeat(n);
	return `${r}${e}\n${t}${t ? "\n" : ""}${r}`;
}
function Ft(e, t) {
	let n = [], r = !1, i = [], a = null, o = () => {
		a && n.push(`\u0000${i.push(Pt(a.lang, a.lines.join("\n"))) - 1}\u0000`, ""), a = null;
	};
	for (let i of e) {
		if (i.t === "p" && i.code !== void 0) {
			a?.lang !== i.code && (o(), r && n.push(""), a = {
				lang: i.code,
				lines: []
			}), a.lines.push(Ze(i.runs)), r = !1;
			continue;
		}
		if (o(), i.t === "tbl") {
			n.push(Nt(i), ""), r = !1;
			continue;
		}
		if (i.t !== "p") continue;
		let e = i.ps.outline, s = e !== void 0 && e < 6, c = Mt(i.runs, s, t).trim();
		if (i.marker) {
			let e = /^[\da-zA-Z]{1,4}[.)]$/.test(i.marker.text.trim()), t = Math.max(0, Math.round(((i.ps.indL ?? 36) - 36) / 36));
			!r && n.length && n[n.length - 1] !== "" && n.push(""), n.push(`${"   ".repeat(t)}${e ? "1." : "-"} ${c}`), r = !0;
		} else r && n.push(""), r = !1, c && n.push(s ? `${"#".repeat(e + 1)} ${c}` : kt(c), "");
	}
	return o(), n.join("\n").replace(/\n{3,}/g, "\n\n").trim().replace(/\u0000(\d+)\u0000/g, (e, t) => i[Number(t)]) + "\n";
}
var V = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function It(e, t, n, r = !1) {
	let i = V(e).replace(/\n/g, "<br>");
	if (!i.trim()) return i;
	t.font && At.test(t.font) && (i = `<code>${i}</code>`), t.b && !n && (i = `<strong>${i}</strong>`), t.i && (i = `<em>${i}</em>`), t.u && t.u !== "none" && !r && (i = `<u>${i}</u>`), (t.strike || t.dstrike) && (i = `<s>${i}</s>`), t.va === "sup" ? i = `<sup>${i}</sup>` : t.va === "sub" && (i = `<sub>${i}</sub>`);
	let a = f(t.color), o = f(t.hl), s = [a && a !== "auto" && !n && !r ? `color:${a}` : "", o && o !== "none" ? `background:${o}` : ""].filter(Boolean).join(";");
	return s ? `<span style="${s}">${i}</span>` : i;
}
function Lt(e) {
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		n.t === "text" && e?.t === "text" && e.href === n.href && e.tc?.k === n.tc?.k && JSON.stringify(e.s) === JSON.stringify(n.s) ? t[t.length - 1] = {
			...e,
			text: e.text + n.text
		} : t.push(n);
	}
	return t;
}
function Rt(e, t = !1, n) {
	let r = "", i = 0;
	for (e = Lt(e); i < e.length;) {
		let a = e[i++];
		if (a.tc?.k !== "del") {
			if (a.t === "img") {
				let e = n?.get(a.target);
				if (!e) continue;
				let t = `<img src="${e}" alt="${V(a.alt ?? "")}" width="${Math.round(a.w * 96 / 72)}" height="${Math.round(a.h * 96 / 72)}">`;
				r += p(a.href) ? `<a href="${V(a.href)}">${t}</a>` : t;
			} else if (a.t === "ref" && a.math) r += u(a.math.tex, a.math.delim === "$$");
			else if ((a.t === "text" || a.t === "ref") && !a.s.vanish) {
				if (a.t === "text" && p(a.href)) {
					let n = a.href, o = It(a.text, a.s, t, !0);
					for (; i < e.length && e[i].t === "text" && e[i].href === n;) {
						let n = e[i++];
						n.tc?.k !== "del" && !n.s.vanish && (o += It(n.text, n.s, t, !0));
					}
					r += `<a href="${V(n)}">${o}</a>`;
				} else r += It(a.text, a.s, t);
			}
		}
	}
	return r;
}
var zt = (e, t) => e.filter((e) => e.t === "p").map((e) => Rt(e.runs, !1, t).trim()).filter(Boolean).join("<br>"), Bt = "body{max-width:48em;margin:2em auto;padding:0 1em;font:16px/1.5 system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;color:#222}table{border-collapse:collapse}td{border:1px solid #ccc;padding:4px 8px;vertical-align:top}img{max-width:100%;height:auto}code{font-family:ui-monospace,Menlo,Consolas,monospace;background:#f3f3f3;padding:0 .2em}pre{background:#f3f3f3;padding:.6em .8em;overflow:auto}pre code{padding:0}mtd[columnalign=left]{text-align:left}mtd[columnalign=right]{text-align:right}mtable[columnspacing=\"0em 2em\"]>mtr>mtd{padding-left:0;padding-right:0}mtable[columnspacing=\"0em 2em\"]>mtr>mtd[columnalign=right]:not(:first-child){padding-left:2em}merror{border:0;background:none;color:#a33;font-family:ui-monospace,Menlo,Consolas,monospace}";
function Vt(e, t = {}) {
	return `<!doctype html>\n<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${V(t.title ?? "")}</title>\n<style>${Bt}</style></head>\n<body>\n${Ht(e, t.images)}\n</body></html>\n`;
}
function Ht(e, t) {
	let n = [], r = [], i = (e) => {
		for (; r.length > e;) n[n.length - 1] += `</li></${r.pop()}>`;
	}, a = null, o = () => {
		a && n.push(`<pre><code${a.lang ? ` class="language-${V(a.lang)}"` : ""}>${V(a.lines.join("\n"))}</code></pre>`), a = null;
	};
	for (let s of e) {
		if (s.t === "p" && s.code !== void 0) {
			i(0), a?.lang !== s.code && (o(), a = {
				lang: s.code,
				lines: []
			}), a.lines.push(Ze(s.runs));
			continue;
		}
		if (o(), s.t === "tbl") {
			i(0);
			let e = (e) => `${e.colSpan > 1 ? ` colspan="${e.colSpan}"` : ""}${e.rowSpan > 1 ? ` rowspan="${e.rowSpan}"` : ""}`;
			n.push(`<table>\n${s.rows.map((n) => `<tr>${n.cells.map((n) => `<td${e(n)}>${zt(n.blocks, t)}</td>`).join("")}</tr>`).join("\n")}\n</table>`);
			continue;
		}
		if (s.t !== "p") continue;
		let e = s.ps.outline, c = e !== void 0 && e < 6, l = Rt(s.runs, c, t).trim();
		if (s.marker) {
			let e = /^[\da-zA-Z]{1,4}[.)]$/.test(s.marker.text.trim()) ? "ol" : "ul", t = Math.max(0, Math.round(((s.ps.indL ?? 36) - 36) / 36)) + 1;
			if (i(r[t - 1] === e ? t : t - 1), t > r.length) for (; r.length < t;) r.push(e), n.push(`<${e}>`);
			else n[n.length - 1] += "</li>";
			n.push(`<li>${l}`);
			continue;
		}
		if (i(0), !l) continue;
		let u = s.ps.align === "center" || s.ps.align === "right" ? ` style="text-align:${s.ps.align}"` : s.ps.align === "distribute" ? " style=\"text-align:justify;text-align-last:justify\"" : "";
		n.push(c ? `<h${e + 1}${u}>${l}</h${e + 1}>` : `<p${u}>${l}</p>`);
	}
	return o(), i(0), n.join("\n");
}
async function Ut(e, t) {
	let n = /* @__PURE__ */ new Set(), r = (e) => {
		for (let t of e) {
			if (t.t === "p") for (let e of t.runs) e.t === "img" && n.add(e.target);
			if (t.t === "tbl") for (let e of t.rows) for (let t of e.cells) r(t.blocks);
		}
	};
	r(e);
	let i = /* @__PURE__ */ new Map();
	for (let e of n) try {
		let n = await t(e), r = new Uint8Array(await n.arrayBuffer()), a = "";
		for (let e = 0; e < r.length; e += 32768) a += String.fromCharCode(...r.subarray(e, e + 32768));
		i.set(e, `data:${n.type || "application/octet-stream"};base64,${btoa(a)}`);
	} catch {}
	return i;
}
var Wt = (e) => e ? e.paras.map((e) => (e.bullet ? e.bullet.text + " " : "") + e.runs.map((e) => e.br ? "\n" : e.text).join("")).filter((e) => e.trim()).join("\n") : "";
function Gt(e) {
	let t = [];
	for (let n of e) {
		t.push(`Slide ${n.index + 1}`, "");
		for (let e of n.els) if (e.t === "shape") {
			let n = Wt(e.text);
			n && t.push(n, "");
		} else if (e.t === "table") {
			for (let n of e.rows) t.push(n.cells.filter((e) => !e.hidden).map((e) => Wt(e.text).replace(/\s+/g, " ")).join("	"));
			t.push("");
		}
		n.notes?.trim() && t.push("Notes:", n.notes.trim(), ""), t.push("");
	}
	return t.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
// src/react/docx/tables.ts
function H(e) {
	let t = [], n = [];
	return e.rows.forEach((e, r) => {
		let i = 0;
		e.cells.forEach((e, a) => {
			for (; t[r]?.[i];) i++;
			for (let n = r; n < r + Math.max(1, e.rowSpan); n++) for (let r = i; r < i + Math.max(1, e.colSpan); r++) (t[n] ??= [])[r] = !0;
			n.push({
				ri: r,
				ci: a,
				g: i,
				cell: e
			}), i += Math.max(1, e.colSpan);
		});
	}), {
		cells: n,
		nCols: Math.max(e.cols.length, ...n.map((e) => e.g + e.cell.colSpan)),
		at: (e, t) => n.find((n) => e >= n.ri && e < n.ri + n.cell.rowSpan && t >= n.g && t < n.g + n.cell.colSpan)
	};
}
function Kt(e, t, n = 1) {
	return {
		...e,
		blocks: [t(e)],
		colSpan: n,
		rowSpan: 1
	};
}
function qt(e, t) {
	let n = e.reduce((e, t) => e + t, 0) || 1;
	return e.map((e) => +(e * t / n).toFixed(2));
}
function Jt(e, t, n, r) {
	let { cells: i, nCols: a, at: o } = H(e), s = n ? t + 1 : t, c = e.rows.map((e) => ({
		...e,
		cells: [...e.cells]
	})), l = [];
	for (let e = 0; e < a;) {
		let n = o(t, e);
		if (!n) e++;
		else {
			if (n.ri < s && n.ri + n.cell.rowSpan > s) {
				let e = c[n.ri];
				e.cells[n.ci] = {
					...e.cells[n.ci],
					rowSpan: e.cells[n.ci].rowSpan + 1
				};
			} else l.push(Kt(n.cell, r, n.cell.colSpan));
			e += n.cell.colSpan;
		}
	}
	let u = {
		...e.rows[t],
		cells: l
	};
	return c.splice(s, 0, u), {
		...e,
		rows: c
	};
}
function Yt(e, t) {
	if (e.rows.length <= 1) return null;
	let { cells: n } = H(e), r = e.rows.map((e) => ({
		...e,
		cells: [...e.cells]
	}));
	for (let e of n) e.ri < t && e.ri + e.cell.rowSpan > t && (r[e.ri].cells[e.ci] = {
		...r[e.ri].cells[e.ci],
		rowSpan: e.cell.rowSpan - 1
	});
	let i = t + 1, a = n.filter((e) => e.ri === t && e.cell.rowSpan > 1).sort((e, t) => t.g - e.g);
	for (let e of a) {
		let t = n.filter((t) => t.ri === i && t.g < e.g).length;
		r[i].cells.splice(t, 0, {
			...e.cell,
			rowSpan: e.cell.rowSpan - 1
		});
	}
	return r.splice(t, 1), {
		...e,
		rows: r
	};
}
function Xt(e, t, n, r) {
	let { cells: i, nCols: a } = H(e), o = n ? t + 1 : t, s = e.rows.map((e) => ({
		...e,
		cells: [...e.cells]
	})), c = e.cols.reduce((e, t) => e + t, 0);
	e.rows.forEach((e, t) => {
		let n = i.filter((e) => e.ri === t), a = i.find((e) => e.ri <= t && t < e.ri + e.cell.rowSpan && e.g < o && e.g + e.cell.colSpan > o);
		if (a) {
			a.ri === t && (s[t].cells[a.ci] = {
				...s[t].cells[a.ci],
				colSpan: a.cell.colSpan + 1
			});
			return;
		}
		if (i.find((e) => e.ri < t && t < e.ri + e.cell.rowSpan && e.g + e.cell.colSpan === o) && !n.length) return;
		let c = n.filter((e) => e.g < o).length, l = n[Math.max(0, c - 1)]?.cell ?? n[0]?.cell;
		l && s[t].cells.splice(c, 0, Kt(l, r));
	});
	let l = [...e.cols.length ? e.cols : Array(a).fill(c / Math.max(1, a))];
	return l.splice(o, 0, l[Math.min(t, l.length - 1)] ?? 72), {
		...e,
		rows: s,
		cols: c ? qt(l, c) : l
	};
}
function Zt(e, t) {
	let { cells: n, nCols: r } = H(e);
	if (r <= 1) return null;
	let i = e.rows.map((e) => ({
		...e,
		cells: [...e.cells]
	})), a = /* @__PURE__ */ new Set();
	for (let e of n) t < e.g || t >= e.g + e.cell.colSpan || (e.cell.colSpan > 1 ? i[e.ri].cells[e.ci] = {
		...i[e.ri].cells[e.ci],
		colSpan: e.cell.colSpan - 1
	} : a.add(`${e.ri}:${e.ci}`));
	i.forEach((e, t) => e.cells = e.cells.filter((e, n) => !a.has(`${t}:${n}`)));
	let o = e.cols.reduce((e, t) => e + t, 0), s = [...e.cols];
	return s.splice(t, 1), {
		...e,
		rows: i.filter((e) => e.cells.length),
		cols: o && s.length ? qt(s, o) : s
	};
}
function Qt(e, t) {
	return e.t === "p" ? t.t === "p" && e.pid !== void 0 && e.pid === t.pid : e.t === "tbl" && t.t === "tbl" && (e.tid !== void 0 && e.tid === t.tid || e.item !== void 0 && e.item === t.item);
}
function $t(e, t, n, r) {
	let i = e.slice(t, t + n), a = [...e.slice(0, t), ...e.slice(t + n)];
	return r.filter((e) => !a.some((t) => Qt(t, e)) || e.t === "p" && i.some((t) => Qt(t, e)));
}
function en(e, t, n, r) {
	let i = "0.5pt solid #000000", a = +(n / t).toFixed(2);
	return {
		t: "tbl",
		cols: Array(t).fill(a),
		rows: Array.from({ length: e }, () => ({ cells: Array.from({ length: t }, () => ({
			blocks: [r()],
			colSpan: 1,
			rowSpan: 1,
			borders: {
				t: i,
				r: i,
				b: i,
				l: i
			},
			pad: [
				0,
				5.4,
				0,
				5.4
			]
		})) }))
	};
}
function tn(e, t, n) {
	let r = "0.5pt solid #000000", i = [], a = [], o = 1;
	for (let t of e) o = Math.max(o, t.reduce((e, t) => e + t.colSpan, 0));
	let s = (e) => ({
		blocks: e.blocks.length ? e.blocks : [n()],
		colSpan: e.colSpan,
		rowSpan: e.rowSpan,
		borders: {
			t: r,
			r,
			b: r,
			l: r
		},
		pad: [
			0,
			5.4,
			0,
			5.4
		]
	});
	e.forEach((t, n) => {
		let r = [], c = 0, l = (t) => {
			for (; i[n]?.[c];) c++;
			let a = Math.max(1, Math.min(t.colSpan, o - c)), l = Math.max(1, Math.min(t.rowSpan, e.length - n));
			for (let e = n; e < n + l; e++) for (let t = c; t < c + a; t++) (i[e] ??= [])[t] = !0;
			r.push(s({
				...t,
				colSpan: a,
				rowSpan: l
			})), c += a;
		};
		for (let e of t) l(e);
		for (;;) {
			for (; i[n]?.[c];) c++;
			if (c >= o) break;
			l({
				blocks: [],
				colSpan: 1,
				rowSpan: 1
			});
		}
		a.push({ cells: r });
	});
	let c = +(t / o).toFixed(2);
	return {
		t: "tbl",
		cols: Array(o).fill(c),
		rows: a
	};
}
function nn(e, t, n) {
	let { cells: r } = H(e), i = r.find((e) => e.ri === t[0] && e.ci === t[1]), a = r.find((e) => e.ri === n[0] && e.ci === n[1]);
	if (!i || !a) return null;
	let o = {
		r0: Math.min(i.ri, a.ri),
		g0: Math.min(i.g, a.g),
		r1: Math.max(i.ri + i.cell.rowSpan, a.ri + a.cell.rowSpan) - 1,
		g1: Math.max(i.g + i.cell.colSpan, a.g + a.cell.colSpan) - 1
	};
	for (let e = !0; e;) {
		e = !1;
		for (let t of r) {
			let n = t.ri + t.cell.rowSpan - 1, r = t.g + t.cell.colSpan - 1;
			t.ri > o.r1 || n < o.r0 || t.g > o.g1 || r < o.g0 || (t.ri < o.r0 || n > o.r1 || t.g < o.g0 || r > o.g1) && (o.r0 = Math.min(o.r0, t.ri), o.r1 = Math.max(o.r1, n), o.g0 = Math.min(o.g0, t.g), o.g1 = Math.max(o.g1, r), e = !0);
		}
	}
	return o;
}
function rn(e, t) {
	return H(e).cells.filter((e) => e.ri >= t.r0 && e.ri <= t.r1 && e.g >= t.g0 && e.g <= t.g1);
}
var an = (e) => e.t === "p" && !e.runs.some((e) => e.t !== "text" || e.text.length > 0);
function on(e, t) {
	let n = rn(e, t);
	if (n.length < 2) return null;
	let r = n[0];
	if (r.ri !== t.r0 || r.g !== t.g0) return null;
	let i = n.filter((e) => !e.cell.blocks.every(an)), a = i.length ? i.flatMap((e) => e.cell.blocks) : r.cell.blocks, o = new Set(n.slice(1).map((e) => `${e.ri}:${e.ci}`)), s = e.rows.map((e, i) => ({
		...e,
		cells: e.cells.flatMap((e, s) => {
			if (o.has(`${i}:${s}`)) return [];
			if (i === r.ri && s === r.ci) {
				let r = n.find((e) => e.ri === t.r0 && e.g + e.cell.colSpan - 1 === t.g1)?.cell ?? e, i = n.find((e) => e.ri + e.cell.rowSpan - 1 === t.r1)?.cell ?? e;
				return [{
					...e,
					blocks: a,
					colSpan: t.g1 - t.g0 + 1,
					rowSpan: t.r1 - t.r0 + 1,
					borders: {
						...e.borders,
						r: r.borders.r,
						b: i.borders.b
					}
				}];
			}
			return [e];
		})
	}));
	return {
		...e,
		rows: s
	};
}
function sn(e, t, n, r) {
	let { cells: i } = H(e), a = i.find((e) => e.ri === t && e.ci === n);
	if (!a || a.cell.colSpan <= 1 && a.cell.rowSpan <= 1) return null;
	let { colSpan: o, rowSpan: s } = a.cell, c = e.rows.map((e) => ({
		...e,
		cells: [...e.cells]
	})), l = () => ({
		...a.cell,
		blocks: [r(a.cell)],
		colSpan: 1,
		rowSpan: 1
	});
	c[t].cells.splice(n, 1, {
		...a.cell,
		colSpan: 1,
		rowSpan: 1
	}, ...Array.from({ length: o - 1 }, l));
	for (let e = t + 1; e < t + s && e < c.length; e++) {
		let t = i.filter((t) => t.ri === e && t.g < a.g).length;
		c[e].cells.splice(t, 0, ...Array.from({ length: o }, l));
	}
	return {
		...e,
		rows: c
	};
}
var cn = [
	"t",
	"r",
	"b",
	"l"
], ln = {
	t: "b",
	b: "t",
	l: "r",
	r: "l"
};
function un(e, t, n, r) {
	let { cells: i } = H(e), a = e.rows.map((e) => ({
		...e,
		cells: [...e.cells]
	})), o = (e, t, n) => {
		let r = a[e.ri].cells[e.ci];
		a[e.ri].cells[e.ci] = {
			...r,
			borders: {
				...r.borders,
				[t]: n
			},
			set: {
				...r.set,
				borders: !0
			}
		};
	};
	for (let a of rn(e, t)) {
		let e = {
			t: a.ri === t.r0,
			b: a.ri + a.cell.rowSpan - 1 === t.r1,
			l: a.g === t.g0,
			r: a.g + a.cell.colSpan - 1 === t.g1
		};
		for (let t of cn) {
			let s;
			if (s = n === "all" ? r : n === "none" ? "none" : n === "outer" ? e[t] ? r : void 0 : n === "inner" ? e[t] ? void 0 : r : t === n[0] && e[t] ? r : void 0, s !== void 0 && (o(a, t, s), e[t])) for (let e of i) {
				let n = e.ri + e.cell.rowSpan - 1, r = e.g + e.cell.colSpan - 1, i = e.ri <= a.ri + a.cell.rowSpan - 1 && n >= a.ri, c = e.g <= a.g + a.cell.colSpan - 1 && r >= a.g;
				(t === "t" && n === a.ri - 1 && c || t === "b" && e.ri === a.ri + a.cell.rowSpan && c || t === "l" && r === a.g - 1 && i || t === "r" && e.g === a.g + a.cell.colSpan && i) && o(e, ln[t], s);
			}
		}
	}
	return {
		...e,
		rows: a
	};
}
function dn(e, t, n) {
	let r = new Set(rn(e, t).map((e) => `${e.ri}:${e.ci}`));
	return {
		...e,
		rows: e.rows.map((e, t) => ({
			...e,
			cells: e.cells.map((e, i) => r.has(`${t}:${i}`) ? n(e) : e)
		}))
	};
}
function fn(e, t) {
	let { nCols: n } = H(e), r = e.cols.length === n ? [...e.cols] : Array(n).fill(e.cols.reduce((e, t) => e + t, 0) / Math.max(1, n)), i = t && t.g1 > t.g0 ? t.g0 : 0, a = t && t.g1 > t.g0 ? t.g1 : n - 1, o = r.slice(i, a + 1).reduce((e, t) => e + t, 0);
	for (let e = i; e <= a; e++) r[e] = +(o / (a - i + 1)).toFixed(2);
	return {
		...e,
		cols: r
	};
}
// src/react/docx/track.ts
var U = (e) => !e.b;
function pn(e) {
	let t = [];
	return e.forEach((e, n) => {
		n > 0 && t.push({ b: !0 });
		for (let n of e.runs) if (n.t === "text") for (let e of n.text.split("")) t.push({
			ch: e,
			run: n,
			tc: n.tc
		});
		else t.push({
			ch: "￼",
			run: n,
			obj: !0,
			tc: n.tc
		});
	}), t;
}
var mn = (e, t) => e.b || t.b ? !!e.b && !!t.b : e.ch === t.ch && (!e.obj || e.run === t.run), hn = (e) => !!e && U(e) && /[\uD800-\uDBFF]/.test(e.ch);
function gn(e, t, n, r) {
	let i = 0;
	for (let a = 0; a < e.length; a++) {
		if (A(t, a) === n) return i + r;
		i += O(e[a].runs) + 1;
	}
}
function _n(e, t, n) {
	for (let r = 0; r < e.length; r++) {
		if (n <= e[r] || r === e.length - 1) return {
			pa: A(t, r),
			o: Math.min(n, e[r])
		};
		n -= e[r] + 1;
	}
	return {
		pa: t,
		o: 0
	};
}
function vn(e) {
	let t = [], n = null, r = () => {
		if (!n) return;
		let { tc: e, ...r } = n.run;
		t.push({
			...r,
			text: n.text,
			...n.tc ? { tc: n.tc } : {}
		}), n = null;
	};
	for (let i of e) i.obj ? (r(), t.push(i.tc === i.run.tc ? i.run : {
		...i.run,
		tc: i.tc
	})) : n && n.run === i.run && n.tc === i.tc ? n.text += i.ch : (r(), n = {
		run: i.run,
		tc: i.tc,
		text: i.ch
	});
	return r(), M(t);
}
function yn(e, t, n, r, i, a) {
	let o = pn(e), s = pn(t), c = i ? gn(e, n, i.a.pa, i.a.o) : void 0, l = i ? gn(e, n, i.f.pa, i.f.o) : void 0, u = c !== void 0 && l !== void 0 ? Math.min(c, l) : o.length, d = c !== void 0 && l !== void 0 ? o.length - Math.max(c, l) : o.length, f = 0;
	for (; f < u && f < o.length && f < s.length && mn(o[f], s[f]);) f++;
	hn(o[f - 1]) && f--;
	let p = 0;
	for (; p < d && p < o.length - f && p < s.length - f && mn(o[o.length - 1 - p], s[s.length - 1 - p]);) p++;
	p > 0 && /[\uDC00-\uDFFF]/.test(o[o.length - p].ch ?? "") && p--;
	let m = o.slice(f, o.length - p), h = s.slice(f, s.length - p);
	if (!m.some(U) && !h.some(U)) return {
		next: t,
		sel: r
	};
	let g = (e, t) => {
		if (!e || !U(e) || e.obj || !e.tc || e.tc.k !== t || e.tc.author !== a.author || e.tc.mv || e.tc.id !== void 0) return;
		let { ins: n, ...r } = e.tc;
		return n ? r : e.tc;
	}, _ = f > 0 ? o[f - 1] : void 0, v = p > 0 ? o[o.length - p] : void 0, y = m.filter((e) => U(e) && (e.tc?.k === "del" || !e.obj && (e.tc?.k !== "ins" || e.tc.author !== a.author))), b = (e) => !!e && U(e) && e.tc?.k !== "del", x = (e) => U(e) && !e.obj, S = -1, C = -1;
	y.forEach((e, t) => {
		b(e) && (S < 0 && (S = t), C = t);
	});
	let w = (S >= 0 && y.slice(S, C + 1).every(b) ? g(S > 0 ? y[S - 1] : _, "del") ?? g(C < y.length - 1 ? y[C + 1] : h.length ? void 0 : v, "del") : void 0) ?? {
		...a,
		k: "del"
	}, T = y.map((e) => b(e) ? {
		...e,
		tc: e.tc?.k === "ins" ? {
			...w,
			ins: e.tc
		} : w
	} : e), E = (h.length && h.every(x) ? g(y.length ? y[y.length - 1] : _, "ins") ?? g(v, "ins") : void 0) ?? {
		...a,
		k: "ins"
	}, D = [[]];
	s.forEach((e, t) => {
		t === f && D[D.length - 1].push(...T), U(e) ? D[D.length - 1].push(t >= f && t < s.length - p && !e.obj ? {
			...e,
			tc: E
		} : e) : D.push([]);
	}), f >= s.length && D[D.length - 1].push(...T);
	let ee = t.map((e, t) => ({
		...e,
		runs: vn(D[t] ?? []),
		edited: !0
	})), te = !!i && i.a.pa === i.f.pa && i.a.o === i.f.o && gn(e, n, i.a.pa, i.a.o) === f, ne = ee.map((e) => O(e.runs)), re = (e) => {
		let r = gn(t, n, e.pa, e.o);
		return r === void 0 ? e : _n(ne, n, r > f || r === f && te ? r + T.length : r);
	};
	return {
		next: ee,
		sel: {
			a: re(r.a),
			f: re(r.f)
		}
	};
}
function bn(e, t, n, r) {
	let [i, a] = N(e, t), [o, s] = N(a, n - t), c = o.flatMap((e) => {
		if (!e.tc) return [e];
		if (r ? e.tc.k === "del" : e.tc.k === "ins" || e.tc.ins) return [];
		let { tc: t, ...n } = e;
		return [n];
	});
	return M([
		...i,
		...c,
		...s
	]);
}
var xn = (e) => e.runs.some((e) => !!e.tc);
function W(e) {
	let t = [], n = 0;
	for (let r of e.runs) {
		let e = r.t === "text" ? r.text.length : 1;
		if (r.tc) {
			let i = t[t.length - 1];
			i && i.b === n && i.tc.k === r.tc.k && i.tc.author === r.tc.author ? i.b = n + e : t.push({
				a: n,
				b: n + e,
				tc: r.tc
			});
		}
		n += e;
	}
	return t;
}
// src/react/docx/DocxEditor.ts
var Sn = 200, Cn = /[\p{L}\p{N}_'’-]/u, G = (e) => e.split(".").map(Number), wn = (e) => e?.t === "tbl" ? e.rows.flatMap((e) => e.cells.flatMap((e) => e.blocks.flatMap((e) => e.t === "p" && e.pid !== void 0 ? [e.pid] : wn(e)))) : [], Tn = /* @__PURE__ */ new Set([
	"undo",
	"redo",
	"collab",
	"accept",
	"reject",
	"restore"
]), En = (e, t, n) => N(N(e.runs, n)[0], t)[1], Dn = [
	"b",
	"i",
	"u",
	"strike",
	"color",
	"sz",
	"font"
], On = [
	"align",
	"line",
	"before",
	"after"
], kn = (e) => ({
	b: !!e?.b,
	i: !!e?.i,
	u: e?.u && e.u !== "none" ? e.u : "none",
	strike: !!e?.strike,
	color: e?.color ?? "auto",
	sz: e?.sz,
	font: e?.font
}), An = (e) => ({
	align: e.align ?? "left",
	line: !e.lineRule || e.lineRule === "auto" ? e.line ?? 1 : void 0,
	before: e.before ?? 0,
	after: e.after ?? 0
}), jn = (e) => e.runs.flatMap((e) => e.t === "text" ? Array(e.text.length).fill(JSON.stringify(kn(e.s))) : [""]), Mn = (e) => e ? /^\s*"?([^",]+)/.exec(e)?.[1] ?? e : void 0;
function Nn(e, t) {
	if (j(e.runs) !== j(t.runs)) return null;
	let n = [], r = 0, i = 0, a = () => {
		for (let e = t.runs[r]; e && e.t === "text" && i >= e.text.length; e = t.runs[r]) r++, i = 0;
		return t.runs[r];
	};
	for (let t of e.runs) if (t.t !== "text") {
		let e = a();
		if (!e || e.t !== t.t) return null;
		n.push(t.t === "box" && e.t === "box" ? {
			...t,
			blocks: e.blocks
		} : (t.t === "field" || t.t === "ref") && "s" in e ? {
			...t,
			s: e.s
		} : t), r++, i = 0;
	} else for (let e = t.text; e;) {
		let r = a();
		if (!r || r.t !== "text") return null;
		let o = Math.min(e.length, r.text.length - i);
		n.push({
			...t,
			text: e.slice(0, o),
			s: r.s
		}), e = e.slice(o), i += o;
	}
	let o = e.marker && t.marker ? {
		...e.marker,
		s: t.marker.s
	} : e.marker;
	return {
		...e,
		ps: t.ps,
		runs: M(n),
		markSz: t.markSz,
		markFont: t.markFont,
		marker: o
	};
}
function Pn(e, t, n) {
	if (t === n) return e;
	let r = (e) => e.replace(/\.?\d+$/, ""), i = Number(n.split(".").pop()) - Number(t.split(".").pop()), a = (e) => r(e.pa) === r(t) ? {
		...e,
		pa: r(n) ? `${r(n)}.${Number(e.pa.split(".").pop()) + i}` : String(Number(e.pa.split(".").pop()) + i)
	} : e;
	return {
		a: a(e.a),
		f: a(e.f)
	};
}
function Fn(e, t, n) {
	if (!e.at) return { ys: e.ys };
	let r = 0;
	for (; r < t.length && r < n.length && t[r] === n[r];) r++;
	let i = 0;
	for (; i < t.length - r && i < n.length - r && t[t.length - 1 - i] === n[n.length - 1 - i];) i++;
	let a = e.at.map((e) => e === void 0 || e <= r ? e : e >= t.length - i ? e + n.length - t.length : r);
	for (let t = 1; t < a.length; t++) if (a[t] === void 0 || a[t] <= a[t - 1] || a[t] >= n.length) return { ys: e.ys };
	return {
		ys: e.ys,
		at: a
	};
}
var K = (e) => e ? e.pd?.list === void 0 ? e.lst : e.pd.list === "none" ? void 0 : e.pd.list : void 0, In = (e) => e.pd?.ilvl ?? e.ilvl ?? 0, Ln = class {
	client;
	st;
	changed;
	input;
	pendSel = null;
	get pendingSel() {
		return this.pendSel;
	}
	set pendingSel(e) {
		this.pendSel = e, e && this.input.expect(e);
	}
	pendingNoRefocus = !1;
	styles = [];
	history = [];
	future = [];
	pend = null;
	nextPid = 1e9;
	inflight = 0;
	stale = /* @__PURE__ */ new Set();
	writes = 0;
	writtenIn = /* @__PURE__ */ new Map();
	held = [];
	onState;
	stateSubs = /* @__PURE__ */ new Set();
	subscribeState(e) {
		return this.stateSubs.add(e), e(this.state()), () => {
			this.stateSubs.delete(e);
		};
	}
	onHistory;
	onImage;
	onStyles;
	onHeaders;
	shortcut;
	onDirty;
	painter = null;
	onPainter;
	onCommit;
	constructor(e, t, n) {
		this.client = e, this.st = t, this.changed = n, this.input = new Xe(this);
	}
	container(e) {
		let t = G(e);
		if (t.length === 1) return {
			list: this.st.blocks,
			at: t[0]
		};
		let n = this.st.blocks[t[0]];
		if (n?.t !== "tbl") return;
		let r = n.rows[t[1]]?.cells[t[2]];
		return r ? {
			list: r.blocks,
			at: t[3],
			cell: [
				t[0],
				t[1],
				t[2]
			]
		} : void 0;
	}
	para(e) {
		let t = this.container(e), n = t?.list[t.at];
		return n && n.t === "p" && n.pid !== void 0 && !n.ro ? n : void 0;
	}
	span(e, t) {
		let n = G(e), r = G(t);
		if (n.length !== r.length || n.slice(0, -1).join(".") !== r.slice(0, -1).join(".")) return null;
		let i = [];
		for (let t = n[n.length - 1]; t <= r[r.length - 1]; t++) {
			let r = A(e, t - n[n.length - 1]);
			if (!this.para(r)) return null;
			i.push(r);
		}
		return i;
	}
	prev(e) {
		let t = G(e).pop(), n = A(e, -1);
		return t > 0 && this.para(n) ? n : void 0;
	}
	next(e) {
		let t = A(e, 1);
		return this.para(t) ? t : void 0;
	}
	cmp(e, t) {
		let n = G(e), r = G(t);
		for (let e = 0; e < Math.min(n.length, r.length); e++) if (n[e] !== r[e]) return n[e] - r[e];
		return n.length - r.length;
	}
	all() {
		let e = -1, t = -1;
		return this.st.blocks.forEach((n, r) => {
			this.para(String(r)) && (e < 0 && (e = r), t = r);
		}), e < 0 ? null : {
			a: {
				pa: String(e),
				o: 0
			},
			f: {
				pa: String(t),
				o: O(this.para(String(t)).runs)
			}
		};
	}
	selectAll() {
		this.input.selectAll();
	}
	deleteAcross(e, t) {
		let n = G(e.pa), r = G(t.pa);
		if (n.length !== 1 || r.length !== 1 || n[0] >= r[0]) return null;
		let i = this.para(e.pa), a = this.para(t.pa);
		if (!i || !a) return null;
		let o = (e, t) => this.st.blocks[e]?.t === "p" && this.st.blocks[e].pid === t.pid;
		if (o(n[0] - 1, i) || o(r[0] + 1, a)) return null;
		let s = M([...N(i.runs, e.o)[0], ...N(a.runs, t.o)[1]]), c = this.st.blocks.slice(n[0] + 1, r[0]).filter((e) => e.t === "sect");
		return this.replaceBlocks(n[0], r[0] - n[0] + 1, [this.join(i, a, s), ...c], {
			a: e,
			f: e
		}), e;
	}
	withRuns(e, t) {
		return {
			...e,
			runs: t,
			edited: !0
		};
	}
	origOf(e) {
		return e.orig ?? (e.pid === (e.from ?? e.pid) ? [e.pid] : []);
	}
	defaultRun(e) {
		if (e.caret) return {
			...e.caret,
			text: ""
		};
		let t = [...e.runs].reverse().find((e) => e.t === "text");
		return t ? {
			...t,
			text: ""
		} : {
			t: "text",
			s: {
				sz: e.markSz,
				font: e.markFont
			}
		};
	}
	split(e, t, n, r) {
		let i = e.keepSect ?? e.pid === (e.from ?? e.pid), a = {
			...e,
			runs: t,
			edited: !0,
			keepSect: !1
		}, o = {
			...e,
			runs: n,
			pid: this.nextPid++,
			from: e.from ?? e.pid,
			orig: [],
			edited: !0,
			keepSect: i,
			pb: !1,
			ver: 0,
			caret: n.length ? void 0 : P(t, O(t)) ?? e.caret
		};
		if (r) {
			let t = this.styles.find((t) => t.id === e.sid)?.next;
			t && t !== e.sid && (o.pd = {
				...o.pd ?? {},
				style: t
			}, o.sid = t);
		}
		return [a, o];
	}
	join(e, t, n) {
		return {
			...e,
			runs: n,
			edited: !0,
			orig: [...this.origOf(e), ...this.origOf(t)],
			keepSect: (e.keepSect ?? e.pid === (e.from ?? e.pid)) || (t.keepSect ?? t.pid === (t.from ?? t.pid))
		};
	}
	estimate(e, t, n = !1) {
		this.st.heights.set(t, (e && this.st.heights.get(e)) ?? 0);
		let r = e && this.st.lines?.get(e);
		r && t.t === "tbl" && e.t === "tbl" && t.rows.length === e.rows.length ? this.st.lines.set(t, r) : r && n && t.t === "p" && e.t === "p" && this.st.lines.set(t, Fn(r, j(e.runs), j(t.runs))), this.st.dirty.add(t);
	}
	splice(e, t, n) {
		let r = this.container(e);
		if (!r.cell) return this.st.blocks.splice(r.at, t, ...n), this.st.blocks;
		let [i, a, o] = r.cell, s = this.st.blocks[i], c = [...r.list];
		c.splice(r.at, t, ...n);
		let l = {
			...s,
			rows: s.rows.map((e, t) => t === a ? {
				...e,
				cells: e.cells.map((e, t) => t === o ? {
					...e,
					blocks: c
				} : e)
			} : e)
		};
		return this.estimate(s, l), this.st.blocks[i] = l, c;
	}
	followParts(e, t, n, r) {
		let i = [];
		if (n?.t !== "p" || r?.t !== "p" || n.pid === void 0 || r.pid === void 0 || n.pid === r.pid) return i;
		for (let a = t; a < e.length; a++) {
			let t = e[a];
			if (t.t !== "p" || t.pid !== n.pid || !t.pb) break;
			e[a] = {
				...t,
				pid: r.pid,
				from: r.from ?? r.pid,
				edited: !0
			}, i.push([t, e[a]]);
		}
		return i;
	}
	replace(e, t, n, r = {}) {
		let i = e.map((e) => this.para(e));
		if (i.some((e) => !e)) return;
		if (this.tracking && r.history !== !1 && !Tn.has(r.label ?? "")) {
			let a = yn(i, t, e[0], n, this.input.caret, {
				k: "ins",
				author: this.author(),
				date: (/* @__PURE__ */ new Date()).toISOString().replace(/\.\d+Z$/, "Z")
			});
			t = a.next, n = a.sel, t.length === 1 && i.length === 1 && r.label === "type" && (r = {
				...r,
				remount: !0
			});
		}
		r.remount && (t = t.map((e) => ({
			...e,
			ver: (e.ver ?? 0) + 1
		})));
		let a = this.container(e[0]), o = a.at, s = this.splice(e[0], e.length, t), c = this.followParts(s, o + t.length, i[i.length - 1], t[t.length - 1]);
		if (!a.cell) {
			t.forEach((e, n) => this.estimate(i[n] ?? i[0], e, i.length === t.length));
			for (let e of [o - 1, o + t.length]) s[e] && this.st.dirty.add(s[e]);
			o < this.st.frontier && (this.st.frontier = Math.max(0, this.st.frontier + t.length - e.length));
		}
		if (r.history !== !1) {
			let a = Date.now(), o = this.history[this.history.length - 1], s = r.label ?? "edit", c = this.input.caret ?? n;
			s === "type" && o?.label === "type" && e.length === 1 && t.length === 1 && o.after.length === 1 && o.pas[0] === e[0] && o.after[0].pid === i[0].pid && a - o.t < 1500 && !this.editedSince(o, o.after) ? (o.after = t, o.selAfter = n, o.t = a, o.at = ++this.tick) : (this.history.push({
				pas: e,
				before: i,
				after: t,
				selBefore: c,
				selAfter: n,
				label: s,
				t: a,
				at: ++this.tick
			}), this.history.length > 500 && this.history.shift()), this.future = [];
		}
		this.commit(e[0], i, t, r.want), this.onCommit?.({
			kind: "paras",
			before: [...i, ...c.map((e) => e[0])],
			next: [...t, ...c.map((e) => e[1])]
		}), r.label === "collab" && this.catchUp(), this.pendingSel = n, this.pendingNoRefocus = this.input.formatting, this.onDirty?.(), this.changed(), this.emitState(n);
	}
	restore(e, n) {
		let r = this.container(e);
		if (!r || n.pid === void 0 || r.at > r.list.length) return;
		let i = this.splice(e, 0, [n]);
		if (!r.cell) {
			this.st.heights.has(n) || this.st.heights.set(n, 0), this.st.dirty.add(n);
			for (let e of [r.at - 1, r.at + 1]) i[e] && this.st.dirty.add(i[e]);
			r.at < this.st.frontier && this.st.frontier++;
		}
		r.cell && this.st.blocks[r.cell[0]].tid !== void 0 ? this.commitTable(r.cell[0]) : this.sendParas(n.pid, [t(this.partsOf(i, n.pid, r.at))]), this.onDirty?.(), this.changed();
	}
	partsOf(e, t, n) {
		let r = n;
		for (; r > 0 && e[r - 1].pid === t && e[r - 1].t === "p";) r--;
		let i = [];
		for (; r < e.length && e[r].t === "p" && e[r].pid === t; r++) i.push(e[r]);
		return i;
	}
	commit(e, n, r, i) {
		let a = this.container(e), o = (e) => n.find((t) => t.pid === e.pid), s = (e) => e.runs.some((e) => e.t === "text" && e.text.length > 0), c = i || r.some((e) => e.pd !== o(e)?.pd || !o(e) || !s(o(e)) && s(e)) || n.some((e) => !r.some((t) => t.pid === e.pid));
		if (a.cell && this.st.blocks[a.cell[0]].tid !== void 0) {
			this.commitTable(a.cell[0], c ? [...n, ...r].map((e) => e.pid) : []);
			return;
		}
		let l = a.list, u = [];
		r.forEach((e) => e.pid !== void 0 && !u.includes(e.pid) && u.push(e.pid));
		let d = u.map((e) => {
			let n = a.at + r.findIndex((t) => t.pid === e);
			return t(this.partsOf(l, e, n));
		}), f = [];
		for (let e of n) {
			if (e.pid === void 0 || u.includes(e.pid) || f.includes(e.pid)) continue;
			let n = l.findIndex((t) => t.t === "p" && t.pid === e.pid);
			n >= 0 ? d.push(t(this.partsOf(l, e.pid, n))) : f.push(e.pid);
		}
		let p = n[0].pid;
		this.sendParas(p, d, f, c);
	}
	sendParas(e, t, n = [], r = !1) {
		let i = r || t.some((e) => this.stale.has(e.pid)), a = t.map((e) => e.pid);
		this.send("docx.edit", {
			anchor: e,
			list: t,
			remove: n,
			want: i
		}, [...a, ...n], i ? a : []);
	}
	send(e, t, n, r) {
		let i = ++this.writes;
		for (let e of n) this.writtenIn.set(e, i);
		for (let e of r) this.stale.add(e);
		this.inflight++;
		let a = this.input.formatting;
		this.client.call(e, t).finally(() => this.inflight--).then((e) => {
			(this.applyResult(e, i, a) || this.settled) && this.emitState(this.input.sel());
		}).catch((e) => console.error("[office-engine] edit failed", e));
	}
	get busy() {
		return this.inflight > 0;
	}
	get settled() {
		return !this.inflight && !this.held.length;
	}
	paraPos(e) {
		let t = this.para(e.pa);
		if (!t || t.pid === void 0) return null;
		let n = this.locate(t.pid).findIndex((t) => t.pa === e.pa);
		return n < 0 ? null : {
			pid: t.pid,
			k: n,
			o: e.o
		};
	}
	posOf(e) {
		let t = this.locate(e.pid), n = t[Math.min(e.k, t.length - 1)], r = n && this.para(n.pa);
		return r ? {
			pa: n.pa,
			o: Math.min(e.o, O(r.runs))
		} : null;
	}
	commentRange(e = this.input.sel() ?? this.input.lastSel) {
		if (!e) return null;
		let t = this.selectedParas(e);
		if (!t) return null;
		let { s: n, e: r } = t;
		if (k(e)) {
			let e = j(this.para(n.pa).runs), t = n.o, i = n.o;
			for (; t > 0 && Cn.test(e[t - 1]);) t--;
			for (; i < e.length && Cn.test(e[i]);) i++;
			if (t === i) return null;
			n = {
				pa: n.pa,
				o: t
			}, r = {
				pa: n.pa,
				o: i
			};
		}
		let i = "";
		t.pas.forEach((e, t) => {
			let a = j(this.para(e).runs);
			i += (t ? " " : "") + a.slice(e === n.pa ? n.o : 0, e === r.pa ? r.o : a.length);
		}), i = i.replace(/\uFFFC/g, "").replace(/\s+/g, " ").trim();
		let a = this.paraPos(n), o = this.paraPos(r);
		return !a || !o || !i ? null : {
			a,
			f: o,
			quote: i.length > Sn ? i.slice(0, 199) + "…" : i
		};
	}
	markComment(e, t) {
		let n = this.posOf(t.a), r = this.posOf(t.f);
		if (!n || !r) return !1;
		let i = {
			a: n,
			f: r
		}, a = this.selectedParas(i);
		if (!a) return !1;
		let o = !1, s = a.pas.map((t) => {
			let n = this.para(t), r = t === a.s.pa ? a.s.o : 0, i = t === a.e.pa ? a.e.o : O(n.runs);
			return i > r && (o = !0), this.withRuns(n, Ce(n.runs, r, i, e, !0));
		});
		return o ? (this.replace(a.pas, s, {
			a: a.e,
			f: a.e
		}, { label: "comment" }), !0) : !1;
	}
	commentPlaces() {
		let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map(), n = (e, n) => {
			let r = t.get(e);
			r !== void 0 && r.length >= Sn || t.set(e, r === void 0 ? n : r + n);
		}, r = (i, a) => {
			let o = 0, s = /* @__PURE__ */ new Set();
			for (let c of i.runs) {
				if (c.t === "box") for (let e of c.blocks) e.t === "p" && r(e, a);
				if ((c.t === "text" || c.t === "img") && c.cm) for (let r of c.cm) e.has(r) || e.set(r, {
					pa: a,
					o,
					quote: ""
				}), !s.has(r) && t.has(r) && n(r, " "), s.add(r), c.t === "text" && n(r, c.text);
				o += c.t === "text" ? c.text.length : 1;
			}
		};
		this.st.blocks.forEach((e, t) => {
			e.t === "p" ? r(e, String(t)) : e.t === "tbl" && e.rows.forEach((e, n) => e.cells.forEach((e, i) => e.blocks.forEach((e, a) => e.t === "p" && r(e, `${t}.${n}.${i}.${a}`))));
		});
		for (let [n, r] of e) {
			let e = (t.get(n) ?? "").replace(/\s+/g, " ").trim();
			r.quote = e.length > Sn ? e.slice(0, 199) + "…" : e;
		}
		return e;
	}
	locate(e) {
		let t = [];
		return this.st.blocks.forEach((n, r) => {
			n.t === "p" && n.pid === e ? t.push({
				list: this.st.blocks,
				index: r,
				pa: String(r)
			}) : n.t === "tbl" && n.rows.forEach((n, i) => n.cells.forEach((n, a) => n.blocks.forEach((o, s) => {
				o.t === "p" && o.pid === e && t.push({
					list: n.blocks,
					index: s,
					pa: `${r}.${i}.${a}.${s}`
				});
			})));
		}), t;
	}
	put(e, t) {
		let n = this.container(e);
		if (!n) return;
		let r = n.list[n.at];
		this.splice(e, 1, [t]), n.cell || this.estimate(r, t, !0);
	}
	applyResult(e, t, n) {
		if (this.input.isComposing) return this.held.push({
			res: e,
			seq: t,
			noRefocus: n
		}), !1;
		let r = (e) => (this.writtenIn.get(e) ?? 0) > t, i = !1, a = this.input.readSel(), o = /* @__PURE__ */ new Set();
		for (let [t, n] of Object.entries(e.blocks)) {
			let e = Number(t);
			if (r(e)) continue;
			this.stale.delete(e);
			let a = this.locate(e), s = n.filter((e) => e.t === "p");
			a.length && s.length === a.length && (a.forEach((e, t) => {
				let n = e.list[e.index], r = {
					...s[t],
					from: n.from,
					orig: n.orig,
					pd: n.pd,
					edited: n.edited,
					keepSect: n.keepSect,
					ver: n.ver,
					pb: n.pb
				};
				this.put(e.pa, r), this.lookAt.set(r, this.styleGen), this.heir.set(n, r), o.add(e.pa);
			}), i = !0);
		}
		for (let [t, n] of Object.entries(e.markers)) {
			let a = Number(t);
			if (!(a in e.blocks && r(a))) for (let e of this.locate(a)) {
				let t = e.list[e.index];
				if (e.list[e.index - 1]?.pid === t.pid) continue;
				let r = {
					...t,
					marker: n ? {
						text: n.text,
						s: n.s,
						tab: n.tab
					} : void 0,
					lst: n?.lst
				};
				this.put(e.pa, r), this.heir.set(t, r), i = !0;
			}
		}
		return i ? (a && !this.pendingSel && (o.has(a.a.pa) || o.has(a.f.pa)) && (this.pendingSel = a, this.pendingNoRefocus = n), this.changed(), !0) : !1;
	}
	composed() {
		let e = !1;
		for (let { res: t, seq: n, noRefocus: r } of this.held.splice(0)) e = this.applyResult(t, n, r) || e;
		(e || this.settled) && this.emitState(this.input.sel());
	}
	whereNow(e, t) {
		let n = e[0];
		if (!n) return t;
		if (n.t === "p") return n.pid === void 0 ? void 0 : this.locate(n.pid)[0]?.pa;
		if (n.t === "tbl") {
			let e = this.st.blocks.findIndex((e) => e.t === "tbl" && (n.tid !== void 0 && e.tid === n.tid || n.item !== void 0 && e.item === n.item));
			return e >= 0 ? String(e) : void 0;
		}
		return t;
	}
	placeOf(e, t) {
		let n = e[0];
		if (!n) return {
			bi: t,
			n: 0
		};
		let r;
		return this.st.blocks.forEach((t, i) => {
			if (t !== n && !Qt(n, t)) return;
			let a = this.runOf(e, i);
			(!r || a > r.n || a === r.n && t === n) && (r = {
				bi: i,
				n: a
			});
		}), r ?? (n.t === "p" || n.t === "tbl" ? void 0 : {
			bi: t,
			n: this.runOf(e, t)
		});
	}
	runOf(e, t) {
		let n = [...e], r = 0;
		for (; t + r < this.st.blocks.length; r++) {
			let e = this.st.blocks[t + r], i = n.includes(e) ? n.indexOf(e) : n.findIndex((t) => Qt(t, e));
			if (i < 0) break;
			n.splice(i, 1);
		}
		return r;
	}
	keepCurrent(e, t, n, r) {
		let i = new Map(this.st.blocks.slice(n, n + r).flatMap((e) => e.t === "p" && e.pid !== void 0 ? [[e.pid, e]] : [])), a = e.map((e) => {
			let n = e.t === "p" && e.pid !== void 0 ? i.get(e.pid) : void 0;
			if (!n) return e;
			let r = t.find((e) => e.t === "p" && e.pid === n.pid);
			return r && r !== e && this.sameNow(r, n) ? e : n;
		});
		return $t(this.st.blocks, n, r, a);
	}
	tick = 0;
	remoteAt = /* @__PURE__ */ new Map();
	remoteEdit(e) {
		let t = ++this.tick;
		for (let n of e) this.remoteAt.set(n, t);
	}
	editedSince(e, t) {
		return this.remoteAt.size > 0 && t.some((t) => t.pid !== void 0 && (this.remoteAt.get(t.pid) ?? 0) > (e.at ?? 0));
	}
	rebased(e, t, n, r) {
		let i = t.length === 1 && n.length === 1 && r.length === 1 && r[0].pid === n[0].pid ? this.para(t[0]) : void 0, a = i && ye(i.runs, n[0].runs, r[0].runs);
		if (!i || !a) return;
		let o = {
			...i,
			runs: a.runs,
			edited: !0
		}, s = {
			pa: t[0],
			o: a.at
		}, c = {
			a: s,
			f: s
		};
		return this.replace(t, [o], c, {
			history: !1,
			label: "undo",
			want: !0
		}), {
			...e,
			pas: t,
			selBefore: c,
			selAfter: c,
			at: ++this.tick
		};
	}
	undo() {
		this.undoStep(), this.onHistory?.(this.canUndo, this.canRedo);
	}
	redo() {
		this.redoStep(), this.onHistory?.(this.canUndo, this.canRedo);
	}
	undoStep() {
		let e = this.history.pop();
		if (!e) return;
		if (e.group) {
			for (let t of [...e.group].reverse()) {
				this.history.push(t);
				let e = this.future.length;
				this.undoStep(), this.future.length > e && this.future.pop();
			}
			this.future.push(e);
			return;
		}
		if (e.style && this.restyle(e.style.id, e.style.undo), e.page && this.repage(e.page.undo), e.hf && this.rehf(e.hf.undo), e.blocks) {
			let t = this.placeOf(e.blocks.after, e.blocks.bi);
			if (!t) return;
			this.replaceBlocks(t.bi, t.n, this.keepCurrent(e.blocks.before, e.blocks.after, t.bi, t.n), e.selBefore, !1, !0), this.future.push(e);
			return;
		}
		if (!e.pas.length) return this.styleOnly(e, this.future, e.selBefore);
		let t = this.whereNow(e.after, e.pas[0]);
		if (t === void 0) return;
		let n = e.after.map((e, n) => A(t, n));
		if (!n.some((t, n) => this.para(t)?.pid !== e.after[n].pid)) {
			if (this.editedSince(e, e.after)) {
				let t = n.map((e) => this.para(e)), r = this.rebased(e, n, e.after, e.before);
				r && this.future.push({
					...r,
					before: [this.para(n[0])],
					after: t
				});
			} else this.replace(n.length ? n : [t], e.before, Pn(e.selBefore, e.pas[0], t), {
				history: !1,
				label: "undo",
				want: !0
			}), e.at = ++this.tick, this.future.push(e);
		}
	}
	redoStep() {
		let e = this.future.pop();
		if (!e) return;
		if (e.group) {
			for (let t of e.group) {
				this.future.push(t);
				let e = this.history.length;
				this.redoStep(), this.history.length > e && this.history.pop();
			}
			this.history.push(e);
			return;
		}
		if (e.style && this.restyle(e.style.id, e.style.redo), e.page && this.repage(e.page.redo), e.hf && this.rehf(e.hf.redo), e.blocks) {
			let t = this.placeOf(e.blocks.before, e.blocks.bi);
			if (!t) return;
			this.replaceBlocks(t.bi, t.n, this.keepCurrent(e.blocks.after, e.blocks.before, t.bi, t.n), e.selAfter, !1, !0), this.history.push(e);
			return;
		}
		if (!e.pas.length) return this.styleOnly(e, this.history, e.selAfter);
		let t = this.whereNow(e.before, e.pas[0]);
		if (t === void 0) return;
		let n = e.before.map((e, n) => A(t, n));
		if (!n.some((t, n) => this.para(t)?.pid !== e.before[n].pid)) {
			if (this.editedSince(e, e.before)) {
				let t = n.map((e) => this.para(e)), r = this.rebased(e, n, e.before, e.after);
				r && this.history.push({
					...r,
					before: t,
					after: [this.para(n[0])]
				});
			} else this.replace(n, e.after, Pn(e.selAfter, e.pas[0], t), {
				history: !1,
				label: "redo",
				want: !0
			}), e.at = ++this.tick, this.history.push(e);
		}
	}
	styleOnly(e, t, n) {
		t.push(e), this.emitState(this.input.sel() ?? n);
	}
	get canUndo() {
		return this.history.length > 0;
	}
	get canRedo() {
		return this.future.length > 0;
	}
	pendingStyle() {
		return this.pend ? {
			s: this.pend.s,
			d: this.pend.d
		} : void 0;
	}
	clearPending() {
		this.pend = null;
	}
	selectedParas(e) {
		let [t, n] = F(this, e), r = t.pa === n.pa ? this.para(t.pa) ? [t.pa] : null : this.span(t.pa, n.pa);
		return r ? {
			pas: r,
			s: t,
			e: n
		} : null;
	}
	format(e, t, n = {}) {
		let r = this.input.sel();
		if (!r) return;
		if (k(r)) {
			this.pend = {
				s: {
					...this.pend?.s ?? {},
					...e
				},
				d: {
					...this.pend?.d ?? {},
					...t
				},
				at: r.a
			}, this.input.restore(r), this.emitState(r);
			return;
		}
		let i = this.selectedParas(r);
		if (!i) return;
		let a = i.pas.map((n, r) => {
			let a = this.para(n), o = r === 0 ? i.s.o : 0, s = r === i.pas.length - 1 ? i.e.o : O(a.runs);
			return this.withRuns(a, we(a.runs, o, s, e, t));
		});
		this.replace(i.pas, a, r, {
			label: "format",
			want: n.want
		});
	}
	toggle(e) {
		let t = this.state(), n = !(t && t[e]);
		e === "u" ? this.format({ u: n ? "single" : "none" }, { u: n ? "single" : "none" }) : this.format({ [e]: n }, { [e]: n });
	}
	setFont(e) {
		this.format({ font: x(e) }, { font: e });
	}
	setSize(e) {
		this.format({ sz: e }, { sz: e });
	}
	setColor(e) {
		this.format({ color: e ?? void 0 }, { color: e });
	}
	setHighlight(e) {
		this.format({
			hl: e ?? void 0,
			shd: void 0
		}, { hl: e });
	}
	clearFormat() {
		this.format({
			b: !1,
			i: !1,
			u: "none",
			strike: !1,
			hl: void 0,
			shd: void 0
		}, {
			b: !1,
			i: !1,
			u: "none",
			strike: !1,
			color: null,
			hl: null,
			va: null
		}, { want: !0 });
	}
	setPara(e, t = {}, n = this.input.sel()) {
		if (!n) return;
		let r = this.selectedParas(n);
		if (!r) return;
		let i = r.pas.map((n) => {
			let r = this.para(n), i = {
				...r.pd ?? {},
				...e
			};
			return {
				...r,
				pd: i,
				ps: {
					...r.ps,
					...t
				},
				edited: !0,
				sid: e.style ?? r.sid
			};
		});
		this.replace(r.pas, i, n, {
			label: "para",
			want: !0
		});
	}
	setList(e) {
		let t = this.input.sel(), n = t && this.selectedParas(t);
		n && !n.pas.every((t) => {
			let n = this.para(t);
			return (n?.pd?.list ?? n?.lst ?? "none") === (e ?? "none");
		}) && this.setPara({
			list: e ?? "none",
			ilvl: e ? 0 : void 0
		}, {}, t);
	}
	toggleList(e) {
		let t = this.input.sel();
		if (!t) return;
		let n = this.selectedParas(t);
		if (!n) return;
		let r = n.pas.every((t) => K(this.para(t)) === e);
		this.setPara({
			list: r ? "none" : e,
			ilvl: r ? void 0 : 0
		}, {}, t);
	}
	indent(e, t = this.input.sel()) {
		if (!t) return;
		let n = this.selectedParas(t);
		if (!n) return;
		let r = n.pas.map((t) => {
			let n = this.para(t), r = { ...n.pd ?? {} };
			return K(n) ? r.ilvl = Math.max(0, Math.min(8, In(n) + e)) : r.indL = Math.max(0, (n.ps.indL ?? 0) + e * 36), {
				...n,
				pd: r,
				ps: K(n) ? n.ps : {
					...n.ps,
					indL: r.indL
				},
				edited: !0
			};
		});
		this.replace(n.pas, r, t, {
			label: "para",
			want: !0
		});
	}
	tab(e, t) {
		if (e.f.pa.includes(".")) {
			let [n, r, i] = e.f.pa.split(".").map(Number), a = this.st.blocks[n].rows.flatMap((e, t) => e.cells.map((e, n) => [t, n])), o = a.findIndex(([e, t]) => e === r && t === i) + (t ? -1 : 1);
			if (o >= a.length && !t) return this.tableOp("rowBelow"), !0;
			let [s, c] = a[Math.max(0, o)], l = `${n}.${s}.${c}.0`, u = this.para(l);
			return this.input.restore({
				a: {
					pa: l,
					o: 0
				},
				f: {
					pa: l,
					o: u ? O(u.runs) : 0
				}
			}), !0;
		}
		return K(this.para(e.a.pa)) ? (this.indent(t ? -1 : 1, e), !0) : !1;
	}
	backspaceAtStart(e, t) {
		return K(t) ? (this.setPara({ list: "none" }, {}, {
			a: {
				pa: e,
				o: 0
			},
			f: {
				pa: e,
				o: 0
			}
		}), !0) : !1;
	}
	enterAtEmpty(e, t) {
		if (!K(t)) return !1;
		let n = {
			a: {
				pa: e,
				o: 0
			},
			f: {
				pa: e,
				o: 0
			}
		};
		return In(t) > 0 ? this.indent(-1, n) : this.setPara({ list: "none" }, {}, n), !0;
	}
	keepsLines(e) {
		return e.code !== void 0;
	}
	leaveLines(e, t) {
		let n = O(t.runs), [r, i] = this.split(t, Se(t.runs, n - 1, n), [], !0), a = {
			...i,
			pd: {
				...i.pd ?? {},
				style: ""
			},
			sid: void 0,
			caret: void 0
		};
		delete a.code;
		let o = A(e, 1);
		return this.replace([e], [r, a], {
			a: {
				pa: o,
				o: 0
			},
			f: {
				pa: o,
				o: 0
			}
		}, { label: "enter" }), !0;
	}
	arrow(e, t) {
		if (t !== 1 || !e.a.pa.includes(".")) return !1;
		let [n, r, i, a] = G(e.a.pa), o = this.st.blocks[n], s = this.para(e.a.pa);
		if (o?.t !== "tbl" || !s || e.a.o < O(s.runs) || r !== o.rows.length - 1) return !1;
		let c = o.rows[r];
		if (i !== c.cells.length - 1 || a !== c.cells[i].blocks.length - 1) return !1;
		let l = String(n + 1);
		if (!this.para(l)) return !1;
		let u = {
			a: {
				pa: l,
				o: 0
			},
			f: {
				pa: l,
				o: 0
			}
		};
		return this.input.restore(u) || (this.pendingSel = u), !0;
	}
	copy(e, t, n) {
		let [r, i] = F(this, e), a = r.pa === i.pa ? this.para(r.pa) ? [r.pa] : null : this.span(r.pa, i.pa);
		if (!a) return !1;
		let o = a.map((e, t) => {
			let n = this.para(e);
			return {
				...n,
				runs: En(n, t === 0 ? r.o : 0, t === a.length - 1 ? i.o : O(n.runs))
			};
		});
		return !o.some((e) => e.runs.some((e) => e.t !== "text" && !(e.t === "ref" && e.math))) && (t.setData("text/html", Ht(o)), t.setData("text/plain", Et(o).replace(/\n$/, "")), n && R(this, e), !0);
	}
	contentW = 468;
	defaultFont;
	defaultSz;
	prevParaPid(e) {
		for (let t = e - 1; t >= 0; t--) {
			let e = this.st.blocks[t];
			if (e.t === "p" && e.pid !== void 0) return e.pid;
		}
	}
	tablePlace(e) {
		let t = (e) => e?.t === "p" ? e.pid : e?.t === "tbl" && e.item === void 0 ? e.tid : void 0, n = t(this.st.blocks[e - 1]), r = t(this.st.blocks[e + 1]);
		return n !== void 0 || r !== void 0 ? {
			...n === void 0 ? {} : { anchor: n },
			...r === void 0 ? {} : { before: r }
		} : { anchor: this.prevParaPid(e) };
	}
	commitTable(e, t = []) {
		let n = this.st.blocks[e];
		if (n?.t !== "tbl" || n.tid === void 0) return;
		let r = i(n), a = r.rows.flatMap((e) => e.cells.flatMap((e) => e.paras.map((e) => e.pid))), o = a.filter((e) => t.includes(e) || this.stale.has(e));
		this.send("docx.table", {
			tid: n.tid,
			item: n.item,
			...n.item === void 0 ? this.tablePlace(e) : {},
			spec: r,
			want: o
		}, a, o);
	}
	replaceBlocks(e, n, r, i, a = !0, o = !1) {
		let s = this.st.blocks.slice(e, e + n);
		this.st.blocks.splice(e, n, ...r), r.forEach((e, t) => this.estimate(s[t] ?? s[0], e)), e < this.st.frontier && (this.st.frontier = Math.max(0, this.st.frontier + r.length - n));
		let c = this.followParts(this.st.blocks, e + r.length, s[s.length - 1], r[r.length - 1]), l = c.length ? [...s, ...c.map((e) => e[0])] : s, u = c.length ? [...r, ...c.map((e) => e[1])] : r, d = (e) => e.t === "tbl" ? `t${e.tid ?? "i" + e.item}` : e.t === "p" ? `p${e.pid}` : "", f = new Set(u.map(d)), p = new Set(l.map(d)), m = [...l, ...u].find((e) => e.t === "p" && e.pid !== void 0 && p.has(d(e)) && f.has(d(e))), h = u.filter((e) => e.t === "p" && e.pid !== void 0 && !p.has(d(e))), g = l.filter((e) => e.t === "p" && e.pid !== void 0 && !f.has(d(e))), _ = o || h.length > 0, v = new Set(l.flatMap((e) => e.t === "p" ? e.pid === void 0 ? [] : [e.pid] : wn(e))), y = new Map(l.map((e) => [d(e), e])), b = u.some((e) => e.t === "p" && e.pid !== void 0 && y.has(d(e)) && y.get(d(e)) !== e);
		if (m && (h.length || g.length || b)) {
			let e = [...new Set(u.flatMap((e) => e.t === "p" && e.pid !== void 0 ? [e.pid] : []))].map((e) => t(this.partsOf(this.st.blocks, e, this.st.blocks.findIndex((t) => t.t === "p" && t.pid === e))));
			this.sendParas(m.pid, e, g.map((e) => e.pid), _);
		} else if (!m && (h.length || g.length)) {
			let n = [...new Set(g.map((e) => e.pid))];
			if (n.length && this.sendParas(n[0], [], n.slice(1)), h.length) {
				let n = (e, t) => {
					for (let n = e; n >= 0 && n < this.st.blocks.length; n += t) {
						let e = this.st.blocks[n];
						if (e.t === "p" && e.pid !== void 0) return this.partsOf(this.st.blocks, e.pid, n);
					}
					return null;
				}, r = (e) => {
					let t = this.st.blocks[e];
					return t?.t === "p" && t.pid !== void 0 ? this.partsOf(this.st.blocks, t.pid, e) : null;
				}, i = [...new Set(h.map((e) => e.pid))].map((e) => t(h.filter((t) => t.pid === e))), a = r(e + u.length), o = r(e - 1) ?? (a ? null : n(e - 1, -1)), s = o ? null : a ?? n(e + u.length, 1);
				o ? this.sendParas(o[0].pid, [t(o), ...i], [], _) : s && this.sendParas(s[0].pid, [...i, t(s)], [], _);
			}
		}
		for (let e of s) e.t !== "tbl" || f.has(d(e)) || e.tid === void 0 && e.item === void 0 || this.send("docx.table", {
			tid: e.tid ?? -1,
			item: e.item,
			spec: null
		}, [], []);
		if (r.forEach((t, n) => {
			if (t.t !== "tbl") return;
			t.tid === void 0 && !p.has(d(t)) && (this.st.blocks[e + n] = {
				...t,
				tid: this.nextPid++
			});
			let r = wn(this.st.blocks[e + n]);
			this.commitTable(e + n, o || !p.has(d(t)) ? r : r.filter((e) => !v.has(e)));
		}), this.onCommit?.({
			kind: "blocks",
			bi: e,
			before: l,
			next: u
		}), a || this.catchUp(), a) {
			let t = i ?? this.input.lastSel ?? {
				a: {
					pa: String(e),
					o: 0
				},
				f: {
					pa: String(e),
					o: 0
				}
			};
			this.history.push({
				pas: [],
				before: [],
				after: [],
				blocks: {
					bi: e,
					before: s,
					after: r
				},
				selBefore: this.input.lastSel ?? t,
				selAfter: t,
				label: "table",
				t: Date.now()
			}), this.future = [];
		}
		i && (this.pendingSel = i), this.onDirty?.(), this.changed();
	}
	emptyPara(e) {
		return {
			t: "p",
			ps: {
				...e.ps,
				indFirst: void 0,
				indL: void 0
			},
			runs: [],
			markSz: e.markSz,
			markFont: e.markFont,
			pid: this.nextPid++,
			from: e.from ?? e.pid,
			orig: [],
			edited: !0,
			keepSect: !1,
			pd: {
				style: "",
				list: "none"
			},
			sid: void 0
		};
	}
	insertTable(e, t) {
		let n = this.input.sel(), r = n ? Number(n.f.pa.split(".")[0]) : -1;
		for (; r >= 0 && this.st.blocks[r]?.t === "p" && this.st.blocks[r + 1]?.t === "p" && this.st.blocks[r + 1].pid === this.st.blocks[r].pid;) r++;
		let i = this.st.blocks[r];
		if (!n || n.f.pa.includes(".") || i?.t !== "p" || i.pid === void 0) return;
		let a = [i, {
			...en(e, t, this.contentW, () => this.emptyPara(i)),
			tid: this.nextPid++
		}], o = this.st.blocks[r + 1];
		o && o.t === "p" || a.push(this.emptyPara(i)), this.replaceBlocks(r, 1, a, {
			a: {
				pa: `${r + 1}.0.0.0`,
				o: 0
			},
			f: {
				pa: `${r + 1}.0.0.0`,
				o: 0
			}
		});
	}
	tableOp(e) {
		let t = this.input.sel();
		if (!t || !t.f.pa.includes(".")) return;
		let [n, r, i] = t.f.pa.split(".").map(Number), a = this.st.blocks[n];
		if (a?.t !== "tbl") return;
		let o = H(a).cells.find((e) => e.ri === r && e.ci === i)?.g ?? 0, s = (e) => {
			let t = e.blocks.find((e) => e.t === "p") ?? this.st.blocks.find((e) => e.t === "p" && e.pid !== void 0);
			return {
				...this.emptyPara(t),
				pd: t.pd ?? {},
				ps: t.ps,
				sid: t.sid
			};
		}, c = a, l = `${n}.${r}.${i}.0`;
		switch (e) {
			case "rowAbove":
				c = Jt(a, r, !1, s), l = `${n}.${r}.0.0`;
				break;
			case "rowBelow":
				c = Jt(a, r, !0, s), l = `${n}.${r + 1}.0.0`;
				break;
			case "colLeft":
				c = Xt(a, o, !1, s);
				break;
			case "colRight":
				c = Xt(a, o, !0, s), l = `${n}.${r}.${i + 1}.0`;
				break;
			case "delRow":
				c = Yt(a, r), l = `${n}.${Math.max(0, Math.min(r, (c?.rows.length ?? 1) - 1))}.0.0`;
				break;
			case "delCol":
				c = Zt(a, o), l = `${n}.${r}.${Math.max(0, i - 1)}.0`;
				break;
			case "delTable": c = null;
		}
		if (c) c = {
			...c,
			tid: a.tid ?? this.nextPid++
		}, this.replaceBlocks(n, 1, [c], {
			a: {
				pa: l,
				o: 0
			},
			f: {
				pa: l,
				o: 0
			}
		});
		else {
			let e = this.st.blocks[n + 1];
			this.replaceBlocks(n, 1, [], e?.t === "p" ? {
				a: {
					pa: String(n),
					o: 0
				},
				f: {
					pa: String(n),
					o: 0
				}
			} : null);
		}
	}
	cellRange(e = this.input.sel()) {
		if (!e) return null;
		let t = G(e.a.pa), n = G(e.f.pa);
		if (t.length < 4 || n.length < 4 || t[0] !== n[0]) return null;
		let r = this.st.blocks[t[0]];
		if (r?.t !== "tbl") return null;
		let i = nn(r, [t[1], t[2]], [n[1], n[2]]);
		return i ? {
			bi: t[0],
			t: r,
			rect: i,
			cells: rn(r, i).length
		} : null;
	}
	putTable(e, t, n, r, i) {
		let a = H(n).at(r, i), o = `${e}.${a?.ri ?? r}.${a?.ci ?? 0}.0`;
		this.replaceBlocks(e, 1, [{
			...n,
			tid: t.tid ?? this.nextPid++
		}], {
			a: {
				pa: o,
				o: 0
			},
			f: {
				pa: o,
				o: 0
			}
		});
	}
	mergeCells() {
		let e = this.cellRange();
		if (!e) return !1;
		let t = on(e.t, e.rect);
		return t ? (this.putTable(e.bi, e.t, t, e.rect.r0, e.rect.g0), !0) : !1;
	}
	unmergeCell() {
		let e = this.input.sel();
		if (!e || !e.f.pa.includes(".")) return !1;
		let [t, n, r] = G(e.f.pa), i = this.st.blocks[t];
		if (i?.t !== "tbl") return !1;
		let a = H(i).cells.find((e) => e.ri === n && e.ci === r)?.g ?? 0, o = sn(i, n, r, (e) => {
			let t = e.blocks.find((e) => e.t === "p") ?? this.st.blocks.find((e) => e.t === "p" && e.pid !== void 0);
			return {
				...this.emptyPara(t),
				pd: {},
				ps: t.ps,
				sid: t.sid
			};
		});
		return o ? (this.putTable(t, i, o, n, a), !0) : !1;
	}
	setCellBorders(e, t = "0.5pt solid #000000") {
		let n = this.cellRange();
		n && this.putTable(n.bi, n.t, un(n.t, n.rect, e, t), n.rect.r0, n.rect.g0);
	}
	setCellShade(e) {
		let t = this.cellRange();
		t && this.putTable(t.bi, t.t, dn(t.t, t.rect, (t) => ({
			...t,
			shd: e ?? void 0,
			set: {
				...t.set,
				shd: !0
			}
		})), t.rect.r0, t.rect.g0);
	}
	setCellVAlign(e) {
		let t = this.cellRange();
		t && this.putTable(t.bi, t.t, dn(t.t, t.rect, (t) => ({
			...t,
			vAlign: e === "top" ? void 0 : e,
			set: {
				...t.set,
				vAlign: !0
			}
		})), t.rect.r0, t.rect.g0);
	}
	distributeColumns() {
		let e = this.cellRange();
		e && this.putTable(e.bi, e.t, fn(e.t, e.cells > 1 ? e.rect : void 0), e.rect.r0, e.rect.g0);
	}
	setColumnWidths(e, t) {
		let n = this.st.blocks[e];
		n?.t !== "tbl" || t.length !== n.cols.length || t.some((e) => !(e > 0)) || this.replaceBlocks(e, 1, [{
			...n,
			cols: t.map((e) => +e.toFixed(2)),
			tid: n.tid ?? this.nextPid++
		}], this.input.lastSel);
	}
	async insertImages(e, t) {
		let n = t ?? this.input.sel();
		if (!n) return;
		let r = [];
		for (let t of e) {
			let e = (t.type.split("/")[1] ?? "png").replace("svg+xml", "svg").replace("jpeg", "jpg"), { rid: n, path: i } = await this.client.call("docx.image", await t.arrayBuffer(), e), a = await zn(t), o = Math.min(1, this.contentW / Math.max(1, a.w * .75));
			r.push({
				t: "img",
				target: i,
				w: +(a.w * .75 * o).toFixed(1),
				h: +(a.h * .75 * o).toFixed(1),
				rid: n
			});
		}
		je(this, n, [r], { label: "image" });
	}
	async setLink(e, t = this.input.sel()) {
		let n = t;
		if (!n) return;
		let r = n, i = k(n) ? be(this.para(n.a.pa)?.runs ?? [], n.a.o) : null;
		if (i && (n = {
			a: {
				pa: n.a.pa,
				o: i[0]
			},
			f: {
				pa: n.a.pa,
				o: i[1]
			}
		}), !e) {
			this.patchRuns(n, (e) => ({
				...e,
				href: void 0,
				lk: void 0
			}), r);
			return;
		}
		let a = /^[a-z][\w+.-]*:/i.test(e.trim()) || e.startsWith("#") ? e.trim() : "https://" + e.trim(), o = await this.client.call("docx.link", a), s = {
			color: "#0563c1",
			u: "single"
		};
		k(n) && !i ? je(this, n, [[{
			t: "text",
			text: e,
			href: a,
			lk: o,
			s: {
				...P(this.para(n.a.pa)?.runs ?? [], n.a.o)?.s ?? {},
				...s
			},
			d: s
		}]], { label: "link" }) : this.patchRuns(n, (e) => ({
			...e,
			href: a,
			lk: o,
			s: {
				...e.s ?? {},
				...s
			},
			d: {
				...e.d ?? {},
				...s
			}
		}), r);
	}
	patchRuns(e, t, n = e) {
		let r = this.selectedParas(e);
		if (!r) return;
		let i = r.pas.map((e, n) => {
			let i = this.para(e), a = n === 0 ? r.s.o : 0, o = n === r.pas.length - 1 ? r.e.o : O(i.runs), [s, c] = N(i.runs, a), [l, u] = N(c, o - a);
			return this.withRuns(i, [
				...s,
				...l.map((e) => e.t === "text" ? t(e) : e),
				...u
			]);
		});
		this.replace(r.pas, i, n, { label: "format" });
	}
	insertPageBreak() {
		let e = this.input.sel();
		if (!e) return;
		let t = this.para(e.f.pa);
		if (!t || e.f.pa.includes(".")) return;
		let [n, r] = N(t.runs, e.f.o), [i, a] = this.split(t, n, r, !1), o = {
			...a,
			pb: !0,
			pd: {
				...a.pd ?? {},
				pageBreak: !0
			}
		};
		this.replace([e.f.pa], [i, o], {
			a: {
				pa: A(e.f.pa, 1),
				o: 0
			},
			f: {
				pa: A(e.f.pa, 1),
				o: 0
			}
		}, {
			label: "pagebreak",
			want: !0
		});
	}
	resizeImage(e) {
		let t = this.input.sel();
		if (!t) return;
		let [n] = F(this, t);
		this.patchObjects(t, (t) => {
			if (t.t !== "img") return t;
			let n = e === "fit" ? this.contentW / t.w : e;
			return {
				...t,
				w: +(t.w * n).toFixed(1),
				h: +(t.h * n).toFixed(1),
				resized: !0
			};
		}), this.pendingSel = {
			a: n,
			f: {
				...n,
				o: n.o + 1
			}
		};
	}
	patchObjects(e, t) {
		let [n, r] = F(this, e), i = this.para(n.pa);
		if (!i || n.pa !== r.pa) return;
		let [a, o] = N(i.runs, n.o), [s, c] = N(o, r.o - n.o);
		this.replace([n.pa], [this.withRuns(i, [
			...a,
			...s.map(t),
			...c
		])], e, { label: "image" });
	}
	pasteRich(e, t) {
		if (this.para(e.a.pa)?.code !== void 0) return !1;
		let n = Array.from(t.files ?? []).filter((e) => e.type.startsWith("image/"));
		if (n.length) return this.insertImages(n, e), !0;
		let r = t.getData("text/html");
		if (!r) return !1;
		let i = e.a.pa.includes(".") || e.f.pa.includes("."), a = b(r, !0, { tables: !i });
		return a.length ? (this.pasteItems(e, a).catch((e) => console.error("[office-engine] paste failed", e)), !0) : !1;
	}
	async resolvePasted(e) {
		let t = /* @__PURE__ */ new Map(), n = [], r = (e) => e.forEach((e) => {
			n.push(e), e.table?.forEach((e) => e.forEach((e) => r(e.paras)));
		});
		r(e);
		for (let e of n) {
			let n = [];
			for (let r of e.runs) if (r.t === "text" && r.href) {
				t.has(r.href) || t.set(r.href, await this.client.call("docx.link", r.href).catch(() => void 0));
				let e = t.get(r.href);
				n.push(e ? {
					...r,
					lk: e
				} : {
					...r,
					href: void 0
				});
			} else if (r.t === "img") {
				let e = Rn(r.target);
				if (!e) continue;
				let t = (e.type.split("/")[1] ?? "png").replace("svg+xml", "svg").replace("jpeg", "jpg"), { rid: i, path: a } = await this.client.call("docx.image", await e.arrayBuffer(), t), o = r.w && r.h ? {
					w: r.w / .75,
					h: r.h / .75
				} : await zn(e), s = Math.min(1, this.contentW / Math.max(1, o.w * .75));
				n.push({
					...r,
					target: a,
					rid: i,
					w: +(o.w * .75 * s).toFixed(1),
					h: +(o.h * .75 * s).toFixed(1)
				});
			} else n.push(r);
			e.runs = n;
		}
	}
	async pasteItems(e, t) {
		if (await this.resolvePasted(t), t.some((e) => e.table) && !k(e)) {
			let [t] = F(this, e);
			R(this, e), e = {
				a: t,
				f: t
			};
		}
		let n = e;
		for (let e = 0; e < t.length;) {
			if (t[e].table) {
				let r = this.pasteTable(n, t[e].table);
				r && (n = r), e++;
				continue;
			}
			let r = e;
			for (; r < t.length && !t[r].table;) r++;
			this.pasteParas(n, t.slice(e, r)), n = this.pendingSel ?? n, e = r;
		}
	}
	pasteParas(e, t) {
		let n = t.map((e) => e.runs), r = (e) => this.styles.find((t) => t.name.toLowerCase() === `heading ${e}`)?.id, i = t.map((e, n) => {
			let i = !e.list && n > 0 && !!t[n - 1].list;
			if (e.heading || e.list || i) return (t) => {
				let n = { ...t.pd ?? {} }, a = e.heading ? r(e.heading) : void 0;
				return a && (n.style = a), e.list ? (n.list = e.list, e.level ? n.ilvl = e.level : delete n.ilvl) : i && (n.list = "none"), {
					...t,
					pd: n,
					sid: a ?? t.sid,
					edited: !0
				};
			};
		});
		je(this, e, n, { label: "paste" }, i);
	}
	pasteTable(e, t) {
		let [n] = F(this, e), r = Number(n.pa), i = this.para(n.pa);
		if (!t.length || n.pa.includes(".") || !i || i.pid === void 0) return null;
		let a = () => this.emptyPara(i), o = (e) => e.filter((e) => !e.table).map((e) => ({
			...a(),
			runs: e.runs,
			edited: !0
		})), s = {
			...tn(t.map((e) => e.map((e) => ({
				blocks: o(e.paras),
				colSpan: e.colSpan,
				rowSpan: e.rowSpan
			}))), this.contentW, a),
			tid: this.nextPid++
		}, [c, l] = N(i.runs, n.o), u, d;
		if (!O(c) && this.prevParaPid(r) !== void 0) u = [s, i], d = String(r + 1);
		else {
			let [e, t] = this.split(i, c, l, !1);
			u = [
				e,
				s,
				t
			], d = String(r + 2);
		}
		let f = {
			a: {
				pa: d,
				o: 0
			},
			f: {
				pa: d,
				o: 0
			}
		};
		return this.replaceBlocks(r, 1, u, f), f;
	}
	async applyCanon(e) {
		let t = this.input.sel();
		if (!t) return;
		let n = this.styles.find((t) => t.canon === e)?.id, r = null;
		n || (n = await this.canonId(e), r = this.input.readSel()), n && (this.setPara({ style: n }, {}, t), r && (this.pendingSel = r));
	}
	async canonId(e) {
		let t = this.styles.find((t) => t.canon === e)?.id;
		if (t) return t;
		let n = await this.client.call("docx.style", e);
		if (n) return this.styled(n), n.id || void 0;
	}
	taken = /* @__PURE__ */ new WeakSet();
	styleGen = 0;
	changedAt = /* @__PURE__ */ new Map();
	lookAt = /* @__PURE__ */ new WeakMap();
	passing = !1;
	heir = /* @__PURE__ */ new WeakMap();
	latest(e) {
		for (let t = this.heir.get(e); t; t = this.heir.get(e)) e = t;
		return e;
	}
	sameNow(e, t) {
		return e === t || e.t === "p" && this.latest(e) === t;
	}
	styled(e) {
		if (!this.taken.has(e) && (this.taken.add(e), this.styles = e.styles, this.onStyles?.(e.styles), e.changed?.length)) {
			e.headers && this.onHeaders?.(e.headers), this.styleGen++;
			for (let t of e.changed) this.changedAt.set(t, this.styleGen);
			this.onDirty?.(), this.catchUp();
		}
	}
	onPage;
	pageNow;
	paged(e) {
		this.taken.has(e) || (this.taken.add(e), this.pageNow = e.page, this.onPage?.(e.page), this.onDirty?.());
	}
	async setPage(e) {
		if (!Object.keys(e).length) return;
		let t = await this.client.call("docx.page", e);
		if (!t) return;
		this.paged(t);
		let n = this.input.lastSel ?? {
			a: {
				pa: "0",
				o: 0
			},
			f: {
				pa: "0",
				o: 0
			}
		};
		return this.history.push({
			pas: [],
			before: [],
			after: [],
			selBefore: n,
			selAfter: n,
			label: "page",
			t: Date.now(),
			page: {
				undo: t.undo,
				redo: e
			}
		}), this.future = [], this.emitState(this.input.sel() ?? n), t;
	}
	tracking = !1;
	author = () => "Me";
	onTracking;
	setTracking(e) {
		this.tracking = e, this.onTracking?.(e), this.emitState(this.input.sel());
	}
	allParas() {
		let e = [];
		return this.st.blocks.forEach((t, n) => {
			t.t === "p" ? t.pid !== void 0 && !t.ro && e.push({
				pa: String(n),
				p: t
			}) : t.t === "tbl" && t.rows.forEach((t, r) => t.cells.forEach((t, i) => t.blocks.forEach((t, a) => t.t === "p" && t.pid !== void 0 && !t.ro && e.push({
				pa: `${n}.${r}.${i}.${a}`,
				p: t
			}))));
		}), e;
	}
	changeCount() {
		return this.allParas().reduce((e, t) => e + W(t.p).length, 0);
	}
	review(e, t = !1) {
		let n = e ? "accept" : "reject", r = 0;
		if (t) {
			let t = this.allParas().filter((e) => xn(e.p)), i = [];
			for (let e of t) {
				let t = i[i.length - 1], n = t?.[t.length - 1];
				n && !n.pa.includes(".") && !e.pa.includes(".") && Number(e.pa) === Number(n.pa) + 1 ? t.push(e) : i.push([e]);
			}
			let a = this.history.length;
			for (let t of i) {
				let i = t.map(({ p: t }) => ({
					...t,
					runs: bn(t.runs, 0, O(t.runs), e),
					edited: !0
				}));
				r += t.reduce((e, t) => e + W(t.p).length, 0), this.replace(t.map((e) => e.pa), i, {
					a: {
						pa: t[0].pa,
						o: 0
					},
					f: {
						pa: t[0].pa,
						o: 0
					}
				}, {
					label: n,
					want: !0,
					remount: !0
				});
			}
			let o = this.history.splice(Math.min(a, this.history.length));
			return o.length && this.history.push(o.length > 1 ? {
				...o[o.length - 1],
				group: o
			} : o[0]), r;
		}
		let i = this.input.sel();
		if (!i) return 0;
		let [a, o] = F(this, i), s = this.span(a.pa, o.pa);
		if (!s) return 0;
		let c = s.map((t, n) => {
			let i = this.para(t), c = n === 0 ? a.o : 0, l = n === s.length - 1 ? o.o : O(i.runs);
			if (s.length === 1 && c === l) {
				let e = W(i).find((e) => e.a <= c && c <= e.b && (e.a < c || c < e.b || e.b > e.a));
				if (!e) return i;
				c = e.a, l = e.b;
			}
			return r += W({
				...i,
				runs: En(i, c, l)
			}).length, {
				...i,
				runs: bn(i.runs, c, l, e),
				edited: !0
			};
		});
		return r ? (this.replace(s, c, {
			a,
			f: a
		}, {
			label: n,
			want: !0,
			remount: !0
		}), r) : 0;
	}
	gotoChange(e) {
		let t = this.allParas(), n = this.input.sel(), [r, i] = n ? F(this, n) : [null, null], a = (e > 0 ? i : r) ?? {
			pa: e > 0 ? "0" : String(this.st.blocks.length),
			o: 0
		}, o = t.flatMap((e) => W(e.p).map((t) => ({
			pa: e.pa,
			...t
		}))), s = (t) => {
			let n = this.cmp(t.pa, a.pa);
			return e > 0 ? n > 0 || n === 0 && t.a >= a.o && !(r && t.pa === r.pa && t.a === r.o && i && t.b === i.o) : n < 0 || n === 0 && t.b <= a.o && !(r && t.pa === r.pa && t.a === r.o);
		}, c = e > 0 ? o.find(s) : [...o].reverse().find(s);
		if (!c) return !1;
		let l = {
			a: {
				pa: c.pa,
				o: c.a
			},
			f: {
				pa: c.pa,
				o: c.b
			}
		};
		return this.pendingSel = l, this.input.lastSel = l, this.changed(), this.emitState(l), !0;
	}
	onHF;
	hfNow;
	hfed(e) {
		this.taken.has(e) || (this.taken.add(e), this.hfNow = {
			headers: e.headers,
			titlePg: e.titlePg
		}, this.onHF?.(this.hfNow), this.onDirty?.());
	}
	async setHeaderFooter(e) {
		if (!e.parts && !e.raw && e.titlePg === void 0) return;
		let t = await this.client.call("docx.hf", e);
		if (!t) return;
		this.hfed(t);
		let n = this.input.lastSel ?? {
			a: {
				pa: "0",
				o: 0
			},
			f: {
				pa: "0",
				o: 0
			}
		};
		return this.history.push({
			pas: [],
			before: [],
			after: [],
			selBefore: n,
			selAfter: n,
			label: "header",
			t: Date.now(),
			hf: {
				undo: t.undo,
				redo: e
			}
		}), this.future = [], this.emitState(this.input.sel() ?? n), t;
	}
	rehf(e) {
		this.client.call("docx.hf", e).then((e) => e && this.hfed(e)).catch((e) => console.error("[office-engine] header / footer change failed", e));
	}
	repage(e) {
		this.client.call("docx.page", e).then((e) => e && this.paged(e)).catch((e) => console.error("[office-engine] page setup failed", e));
	}
	async setStyle(e, t) {
		let n = await this.client.call("docx.styleSet", e, t);
		return n && this.styled(n), n;
	}
	restyle(e, t) {
		this.setStyle(e, t).catch((e) => console.error("[office-engine] style change failed", e));
	}
	async updateStyle(e) {
		let n = this.input.sel(), r = n && this.selectedParas(n), i = r && this.container(r.s.pa), a = r && this.para(r.s.pa);
		if (!n || !r || !i || !a) return;
		let o = r.pas.map((e) => this.para(e)), s = e.startsWith("@") ? await this.canonId(e.slice(1)) : e;
		if (!s) return;
		let c = this.partsOf(i.list, a.pid, i.at), l = ((await this.client.call("docx.convert", [t(c)], !0))?.[0] ?? []).filter((e) => e.t === "p")[c.indexOf(a)];
		if (!l || O(l.runs) !== O(a.runs)) return;
		let u = k(n) ? r.s.o : r.s.o + +(O(a.runs) > r.s.o), d = P(l.runs, u), f = {
			...An(l.ps),
			...d ? {
				...kn(d.s),
				font: Mn(d.s.font)
			} : {
				sz: l.markSz,
				font: Mn(l.markFont)
			}
		}, p = await this.setStyle(s, f);
		if (!p || p.missing) return;
		let m = p.changed.length ? {
			id: s,
			undo: p.undo,
			redo: f
		} : void 0, h = () => {
			let e = this.latest(a), t = this.locate(a.pid).find((t) => t.list[t.index] === e)?.pa, n = t === void 0 ? [] : o.map((e, n) => A(t, n));
			return n.length > 0 && n.every((e, t) => this.para(e) === this.latest(o[t])) ? n : null;
		}, g = () => m ? (this.history.push({
			pas: [],
			before: [],
			after: [],
			selBefore: n,
			selAfter: n,
			label: "style",
			t: Date.now(),
			style: m
		}), this.future = [], this.emitState(this.input.sel()), !0) : !1;
		if (!h()) return g();
		if (!m && o.every((e) => e.sid === s)) return !1;
		let _ = o.map((e) => this.latest(e)), v = kn(P(a.runs, u)?.s), y = An(a.ps), b = _.map((e) => ({
			...e,
			pd: {
				...e.pd ?? {},
				style: s
			},
			sid: s,
			edited: !0
		})), x = b.map((e) => {
			let t = { ...e.pd }, n = An(e.ps);
			for (let e of On) f[e] !== void 0 && n[e] === y[e] && (t[e] = null);
			let r = e.runs.map((e) => {
				if (e.t !== "text" || !d) return e;
				let t = kn(e.s), n = { ...e.d ?? {} };
				for (let e of Dn) t[e] === v[e] && (n[e] = null);
				return {
					...e,
					d: n
				};
			});
			return {
				...e,
				pd: t,
				runs: r
			};
		}), S = await this.client.call("docx.convert", [...b, ...x].map((e) => t([e]))), C = h();
		if (!C) return g();
		let w = (e) => (S?.[e] ?? []).find((e) => e.t === "p"), T = b.map((e, t) => {
			let n = w(t), r = w(t + b.length);
			if (!n || !r) return e;
			let i = jn(n), a = jn(r), o = 0, s = e.runs.map((e, n) => {
				let r = o;
				o += fe(e);
				for (let t = r; t < o; t++) if (i[t] !== a[t]) return e;
				return x[t].runs[n];
			}), c = JSON.stringify(An(n.ps)) === JSON.stringify(An(r.ps)) ? x[t].pd : e.pd;
			return {
				...e,
				pd: c,
				runs: M(s)
			};
		});
		return this.replace(C, T, this.input.sel() ?? n, {
			label: "style",
			want: !0
		}), m && (this.history[this.history.length - 1].style = m), !!m;
	}
	behind(e, t) {
		let n = this.changedAt.get(e.sid || t);
		return n !== void 0 && (this.lookAt.get(e) ?? 0) < n;
	}
	groups() {
		let e = [], t = (t, n) => {
			let r;
			t.forEach((t, i) => {
				if (t.t !== "p" || t.pid === void 0) return void (r = void 0);
				r && r.pid === t.pid ? e[e.length - 1].parts.push(t) : e.push({
					pa: n(i),
					parts: [t]
				}), r = t;
			});
		};
		return t(this.st.blocks, String), this.st.blocks.forEach((e, n) => {
			e.t === "tbl" && e.rows.forEach((e, r) => e.cells.forEach((e, i) => t(e.blocks, (e) => `${n}.${r}.${i}.${e}`)));
		}), e;
	}
	catchUp() {
		this.changedAt.size && !this.passing && (this.passing = !0, this.pass().catch((e) => console.error("[office-engine] restyle failed", e)));
	}
	async pass() {
		try {
			let e = /* @__PURE__ */ new Map(), n = performance.now();
			for (;;) {
				performance.now() - n > 40 && (await new Promise((e) => setTimeout(e, 0)), n = performance.now());
				let r = this.styleGen, i = this.styles.find((e) => e.canon === "normal")?.id ?? "", a = this.groups().filter((t) => t.parts.some((e) => this.behind(e, i)) && (e.get(t.parts[0].pid) ?? 0) < 3).slice(0, 200);
				if (!a.length) return;
				let o = await this.client.call("docx.convert", a.map((e) => t(e.parts)));
				for (; this.input.isComposing;) await new Promise((e) => setTimeout(e, 50));
				if (r !== this.styleGen) {
					e.clear();
					continue;
				}
				let s = new Map(this.groups().map((e) => [e.parts[0], e])), c = this.input.readSel(), l = !1, u = !1;
				for (let [t, n] of a.entries()) {
					let i = n.parts[0].pid, a = s.get(n.parts[0]);
					if (!a || a.parts.length !== n.parts.length || a.parts.some((e, t) => e !== n.parts[t])) {
						let t = (e.get(i) ?? 0) + 1;
						e.set(i, t), t >= 3 && this.stale.add(i);
						continue;
					}
					let d = (o?.[t] ?? []).filter((e) => e.t === "p"), f = d.length === n.parts.length ? n.parts.map((e, t) => Nn(e, d[t])) : [];
					if (!f.length || f.some((e) => !e)) {
						for (let e of n.parts) this.lookAt.set(e, r);
						this.stale.add(i);
					} else f.forEach((e, t) => {
						let i = A(a.pa, t);
						this.put(i, e), this.lookAt.set(e, r), this.heir.set(n.parts[t], e), u ||= c?.a.pa === i || c?.f.pa === i;
					}), n.parts.some((e) => e.caret) && this.stale.add(i), l = !0;
				}
				l && (u && c && !this.pendingSel && (this.pendingSel = c), this.changed(), this.emitState(this.input.sel()));
			}
		} finally {
			this.passing = !1;
		}
	}
	selectObject(e, t) {
		let n = {
			a: {
				pa: e,
				o: t
			},
			f: {
				pa: e,
				o: t + 1
			}
		};
		this.input.restore(n), this.onSelection(n);
	}
	imageSel() {
		let e = this.input.sel(), t = e && this.state(e)?.img;
		return t ? {
			a: {
				pa: t.pa,
				o: t.o
			},
			f: {
				pa: t.pa,
				o: t.o + 1
			}
		} : null;
	}
	patchImage(e) {
		let t = this.imageSel();
		t && (this.patchObjects(t, (t) => t.t === "img" ? e(t) : t), this.pendingSel = t, this.pendingNoRefocus = this.input.formatting);
	}
	setImageSize(e, t) {
		this.patchImage((n) => ({
			...n,
			w: +Math.max(4, e).toFixed(1),
			h: +Math.max(4, t).toFixed(1),
			resized: !0
		}));
	}
	imageOriginal(e, t) {
		let n = Math.min(1, this.contentW / Math.max(1, e * .75));
		this.setImageSize(e * .75 * n, t * .75 * n);
	}
	setAltText(e) {
		this.patchImage((t) => ({
			...t,
			alt: e || void 0,
			altSet: !0
		}));
	}
	async replaceImage(e) {
		let t = this.imageSel();
		if (!t) return;
		let n = (e.type.split("/")[1] ?? "png").replace("svg+xml", "svg").replace("jpeg", "jpg"), { rid: r, path: i } = await this.client.call("docx.image", await e.arrayBuffer(), n), a = await zn(e);
		this.input.restore(t), this.patchImage((e) => {
			let t = +(e.w * (a.h / Math.max(1, a.w))).toFixed(1);
			return {
				...e,
				target: i,
				rid: r,
				repl: !!e.src,
				h: t,
				resized: !0
			};
		});
	}
	deleteSelection() {
		let e = this.input.sel();
		e && !k(e) && z(this, e, "");
	}
	insertText(e) {
		let t = this.input.sel();
		t && z(this, t, e);
	}
	copyFormat() {
		if (this.painter) {
			this.painter = null, this.onPainter?.(!1);
			return;
		}
		let e = this.state();
		e && (this.painter = {
			b: e.b,
			i: e.i,
			u: e.u ? "single" : "none",
			strike: e.strike,
			color: e.color ?? null,
			hl: e.hl ?? null,
			va: e.va ?? null,
			sz: e.sz,
			font: e.font ? /^\s*"?([^",]+)/.exec(e.font)?.[1] ?? e.font : void 0
		}, this.onPainter?.(!0));
	}
	applyPainter() {
		let e = this.painter, t = this.input.readSel();
		if (!e || !t || k(t)) return !1;
		this.painter = null, this.onPainter?.(!1);
		let n = {};
		for (let [t, r] of Object.entries(e)) t === "font" ? n.font = r ? x(r) : void 0 : t === "u" ? n.u = r : n[t] = r === null ? void 0 : r;
		return this.format(n, e), !0;
	}
	state(e = this.input.sel(), { pendingList: t = !1 } = {}) {
		if (!e) return null;
		let [n] = F(this, e), r = this.para(n.pa);
		if (!r) return null;
		let i = P(r.runs, k(e) ? n.o : n.o + +(O(r.runs) > n.o)), a = {
			...i?.s ?? {},
			...k(e) ? this.pend?.s ?? {} : {}
		}, [, o] = F(this, e), s;
		if (n.pa === o.pa && o.o === n.o + 1) {
			let [, e] = N(r.runs, n.o), t = e[0];
			t?.t === "img" && (s = {
				w: t.w,
				h: t.h,
				alt: t.alt,
				target: t.target,
				pa: n.pa,
				o: n.o
			});
		}
		return {
			line: r.pd?.line ?? (r.ps.lineRule === "auto" || !r.ps.lineRule ? r.ps.line : void 0),
			va: a.va,
			link: i?.href,
			inTable: n.pa.includes("."),
			cells: this.cellState(e),
			tracking: this.tracking,
			inChange: (() => {
				let [, t] = F(this, e);
				return W(r).some((e) => n.pa !== t.pa || e.a <= t.o && n.o <= e.b);
			})(),
			img: s,
			b: !!a.b,
			i: !!a.i,
			u: !!a.u && a.u !== "none",
			strike: !!a.strike,
			color: a.color,
			hl: a.hl ?? a.shd,
			sz: a.sz ?? r.markSz ?? this.defaultSz,
			font: a.font ?? r.markFont ?? this.defaultFont,
			align: r.ps.align ?? "left",
			style: r.sid,
			lst: t ? K(r) : r.lst,
			canUndo: this.canUndo,
			canRedo: this.canRedo
		};
	}
	cellState(e) {
		let t = this.cellRange(e);
		if (!t) return;
		let [n, r, i] = G(e.f.pa), a = this.st.blocks[n].rows[r]?.cells[i];
		return {
			n: t.cells,
			merged: !!a && (a.colSpan > 1 || a.rowSpan > 1),
			shd: a?.shd,
			vAlign: a?.vAlign ?? "top"
		};
	}
	emitState(e) {
		let t = e ? this.state(e) : null;
		this.onState?.(t);
		for (let e of this.stateSubs) e(t);
		this.onImage?.(t?.img ?? null), this.onHistory?.(this.canUndo, this.canRedo);
	}
	onSelection(e) {
		e && this.pend && (e.a.pa !== this.pend.at.pa || e.a.o !== this.pend.at.o) && (this.pend = null), this.markCells(e), this.emitState(e);
	}
	markCells(e) {
		let t = this.input.root;
		if (!t) return;
		t.querySelectorAll(".de-cell-sel").forEach((e) => e.classList.remove("de-cell-sel"));
		let n = e ? this.cellRange(e) : null;
		if (!(!n || n.cells < 2)) for (let e of rn(n.t, n.rect)) t.querySelector(`[data-pa^="${n.bi}.${e.ri}.${e.ci}."]`)?.closest("td")?.classList.add("de-cell-sel");
	}
};
function Rn(e) {
	let t = /^data:(image\/[\w+.-]+)((?:;[\w=.-]+)*),([\s\S]*)$/i.exec(e);
	if (!t) return null;
	try {
		let e = /;base64/i.test(t[2]) ? Uint8Array.from(atob(t[3].replace(/\s/g, "")), (e) => e.charCodeAt(0)) : new TextEncoder().encode(decodeURIComponent(t[3]));
		return new Blob([e], { type: t[1].toLowerCase() });
	} catch {
		return null;
	}
}
function zn(e) {
	return new Promise((t) => {
		let n = URL.createObjectURL(e), r = new Image();
		r.onload = () => {
			t({
				w: r.naturalWidth || 300,
				h: r.naturalHeight || 200
			}), URL.revokeObjectURL(n);
		}, r.onerror = () => {
			t({
				w: 300,
				h: 200
			}), URL.revokeObjectURL(n);
		}, r.src = n;
	});
}
// src/collab/protocol.ts
var Bn = 1, Vn = (e) => typeof e == "number" && Number.isInteger(e) && e >= 0, Hn = (e) => e === void 0 || Vn(e), Un = (e) => e === void 0 || typeof e == "string" && e.length > 0 && e.length <= 200;
function Wn(e) {
	if (!e || typeof e != "object") return null;
	let t = e;
	if (t.t === "hello") {
		let e = t.user;
		if (typeof t.room != "string" || !t.room || t.room.length > 1024 || !e || typeof e != "object" || !Hn(t.have) || !Hn(t.site) || !Hn(t.base) || !Un(t.last) || !Un(t.key) || t.init !== void 0 && typeof t.init != "boolean" || !Hn(t.rev)) return null;
		let n = { name: typeof e.name == "string" ? e.name.slice(0, 200) : "" };
		return typeof e.id == "string" && (n.id = e.id.slice(0, 200)), typeof e.color == "string" && (n.color = e.color.slice(0, 64)), {
			t: "hello",
			room: t.room,
			user: n,
			...t.have === void 0 ? {} : { have: t.have },
			...t.last === void 0 ? {} : { last: t.last },
			...t.site === void 0 ? {} : { site: t.site },
			...t.key === void 0 ? {} : { key: t.key },
			...t.base === void 0 ? {} : { base: t.base },
			...t.init ? { init: !0 } : {},
			...t.rev ? { rev: t.rev } : {}
		};
	}
	return t.t === "digest" ? Vn(t.seq) && typeof t.d == "string" && t.d && t.d.length <= 200 ? {
		t: "digest",
		seq: t.seq,
		d: t.d
	} : null : t.t === "ops" ? typeof t.id == "string" && t.id && t.id.length <= 200 && Vn(t.base) && Array.isArray(t.ops) ? {
		t: "ops",
		id: t.id,
		base: t.base,
		ops: t.ops
	} : null : t.t === "presence" ? {
		t: "presence",
		data: t.data
	} : null;
}
var q = [
	"#1a73e8",
	"#e8710a",
	"#188038",
	"#d93025",
	"#9334e6",
	"#c5221f",
	"#007b83",
	"#b06000",
	"#3f51b5",
	"#e52592"
], Gn = (e) => !!e && typeof e == "object" && "cid" in e && "prev" in e;
async function Kn(e, t) {
	let n = await e.direct("comments.set", t.cid, t.c);
	return {
		undo: {
			cid: t.cid,
			prev: n
		},
		result: n
	};
}
function qn(e, t) {
	return Gn(t) ? e.direct("comments.set", t.cid, t.prev).then(() => void 0) : !1;
}
// src/collab/docx.ts
var Jn = /* @__PURE__ */ new Set([
	"open",
	"part",
	"docx.start",
	"docx.convert",
	"save",
	"dirty"
]), Yn = (e) => typeof e == "object" && !!e && !Array.isArray(e), J = (e, t) => Yn(e) && Object.keys(e).every((e) => t.includes(e)), Y = (e, t) => typeof e == "string" && e.length <= t, Xn = (e) => e === null || typeof e == "boolean" || typeof e == "number" && Number.isFinite(e) || Y(e, 255), Zn = [
	"normal",
	"title",
	"subtitle",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6"
], Qn = [
	"b",
	"i",
	"u",
	"strike",
	"color",
	"sz",
	"font",
	"align",
	"line",
	"lineRule",
	"before",
	"after"
], $n = [
	"w",
	"h",
	"mt",
	"mr",
	"mb",
	"ml",
	"cols",
	"colGap"
], er = [
	"header",
	"footer",
	"firstHeader",
	"firstFooter"
], tr = 4194304, nr = (e) => J(e, [
	"text",
	"align",
	"b",
	"sz"
]) && Y(e.text, 2e3) && (e.align === void 0 || Y(e.align, 10)) && (e.b === void 0 || typeof e.b == "boolean") && (e.sz === void 0 || typeof e.sz == "number");
function rr(e) {
	return !J(e, [
		"parts",
		"raw",
		"titlePg"
	]) || e.titlePg !== void 0 && typeof e.titlePg != "boolean" || e.parts !== void 0 && !(J(e.parts, er) && Object.values(e.parts).every((e) => Array.isArray(e) && e.length <= 20 && e.every(nr))) ? !1 : e.raw === void 0 || J(e.raw, er) && Object.values(e.raw).every((e) => Y(e, tr));
}
var ir = l({
	"docx.style": (e) => e.length === 1 && Zn.includes(e[0]),
	"docx.styleSet": (e) => e.length === 2 && Y(e[0], 255) && J(e[1], Qn) && Object.values(e[1]).every(Xn),
	"docx.page": (e) => e.length === 1 && J(e[0], $n) && Object.values(e[0]).every((e) => typeof e == "number" && Number.isFinite(e)),
	"docx.hf": (e) => e.length === 1 && rr(e[0])
});
function ar(e, t) {
	let n = typeof e == "string" ? ir[e] : void 0;
	return !!n && Array.isArray(t) && n(t);
}
var or = /^[a-z0-9]{1,8}$/i;
function sr(e) {
	let t = () => /* @__PURE__ */ Error(`Collaboration: operation refused (${String(e.method ?? e.t).slice(0, 40)})`);
	if (e.t === "call") {
		if (!ar(e.method, e.args)) throw t();
	} else if (e.t === "image") {
		if (!Y(e.key, 200) || !(e.bytes instanceof Uint8Array) || typeof e.ext != "string" || !or.test(e.ext)) throw t();
	} else if (e.t === "link" && (!Y(e.key, 200) || !Y(e.url, 8192))) throw t();
}
var X = (e) => e.t === "p" ? e.pid === void 0 ? null : { p: e.pid } : e.t === "tbl" ? {
	tid: e.tid,
	item: e.item
} : null;
function cr(e, t) {
	return e ? "p" in t ? e.t === "p" && e.pid === t.p : e.t === "tbl" && (t.tid !== void 0 && e.tid === t.tid || t.item !== void 0 && e.item === t.item) : !1;
}
var lr = (e) => [...new Set(e)];
function ur(e, t, n) {
	if (e[t] === n) return e;
	let { [t]: r, ...i } = e;
	return n === void 0 ? i : {
		...i,
		[t]: n
	};
}
function dr(e, t = []) {
	for (let n of e) if (n.t === "p" && n.pid !== void 0) t.push(n.pid);
	else if (n.t === "tbl") for (let e of n.rows) for (let n of e.cells) dr(n.blocks, t);
	return t;
}
function fr(e) {
	if (e.t !== "text") return JSON.stringify(e);
	let { text: t, ...n } = e;
	return JSON.stringify(n);
}
function pr(e, t) {
	let n = (e) => {
		let t = [];
		for (let n of e) {
			let e = fr(n);
			if (n.t === "text") for (let r = 0; r < n.text.length; r++) t.push(e + "\0" + n.text[r]);
			else t.push(e);
		}
		return t;
	}, r = n(e), i = n(t), a = 0;
	for (; a < r.length && a < i.length && r[a] === i[a];) a++;
	let o = 0;
	for (; o < r.length - a && o < i.length - a && r[r.length - 1 - o] === i[i.length - 1 - o];) o++;
	if (a === r.length && a === i.length) return null;
	let [, s] = N(t, a), [c] = N(s, i.length - a - o);
	return {
		at: a,
		del: r.length - a - o,
		ins: c
	};
}
function mr(e, t, n, r) {
	let i = O(e), a = Math.max(0, Math.min(t, i)), o = Math.max(0, Math.min(n, i - a)), [s, c] = N(e, a), [, l] = N(c, o);
	return M([
		...s,
		...r,
		...l
	]);
}
var hr = "\n", gr = (e, t) => e.slice(0, t).reduce((e, t) => e + t.length + 1, 0);
function _r(e, t) {
	let n = 0;
	for (let r = 0; r < e.length; r++) {
		if (t <= n + e[r].length || r === e.length - 1) return {
			j: r,
			o: Math.max(0, Math.min(t - n, e[r].length))
		};
		n += e[r].length + 1;
	}
	return {
		j: 0,
		o: 0
	};
}
function vr(e, t, n, r) {
	let i = ve(e.join(hr), t.join(hr));
	if (!i || r <= i.at) return {
		dels: [[n, r]],
		at: n
	};
	let a = i.at + i.del, o = i.ins - i.del;
	if (n >= a) return {
		dels: [[n + o, r + o]],
		at: n + o
	};
	let s = [];
	return n < i.at && s.push([n, i.at]), r > a && s.push([i.at + i.ins, r + o]), {
		dels: s,
		at: n < i.at ? n : i.at + i.ins
	};
}
function yr(e, t) {
	let n = e.before.indexOf(t.pid);
	if (!e.base || n < 0 || e.before.indexOf(t.pid, n + 1) >= 0 || e.base.length !== e.before.length || !e.next.length) return e;
	let r = e.next.map((e) => j(e.runs)), i = e.base[n].length, a = Math.min(t.at, i), o = Math.min(t.del, i - a), s = gr(e.base, n) + a, { dels: c, at: l } = vr(e.base, r, s, s + o), u = e.next.slice(), d = (e, t) => {
		let n = 0;
		for (let r = 0; r < u.length; r++) {
			let i = O(u[r].runs), a = Math.max(e, n), o = Math.min(t, n + i);
			a < o && (u[r] = {
				...u[r],
				runs: mr(u[r].runs, a - n, o - a, []),
				edited: !0
			}), n += i + 1;
		}
	};
	for (let [e, t] of [...c].sort((e, t) => t[0] - e[0])) d(e, t);
	if (t.ins.length) {
		let { j: e, o: n } = _r(u.map((e) => j(e.runs)), l);
		u[e] = {
			...u[e],
			runs: mr(u[e].runs, n, 0, t.ins),
			edited: !0
		};
	}
	let f = e.base.slice();
	return f[n] = f[n].slice(0, a) + j(t.ins) + f[n].slice(a + o), {
		...e,
		next: u,
		base: f
	};
}
function br(e, t) {
	let n = new Set(t.before.filter((e) => !t.next.some((t) => t.pid === e)));
	if (!e.before.length || !e.before.every((e) => n.has(e))) return e;
	let r = e.next.filter((t) => t.pid !== void 0 && !e.before.includes(t.pid)), i = t.next[t.next.length - 1]?.pid;
	return !r.length || i === void 0 ? e : {
		t: "blocks",
		before: [],
		prev: { p: i },
		next: r
	};
}
function xr(e, t) {
	let n = t.before.indexOf(e.pid), r = t.next.some((t) => t.pid === e.pid);
	if (!t.base || n < 0 || t.base.length !== t.before.length || !t.next.length) return r ? e : null;
	let i = t.next.map((e) => j(e.runs)), a = t.base[n].length, o = Math.min(e.at, a), s = Math.min(e.del, a - o), c = gr(t.base, n) + o, { dels: l, at: u } = vr(t.base, i, c, c + s), { j: d, o: f } = _r(i, u), p = t.next[d].pid;
	if (p === void 0) return r ? e : null;
	let m = l.find(([e]) => e === u), h = m ? Math.min(m[1] - m[0], i[d].length - f) : 0;
	return {
		...e,
		pid: p,
		at: f,
		del: h
	};
}
function Sr(e, t, n, r, i) {
	return e < t || e === t && (n > 0 || i) ? e : e >= t + n ? e - n + r : t + r;
}
function Cr(e, t, n) {
	if (t === n) return e;
	let r = 0;
	for (; r < t.length && r < n.length && t[r] === n[r];) r++;
	let i = 0;
	for (; i < t.length - r && i < n.length - r && t[t.length - 1 - i] === n[n.length - 1 - i];) i++;
	return e <= r ? e : e >= t.length - i ? n.length - (t.length - e) : n.length - i;
}
var wr = (e, t) => e.pid === t.pid && e.from === t.from && e.sid === t.sid && !!e.pb == !!t.pb && e.keepSect === t.keepSect && JSON.stringify(e.pd ?? null) === JSON.stringify(t.pd ?? null) && JSON.stringify(e.ps) === JSON.stringify(t.ps) && JSON.stringify(e.orig ?? null) === JSON.stringify(t.orig ?? null), Tr = class {
	client;
	host;
	suppress = 0;
	res = /* @__PURE__ */ new Map();
	resKey = /* @__PURE__ */ new Map();
	results = /* @__PURE__ */ new WeakMap();
	snap = null;
	touchedModel = !1;
	site = 0;
	counter = 0;
	offHost;
	onPresence;
	lastPresence = "";
	raf = 0;
	push;
	submit;
	constructor(e) {
		this.client = e;
	}
	ready() {
		return new Promise((e) => {
			this.offHost = E(this.client, "docx", (t) => {
				this.host?.editor !== t.editor && (this.host && (this.host.editor.onCommit = void 0), this.host = t, t.editor.onCommit = (e) => this.onCommit(e), this.allocPids(), e());
			}), typeof document < "u" && document.addEventListener("selectionchange", this.onSel);
		});
	}
	setSite(e) {
		this.site = e, this.allocPids();
	}
	allocPids() {
		let e = this.host?.editor;
		if (!e || !this.site) return;
		let t = 2e9 + this.site * 1e7;
		(e.nextPid < t || e.nextPid >= t + 1e7) && (e.nextPid = t);
	}
	dispose() {
		this.offHost?.(), this.host && (this.host.editor.onCommit = void 0), typeof document < "u" && document.removeEventListener("selectionchange", this.onSel), this.raf && cancelAnimationFrame(this.raf);
	}
	captures(e) {
		return e === "comments.set" || !this.suppress && !Jn.has(e) && e !== "docx.edit" && e !== "docx.table" && e.startsWith("docx.");
	}
	intercept(e, t) {
		if (this.submit && this.captures(e)) {
			switch (e) {
				case "comments.set": return this.submit({
					t: "comment",
					cid: t[0],
					c: t[1]
				});
				case "docx.image": {
					let e = new Uint8Array(t[0].slice(0));
					return this.submit({
						t: "image",
						key: this.key(),
						bytes: e,
						ext: t[1]
					});
				}
				case "docx.link": return this.submit({
					t: "link",
					key: this.key(),
					url: t[0]
				});
			}
			return this.submit({
				t: "call",
				method: e,
				args: t
			});
		}
	}
	key() {
		return `${this.site}:${++this.counter}:${Math.random().toString(36).slice(2, 7)}`;
	}
	get st() {
		return this.host.st;
	}
	get ed() {
		return this.host.editor;
	}
	whole(e, t) {
		if (!t.length || t[0].pid === void 0) return {
			before: e,
			next: t
		};
		let n = this.locate(t[0].pid).find((e) => e.list[e.index] === t[0]);
		if (!n) return {
			before: e,
			next: t
		};
		let r = n.list, i = n.index + t.length - 1;
		if (t.some((e, t) => r[n.index + t] !== e)) return {
			before: e,
			next: t
		};
		let a = new Set([...e, ...t].flatMap((e) => e.pid === void 0 ? [] : [e.pid])), o = (e) => e?.t === "p" && e.pid !== void 0 && a.has(e.pid), s = n.index, c = i;
		for (; s > 0 && o(r[s - 1]);) s--;
		for (; c < r.length - 1 && o(r[c + 1]);) c++;
		return s === n.index && c === i ? {
			before: e,
			next: t
		} : {
			before: [
				...r.slice(s, n.index),
				...e,
				...r.slice(i + 1, c + 1)
			],
			next: r.slice(s, c + 1)
		};
	}
	wholeBlocks(e, t, n) {
		let r = this.st.blocks, i = (e) => e?.t === "p" ? e.pid : void 0, a = i(n[0] ?? t[0]), o = i(n[n.length - 1] ?? t[t.length - 1]), s = e, c = e + n.length;
		for (; a !== void 0 && s > 0 && i(r[s - 1]) === a;) s--;
		for (; o !== void 0 && c < r.length && i(r[c]) === o;) c++;
		return s === e && c === e + n.length ? {
			bi: e,
			before: t,
			next: n
		} : {
			bi: s,
			before: [
				...r.slice(s, e),
				...t,
				...r.slice(e + n.length, c)
			],
			next: r.slice(s, c)
		};
	}
	locate(e) {
		let t = [];
		return this.st.blocks.forEach((n, r) => {
			n.t === "p" ? n.pid === e && t.push({
				list: this.st.blocks,
				index: r,
				pa: String(r),
				p: n
			}) : n.t === "tbl" && n.rows.forEach((n, i) => n.cells.forEach((n, a) => n.blocks.forEach((o, s) => {
				o.t === "p" && o.pid === e && t.push({
					list: n.blocks,
					index: s,
					pa: `${r}.${i}.${a}.${s}`,
					p: o
				});
			})));
		}), t;
	}
	topIndex(e) {
		return this.st.blocks.findIndex((t) => cr(t, e));
	}
	topEnd(e) {
		let t = this.topIndex(e);
		if (t < 0) return t;
		for (; t + 1 < this.st.blocks.length && cr(this.st.blocks[t + 1], e);) t++;
		return t;
	}
	region(e) {
		let t = new Set(e);
		for (let n of e) {
			let e = this.locate(n)[0];
			if (!e) continue;
			let r = [];
			for (let n = e.index; n < e.list.length; n++) {
				let i = e.list[n];
				if (i.t !== "p" || i.pid === void 0 || !t.has(i.pid)) break;
				r.push(e.pa.replace(/\d+$/, String(n)));
			}
			return r;
		}
		return null;
	}
	remap(e) {
		if (e.t === "img") {
			let t = e.ck, n = t ? this.res.get(t) : void 0;
			return n && typeof n == "object" ? {
				...e,
				rid: n.rid,
				target: n.path
			} : e;
		}
		if (e.t === "text") {
			let t = e.lck, n = t ? this.res.get(t) : void 0;
			return typeof n == "string" ? {
				...e,
				lk: n
			} : e;
		}
		return e.t === "p" ? {
			...e,
			runs: e.runs.map((e) => this.remap(e))
		} : e.t === "tbl" ? {
			...e,
			rows: e.rows.map((e) => ({
				...e,
				cells: e.cells.map((e) => ({
					...e,
					blocks: e.blocks.map((e) => this.remap(e))
				}))
			}))
		} : e;
	}
	tag(e) {
		return e.t === "img" ? ur(e, "ck", e.rid ? this.resKey.get(e.rid) : void 0) : e.t === "text" ? ur(e, "lck", e.lk ? this.resKey.get(e.lk) : void 0) : e.t === "p" ? {
			...e,
			runs: e.runs.map((e) => this.tag(e)),
			caret: void 0
		} : e.t === "tbl" ? {
			...e,
			rows: e.rows.map((e) => ({
				...e,
				cells: e.cells.map((e) => ({
					...e,
					blocks: e.blocks.map((e) => this.tag(e))
				}))
			}))
		} : e;
	}
	async fetchRes(e) {
		if (sr(e), e.t === "image" && !this.res.has(e.key)) {
			let t = await this.client.direct("docx.image", e.bytes.slice().buffer, e.ext);
			this.res.set(e.key, t), this.resKey.set(t.rid, e.key);
		} else if (e.t === "link" && !this.res.has(e.key)) {
			let t = await this.client.direct("docx.link", e.url);
			this.res.set(e.key, t), this.resKey.set(t, e.key);
		} else if (e.t === "call" && !this.results.has(e)) {
			let t = this.client.direct.bind(this.client);
			this.results.set(e, await t(e.method, ...e.args));
		}
	}
	onCommit(e) {
		if (this.suppress || !this.push) return;
		if (e.kind === "paras") {
			let { before: t, next: n } = this.whole(e.before, e.next);
			if (t.length === 1 && n.length === 1 && t[0].pid !== void 0 && wr(t[0], n[0]) && this.locate(t[0].pid).length === 1) {
				let e = pr(t[0].runs, n[0].runs);
				if (!e) return;
				this.push({
					t: "text",
					pid: t[0].pid,
					at: e.at,
					del: e.del,
					ins: e.ins.map((e) => this.tag(e))
				}, [{
					t: "paras",
					before: t,
					next: n
				}]);
				return;
			}
			this.push({
				t: "paras",
				before: t.map((e) => e.pid),
				next: n.map((e) => this.tag(e)),
				base: t.map((e) => j(e.runs))
			}, [{
				t: "paras",
				before: t,
				next: n
			}]);
			return;
		}
		let t = this.wholeBlocks(e.bi, e.before, e.next), n = t.bi > 0 ? X(this.st.blocks[t.bi - 1]) : null, r = t.next.flatMap((e) => e.t === "p" && e.pid !== void 0 && t.before.some((t) => t.t === "p" && t.pid === e.pid && t !== e) ? [e.pid] : []), i = new Set(dr(t.next)), a = dr(t.before.filter((e) => e.t === "tbl")).filter((e) => !i.has(e));
		this.push({
			t: "blocks",
			before: t.before.map(X).filter((e) => !!e),
			prev: n,
			next: t.next.map((e) => this.tag(e)),
			...r.length ? { set: r } : {},
			...a.length ? { gone: a } : {}
		}, [{
			t: "blocks",
			before: t.before,
			next: t.next,
			prev: n,
			at: t.bi
		}]);
	}
	transform(e, t) {
		if (e.t === "paras" && t.t === "text") return yr(e, t);
		if (e.t === "paras" && t.t === "paras") return br(e, t);
		if (e.t !== "text") return e;
		if (t.t === "text" && t.pid === e.pid) {
			let n = O(t.ins), r = Sr(e.at, t.at, t.del, n, !1), i = e.del ? Math.max(r, Sr(e.at + e.del, t.at, t.del, n, !0)) : r;
			if (n > 0 && t.at >= e.at && t.at + t.del <= e.at + e.del && (t.del > 0 || t.at > e.at && t.at < e.at + e.del)) {
				let n = t.at - e.at, a = O(e.ins) === e.del ? mr(e.ins, n, t.del, t.ins) : M([...e.ins, ...t.ins]);
				return {
					...e,
					at: r,
					del: i - r,
					ins: a
				};
			}
			return r === e.at && i - r === e.del ? e : {
				...e,
				at: r,
				del: i - r
			};
		}
		return t.t === "paras" && (t.before.includes(e.pid) || t.next.some((t) => t.pid === e.pid)) ? xr(e, t) : t.t === "blocks" && t.before.some((t) => "p" in t && t.p === e.pid) && !dr(t.next).includes(e.pid) ? null : e;
	}
	touched(e) {
		switch (e.t) {
			case "text": return ["p" + e.pid];
			case "paras": return [...e.before, ...e.next.map((e) => e.pid)].map((e) => "p" + e);
			case "comment": return ["c" + e.cid];
			case "blocks": {
				let t = [
					...e.before,
					...e.prev ? [e.prev] : [],
					...e.next.map(X).filter((e) => !!e)
				].map((e) => "p" in e ? "p" + e.p : "t" + (e.item ?? "n" + e.tid));
				for (let n of dr(e.next)) t.push("p" + n);
				if (Array.isArray(e.gone)) for (let n of e.gone) t.push("p" + n);
				return t;
			}
			default: return [];
		}
	}
	async digest() {
		let e = this.host?.editor;
		if (!e) return;
		for (let t = 0; e.busy && t < 300; t++) await new Promise((e) => setTimeout(e, 10));
		if (e.busy) return;
		let t = await this.client.direct("collab.digest");
		return e.busy ? void 0 : t ?? void 0;
	}
	conflicts(e, t) {
		let n = new Set(e.flatMap((e) => this.touched(e)));
		return t.some((e) => this.touched(e).some((e) => n.has(e)));
	}
	pessimistic(e) {
		return e.t === "call";
	}
	async prepare(e) {
		for (; this.host?.editor.input.isComposing;) await new Promise((e) => setTimeout(e, 50));
		for (let t of e) await this.fetchRes(t);
		this.capture();
	}
	async apply(e, t) {
		switch (e.t) {
			case "comment": return Kn(this.client, e);
			case "image":
			case "link": return await this.fetchRes(e), { result: this.res.get(e.key) };
			case "call": {
				await this.fetchRes(e);
				let t = this.results.get(e);
				return (e.method === "docx.style" || e.method === "docx.styleSet") && t && typeof t == "object" && this.host && this.ed.styled(t), e.method === "docx.page" && t && typeof t == "object" && this.host && this.ed.paged(t), e.method === "docx.hf" && t && typeof t == "object" && this.host && this.ed.hfed(t), { result: t };
			}
		}
		if (!this.host) throw Error("Document editor not ready");
		(t === "remote" || t === "replay") && this.capture(), this.touchedModel = !0, this.suppress++;
		try {
			let n = this.run(e);
			return t === "remote" && n && this.ed.remoteEdit(n.flatMap((e) => e.t === "paras" ? [...e.before, ...e.next].flatMap((e) => e.pid === void 0 ? [] : [e.pid]) : [])), { undo: n };
		} finally {
			this.suppress--;
		}
	}
	home(e) {
		let t = (t) => {
			let n = e.list[t];
			return n?.t === "tbl" ? X(n) ?? void 0 : void 0;
		};
		if (e.list === this.st.blocks) return {
			index: e.index,
			prevT: t(e.index - 1),
			nextT: t(e.index + 1)
		};
		let [n, r, i] = e.pa.split(".").map(Number), a = X(this.st.blocks[n]);
		return a ? {
			index: e.index,
			cell: {
				tbl: a,
				ri: r,
				ci: i
			}
		} : { index: e.index };
	}
	homePa(e) {
		if (e.cell) {
			let t = this.topIndex(e.cell.tbl), n = this.st.blocks[t], r = n?.t === "tbl" ? n.rows[e.cell.ri]?.cells[e.cell.ci] : void 0;
			return r ? `${t}.${e.cell.ri}.${e.cell.ci}.${Math.min(e.index, r.blocks.length)}` : void 0;
		}
		let t = e.prevT ? this.topIndex(e.prevT) : -1;
		if (t >= 0) return String(t + 1);
		let n = e.nextT ? this.topIndex(e.nextT) : -1;
		return String(n >= 0 ? n : Math.min(e.index, this.st.blocks.length));
	}
	run(e) {
		let t = this.ed;
		if (e.t === "text") {
			let n = this.locate(e.pid);
			if (n.length !== 1 || !t.para(n[0].pa)) return null;
			let r = n[0].p, i = {
				...r,
				runs: mr(r.runs, e.at, e.del, e.ins.map((e) => this.remap(e))),
				edited: !0
			};
			return t.replace([n[0].pa], [i], this.sel(), {
				history: !1,
				label: "collab",
				want: !0
			}), [{
				t: "paras",
				before: [r],
				next: [i]
			}];
		}
		if (e.t === "paras") {
			let n = e.next.map((e) => this.remap(e)), r = new Set(n.map((e) => e.pid)), i = this.region(e.before);
			if (!i || !i.length) return null;
			let a = [], o = new Set(i.map((e) => t.para(e)?.pid ?? -1));
			for (let n of lr([...e.before, ...r])) if (!o.has(n)) for (let e of this.locate(n).reverse()) {
				if (!t.para(e.pa)) continue;
				let n = (t) => {
					let n = e.list[t];
					return n?.t === "p" && n.pid !== void 0 ? {
						pid: n.pid,
						k: this.locate(n.pid).findIndex((n) => n.list === e.list && n.index === t)
					} : void 0;
				}, r = {
					t: "paras",
					before: [e.p],
					next: [],
					prev: n(e.index - 1),
					after: n(e.index + 1),
					home: this.home(e)
				};
				t.replace([e.pa], [], this.sel(), {
					history: !1,
					label: "collab"
				}), a.push(r);
			}
			let s = this.region(e.before);
			if (!s?.length) return a;
			let c = s.map((e) => t.para(e)).filter(Boolean);
			return c.length === s.length && (t.replace(s, n, this.sel(), {
				history: !1,
				label: "collab",
				want: !0
			}), a.push({
				t: "paras",
				before: c,
				next: n
			})), a;
		}
		if (e.t === "blocks") {
			let n = e.next.map((e) => this.remap(e)), r, i = 0;
			if (e.before.length) {
				if (r = this.topIndex(e.before[0]), r < 0) {
					let t = e.before.find((e) => this.topIndex(e) >= 0);
					if (!t) return null;
					r = this.topIndex(t);
				}
				for (; r + i < this.st.blocks.length && e.before.some((e) => cr(this.st.blocks[r + i], e));) i++;
			} else if (r = e.prev ? this.topEnd(e.prev) + 1 : 0, e.prev && r === 0) return null;
			let a = this.st.blocks.slice(r, r + i), o = new Map(a.flatMap((e) => e.t === "p" && e.pid !== void 0 ? [[e.pid, e]] : [])), s = new Set(e.before.flatMap((e) => "p" in e ? [e.p] : [])), c = new Set(Array.isArray(e.set) ? e.set : []);
			return n = n.flatMap((e) => e.t === "p" && e.pid !== void 0 && s.has(e.pid) ? o.has(e.pid) ? [c.has(e.pid) ? e : o.get(e.pid)] : [] : [e]), n = $t(this.st.blocks, r, i, n), t.replaceBlocks(r, i, n, null, !1, !0), [{
				t: "blocks",
				before: a,
				next: n,
				prev: r > 0 ? X(this.st.blocks[r - 1]) : null,
				at: r
			}];
		}
		return null;
	}
	revert(e) {
		let t = qn(this.client, e);
		if (t) return t;
		let n = e;
		if (n && this.host) {
			this.capture(), this.touchedModel = !0, this.suppress++;
			try {
				for (let e = n.length - 1; e >= 0; e--) this.undoStep(n[e]);
			} finally {
				this.suppress--;
			}
		}
	}
	undoStep(e) {
		let t = this.ed;
		if (e.t === "paras") {
			if (!e.next.length) {
				let n = (e) => e ? this.locate(e.pid)[e.k] : void 0, r = n(e.prev);
				if (r && t.para(r.pa)) return t.replace([r.pa], [r.p, ...e.before], this.sel(), {
					history: !1,
					label: "collab"
				});
				let i = n(e.after);
				if (i && t.para(i.pa)) return t.replace([i.pa], [...e.before, i.p], this.sel(), {
					history: !1,
					label: "collab"
				});
				let a = e.home && this.homePa(e.home);
				if (a !== void 0) for (let n of [...e.before].reverse()) t.restore(a, n);
				return;
			}
			let n = this.locate(e.next[0].pid)[0];
			if (!n) return;
			let r = e.next.map((e, t) => n.pa.replace(/\d+$/, String(n.index + t)));
			if (r.some((n, r) => t.para(n)?.pid !== e.next[r].pid)) return;
			t.replace(r, e.before, this.sel(), {
				history: !1,
				label: "collab"
			});
			return;
		}
		let n = e.next.length ? X(e.next[0]) : null, r = !n && e.prev ? this.topEnd(e.prev) : -1, i = n ? this.topIndex(n) : r >= 0 ? r + 1 : e.at;
		if (i < 0) return;
		let a = new Map(this.st.blocks.slice(i, i + e.next.length).flatMap((e) => e.t === "p" && e.pid !== void 0 ? [[e.pid, e]] : [])), o = e.before.map((n) => {
			let r = n.t === "p" && n.pid !== void 0 ? a.get(n.pid) : void 0;
			if (!r) return n;
			let i = e.next.find((e) => e.t === "p" && e.pid === r.pid);
			return i && i !== n && t.sameNow(i, r) ? n : r;
		});
		t.replaceBlocks(i, e.next.length, o, null, !1);
	}
	toD(e) {
		let t = this.ed.para(e.pa);
		if (!t || t.pid === void 0) return null;
		let n = this.locate(t.pid);
		return {
			pid: t.pid,
			k: Math.max(0, n.findIndex((t) => t.pa === e.pa)),
			o: e.o
		};
	}
	fromD(e) {
		let t = this.locate(e.pid), n = t[Math.min(e.k, t.length - 1)];
		return n ? {
			pa: n.pa,
			o: Math.min(e.o, O(n.p.runs))
		} : null;
	}
	capture() {
		if (this.snap || !this.host) return;
		let e = this.ed.input.focused && !!this.ed.input.readSel(), t = e ? this.ed.input.sel() : this.ed.input.lastSel, n = t && this.toD(t.a), r = t && this.toD(t.f);
		if (!n || !r) return;
		let i = /* @__PURE__ */ new Map();
		for (let e of [n, r]) {
			let t = this.locate(e.pid)[e.k];
			t && i.set(`${e.pid}:${e.k}`, j(t.p.runs));
		}
		this.snap = {
			a: n,
			f: r,
			text: i,
			focused: e,
			all: !e && this.ed.input.selectingAll
		};
	}
	sel() {
		let e = this.snap, t = {
			pa: "0",
			o: 0
		};
		if (!e) return this.ed.input.lastSel ?? {
			a: t,
			f: t
		};
		let n = (n) => {
			let r = this.locate(n.pid)[n.k] ?? this.locate(n.pid)[0];
			if (!r) return this.ed.input.lastSel?.f ?? t;
			let i = e.text.get(`${n.pid}:${n.k}`), a = j(r.p.runs);
			return {
				pa: r.pa,
				o: i === void 0 ? Math.min(n.o, a.length) : Cr(n.o, i, a)
			};
		};
		return {
			a: n(e.a),
			f: n(e.f)
		};
	}
	settled() {
		let e = this.snap, t = this.touchedModel;
		if (this.touchedModel = !1, !this.host) return;
		if (!e) {
			t && (this.ed.pendingSel = null);
			return;
		}
		let n = this.sel();
		this.snap = null;
		let r = e.all ? this.ed.input.renewSelectAll() : null;
		r ? (this.ed.pendingSel = null, this.ed.onSelection(r)) : (this.ed.pendingSel = e.focused ? n : null, e.focused || (this.ed.input.lastSel = n), this.ed.onSelection(n));
	}
	onSel = () => {
		!this.raf && this.host && (this.raf = requestAnimationFrame(() => {
			this.raf = 0;
			let e = this.host && this.ed.input.readSel();
			if (!e) return;
			let t = this.toD(e.a), n = this.toD(e.f);
			if (!t || !n) return;
			let r = {
				k: "docx",
				a: t,
				f: n
			}, i = JSON.stringify(r);
			i !== this.lastPresence && (this.lastPresence = i, this.onPresence?.(r));
		}));
	};
	rects(e, t) {
		if (!this.host) return {
			caret: null,
			sel: []
		};
		let n = e.querySelector(".de-pages"), r = this.fromD(t.a), i = this.fromD(t.f);
		if (!n || !r || !i) return {
			caret: null,
			sel: []
		};
		let a = Ue(n, i), o = null;
		if (a) {
			let e = document.createRange();
			try {
				e.setStart(a[0], a[1]), e.collapse(!0), o = e.getClientRects()[0] ?? (a[0].nodeType === 1 ? a[0].getBoundingClientRect() : e.getBoundingClientRect());
			} catch {
				o = null;
			}
		}
		let s = [], c = Ue(n, r);
		if (r.pa === i.pa && r.o !== i.o) for (let e of Ve(n, r.pa, Math.min(r.o, i.o), Math.max(r.o, i.o))) for (let t of Array.from(e.getClientRects())) t.width > .5 && s.push(t);
		else if (c && a && r.pa !== i.pa) {
			let e = document.createRange();
			try {
				this.ed.cmp(r.pa, i.pa) < 0 ? (e.setStart(c[0], c[1]), e.setEnd(a[0], a[1])) : (e.setStart(a[0], a[1]), e.setEnd(c[0], c[1]));
				for (let t of Array.from(e.getClientRects())) t.width > .5 && s.push(t);
			} catch {}
		}
		return {
			caret: o,
			sel: s
		};
	}
}, Er = (e) => e !== null;
function Dr(e) {
	let t = Number.isFinite(e.site) ? e.site : 0;
	return {
		...e,
		name: typeof e.name == "string" ? e.name.slice(0, 200) : "",
		color: f(e.color) ?? q[Math.abs(Math.trunc(t)) % q.length]
	};
}
var Or = class {
	transport;
	adapter;
	opts;
	site = 0;
	rev = 0;
	status = "connecting";
	error;
	peers = /* @__PURE__ */ new Map();
	log = [];
	inflight = null;
	buffer = [];
	queue;
	joined = !1;
	online = !1;
	counter = 0;
	listeners = /* @__PURE__ */ new Map();
	presence;
	presenceTimer;
	presenceAt = 0;
	closed = !1;
	key;
	digestTimer;
	hubDigests = !1;
	digested = -1;
	constructor(e, t, n) {
		this.transport = e, this.adapter = t, this.opts = n, this.rev = n.base ?? 0, this.queue = Promise.resolve(t.ready?.()).catch((e) => this.fail(e.message));
		let r = n.resume;
		r && (this.queue = this.queue.then(() => r).then((t) => this.adopt(t) ? e.connect() : void 0)), e.onMessage = (e) => this.enqueue(() => this.onMessage(e)), e.onStatus = (t) => {
			t === "open" ? (this.online = !0, e.send(this.joined ? {
				t: "hello",
				room: n.room,
				user: n.user,
				have: this.rev,
				last: this.last(),
				site: this.site,
				key: this.key,
				rev: 1
			} : {
				t: "hello",
				room: n.room,
				user: n.user,
				base: n.base || void 0,
				init: !0,
				rev: 1
			})) : t === "closed" && (this.online = !1, this.peers.clear(), this.emit("peers", []), this.status !== "error" && this.setStatus(this.joined ? "offline" : "connecting"));
		}, r || e.connect();
	}
	adopt(e) {
		if (this.closed || this.status === "error") return !1;
		let t = !!e.inflight || e.buffer.length > 0;
		return !e.joined && !t && !e.error ? !0 : e.error ? (this.fail(e.error), !1) : e.room !== this.opts.room || e.base !== (this.opts.base ?? 0) ? (this.fail("The document holds the changes of another shared document: reopen it to join this one"), !1) : (this.rev = e.rev, this.site = e.site, this.key = e.key, this.joined = e.joined, this.counter = e.counter, this.log = e.log, this.inflight = e.inflight, this.buffer = e.buffer, !0);
	}
	handoff() {
		let e = (e) => ({
			op: e.op,
			applied: e.applied,
			undo: e.undo,
			...e.done ? { done: () => {} } : {}
		});
		return {
			room: this.opts.room,
			base: this.opts.base ?? 0,
			rev: this.rev,
			site: this.site,
			key: this.key,
			joined: this.joined,
			counter: this.counter,
			log: [...this.log],
			inflight: this.inflight && {
				...this.inflight,
				items: this.inflight.items.map(e)
			},
			buffer: this.buffer.map(e),
			...this.status === "error" ? { error: this.error ?? "Collaboration stopped" } : {}
		};
	}
	get pending() {
		return (this.inflight?.items.length ?? 0) + this.buffer.length;
	}
	nextId() {
		return `${this.site}.${++this.counter}.${Math.random().toString(36).slice(2, 6)}`;
	}
	submit(e) {
		return new Promise((t, n) => this.enqueue(async () => {
			if (this.status === "error") return n(Error(this.error ?? "Collaboration stopped"));
			if (this.closed) return n(/* @__PURE__ */ Error("Collaboration closed"));
			if (this.adapter.pessimistic?.(e)) this.buffer.push({
				op: e,
				applied: !1,
				done: t,
				fail: n
			});
			else {
				let r;
				try {
					r = await this.adapter.apply(e, "local");
				} catch (e) {
					return n(e);
				}
				this.buffer.push({
					op: e,
					applied: !0,
					undo: r.undo
				}), t(r.result);
			}
			this.flush();
		}));
	}
	push(e, t) {
		this.buffer.push({
			op: e,
			applied: !0,
			undo: t
		}), this.enqueue(async () => this.flush());
	}
	setPresence(e) {
		if (this.presence = e, this.presenceTimer) return;
		let t = Math.max(0, 80 - (Date.now() - this.presenceAt));
		this.presenceTimer = setTimeout(() => {
			this.presenceTimer = void 0, this.presenceAt = Date.now(), this.online && this.joined && this.transport.send({
				t: "presence",
				data: this.presence
			});
		}, t);
	}
	on(e, t) {
		let n = this.listeners.get(e);
		return n || this.listeners.set(e, n = /* @__PURE__ */ new Set()), n.add(t), () => n.delete(t);
	}
	context(e = this.opts.logWindow ?? 5e3) {
		return e > 0 ? this.log.slice(-e) : [];
	}
	idle() {
		return this.queue;
	}
	close() {
		this.closed = !0, clearTimeout(this.presenceTimer), clearTimeout(this.digestTimer), this.transport.close(), this.abandon("Collaboration closed"), this.listeners.clear();
	}
	last() {
		let e = this.log[this.log.length - 1];
		return e && e.seq === this.rev ? e.id : void 0;
	}
	scheduleDigest() {
		this.adapter.digest && this.hubDigests && !this.closed && (clearTimeout(this.digestTimer), this.digestTimer = setTimeout(() => this.enqueue(() => this.reportDigest()), this.opts.digestDelay ?? 1500));
	}
	async reportDigest() {
		if (this.closed || this.status !== "live" || !this.online || this.pending > 0 || this.rev === this.digested) return;
		let e = this.rev, t;
		try {
			t = await this.adapter.digest();
		} catch (e) {
			console.error("[office-engine collab] digest failed", e);
			return;
		}
		!t || this.closed || this.rev !== e || this.pending > 0 || (this.digested = e, this.transport.send({
			t: "digest",
			seq: e,
			d: t
		}));
	}
	emit(e, t) {
		for (let n of this.listeners.get(e) ?? []) n(t);
	}
	statusNow() {
		return this.status;
	}
	setStatus(e) {
		this.status !== e && (this.status = e, this.emit("status", e));
	}
	fail(e) {
		let t = this.pending;
		this.error = t ? `${e}. ${t === 1 ? "One change" : `${t} changes`} of yours ${t === 1 ? "is" : "are"} not in the shared copy: save this copy first to keep ${t === 1 ? "it" : "them"}` : e, this.setStatus("error"), this.abandon(e), this.emit("error", Error(this.error));
	}
	abandon(e) {
		for (let t of [...this.inflight?.items ?? [], ...this.buffer]) {
			let n = t.fail;
			n && (t.done = () => {}, t.fail = void 0, n(Error(e)));
		}
	}
	enqueue(e) {
		this.queue = this.queue.then(e).catch((e) => {
			console.error("[office-engine collab]", e), this.emit("error", e);
		});
	}
	async onMessage(e) {
		if (!(this.closed || this.status === "error")) switch (e.t) {
			case "welcome": {
				if (e.reset) return this.fail("The shared document history was reset; reopen the document");
				let t = !this.joined;
				if (this.site = e.site, this.key = e.key, this.hubDigests = e.digest === !0, this.joined = !0, t && (this.log = e.ctx ?? [], this.setStatus("syncing"), Array.isArray(e.init) && !await this.init(e.init, e.origin))) return;
				this.peers.clear();
				for (let t of e.peers) this.peers.set(t.site, Dr(t));
				this.emit("peers", [...this.peers.values()]);
				for (let t of e.log) if (await this.onBatch(t), this.statusNow() === "error") return;
				this.inflight && (this.inflight.base = this.rev, this.transport.send({
					t: "ops",
					id: this.inflight.id,
					base: this.rev,
					ops: this.inflight.items.map((e) => e.op).filter(Er)
				})), this.flush(), this.presence !== void 0 && this.transport.send({
					t: "presence",
					data: this.presence
				}), this.setStatus("live"), this.scheduleDigest();
				return;
			}
			case "batch": return this.onBatch(e.b);
			case "presence": {
				let t = this.peers.get(e.site);
				t && (this.peers.set(e.site, {
					...t,
					presence: e.data
				}), this.emit("peers", [...this.peers.values()]));
				return;
			}
			case "join":
				this.peers.set(e.peer.site, Dr(e.peer)), this.emit("peers", [...this.peers.values()]);
				return;
			case "leave":
				this.peers.delete(e.site), this.emit("peers", [...this.peers.values()]);
				return;
			case "error": return this.fail(e.message);
			case "diverged": return this.emit("diverged", e.seq), this.fail("This copy of the shared document went out of step with the others; reopen the document");
		}
	}
	async init(e, t) {
		if (t !== void 0) {
			let e;
			try {
				e = await this.adapter.digest?.();
			} catch (e) {
				console.error("[office-engine collab] digest failed", e);
			}
			if (e !== void 0 && e !== t) return this.fail("The file opened is not the one this shared document starts from: open the room's base file"), !1;
		}
		return await this.remote(e), this.adapter.settled?.(), this.emit("change", void 0), this.statusNow() !== "error";
	}
	async onBatch(e) {
		if (e.seq <= this.rev) return;
		if (e.seq !== this.rev + 1) return this.fail(`Missed operations (${this.rev + 1}…${e.seq - 1})`);
		if (this.inflight && e.id === this.inflight.id) await this.ack(e);
		else {
			let t = this.canonical(e);
			if (t === null) return;
			await this.remote(t), this.log.push({
				seq: e.seq,
				site: e.site,
				ops: t,
				id: e.id
			});
		}
		this.rev = e.seq;
		let t = this.opts.logWindow ?? 5e3;
		this.log.length > t && this.log.splice(0, this.log.length - t), this.flush(), this.adapter.settled?.(), this.emit("change", void 0), this.scheduleDigest();
	}
	canonical(e) {
		let t = (Array.isArray(e.ops) ? e.ops : []).map((e) => e);
		if (e.base < e.seq - 1 && (this.log[0]?.seq ?? Infinity) > e.base + 1 && this.rev > e.base) return this.fail("Operation is too old to merge; reopen the document"), null;
		for (let n of this.log) n.seq <= e.base || n.site === e.site || (t = this.over(t, n.ops));
		return t.filter(Er);
	}
	over(e, t) {
		let n = e;
		for (let e of t) {
			let t = e;
			n = n.map((e) => {
				if (e === null || t === null) return e;
				let n = this.adapter.transform(e, t);
				return t = this.adapter.transform(t, e), n;
			});
		}
		return n;
	}
	async revertAll(e) {
		for (let t = e.length - 1; t >= 0; t--) {
			let n = e[t];
			if (n.applied) {
				try {
					await this.adapter.revert(n.undo);
				} catch (e) {
					console.error("[office-engine collab] revert failed", e);
				}
				n.applied = !1, n.undo = void 0;
			}
		}
	}
	async replay(e, t, n) {
		if (e.op) try {
			let r = await this.adapter.apply(e.op, t);
			if (e.undo = r.undo, e.applied = !0, e.done) {
				let t = e.done;
				e.done = void 0, n ? n.push(() => t(r.result)) : t(r.result);
			}
		} catch (e) {
			console.error("[office-engine collab] replay failed", e);
		}
	}
	async prepare(e) {
		try {
			await this.adapter.prepare?.(e);
		} catch (e) {
			console.error("[office-engine collab] prepare failed", e);
		}
	}
	async remote(e) {
		await this.prepare(e);
		let t = [...this.inflight?.items ?? [], ...this.buffer];
		if (!t.length) {
			for (let t of e) await this.applyRemote(t);
			return;
		}
		let n = this.over(t.map((e) => e.op), e), r = t.filter((e) => e.applied && e.op).map((e) => e.op), i = n.some((e, n) => e !== t[n].op) || r.length > 0 && (this.adapter.conflicts?.(r, e) ?? !0);
		i && await this.revertAll(t);
		for (let t of e) await this.applyRemote(t);
		if (t.forEach((e, t) => e.op = n[t]), i) for (let e of t) !e.op || this.adapter.pessimistic?.(e.op) && !e.applied && e.done || await this.replay(e, "replay");
	}
	async applyRemote(e) {
		try {
			await this.adapter.apply(e, "remote");
		} catch (t) {
			console.error("[office-engine collab] remote op failed", t, e), this.emit("error", t);
		}
	}
	async ack(e) {
		let t = this.inflight.items;
		this.inflight = null;
		let n = t.findIndex((e) => e.op && !e.applied), r = [];
		if (n >= 0) {
			let e = t.slice(n).filter((e) => e.op && !e.applied).map((e) => e.op);
			await this.prepare(e);
			let i = [...t.slice(n), ...this.buffer];
			await this.revertAll(i);
			for (let n of i) {
				let i = !t.includes(n);
				if (i) for (let t of e) n.op &&= this.adapter.transform(n.op, t);
				i && n.op && this.adapter.pessimistic?.(n.op) && n.done || await this.replay(n, n.done ? "local" : "replay", r);
			}
		}
		let i = t.filter((e) => e.undo !== void 0 && e.undo !== null).map((e) => e.undo);
		if (i.length) try {
			await this.adapter.sequenced?.(i);
		} catch (e) {
			console.error("[office-engine collab] sequenced failed", e);
		}
		for (let e of r) e();
		for (let e of t) e.done && e.done(null);
		this.log.push({
			seq: e.seq,
			site: e.site,
			ops: t.map((e) => e.op).filter(Er),
			id: e.id
		});
	}
	flush() {
		if (this.inflight || !this.buffer.length || !this.online || !this.joined || this.status === "error") return;
		let e = this.buffer.findIndex((e) => e.op !== null && !e.applied && this.adapter.pessimistic?.(e.op) === !0), t = e >= 0 ? this.buffer.slice(0, e + 1) : this.buffer;
		this.buffer = e >= 0 ? this.buffer.slice(e + 1) : [];
		let n = `${this.site}-${Date.now().toString(36)}-${++this.counter}`;
		this.inflight = {
			id: n,
			base: this.rev,
			items: t
		}, this.transport.send({
			t: "ops",
			id: n,
			base: this.rev,
			ops: t.map((e) => e.op).filter(Er)
		});
	}
}, kr = "$b64";
function Ar(e) {
	let t = "";
	for (let n = 0; n < e.length; n += 32768) t += String.fromCharCode(...e.subarray(n, n + 32768));
	return btoa(t);
}
function jr(e) {
	let t = atob(e), n = new Uint8Array(t.length);
	for (let e = 0; e < t.length; e++) n[e] = t.charCodeAt(e);
	return n;
}
function Z(e) {
	return JSON.stringify(e, (e, t) => t instanceof Uint8Array ? { [kr]: Ar(t) } : t instanceof ArrayBuffer ? { [kr]: Ar(new Uint8Array(t)) } : t);
}
function Q(e) {
	return JSON.parse(e, (e, t) => t && typeof t == "object" && typeof t[kr] == "string" && Object.keys(t).length === 1 ? jr(t[kr]) : t);
}
// src/collab/transport.ts
var Mr = class {
	url;
	protocols;
	onMessage;
	onStatus;
	ws;
	closed = !1;
	retry = 0;
	timer;
	constructor(e, t) {
		this.url = e, this.protocols = t;
	}
	connect() {
		this.closed = !1, this.open();
	}
	open() {
		if (this.closed) return;
		this.onStatus?.("connecting");
		let e = this.ws = new WebSocket(this.url, this.protocols);
		e.onopen = () => {
			this.retry = 0, this.onStatus?.("open");
		}, e.onmessage = (e) => {
			typeof e.data == "string" && this.onMessage?.(Q(e.data));
		}, e.onclose = () => {
			if (this.ws !== e || (this.ws = void 0, this.onStatus?.("closed"), this.closed)) return;
			let t = Math.min(1e4, 300 * 2 ** this.retry++) * (.75 + Math.random() * .5);
			this.timer = setTimeout(() => this.open(), t);
		}, e.onerror = () => e.close();
	}
	send(e) {
		this.ws?.readyState === WebSocket.OPEN && this.ws.send(Z(e));
	}
	close() {
		this.closed = !0, clearTimeout(this.timer);
		let e = this.ws;
		this.ws = void 0, e?.close(), this.onStatus?.("closed");
	}
}, Nr = class {
	hub;
	latency;
	onMessage;
	onStatus;
	conn;
	up = Promise.resolve();
	down = Promise.resolve();
	constructor(e, t = 0) {
		this.hub = e, this.latency = t;
	}
	delay() {
		let e = typeof this.latency == "function" ? this.latency() : this.latency;
		return new Promise((t) => e > 0 ? setTimeout(t, e) : queueMicrotask(t));
	}
	connect() {
		if (this.conn) return;
		this.onStatus?.("connecting");
		let e = this.conn = this.hub.connect((t) => {
			let n = Z(t);
			this.down = this.down.then(() => this.delay()).then(() => {
				this.conn === e && this.onMessage?.(Q(n));
			});
		});
		queueMicrotask(() => this.onStatus?.("open"));
	}
	send(e) {
		let t = this.conn;
		if (!t) return;
		let n = Z(e);
		this.up = this.up.then(() => this.delay()).then(() => {
			this.conn === t && t.receive(Q(n));
		});
	}
	drop() {
		let e = this.conn;
		this.conn = void 0, e?.close(), this.onStatus?.("closed");
	}
	close() {
		this.drop();
	}
}, Pr = /* @__PURE__ */ new Set([
	"comments.set",
	"xlsx.set",
	"xlsx.format",
	"xlsx.sheetOp",
	"xlsx.replace",
	"xlsx.bookOp",
	"xlsx.undo",
	"xlsx.redo",
	"xlsx.import"
]);
function Fr(e, t, n, r, i) {
	let a = e.undo;
	if (e.sheet !== t || a.op.endsWith("Rows") !== (n === "row")) return !0;
	let o = a.at, s = a.n;
	if (e.live) {
		if (i > 0 && r > a.at && r < a.at + a.n) return !1;
		let e = d(a.at, a.at + a.n - 1, r, i);
		if (!e) return !1;
		[o, s] = [e[0], e[1] - e[0] + 1];
	} else o = m(a.at, r, i);
	return o === a.at && s === a.n || (e.undo = {
		...e.undo,
		at: o,
		n: s
	}, e.redo = {
		...e.redo,
		at: o,
		n: s
	}), !0;
}
var Ir = class {
	client;
	submit;
	nextId;
	onPresence;
	undoStack = [];
	redoStack = [];
	idle = /* @__PURE__ */ new WeakSet();
	offLocal;
	constructor(e) {
		this.client = e, this.publishHistory(), this.offLocal = oe(e, (e) => {
			let t = e, n = this.path(t.sheet);
			n && this.onPresence?.({
				k: "xlsx",
				sheet: n,
				range: t.range,
				ar: t.ar,
				ac: t.ac
			});
		});
	}
	dispose() {
		this.offLocal(), ue(this.client);
	}
	publishHistory() {
		ue(this.client, {
			undo: this.undoStack.length,
			redo: this.redoStack.length
		});
	}
	get meta() {
		return this.client.info.xlsx;
	}
	path(e) {
		return this.meta.sheets[e]?.path ?? "";
	}
	id() {
		return this.nextId();
	}
	captures(e) {
		return Pr.has(e);
	}
	intercept(e, t) {
		if (!this.submit) return;
		let n = t;
		switch (e) {
			case "xlsx.import": return Promise.reject(/* @__PURE__ */ Error("xlsx.import is not available in a shared session: add a sheet (xlsx.bookOp) and set its cells (xlsx.set), which the others receive"));
			case "comments.set": return this.submit({
				t: "comment",
				id: this.id(),
				cid: n[0],
				c: n[1]
			});
			case "xlsx.set": {
				let e = v(n[2]?.locale);
				return this.local({
					t: "set",
					id: this.id(),
					sheet: this.path(n[0]),
					cells: n[1],
					...e ? { locale: e } : {},
					...n[2]?.validate ? { validate: !0 } : {}
				});
			}
			case "xlsx.format": return this.local({
				t: "fmt",
				id: this.id(),
				sheet: this.path(n[0]),
				range: n[1],
				patch: n[2]
			});
			case "xlsx.sheetOp": {
				let e = n[1], t = y.has(e.op) ? this.meta.sheets[n[0]]?.name : void 0;
				return this.local({
					t: "sheet",
					id: this.id(),
					sheet: this.path(n[0]),
					op: e,
					...t === void 0 ? {} : { name: t }
				});
			}
			case "xlsx.replace": return this.local({
				t: "replace",
				id: this.id(),
				sheet: this.path(n[0]),
				query: n[1],
				by: n[2],
				opts: n[3],
				at: n[4]
			});
			case "xlsx.bookOp": return this.local({
				t: "book",
				id: this.id(),
				op: this.pbook(n[0])
			});
			case "xlsx.undo": return this.history(this.undoStack, this.redoStack, "prev");
			case "xlsx.redo": return this.history(this.redoStack, this.undoStack, "next");
		}
	}
	pbook(e) {
		switch (e.op) {
			case "add": return {
				op: "add",
				name: e.name,
				after: e.after === void 0 ? void 0 : this.path(e.after)
			};
			case "rename": return {
				op: "rename",
				path: this.path(e.index),
				name: e.name,
				was: this.meta.sheets[e.index]?.name
			};
			case "delete": return {
				op: "delete",
				path: this.path(e.index)
			};
			case "move": return {
				op: "move",
				path: this.path(e.from),
				to: e.to
			};
			case "duplicate": return {
				op: "duplicate",
				path: this.path(e.index)
			};
		}
	}
	local(e) {
		let t;
		if (e.t === "sheet" && (e.op.op === "insertRows" || e.op.op === "insertCols")) {
			let n = {
				op: e.op.op === "insertRows" ? "deleteRows" : "deleteCols",
				at: e.op.at,
				n: e.op.n
			};
			t = {
				kind: "inverse",
				sheet: e.sheet,
				undo: n,
				redo: e.op,
				ids: [e.id],
				live: !1
			};
		} else _(e) || (t = {
			kind: "op",
			id: e.id
		});
		t && this.undoStack.push(t), this.undoStack.length > 200 && this.undoStack.shift();
		let n = this.redoStack, r = this.redoStack = [];
		this.publishHistory();
		let i = () => {
			t && this.undoStack.includes(t) && this.undoStack.splice(this.undoStack.indexOf(t), 1), this.redoStack === r && !r.length && (this.redoStack = n), this.publishHistory();
		};
		return this.submit(e).then((t) => (this.idle.delete(e) && i(), t), (e) => {
			throw i(), e;
		});
	}
	history(e, t, n) {
		let r = e.pop();
		if (!r) return Promise.resolve(null);
		if (t.push(r), this.publishHistory(), r.kind === "op") return this.submit({
			t: "revert",
			id: this.id(),
			target: r.id,
			which: n
		});
		let i = this.id();
		return r.ids.push(i), this.submit({
			t: "sheet",
			id: i,
			sheet: r.sheet,
			op: n === "prev" ? r.undo : r.redo
		});
	}
	transform(e, t) {
		return g(e, t);
	}
	conflicts(e, t) {
		return h(e, t);
	}
	pessimistic(e) {
		return _(e);
	}
	async apply(e, t) {
		if (e.t === "comment") return Kn(this.client, e);
		if (t === "local" && e.t === "set" && e.validate) {
			delete e.validate;
			let t = this.meta.sheets.findIndex((t) => t.path === e.sheet), n = t < 0 ? null : await this.client.direct("xlsx.refused", t, e.cells, e.locale ? { locale: e.locale } : void 0);
			if (n) throw Error(n.title ? `${n.title}: ${n.message}` : n.message);
		}
		let { res: n, rec: r, carried: i } = await this.client.direct("collab.xlsx.apply", e, t);
		t === "local" && r === null && !_(e) && this.idle.add(e), t === "local" && e.t === "fmt" && i?.style && !e.patch.style && (e.patch = {
			...e.patch,
			style: i.style
		}), t === "local" && e.t === "sheet" && e.op.op === "filter" && !e.op.exact && i && "filter" in i && (e.op = {
			op: "filter",
			range: i.filter ?? null,
			exact: !0
		}), t === "local" && e.t === "set" && i?.fmts && (e.cells = e.cells.map((e, t) => i.fmts[t] === void 0 || e.fmt !== void 0 ? e : {
			...e,
			fmt: i.fmts[t]
		})), t === "local" && e.t === "sheet" && e.op.op === "paste" && i?.styles && !e.op.styles && (e.op = {
			...e.op,
			styles: i.styles
		}), t === "local" && e.t === "revert" && e.rec === void 0 && (e.rec = i?.rec ?? null), t === "local" && e.t === "sheet" && e.op.op === "sort" && !e.op.order && n?.sorted && (e.op = {
			...e.op,
			order: n.sorted
		}), t === "local" && e.t === "sheet" && e.op.op === "filterBy" && !e.op.hidden && n?.filtered && (e.op = {
			...e.op,
			hidden: n.filtered
		});
		let a = n;
		if (t === "remote" && n && e.t === "sheet" && y.has(e.op.op)) {
			let t = e.op;
			a = {
				...n,
				moved: {
					axis: t.op.endsWith("Rows") ? "row" : "col",
					at: t.at,
					n: t.op.startsWith("insert") ? t.n : -t.n
				}
			};
		} else t !== "remote" && n?.sorted && (a = {
			...n,
			sorted: void 0
		});
		if (_(e)) {
			let n = e.t === "sheet" ? e.op : void 0, [r, i, a] = [
				e.t === "sheet" ? e.sheet : "",
				e.id,
				e.t === "book" ? e.op : void 0
			], o = (e) => e.kind === "inverse" ? a ? a.op !== "delete" || a.path !== e.sheet : e.ids.includes(i) ? (e.live = n.op.startsWith("insert"), !0) : !e.live && t !== "remote" || Fr(e, r, n.op.endsWith("Rows") ? "row" : "col", n.at, n.op.startsWith("insert") ? n.n : -n.n) : !1;
			this.undoStack = this.undoStack.filter(o), this.redoStack = this.redoStack.filter(o), this.publishHistory();
		}
		return t !== "local" && a && this.client.notify("collab:xlsx", a), {
			result: n,
			undo: r
		};
	}
	async digest() {
		return await this.client.direct("collab.digest") ?? void 0;
	}
	async sequenced(e) {
		let t = e.filter((e) => typeof e == "number");
		t.length && await this.client.direct("collab.xlsx.sequenced", t);
	}
	async revert(e) {
		let t = qn(this.client, e);
		if (t) return t;
		if (typeof e != "number") return;
		let n = await this.client.direct("collab.xlsx.revert", e);
		n && this.client.notify("collab:xlsx", n);
	}
}, Lr = 2147483647;
function Rr() {
	let e = /* @__PURE__ */ new Uint32Array(1);
	do
		crypto.getRandomValues(e);
	while ((e[0] & Lr) === 0);
	return e[0] & Lr;
}
function zr(e, t) {
	return t.t === "slides" && t.op.op === "delete" && ("slide" in e && e.slide === t.op.path || e.t === "comment" && e.c?.at && "slide" in e.c.at && e.c.at.slide === t.op.path) ? null : e;
}
function Br(e, t) {
	if (t.some((e) => e.t === "slides" || e.t === "revert") || e.some((e) => e.t === "revert")) return !0;
	let n = new Set(e.flatMap((e) => e.t === "comment" ? [e.cid] : []));
	if (t.some((e) => e.t === "comment" && n.has(e.cid))) return !0;
	let r = new Set(e.flatMap((e) => "slide" in e && e.t !== "image" ? [e.slide] : []));
	return t.some((e) => "slide" in e && e.t !== "image" && r.has(e.slide));
}
// src/collab/pptx.ts
var Vr = /* @__PURE__ */ new Set([
	"pptx.setText",
	"pptx.shapes",
	"pptx.slides",
	"pptx.image",
	"pptx.undo",
	"pptx.history"
]), Hr = class {
	client;
	submit;
	nextId;
	onPresence;
	undoStack = [];
	redoStack = [];
	ridKey = /* @__PURE__ */ new Map();
	offLocal;
	constructor(e) {
		this.client = e, this.offLocal = oe(e, (e) => {
			let t = e, n = this.path(t.slide);
			n && this.onPresence?.({
				k: "pptx",
				slide: n,
				top: t.top
			});
		});
	}
	dispose() {
		this.offLocal();
	}
	get meta() {
		return this.client.info.pptx;
	}
	path(e) {
		return this.meta.slides[e]?.path ?? "";
	}
	id() {
		return this.nextId();
	}
	captures(e) {
		return e === "comments.set" || Vr.has(e);
	}
	intercept(e, t) {
		if (!this.submit) return;
		let n = t;
		switch (e) {
			case "comments.set": return this.submit({
				t: "comment",
				id: this.id(),
				cid: n[0],
				c: n[1]
			});
			case "pptx.setText": return this.local({
				t: "text",
				id: this.id(),
				slide: this.path(n[0]),
				sid: n[1],
				paras: n[2],
				cell: n[3]
			}).then((e) => e.model);
			case "pptx.shapes": {
				let e = this.path(n[0]), t = n[1].map((t) => {
					let n = t.op === "insert" && t.rid ? this.ridKey.get(`${e}\n${t.rid}`) : void 0, r = t.op === "insert" && n ? {
						...t,
						rid: void 0,
						key: n.key,
						...n.media ? { media: n.media } : {}
					} : t;
					return r.op === "insert" || r.op === "duplicate" ? {
						...r,
						id: Rr()
					} : r;
				});
				return this.local({
					t: "shapes",
					id: this.id(),
					slide: e,
					ops: t
				}).then((e) => e.model);
			}
			case "pptx.image": {
				let e = `${this.id()}`, t = new Uint8Array(n[1].slice(0)), r = this.path(n[0]);
				return this.submit({
					t: "image",
					id: e,
					key: e,
					slide: r,
					bytes: t,
					ext: n[2]
				}).then((t) => {
					let { rid: n, media: i } = t;
					return n && this.ridKey.set(`${r}\n${n}`, {
						key: e,
						media: i
					}), n;
				});
			}
			case "pptx.slides": return this.submit({
				t: "slides",
				id: this.id(),
				op: this.pslide(n[0])
			}).then((e) => e?.meta ?? this.meta);
			case "pptx.undo": return this.history(n[0] ? this.redoStack : this.undoStack, n[0] ? this.undoStack : this.redoStack, n[0] ? "next" : "prev");
			case "pptx.history": return Promise.resolve({
				undo: this.undoStack.length,
				redo: this.redoStack.length
			});
		}
	}
	pslide(e) {
		switch (e.op) {
			case "add": return {
				op: "add",
				after: e.after >= 0 && this.path(e.after) || null,
				layout: e.layout
			};
			case "duplicate": return {
				op: "duplicate",
				path: this.path(e.index)
			};
			case "delete": return {
				op: "delete",
				path: this.path(e.index)
			};
			case "move": return {
				op: "move",
				path: this.path(e.from),
				to: e.to
			};
			case "hide": return {
				op: "hide",
				path: this.path(e.index),
				hidden: e.hidden
			};
		}
	}
	local(e) {
		return this.undoStack.push(e.id), this.undoStack.length > 200 && this.undoStack.shift(), this.redoStack = [], this.submit(e);
	}
	async history(e, t, n) {
		let r = e.pop();
		if (!r) return null;
		t.push(r);
		let i = await this.submit({
			t: "revert",
			id: this.id(),
			target: r,
			which: n
		});
		return i.model && i.slide !== void 0 ? {
			index: i.slide,
			model: i.model
		} : null;
	}
	transform(e, t) {
		return zr(e, t);
	}
	conflicts(e, t) {
		return Br(e, t);
	}
	pessimistic(e) {
		return e.t === "slides";
	}
	async prepare(e) {
		if (!e.some((e) => e.t === "slides")) return;
		let t = T(this.client, "pptx");
		t?.flushText ? await t.flushText() : t?.endEditing();
	}
	async apply(e, t) {
		if (e.t === "comment") {
			let t = e.c;
			return t?.at && "slide" in t.at && !this.meta.slides.some((e) => e.path === t.at.slide) || t?.parent && !(await this.client.direct("comments.list")).some((e) => e.id === t.parent) ? {} : Kn(this.client, e);
		}
		let { res: n, rec: r, carried: i } = await this.client.direct("collab.pptx.apply", e);
		return t === "local" && e.t === "text" && !e.xml && (e.xml = i?.xml ?? [], delete e.paras), t === "local" && e.t === "revert" && e.rec === void 0 && (e.rec = i?.rec ?? null), e.t === "slides" && (this.undoStack = [], this.redoStack = [], n.meta && Object.assign(this.meta, n.meta)), t !== "local" && this.client.notify("collab:pptx", n), {
			result: n,
			undo: r
		};
	}
	async digest() {
		return await this.client.direct("collab.digest") ?? void 0;
	}
	async revert(e) {
		let t = qn(this.client, e);
		if (t) return t;
		typeof e == "number" && this.client.notify("collab:pptx", await this.client.direct("collab.pptx.revert", e));
	}
}, Ur = "This shared document needs a newer version of the editor", Wr = "This shared document is now edited with a newer version of the editor: load the page again to go on", Gr = "The server of this shared document runs an older version than this editor", Kr = class {
	opts;
	rooms = /* @__PURE__ */ new Map();
	loading = /* @__PURE__ */ new Map();
	constructor(e = {}) {
		this.opts = e;
	}
	room(e) {
		let t = this.rooms.get(e);
		if (t) return Promise.resolve(t);
		let n = this.loading.get(e);
		return n || (n = Promise.resolve(this.opts.loadLog?.(e)).then((t) => {
			if (this.loading.get(e) !== n) return this.room(e);
			let r = this.rooms.get(e) ?? qr(e, t);
			return this.rooms.set(e, r), r;
		}), n.finally(() => this.loading.get(e) === n && this.loading.delete(e)).catch(() => {}), this.loading.set(e, n)), n;
	}
	reset(e, t = "Room was reset") {
		let n = this.rooms.get(e);
		if (n) for (let e of n.peers.values()) e.send({
			t: "error",
			message: t
		});
		this.rooms.delete(e), this.loading.delete(e);
	}
	publish(e) {
		for (; e.unstored.length && e.unstored[0].stored;) {
			let { b: t } = e.unstored.shift();
			e.published = t.seq;
			for (let n of e.peers.values()) n.send({
				t: "batch",
				b: t
			});
		}
	}
	store(e, t) {
		let n = {
			b: t,
			stored: !1
		};
		e.unstored.push(n);
		let r;
		try {
			r = this.opts.onBatch?.(e.id, t);
		} catch (e) {
			r = Promise.reject(e);
		}
		if (!r || typeof r.then != "function") return n.stored = !0, this.publish(e);
		r.then(() => {
			n.stored = !0, this.publish(e);
		}, (t) => {
			this.rooms.get(e.id) === e && this.reset(e.id, `The room's changes cannot be stored (${t?.message ?? t}); reopen the document`);
		});
	}
	compare(e, t, n, r) {
		let i = e.digests.get(n);
		if (!i) for (e.digests.set(n, i = {
			groups: /* @__PURE__ */ new Map(),
			told: /* @__PURE__ */ new Set()
		}); e.digests.size > 64;) e.digests.delete(e.digests.keys().next().value);
		for (let [e, n] of i.groups) n.delete(t) && !n.size && i.groups.delete(e);
		let a = i.groups.get(r);
		if (a || i.groups.set(r, a = /* @__PURE__ */ new Set()), a.add(t), i.agreed !== void 0) return this.settle(e, n, i, i.agreed);
		if (i.asked) return;
		let o = e.peers.size;
		for (let [t, r] of i.groups) if (r.size * 2 > o) return i.groups.size > 1 ? this.settle(e, n, i, t) : void 0;
		let s = 0;
		for (let t of i.groups.values()) for (let n of t) e.peers.has(n) && s++;
		if (i.groups.size < 2 || s < o) return;
		i.asked = !0;
		let c = this.opts.arbiter;
		if (!c) return this.settle(e, n, i, null);
		(async () => {
			let t;
			try {
				t = await c(e.id, n);
			} catch (t) {
				console.error(`[office-engine collab] the arbiter of room ${e.id} failed at ${n}`, t);
			}
			this.rooms.get(e.id) === e && e.digests.get(n) === i && this.settle(e, n, i, t ?? null);
		})();
	}
	settle(e, t, n, r) {
		r !== null && (n.agreed = r);
		for (let [i, a] of n.groups) if (i !== r) for (let r of a) n.told.has(r) || (n.told.add(r), e.peers.get(r)?.send({
			t: "diverged",
			seq: t
		}));
	}
	unload(e) {
		return !this.rooms.get(e)?.peers.size && (this.rooms.delete(e), !0);
	}
	snapshot(e, t) {
		let n = this.rooms.get(e);
		if (!n || t.seq > n.published || t.seq < n.start) return !1;
		n.snaps.set(t.seq, t), n.rev = Math.max(n.rev, t.rev ?? 0);
		let r = [...n.snaps.keys()].sort((e, t) => e - t), i = r[r.length - 1];
		n.floor = Math.max(n.floor, Jr(n.snaps.get(i)));
		for (let e of r.splice(0, Math.max(0, r.length - (this.opts.keep ?? 3)))) n.snaps.delete(e);
		let a = Math.min(r[0], r[r.length - 1] - (this.opts.retain ?? 1e3));
		if (a > n.start) {
			let e = 0;
			for (; e < n.log.length && n.log[e].seq <= a;) n.ids.delete(n.log[e++].id);
			n.log.splice(0, e), n.start = a;
		}
		return !0;
	}
	connect(e, t = {}) {
		let n, r = 0, i = 0, a = !1, o = null, s = (e, t) => {
			if (n) for (let [r, i] of n.peers) r !== t && i.send(e);
		}, c = (t, a) => {
			if (i = a.rev ?? 0, i < t.rev) return e({
				t: "error",
				message: Ur
			});
			if (i > (this.opts.maxRev ?? 1)) return e({
				t: "error",
				message: Gr
			});
			let o, c, l;
			if (a.have !== void 0) o = a.have, l = o > t.published || o < t.start || !Yr(t, o, a.last);
			else if (o = a.base ?? 0, c = o === 0 ? void 0 : t.snaps.get(o), l = o > t.published || o < t.start || o > 0 && !c, !l && c?.init && !a.init) return e({
				t: "error",
				message: Ur
			});
			n = t;
			let u = a.site !== void 0 && a.key !== void 0 && t.keys.get(a.site) === a.key && !t.peers.has(a.site);
			r = u ? a.site : t.nextSite++, u || t.keys.set(r, Xr());
			let d = new Set([...t.peers.values()].map((e) => e.info.color)), p = f(a.user.color) || q.find((e) => !d.has(e)) || q[r % q.length], m = {
				...a.user,
				site: r,
				color: p
			}, h = c && !l ? {
				ctx: c.ctx,
				...c.init ? {
					init: c.init,
					...c.origin === void 0 ? {} : { origin: c.origin }
				} : {}
			} : {};
			if (e({
				t: "welcome",
				site: r,
				key: t.keys.get(r),
				digest: !0,
				seq: t.published,
				from: o,
				reset: l,
				log: l ? [] : t.log.filter((e) => e.seq > o && e.seq <= t.published),
				peers: [...t.peers.values()].map((e) => e.info),
				...h
			}), t.peers.set(r, {
				info: m,
				send: e,
				rev: i,
				outdated: () => {
					e({
						t: "error",
						message: Wr
					}), t.peers.delete(r), s({
						t: "leave",
						site: r
					}), n = void 0;
				}
			}), s({
				t: "join",
				peer: m
			}, r), i > t.rev) {
				t.rev = i;
				for (let e of [...t.peers.values()]) e.rev < i && e.outdated();
				t.digests.clear();
			}
		}, l = (u) => {
			if (a) return;
			let d = Wn(u);
			if (!d) return e({
				t: "error",
				message: "Malformed message"
			});
			if (o) return void o.push(d);
			if (d.t === "hello") {
				if (n) return;
				o = [], this.room(d.room).then((e) => {
					let t = o;
					o = null, a || (c(e, d), t.forEach(l));
				}, (t) => {
					o = null, e({
						t: "error",
						message: `Room failed to load: ${t.message}`
					});
				});
			} else {
				if (!n) return e({
					t: "error",
					message: "Not joined"
				});
				if (d.t === "ops") {
					if (n.ids.has(d.id)) return;
					if (this.rooms.get(n.id) !== n) return e({
						t: "error",
						message: "Room was reset"
					});
					if (t.readOnly) return e({
						t: "error",
						message: "This connection cannot edit the document"
					});
					if (d.base < n.start || d.base < n.floor || n.seq - d.base > (this.opts.maxBehind ?? 4e3)) return e({
						t: "error",
						message: "Operation is too old to merge; reopen the document"
					});
					let a = n.peers.get(r), o = {
						seq: ++n.seq,
						site: r,
						base: Math.min(d.base, n.seq - 1),
						id: d.id,
						ops: d.ops,
						time: Date.now(),
						user: a?.info.id ?? a?.info.name,
						...i ? { rev: i } : {}
					};
					n.log.push(o), n.ids.add(o.id), this.store(n, o);
				} else if (d.t === "digest") d.seq <= n.published && d.seq >= n.start && this.compare(n, r, d.seq, d.d);
				else if (d.t === "presence") {
					let e = n.peers.get(r);
					e && (e.info.presence = d.data), s({
						t: "presence",
						site: r,
						data: d.data
					}, r);
				}
			}
		};
		return {
			receive: l,
			close: () => {
				a = !0, n && n.peers.has(r) && (n.peers.delete(r), s({
					t: "leave",
					site: r
				}), n.peers.size || this.opts.onIdle?.(n.id));
			}
		};
	}
};
function qr(e, t) {
	let n = Array.isArray(t) ? { log: t } : t ?? { log: [] }, r = n.snapshot, i = [...n.log].sort((e, t) => e.seq - t.seq);
	for (let e = i.length - 1; e > 0; e--) if (i[e - 1].seq !== i[e].seq - 1) {
		i = i.slice(e);
		break;
	}
	let a = i.length ? i[i.length - 1].seq : 0, o = i.length ? i[0].seq - 1 : 0;
	r && (r.seq > a || r.seq < o) && (a = o = r.seq, i = []);
	let s = r?.rev ?? 0;
	for (let e of n.log) s = Math.max(s, e.rev ?? 0);
	let c = Math.max(1, r?.sites ?? 1);
	for (let e of i) c = Math.max(c, e.site + 1);
	for (let e of r?.ctx ?? []) c = Math.max(c, e.site + 1);
	return {
		id: e,
		seq: a,
		log: i,
		start: o,
		nextSite: c,
		rev: s,
		published: a,
		unstored: [],
		ids: new Set(i.map((e) => e.id)),
		peers: /* @__PURE__ */ new Map(),
		keys: /* @__PURE__ */ new Map(),
		snaps: new Map(r ? [[r.seq, r]] : []),
		floor: r ? Jr(r) : 0,
		digests: /* @__PURE__ */ new Map()
	};
}
function Jr({ seq: e, ctx: t }) {
	return e ? t.length && t[t.length - 1].seq === e ? t[0].seq - 1 : e : 0;
}
function Yr(e, t, n) {
	if (n === void 0 || t === 0) return !0;
	if (t > e.start) {
		let r = e.log[t - e.start - 1];
		return r?.seq === t && r.id === n;
	}
	let r = e.snaps.get(t)?.ctx.at(-1);
	return !r || r.seq !== t || r.id === void 0 || r.id === n;
}
function Xr() {
	let e = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(12));
	return Array.from(e, (e) => e.toString(16).padStart(2, "0")).join("");
}
// src/collab/docx-host.ts
async function Zr(e) {
	let t = T(e, "docx");
	if (t) return t;
	let n = {
		blocks: [],
		heights: /* @__PURE__ */ new WeakMap(),
		dirty: /* @__PURE__ */ new Set(),
		frontier: 0
	}, r = e.on("docx:blocks", (e) => n.blocks.push(...e)), i = () => {}, a = new Promise((t) => i = e.on("docx:done", () => t()));
	e.call("docx.start"), await a, r(), i();
	let o = {
		editor: new Ln(e, n, () => {}),
		st: n
	};
	return w(e, "docx", o), o;
}
async function Qr(e) {
	for (; e.editor.busy;) await new Promise((e) => setTimeout(e, 5));
}
// src/collab/docx-snapshot.ts
var $r = (e) => e.t === "p" ? e.pid === void 0 ? null : { p: e.pid } : e.t === "tbl" ? {
	tid: e.tid,
	item: e.item
} : null;
function ei(e, t, n) {
	let r = [];
	for (let e of n) e && (e.t === "call" || e.t === "image" || e.t === "link" || e.t === "comment") && r.push(e);
	let i = new Set(e), a = /* @__PURE__ */ new Set(), o = -1, s = new Map(e.map((e, t) => [e, t]));
	for (let e of t) {
		let t = s.get(e);
		!i.has(e) || t === void 0 || t <= o || (a.add(e), o = t);
	}
	let c = (e) => e.t === "p" ? e.pid : void 0, l = /* @__PURE__ */ new Set();
	for (let n of [e, t]) for (let e of n) {
		let t = c(e);
		t !== void 0 && !a.has(e) && l.add(t);
	}
	for (let e of [...a]) {
		let t = c(e);
		t !== void 0 && l.has(t) && a.delete(e);
	}
	let u = 0, d = 0, f = null, p = (n, i) => {
		let a = e.slice(u, n), o = t.slice(d, i);
		if (!a.length && !o.length) return;
		let s = new Set(a.flatMap((e) => e.t === "p" && e.pid !== void 0 ? [e.pid] : [])), c = [...new Set(o.flatMap((e) => e.t === "p" && e.pid !== void 0 && s.has(e.pid) ? [e.pid] : []))];
		r.push({
			t: "blocks",
			before: a.map($r).filter((e) => !!e),
			prev: f,
			next: o.map((e) => structuredClone(e)),
			...c.length ? { set: c } : {}
		});
	};
	for (let n of t) {
		if (!a.has(n)) continue;
		let r = e.indexOf(n, u), i = t.indexOf(n, d);
		p(r, i), f = $r(n), u = r + 1, d = i + 1;
	}
	return p(e.length, t.length), r;
}
// src/collab/compact.ts
var ti = class {
	welcome;
	onMessage;
	onStatus;
	constructor(e) {
		this.welcome = e;
	}
	connect() {
		queueMicrotask(() => this.onStatus?.("open"));
	}
	send(e) {
		e.t === "hello" && queueMicrotask(() => this.onMessage?.(this.welcome));
	}
	close() {}
};
async function ni(e, t) {
	let n = e.kind === "docx" ? await Zr(e) : void 0, r = t.from ?? {
		seq: 0,
		ctx: []
	};
	if (e.kind === "docx" && r.seq > 0 && !r.init) throw Error("compact: a DOCX history is applied to the uploaded file, with the `init` of the snapshot it starts from");
	let i = t.batches.filter((e) => e.seq > r.seq).sort((e, t) => e.seq - t.seq);
	i.forEach((e, t) => {
		if (e.seq !== r.seq + t + 1) throw Error(`compact: batch ${r.seq + t + 1} is missing`);
	});
	let a = r.seq + i.length, o = r.rev ?? 0;
	for (let e of i) (e.rev ?? 0) > o && (o = e.rev);
	if (o > 1) throw Error(`compact: the room is edited with a newer version of the editor (revision ${o}) than this one (1)`);
	let s = n?.st.blocks.slice(), c = r.origin;
	n && c === void 0 && (await Qr(n), c = await e.direct("collab.digest") ?? void 0);
	let l = r.init ? {
		init: r.init,
		...r.origin === void 0 ? {} : { origin: r.origin }
	} : {}, u = di(e, {
		transport: new ti({
			t: "welcome",
			site: 0,
			seq: a,
			from: r.seq,
			log: i,
			peers: [],
			ctx: r.ctx,
			...l
		}),
		room: "",
		user: { name: "compact" },
		base: r.seq
	});
	try {
		if (await new Promise((e, t) => {
			let n = () => {
				u.status === "live" ? e() : u.status === "error" && t(Error(u.session.error ?? "compact failed"));
			};
			u.on("status", n), n();
		}), await u.session.idle(), n && await Qr(n), u.session.rev !== a) throw Error(`compact: stopped at ${u.session.rev} of ${a}`);
		let l = {
			seq: a,
			ctx: u.session.context(t.window ?? 1e3)
		};
		if (o && (l.rev = o), n) {
			let a = [...r.init ?? [], ...i.flatMap((e) => Array.isArray(e.ops) ? e.ops : [])];
			l.init = ei(s, n.st.blocks, a), c !== void 0 && (l.origin = c), t.fresh && await ri(e, l, t.fresh);
		}
		return l;
	} finally {
		u.close();
	}
}
async function ri(e, t, n) {
	let r = await n();
	try {
		await ni(r, {
			from: {
				seq: t.seq,
				ctx: [],
				init: t.init,
				...t.origin === void 0 ? {} : { origin: t.origin }
			},
			batches: [],
			window: 0
		});
		let [n, i] = await Promise.all([e.direct("collab.digest"), r.direct("collab.digest")]);
		if (n !== i) throw Error(`compact: the snapshot's init gives another document (fingerprint ${i}, the history's ${n})`);
	} finally {
		r.destroy();
	}
}
// src/collab/store.ts
var ii = class {
	data = /* @__PURE__ */ new Map();
	async get(e) {
		return this.data.get(e) ?? null;
	}
	async put(e, t) {
		this.data.set(e, t.slice());
	}
	async list(e) {
		return [...this.data.keys()].filter((t) => t.startsWith(e));
	}
	async delete(e) {
		this.data.delete(e);
	}
}, $ = (e) => String(e).padStart(12, "0"), ai = new TextEncoder(), oi = new TextDecoder(), si = (e) => ai.encode(JSON.stringify(e)), ci = (e) => e ? JSON.parse(oi.decode(e)) : null, li = class {
	blobs;
	opts;
	heads = /* @__PURE__ */ new Map();
	buffers = /* @__PURE__ */ new Map();
	queues = /* @__PURE__ */ new Map();
	constructor(e, t = {}) {
		this.blobs = e, this.opts = t;
	}
	dir(e) {
		return `${this.opts.prefix ?? ""}${encodeURIComponent(e).replace(/\./g, "%2E")}/`;
	}
	epochDir(e, t) {
		return `${this.dir(e)}${t}/`;
	}
	run(e, t) {
		let n = (this.queues.get(e) ?? Promise.resolve()).then(t, t), r = n.catch(() => {});
		return this.queues.set(e, r), r.then(() => this.queues.get(e) === r && this.queues.delete(e)), n;
	}
	async readHead(e) {
		if (this.heads.has(e)) return this.heads.get(e);
		let t = ci(await this.blobs.get(this.dir(e) + "head.json"));
		return this.heads.set(e, t), t;
	}
	create(e, t, n) {
		let r = this.buffers.get(e);
		if (r) {
			clearTimeout(r.timer), this.buffers.delete(e);
			for (let e of r.batches) e.failed(/* @__PURE__ */ Error("The room got a new file"));
		}
		return this.run(e, async () => {
			let r = await this.readHead(e), i = {
				epoch: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
				seq: 0,
				size: t.length,
				time: Date.now(),
				...n
			}, a = this.epochDir(e, i.epoch);
			if (await this.blobs.put(`${a}snap/${$(0)}.bin`, t), await this.blobs.put(`${a}snap/${$(0)}.json`, si({
				seq: 0,
				size: t.length,
				time: i.time
			})), await this.blobs.put(this.dir(e) + "head.json", si(i)), this.heads.set(e, i), r) for (let t of await this.blobs.list(this.epochDir(e, r.epoch))) await this.blobs.delete(t);
			return i;
		});
	}
	head(e) {
		return this.run(e, () => this.readHead(e));
	}
	async file(e, t, n) {
		return n ??= (await this.head(e))?.epoch, n ? this.blobs.get(`${this.epochDir(e, n)}snap/${$(t)}.bin`) : null;
	}
	async snapshot(e, t, n) {
		if (n ??= (await this.head(e))?.epoch, !n) return null;
		let r = `${this.epochDir(e, n)}snap/${$(t)}`, i = ci(await this.blobs.get(r + ".json"));
		if (!i) return null;
		let [a, o] = await Promise.all([this.blobs.get(r + ".ctx"), i.upload ? this.blobs.get(r + ".init") : null]);
		return i.upload && !o ? null : {
			...i,
			ctx: a ? Q(oi.decode(a)) : [],
			...o ? Q(oi.decode(o)) : {}
		};
	}
	async opens(e, t, n) {
		if (n ??= (await this.head(e))?.epoch, !n) return null;
		let r = ci(await this.blobs.get(`${this.epochDir(e, n)}snap/${$(t)}.json`));
		return r ? r.upload ? 0 : t : null;
	}
	async versions(e, t) {
		let n = await this.head(e);
		if (t ??= n?.epoch, !t) return [];
		let r = `${this.epochDir(e, t)}snap/`, i = (await this.blobs.list(r)).filter((e) => e.endsWith(".json")).sort(), a = [];
		for (let e of i) {
			let r = ci(await this.blobs.get(e));
			r && !(t === n?.epoch && r.seq > n.seq) && a.push({
				seq: r.seq,
				size: r.size,
				time: r.time
			});
		}
		return a;
	}
	async batches(e, t, n = Infinity, r) {
		if (r ??= (await this.head(e))?.epoch, !r) return [];
		let i = (await this.blobs.list(`${this.epochDir(e, r)}ops/`)).map((e) => {
			let t = /(\d+)-(\d+)\.jsonl$/.exec(e);
			return t ? {
				k: e,
				first: Number(t[1]),
				last: Number(t[2])
			} : null;
		}).filter((e) => e !== null && e.last > t && e.first <= n).sort((e, t) => e.first - t.first), a = /* @__PURE__ */ new Set(), o = [];
		for (let e of i) {
			let r = oi.decode(await this.blobs.get(e.k) ?? /* @__PURE__ */ new Uint8Array());
			for (let e of r.split("\n")) {
				if (!e) continue;
				let r = Q(e);
				r.seq > t && r.seq <= n && !a.has(r.seq) && (a.add(r.seq), o.push(r));
			}
		}
		return o.sort((e, t) => e.seq - t.seq);
	}
	append(e, t) {
		let n = this.buffers.get(e);
		n || this.buffers.set(e, n = {
			batches: [],
			retry: 0
		});
		let r = n, i = new Promise((e, n) => r.batches.push({
			batch: t,
			stored: e,
			failed: n
		}));
		return n.timer || (n.timer = setTimeout(() => void this.flushRoom(e), this.opts.flushMs ?? 250)), i.catch(() => {}), i;
	}
	async flush(e) {
		let t = e === void 0 ? [...this.buffers.keys()] : [e];
		await Promise.all(t.map((e) => this.flushRoom(e)));
	}
	flushRoom(e) {
		let t = this.buffers.get(e);
		return t && (clearTimeout(t.timer), t.timer = void 0), this.run(e, async () => {
			let t = this.buffers.get(e);
			if (!t?.batches.length) return;
			let n = t.batches;
			t.batches = [];
			let r = await this.readHead(e);
			if (!r) {
				let t = /* @__PURE__ */ Error("The room has no file to store changes with");
				this.opts.onError?.(t, e);
				for (let e of n) e.failed(t);
				return;
			}
			let i = n.map((e) => e.batch), a = `${this.epochDir(e, r.epoch)}ops/${$(i[0].seq)}-${$(i[i.length - 1].seq)}.jsonl`;
			try {
				await this.blobs.put(a, ai.encode(i.map((e) => Z(e)).join("\n") + "\n")), t.retry = 0;
				for (let e of n) e.stored();
			} catch (r) {
				if (this.opts.onError?.(r, e), this.buffers.get(e) !== t) return;
				t.batches.unshift(...n), t.timer ||= setTimeout(() => void this.flushRoom(e), Math.min(3e4, 500 * 2 ** t.retry++));
			}
		});
	}
	load(e) {
		return this.flushRoom(e).then(() => this.run(e, async () => {
			this.heads.delete(e);
			let t = await this.readHead(e);
			if (!t) return;
			let n = await this.snapshot(e, t.seq, t.epoch), r = await this.batches(e, Math.max(0, t.seq - (this.opts.retain ?? 1e3)), Infinity, t.epoch);
			return !n && t.seq > 0 && await this.opens(e, t.seq, t.epoch) === 0 ? { log: r } : {
				log: r,
				snapshot: n ?? {
					seq: t.seq,
					ctx: []
				}
			};
		}));
	}
	save(e, t, n, r) {
		return this.run(e, async () => {
			let i = await this.readHead(e);
			if (!i || i.epoch !== t.epoch || n.seq <= i.seq) return null;
			let a = this.epochDir(e, i.epoch), o = Date.now(), s = `${a}snap/${$(n.seq)}`, c = n.init ? [this.blobs.put(`${s}.init`, ai.encode(Z({
				init: n.init,
				...n.origin === void 0 ? {} : { origin: n.origin }
			})))] : [];
			await Promise.all([
				this.blobs.put(`${s}.bin`, r),
				this.blobs.put(`${s}.ctx`, ai.encode(Z(n.ctx))),
				...c
			]), await this.blobs.put(`${s}.json`, si({
				seq: n.seq,
				size: r.length,
				time: o,
				sites: n.sites,
				...n.init ? { upload: !0 } : {},
				...n.rev ? { rev: n.rev } : {}
			}));
			let l = {
				...i,
				seq: n.seq,
				size: r.length,
				time: o
			};
			return await this.blobs.put(this.dir(e) + "head.json", si(l)), this.heads.set(e, l), this.opts.keep && await this.prune(e, l).catch((t) => this.opts.onError?.(t, e)), l;
		});
	}
	async prune(e, t) {
		let n = `${this.epochDir(e, t.epoch)}snap/`, r = await this.blobs.list(n), i = [...new Set(r.map((e) => Number(/(\d+)\.\w+$/.exec(e)?.[1])).filter((e) => !Number.isNaN(e)))].sort((e, t) => e - t), a = i.slice(0, Math.max(0, i.length - this.opts.keep)), o = new Set(i.slice(a.length)), s = r.some((e) => e.endsWith(".init") && o.has(Number(/(\d+)\.init$/.exec(e)?.[1])));
		for (let e of a) for (let t of [
			"bin",
			"json",
			"ctx",
			"init"
		]) e === 0 && t === "bin" && s || await this.blobs.delete(`${n}${$(e)}.${t}`);
		let c = i[a.length], l = Math.min(c, t.seq - (this.opts.retain ?? 1e3));
		for (let n of await this.blobs.list(`${this.epochDir(e, t.epoch)}ops/`)) Number(/-(\d+)\.jsonl$/.exec(n)?.[1]) <= l && await this.blobs.delete(n);
	}
}, ui = /* @__PURE__ */ new WeakMap();
function di(e, t) {
	let n = typeof t.transport == "string" ? new Mr(t.transport) : t.transport, r = e.kind === "docx" ? new Tr(e) : void 0, i = r ?? (e.kind === "xlsx" ? new Ir(e) : new Hr(e)), a = ui.get(e);
	ui.delete(e);
	let o = new Or(n, i, {
		room: t.room,
		user: t.user,
		base: t.base,
		resume: a,
		digestDelay: t.digestDelay
	});
	i.submit = (e) => o.submit(e), i.push = (e, t) => o.push(e, t), i.nextId = () => o.nextId(), i.onPresence = (e) => o.setPresence(e), e.interceptor = (e, t) => {
		if (i.captures(e)) return o.status === "connecting" || o.status === "syncing" || o.status === "error" ? Promise.reject(Error(o.status === "error" ? o.error ?? "Collaboration stopped" : "Document is still syncing")) : i.intercept(e, t);
	};
	let s = [o.on("peers", (t) => te(e, t)), o.on("status", (e) => {
		e === "live" && i.setSite?.(o.site);
	})];
	return {
		session: o,
		get status() {
			return o.status;
		},
		get peers() {
			return [...o.peers.values()];
		},
		get pending() {
			return o.pending;
		},
		on: (e, t) => o.on(e, t),
		rects: (e, t) => {
			let n = t.presence;
			return r && n?.k === "docx" ? r.rects(e, n) : null;
		},
		close() {
			s.forEach((e) => e()), o.close(), ui.set(e, o.idle().then(() => o.handoff())), e.interceptor &&= void 0, i.dispose?.(), te(e, []);
		}
	};
}
export { He as A, ae as B, Xe as C, z as D, Ge as E, O as F, de as H, P as I, j as L, k as M, we as N, F as O, M as P, le as R, St as S, Ye as T, ie as U, w as V, Ft as _, Kr as a, Ut as b, Q as c, Bn as d, q as f, Vt as g, Ht as h, ni as i, Ke as j, Ve as k, Z as l, H as m, ii as n, Nr as o, Ln as p, li as r, Mr as s, di as t, Or as u, Et as v, Ue as w, Gt as x, Pt as y, re as z };

