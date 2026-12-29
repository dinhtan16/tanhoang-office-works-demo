
// src/core/dict.ts
function e(e) {
	return Object.assign(Object.create(null), e);
}
function t(e, t) {
	return e !== void 0 && t !== void 0 && Object.hasOwn(e, t) ? e[t] : void 0;
}
// src/core/xml.ts
var n = /* @__PURE__ */ new Set(["http://schemas.openxmlformats.org/officeDocument/2006/relationships", "http://purl.oclc.org/ooxml/officeDocument/relationships"]), r = e({
	lt: "<",
	gt: ">",
	amp: "&",
	quot: "\"",
	apos: "'"
});
function i(e) {
	return e.indexOf("&") < 0 ? e : e.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (e, t) => {
		if (t[0] === "#") {
			let n = t[1] === "x" || t[1] === "X" ? parseInt(t.slice(2), 16) : parseInt(t.slice(1), 10);
			return Number.isFinite(n) && n <= 1114111 ? String.fromCodePoint(n) : e;
		}
		return r[t] ?? e;
	});
}
var a = (e) => e === 32 || e === 9 || e === 10 || e === 13;
function o(e) {
	return /[\t\n\r]/.test(e) && (e = e.replace(/\r\n|[\t\n\r]/g, " ")), e.indexOf("&") >= 0 ? i(e) : e;
}
var s = 1024, c = () => /* @__PURE__ */ Error(`XML nested deeper than ${s} elements`), l = 16777216, u = class {
	h;
	raw;
	buf = "";
	depth = 0;
	skipDepth = -1;
	relPrefixes = /* @__PURE__ */ new Set(["r"]);
	until = "";
	cdata = !1;
	tag = null;
	tagLen = 0;
	tagQuote = 0;
	tagQuoted = !1;
	constructor(e, t) {
		this.h = e, this.raw = t;
	}
	write(e) {
		if (e) {
			if (this.tag) {
				if (this.tagEnd(e) < 0) {
					if (this.tag.push(e), this.tagLen += e.length, this.tagLen > l) throw Error("XML tag longer than 16 MB");
					return;
				}
				e = this.tag.join("") + e, this.tag = null;
			} else this.buf && (e = this.buf + e);
			this.buf = "", this.run(e, !1);
		}
	}
	end() {
		let e = this.buf;
		this.buf = "", this.run(e, !0), this.buf = "", this.until = "", this.cdata = !1, this.tag = null;
	}
	tagEnd(e) {
		if (!this.tagQuoted) return e.indexOf(">");
		let t = this.tagQuote;
		for (let n = 0; n < e.length; n++) {
			let r = e.charCodeAt(n);
			if (t !== 0) r === t && (t = 0);
			else if (r === 34 || r === 39) t = r;
			else if (r === 62) return n;
		}
		return this.tagQuote = t, -1;
	}
	holdTag(e, t, n, r) {
		if (this.tag = [e.substring(t)], this.tagLen = e.length - t, this.tagQuote = n, this.tagQuoted = r, this.tagLen > l) throw Error("XML tag longer than 16 MB");
	}
	enter(e, t, n, r, i) {
		let a = e.length, o = Math.min(a - t - n, r.length - 1);
		this.raw?.(e.substring(t, a - o)), i && this.skipDepth < 0 && a - o > t + n && this.h.text(e.substring(t + n, a - o)), this.buf = e.substring(a - o), this.until = r, this.cdata = i;
	}
	run(e, t) {
		let n = e.length, r = 0;
		if (this.until) {
			let i = this.until, a = e.indexOf(i), o = this.cdata;
			if (a < 0) {
				let r = t ? 0 : Math.min(n, i.length - 1);
				if (n > r) {
					let t = e.substring(0, n - r);
					this.raw?.(t), o && this.skipDepth < 0 && this.h.text(t);
				}
				this.buf = e.substring(n - r);
				return;
			}
			this.raw?.(e.substring(0, a + i.length)), o && this.skipDepth < 0 && a > 0 && this.h.text(e.substring(0, a)), this.until = "", this.cdata = !1, r = a + i.length;
		}
		for (; r < n;) {
			let i = e.indexOf("<", r);
			if (i < 0) {
				let i = n;
				if (!t) {
					let t = e.lastIndexOf("&");
					t >= r && t >= n - 16 && e.indexOf(";", t) < 0 && (i = t);
				}
				if (i > r) {
					let t = e.substring(r, i);
					this.raw?.(t), this.onText(t);
				}
				r = i;
				break;
			}
			if (i > r) {
				let t = e.substring(r, i);
				this.raw?.(t), this.onText(t);
			}
			if (r = i, i + 1 >= n) break;
			let a = e.charCodeAt(i + 1);
			if (a === 47) {
				let a = e.indexOf(">", i + 2);
				if (a < 0) {
					t || this.holdTag(e, i, 0, !1), r = n;
					break;
				}
				this.raw?.(e.substring(i, a + 1)), this.onClose(e.substring(i + 2, a)), r = a + 1;
				continue;
			}
			if (a === 63) {
				let n = e.indexOf("?>", i + 2);
				if (n < 0) {
					t || this.enter(e, i, 2, "?>", !1);
					return;
				}
				this.raw?.(e.substring(i, n + 2)), r = n + 2;
				continue;
			}
			if (a === 33) {
				if (n - i < 9 && !t) break;
				if (e.startsWith("<!--", i)) {
					let n = e.indexOf("-->", i + 4);
					if (n < 0) {
						t || this.enter(e, i, 4, "-->", !1);
						return;
					}
					this.raw?.(e.substring(i, n + 3)), r = n + 3;
					continue;
				}
				if (e.startsWith("<![CDATA[", i)) {
					let n = e.indexOf("]]>", i + 9);
					if (n < 0) {
						t || this.enter(e, i, 9, "]]>", !0);
						return;
					}
					this.raw?.(e.substring(i, n + 3)), this.skipDepth < 0 && this.h.text(e.substring(i + 9, n)), r = n + 3;
					continue;
				}
				let a = e.indexOf(">", i + 2);
				if (a < 0) {
					t || this.enter(e, i, 2, ">", !1);
					return;
				}
				this.raw?.(e.substring(i, a + 1)), r = a + 1;
				continue;
			}
			let o = -1, s = 0;
			for (let t = i + 1; t < n; t++) {
				let n = e.charCodeAt(t);
				if (s !== 0) n === s && (s = 0);
				else if (n === 34 || n === 39) s = n;
				else if (n === 62) {
					o = t;
					break;
				}
			}
			if (o < 0) {
				t || this.holdTag(e, i, s, !0), r = n;
				break;
			}
			this.raw?.(e.substring(i, o + 1)), this.onOpen(e, i + 1, o), r = o + 1;
		}
		this.buf = r >= n ? "" : e.substring(r);
	}
	onText(e) {
		this.skipDepth >= 0 || this.depth === 0 || this.h.text(e.indexOf("&") >= 0 ? i(e) : e);
	}
	onOpen(e, t, r) {
		let i = r, s = !1;
		if (e.charCodeAt(r - 1) === 47 && (s = !0, i = r - 1), this.skipDepth >= 0) {
			if (!s && ++this.depth > 1024) throw c();
			return;
		}
		let l = t;
		for (; l < i && !a(e.charCodeAt(l));) l++;
		let u = e.substring(t, l), d = u.indexOf(":"), f = d < 0 ? u : u.substring(d + 1), p = {};
		for (; l < i;) {
			if (a(e.charCodeAt(l))) {
				l++;
				continue;
			}
			let t = e.indexOf("=", l);
			if (t < 0 || t >= i) break;
			let r = e.substring(l, t).trim(), s = t + 1;
			for (; s < i && e.charCodeAt(s) !== 34 && e.charCodeAt(s) !== 39;) s++;
			if (s >= i) break;
			let c = e.indexOf(e[s], s + 1);
			if (c < 0) break;
			let u = e.substring(s + 1, c);
			l = c + 1;
			let d = r.indexOf(":");
			if (d >= 0) {
				let e = r.substring(0, d), t = r.substring(d + 1);
				if (e === "xmlns") {
					n.has(u) && this.relPrefixes.add(t);
					continue;
				}
				r = this.relPrefixes.has(e) ? "r:" + t : t;
			} else if (r === "xmlns") continue;
			p[r] = o(u);
		}
		let m = this.h.open(f, p, s);
		if (s) m || this.h.close(f);
		else {
			if (++this.depth > 1024) throw c();
			m && (this.skipDepth = this.depth);
		}
	}
	onClose(e) {
		if (this.skipDepth >= 0) {
			this.depth === this.skipDepth && (this.skipDepth = -1), this.depth--;
			return;
		}
		this.depth--;
		let t = e.trim(), n = t.indexOf(":");
		this.h.close(n < 0 ? t : t.substring(n + 1));
	}
}, d = class extends Error {
	constructor() {
		super("aborted"), this.name = "AbortError";
	}
};
function f(e) {
	let t = e[0], n = e[1];
	if (t === 255 && n === 254) return "utf-16le";
	if (t === 254 && n === 255) return "utf-16be";
	if (t === 60 && n === 0) return "utf-16le";
	if (t === 0 && n === 60) return "utf-16be";
	if (t !== 60 || n !== 63) return "utf-8";
	let r = "";
	for (let t = 0; t < e.length && t < 200 && e[t] !== 62; t++) r += String.fromCharCode(e[t]);
	let i = /encoding\s*=\s*["']([A-Za-z][\w.:-]*)["']/.exec(r)?.[1].toLowerCase();
	if (!i || i === "utf-8" || i === "utf8" || i.startsWith("utf-1") || i.startsWith("utf-3")) return "utf-8";
	try {
		return new TextDecoder(i), i;
	} catch {
		return "utf-8";
	}
}
function p(e) {
	return new TextDecoder(f(e)).decode(e);
}
function m(e) {
	return e.charCodeAt(0) !== 60 || e.charCodeAt(1) !== 63 ? e : e.replace(/^(<\?xml[^>]*?\bencoding\s*=\s*)(["'])(?!utf-8\2)[^"']*\2/i, "$1$2UTF-8$2");
}
async function h(e, t, n = {}) {
	let r = e.getReader(), i, a, o = new u(t, n.raw);
	try {
		for (;;) {
			if (n.signal?.aborted) throw new d();
			let { done: e, value: t } = await r.read();
			if (e) break;
			let s = t;
			if (!i) {
				if (a) {
					let e = new Uint8Array(a.length + t.length);
					e.set(a), e.set(t, a.length), s = e;
				}
				if (s.length < 200) {
					a = s, n.onChunk && await n.onChunk(t.length);
					continue;
				}
				a = void 0, i = new TextDecoder(f(s));
			}
			o.write(i.decode(s, { stream: !0 })), n.onChunk && await n.onChunk(t.length);
		}
		i ||= new TextDecoder(f(a ?? /* @__PURE__ */ new Uint8Array())), a && o.write(i.decode(a, { stream: !0 })), o.write(i.decode()), o.end();
	} catch (e) {
		throw r.cancel().catch(() => {}), e;
	}
}
var g = 0, _ = 1, v = /* @__PURE__ */ new Set([
	"wps",
	"wpg",
	"wpc",
	"wpi",
	"wp14",
	"w14",
	"w15",
	"a14",
	"a16"
]);
function y(e, t) {
	let n = (e ?? "").split(/\s+/).filter(Boolean);
	return n.length > 0 && n.every((e) => t.has(e));
}
var b = class {
	o;
	root = null;
	stack = [];
	parents = [];
	depth = 0;
	alt = [];
	constructor(e = {}) {
		this.o = e;
	}
	open(e, t) {
		if (this.o.skip?.has(e)) return !0;
		if (e === "Fallback") {
			if (this.o.understood && this.alt.length && !this.alt[this.alt.length - 1]) {
				this.alt[this.alt.length - 1] = !0, this.stack.push(g);
				return;
			}
			return !0;
		}
		if (e === "AlternateContent") {
			let e = this.parents[this.parents.length - 1];
			e && this.o.understood && (e.a["#mc"] = "1"), this.alt.push(!1), this.stack.push(g);
			return;
		}
		if (e === "Choice" && this.alt.length) {
			let e = this.alt.length - 1;
			if (this.alt[e] || this.o.understood && !y(t.Requires, this.o.understood)) return !0;
			this.alt[e] = !0, this.stack.push(g);
			return;
		}
		let n = this.depth++;
		if (this.o.emitDepth !== void 0 && n < this.o.emitDepth) {
			this.o.onShallowOpen?.(e, t, n), this.stack.push(_);
			return;
		}
		let r = {
			n: e,
			a: t,
			c: [],
			t: ""
		}, i = this.parents[this.parents.length - 1];
		i && i.c.push(r), this.parents.push(r), this.stack.push(r);
	}
	close(e) {
		let t = this.stack.pop();
		t === g ? e === "AlternateContent" && this.alt.pop() : (this.depth--, t !== _ && t !== void 0 && (this.parents.pop(), this.parents.length === 0 && (this.o.emitDepth === void 0 ? this.root = t : this.o.onElement?.(t))));
	}
	text(e) {
		let t = this.parents[this.parents.length - 1];
		t && (t.t += e);
	}
};
function x(e, t, n) {
	let r = new b({
		skip: t,
		understood: n
	}), i = new u(r);
	if (i.write(e), i.end(), !r.root) throw Error("Empty XML document");
	return r.root;
}
function S(e, t) {
	if (e) {
		for (let n of e.c) if (n.n === t) return n;
	}
}
function C(e, t) {
	return e ? e.c.filter((e) => e.n === t) : [];
}
function w(e, ...t) {
	let n = e;
	for (let e of t) if (n = S(n, e), !n) return;
	return n;
}
function T(e, t) {
	if (e) for (let n of e.c) {
		if (n.n === t) return n;
		let e = T(n, t);
		if (e) return e;
	}
}
function E(e, t, n = []) {
	if (!e) return n;
	for (let r of e.c) r.n === t ? n.push(r) : E(r, t, n);
	return n;
}
function D(e, t) {
	if (e === void 0 || e === "") return t;
	let n = Number(e);
	return Number.isFinite(n) ? n : t;
}
function O(e, t = "val") {
	if (!e) return;
	let n = e.a[t];
	return n === void 0 || n !== "0" && n !== "false" && n !== "off" && n !== "none";
}
function ee(e) {
	if (!e) return "";
	if (!e.c.length) return e.t;
	let t = "";
	for (let n of e.c) t += n.n === "t" ? n.t : ee(n);
	return t;
}
// src/core/raw.ts
var k = (e) => typeof e == "object" && !!e;
function te(e) {
	let t = [], n = [], r = (e) => (n.length ? n[n.length - 1].c : t).push(e), i = 0, a = e.length;
	for (; i < a;) {
		let t = e.indexOf("<", i);
		if (t < 0) {
			r(e.slice(i));
			break;
		}
		t > i && r(e.slice(i, t));
		let o = e[t + 1];
		if (o === "!" || o === "?") {
			let n = (n) => {
				let r = e.indexOf(n, t);
				return r < 0 ? a : r + n.length;
			}, s;
			s = e.startsWith("<!--", t) ? n("-->") : e.startsWith("<![CDATA[", t) ? n("]]>") : n(o === "?" ? "?>" : ">"), r(e.slice(t, s)), i = s;
			continue;
		}
		if (o === "/") {
			let r = e.indexOf(">", t);
			n.pop(), i = r < 0 ? a : r + 1;
			continue;
		}
		let s = -1, l = "";
		for (let n = t + 1; n < a; n++) {
			let t = e[n];
			if (l) t === l && (l = "");
			else if (t === "\"" || t === "'") l = t;
			else if (t === ">") {
				s = n;
				break;
			}
		}
		s < 0 && (s = a - 1);
		let u = e.slice(t + 1, s), d = u.endsWith("/");
		d && (u = u.slice(0, -1));
		let f = /^[^\s/>]+/.exec(u), p = f ? f[0] : u, m = {
			q: p,
			a: u.slice(p.length),
			c: [],
			self: d
		};
		if (r(m), !d) {
			if (n.length >= 1024) throw c();
			n.push(m);
		}
		i = s + 1;
	}
	return t;
}
function ne(e) {
	if (Array.isArray(e)) {
		let t = "";
		for (let n of e) t += ne(n);
		return t;
	}
	return typeof e == "string" ? e : e.self && !e.c.length ? `<${e.q}${e.a}/>` : `<${e.q}${e.a}>${ne(e.c)}</${e.q}>`;
}
var re = (e) => e.slice(e.indexOf(":") + 1), A = (e) => e.includes(":") ? e.slice(0, e.indexOf(":") + 1) : "";
function ie(e) {
	return e.find(k);
}
function ae(e, t) {
	return e ? e.c.filter((e) => k(e) && (!t || re(e.q) === t)) : [];
}
function j(e, t) {
	if (e) {
		for (let n of e.c) if (k(n) && re(n.q) === t) return n;
	}
}
var M = /([^\s=]+)\s*=\s*("([^"]*)"|'([^']*)')/g;
function oe(e, t, n = !1) {
	M.lastIndex = 0;
	let r;
	for (; r = M.exec(e.a);) if (r[1] === t || n && re(r[1]) === t) return fe(r[3] ?? r[4] ?? "");
}
function se(e, t, n) {
	M.lastIndex = 0;
	let r;
	for (; r = M.exec(e.a);) if (r[1] === t) {
		if (n !== void 0) e.a = e.a.slice(0, r.index) + `${t}="${P(n)}"` + e.a.slice(r.index + r[0].length);
		else {
			let t = r.index;
			for (; t > 0 && /\s/.test(e.a[t - 1]);) t--;
			e.a = (e.a.slice(0, t) + e.a.slice(r.index + r[0].length)).replace(/\s+$/, "");
		}
		return;
	}
	n !== void 0 && (e.a = `${e.a.replace(/\s+$/, "")} ${t}="${P(n)}"`);
}
function ce(e, t = {}, n = []) {
	let r = "";
	for (let [e, n] of Object.entries(t)) n !== void 0 && (r += ` ${e}="${P(n)}"`);
	return {
		q: e,
		a: r,
		c: n,
		self: n.length === 0
	};
}
function le(e) {
	if (typeof e == "string") return e;
	let t = e;
	return {
		q: t.q,
		a: t.a,
		self: t.self,
		c: t.c.map(le)
	};
}
function N(e, t) {
	let n = typeof t == "string" ? (e) => e === t : t;
	e.c = e.c.filter((e) => !(k(e) && n(re(e.q))));
}
function ue(e, t, n, r) {
	let i = e.c.findIndex((e) => k(e) && re(e.q) === n);
	if (i >= 0) {
		t ? e.c[i] = t : e.c.splice(i, 1), e.self = e.c.length === 0;
		return;
	}
	if (!t) return;
	let a = r.indexOf(n), o = e.c.length;
	for (let t = 0; t < e.c.length; t++) {
		let n = e.c[t];
		if (k(n) && r.indexOf(re(n.q)) > a) {
			o = t;
			break;
		}
	}
	e.c.splice(o, 0, t), e.self = !1;
}
function de(e) {
	return e.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\uFFFE\uFFFF]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function P(e) {
	return de(e).replace(/"/g, "&quot;").replace(/\t/g, "&#9;").replace(/\n/g, "&#10;").replace(/\r/g, "&#13;");
}
function fe(e) {
	return pe(/[\t\n\r]/.test(e) ? e.replace(/\r\n|[\t\n\r]/g, " ") : e);
}
function pe(e) {
	return e.indexOf("&") < 0 ? e : e.replace(/&(lt|gt|amp|quot|apos|#\d+|#x[0-9a-fA-F]+);/g, (e, t) => {
		switch (t) {
			case "lt": return "<";
			case "gt": return ">";
			case "amp": return "&";
			case "quot": return "\"";
			case "apos": return "'";
		}
		let n = t[1] === "x" ? parseInt(t.slice(2), 16) : parseInt(t.slice(1), 10);
		return Number.isFinite(n) && n <= 1114111 ? String.fromCodePoint(n) : e;
	});
}
function me(e) {
	return typeof e == "string" ? e.startsWith("<") ? "" : pe(e) : e.c.map(me).join("");
}
function he(e, t, n) {
	let r = (e) => {
		let i = !1, a = re(e.q) === "AlternateContent", o = a && n ? e.c.find((e) => k(e) && re(e.q) === "Choice" && y(oe(e, "Requires"), n)) : void 0;
		for (let s = 0; s < e.c.length; s++) {
			let c = e.c[s];
			if (!k(c)) continue;
			let l = re(c.q);
			if (l === "Fallback") a && n && !o && r(c);
			else if (a && l === "Choice") {
				if (n ? c !== o : i) continue;
				i = !0, r(c);
			} else l === "AlternateContent" ? r(c) : t(c, e, s) || r(c);
		}
	};
	r(e);
}
var ge = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
function _e(e, t = "id", n) {
	let r = RegExp(`xmlns:([\\w.-]+)="${ge.replace(/[.]/g, "\\.")}"`).exec(e.a);
	return r ? { [`${r[1]}:${t}`]: n } : {
		"xmlns:r": ge,
		[`r:${t}`]: n
	};
}
// src/core/filetype.ts
var ve = "This file is password-protected (encrypted): open it in Office and save it without a password", F = (e, t, n) => [...n].every((n, r) => e[t + r] === n.charCodeAt(0));
function ye(e, t = !1) {
	if (F(e, 0, "%PDF-")) return !0;
	if (!t) return !1;
	let n = Math.min(e.length, 1024) - 5;
	for (let t = 1; t <= n; t++) if (e[t] === 37 && F(e, t, "%PDF-")) return !0;
	return !1;
}
var be = (e, t) => /\.pdf$/i.test(e ?? "") || /^application\/(?:x-)?pdf\b/i.test(t ?? "");
function xe(e) {
	return F(e, 0, "%PDF") ? "a PDF file" : e[0] === 137 && F(e, 1, "PNG") ? "a PNG image" : e[0] === 255 && e[1] === 216 && e[2] === 255 ? "a JPEG image" : F(e, 0, "GIF8") ? "a GIF image" : F(e, 0, "RIFF") && F(e, 8, "WEBP") ? "a WebP image" : F(e, 0, "RIFF") && F(e, 8, "WAVE") ? "an audio file" : F(e, 0, "BM") && e.length > 14 && e[6] === 0 && e[7] === 0 ? "a BMP image" : F(e, 0, "II") && e[2] === 42 && e[3] === 0 || F(e, 0, "MM") && e[2] === 0 && e[3] === 42 ? "a TIFF image" : F(e, 4, "ftyp") ? "a video or audio file" : F(e, 0, "ID3") ? "an audio file" : F(e, 0, "Rar!") ? "a RAR archive" : e[0] === 55 && e[1] === 122 && e[2] === 188 && e[3] === 175 ? "a 7-Zip archive" : F(e, 0, "BZh") || e[0] === 253 && F(e, 1, "7zXZ") ? "a compressed archive" : F(e, 0, "MZ") ? "a Windows program" : e[0] === 127 && F(e, 1, "ELF") ? "a program" : F(e, 0, "SQLite format 3") ? "a SQLite database" : null;
}
var Se = [
	[
		/<Workbook[\s>][^>]*urn:schemas-microsoft-com:office:spreadsheet|progid="Excel\.Sheet"/i,
		"an Excel 2003 XML spreadsheet (SpreadsheetML)",
		"open it in Excel and save it as .xlsx"
	],
	[
		/<w:wordDocument[\s>]|progid="Word\.Document"/i,
		"a Word 2003 XML document",
		"open it in Word and save it as .docx"
	],
	[
		/<pkg:package[\s>]/i,
		"a flat OPC (Office XML) file",
		"open it in Office and save it as .docx, .xlsx or .pptx"
	]
];
function Ce(e) {
	let t = e.slice(0, 4096);
	for (let [e, n, r] of Se) if (e.test(t)) return `This is ${n}, which cannot be opened here: ${r}`;
	return null;
}
function we(e, t) {
	if (!t) return "The file is empty";
	if (e[0] === 80 && e[1] === 75) return "The file is damaged: it is a ZIP archive that ends too soon (an incomplete download or copy?)";
	let n = /^(?:\uFEFF|\s)*<(?:!doctype\s+html|html|head|body|\?xml|[a-z][\w:-]*[\s>])/i.test(new TextDecoder().decode(e.subarray(0, 512))), r = Ce(new TextDecoder().decode(e));
	if (r) return r;
	if (n && !/[\x00-\x08]/.test(new TextDecoder("latin1").decode(e.subarray(0, 512)))) return "This is a web page or an XML text, not a Word, Excel or PowerPoint document: the address may be wrong, or the server sent an error page instead of the file";
	let i = xe(e);
	return i ? `This is ${i}, not a Word, Excel or PowerPoint document: open the file with a program for that format, or, if it should be a document, get the file again` : "The file is not in a format that can be opened here (Word, Excel, PowerPoint, OpenDocument, RTF, Pages, Keynote, Numbers, Visio, e-mail, CSV, text, Markdown, HTML…): its content does not match its name, or it is damaged";
}
// src/core/zipwrite.ts
var Te = (() => {
	let e = /* @__PURE__ */ new Uint32Array(2048);
	for (let t = 0; t < 256; t++) {
		let n = t;
		for (let e = 0; e < 8; e++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
		e[t] = n >>> 0;
	}
	for (let t = 256; t < 2048; t += 256) for (let n = 0; n < 256; n++) e[t + n] = e[t - 256 + n] >>> 8 ^ e[e[t - 256 + n] & 255];
	return e;
})();
function Ee(e, t = 0) {
	let n = Te, r = ~t, i = 0, a = e.length - 7;
	for (; i < a; i += 8) {
		let t = r ^ (e[i] | e[i + 1] << 8 | e[i + 2] << 16 | e[i + 3] << 24);
		r = n[1792 + (t & 255)] ^ n[1536 + (t >>> 8 & 255)] ^ n[1280 + (t >>> 16 & 255)] ^ n[1024 + (t >>> 24)] ^ n[768 + e[i + 4]] ^ n[512 + e[i + 5]] ^ n[256 + e[i + 6]] ^ n[e[i + 7]];
	}
	for (; i < e.length; i++) r = n[(r ^ e[i]) & 255] ^ r >>> 8;
	return ~r >>> 0;
}
var De = globalThis.Bun !== void 0, I = { at: 4294967295 }, Oe = (e, t) => /* @__PURE__ */ Error(`The file was not saved: the part “${e}” does not read back as it was packed (${t}). The document is unchanged; try saving again.`);
async function ke(e, t) {
	let n = 0, r = 0, i = await Ae(e.pipeThrough(new TransformStream({ transform(e, t) {
		r = Ee(e, r), n += e.length, t.enqueue(e);
	} })).pipeThrough(new CompressionStream("gzip"))), a = i.reduce((e, t) => e + t.length, 0), o = Me(i, a);
	if (o.isize !== n >>> 0) throw Oe(t, `${o.isize} bytes for ${n}`);
	if (o.crc !== r) throw Oe(t, "checksum");
	let s = Ne(i, o.start, a - 8);
	return await je(s, r, n, t), {
		chunks: s,
		crc: r,
		size: n,
		csize: a - 8 - o.start
	};
}
async function Ae(e) {
	let t = e.getReader(), n = [];
	for (;;) {
		let { done: e, value: r } = await t.read();
		if (e) return n;
		n.push(r);
	}
}
async function je(e, t, n, r) {
	let i = /* @__PURE__ */ new Uint8Array(8), a = new DataView(i.buffer);
	a.setUint32(0, t, !0), a.setUint32(4, n >>> 0, !0);
	let o = new ReadableStream({ start(t) {
		t.enqueue(new Uint8Array([
			31,
			139,
			8,
			0,
			0,
			0,
			0,
			0,
			0,
			255
		]));
		for (let n of e) t.enqueue(n);
		t.enqueue(i), t.close();
	} }).pipeThrough(new DecompressionStream("gzip")).getReader(), s = 0;
	try {
		for (;;) {
			let { done: e, value: t } = await o.read();
			if (e) break;
			s += t.length;
		}
	} catch {
		throw Oe(r, "it does not unpack, or not to its checksum");
	}
	if (s !== n) throw Oe(r, `${s} bytes for ${n}`);
}
function Me(e, t) {
	let n = 0, r = 0, i = (i) => {
		if (i < 0 || i >= t) throw Error("gzip data is cut short");
		for (; i < r;) r -= e[--n].length;
		for (; i >= r + e[n].length;) r += e[n++].length;
		return e[n][i - r];
	};
	if (i(0) !== 31 || i(1) !== 139 || i(2) !== 8) throw Error("CompressionStream wrote no gzip data");
	let a = i(3), o = 10;
	if (a & 4 && (o += 2 + (i(o) | i(o + 1) << 8)), a & 8) for (; i(o++) !== 0;);
	if (a & 16) for (; i(o++) !== 0;);
	if (a & 2 && (o += 2), o + 8 > t) throw Error("gzip data is cut short");
	let s = (e) => (i(e) | i(e + 1) << 8 | i(e + 2) << 16 | i(e + 3) << 24) >>> 0;
	return {
		start: o,
		crc: s(t - 8),
		isize: s(t - 4)
	};
}
function Ne(e, t, n) {
	let r = [], i = 0;
	for (let a of e) {
		let e = Math.max(t - i, 0), o = Math.min(n - i, a.length);
		e < o && r.push(e === 0 && o === a.length ? a : a.subarray(e, o)), i += a.length;
	}
	return r;
}
function Pe(e) {
	if (typeof e == "function") return e();
	let t = typeof e == "string" ? new TextEncoder().encode(e) : e;
	return new ReadableStream({ start(e) {
		e.enqueue(t), e.close();
	} });
}
function Fe() {
	let e = /* @__PURE__ */ new Date();
	return {
		time: e.getHours() << 11 | e.getMinutes() << 5 | e.getSeconds() >> 1,
		date: e.getFullYear() - 1980 << 9 | e.getMonth() + 1 << 5 | e.getDate()
	};
}
var Ie = (e) => e.replace(/\\/g, "/").replace(/^\/+/, "");
async function Le(e, t, n = "application/zip") {
	let r = new TextEncoder(), i = [], a = [], o = 0, s = 0, c = /* @__PURE__ */ new Map();
	for (let [e, n] of t) c.set(it(e), {
		name: Ie(e),
		data: n
	});
	let l = (e, t, n, c, l, u, d, f) => {
		let p = r.encode(e), m = /[^\x20-\x7e]/.test(e) ? 2048 : 0, h = l >= I.at || c >= I.at, g = o >= I.at, _ = h ? 20 : 0, v = new Uint8Array(30 + p.length + _), y = new DataView(v.buffer);
		if (y.setUint32(0, 67324752, !0), y.setUint16(4, h ? 45 : 20, !0), y.setUint16(6, m, !0), y.setUint16(8, t, !0), y.setUint16(10, u, !0), y.setUint16(12, d, !0), y.setUint32(14, n, !0), y.setUint32(18, h ? 4294967295 : c, !0), y.setUint32(22, h ? 4294967295 : l, !0), y.setUint16(26, p.length, !0), y.setUint16(28, _, !0), v.set(p, 30), h) {
			let e = 30 + p.length;
			y.setUint16(e, 1, !0), y.setUint16(e + 2, 16, !0), y.setBigUint64(e + 4, BigInt(l), !0), y.setBigUint64(e + 12, BigInt(c), !0);
		}
		let b = (h ? 16 : 0) + (g ? 8 : 0), x = new Uint8Array(46 + p.length + (b ? 4 + b : 0)), S = new DataView(x.buffer);
		if (S.setUint32(0, 33639248, !0), S.setUint16(4, b ? 45 : 20, !0), S.setUint16(6, b ? 45 : 20, !0), S.setUint16(8, m, !0), S.setUint16(10, t, !0), S.setUint16(12, u, !0), S.setUint16(14, d, !0), S.setUint32(16, n, !0), S.setUint32(20, h ? 4294967295 : c, !0), S.setUint32(24, h ? 4294967295 : l, !0), S.setUint16(28, p.length, !0), S.setUint16(30, b ? 4 + b : 0, !0), S.setUint32(42, g ? 4294967295 : o, !0), x.set(p, 46), b) {
			let e = 46 + p.length;
			S.setUint16(e, 1, !0), S.setUint16(e + 2, b, !0), e += 4, h && (S.setBigUint64(e, BigInt(l), !0), S.setBigUint64(e + 8, BigInt(c), !0), e += 16), g && S.setBigUint64(e, BigInt(o), !0);
		}
		i.push(v, ...f), a.push(x), o += v.length + c, s++;
	}, u = async (e, t) => {
		let n = await ke(Pe(t), e), { time: r, date: i } = Fe();
		l(e, 8, n.crc, n.csize, n.size, r, i, n.chunks);
	};
	for (let t of e?.list() ?? []) {
		let n = it(t.name), r = c.get(n);
		if (r) {
			c.delete(n), r.data !== null && await u(Ie(t.name), r.data);
			continue;
		}
		let i = await e.rawData(t);
		De && i instanceof Blob && (i = new Uint8Array(await i.arrayBuffer())), l(Ie(t.name), t.method, t.crc, t.compSize, t.size, t.time, t.date, [i]);
	}
	for (let { name: e, data: t } of c.values()) t !== null && await u(e, t);
	let d = a.reduce((e, t) => e + t.length, 0), f = /* @__PURE__ */ new Uint8Array(22), p = new DataView(f.buffer);
	p.setUint32(0, 101010256, !0);
	let m = s >= 65535, h = m || d >= I.at || o >= I.at;
	p.setUint16(8, m ? 65535 : s, !0), p.setUint16(10, m ? 65535 : s, !0), p.setUint32(12, d >= I.at ? 4294967295 : d, !0), p.setUint32(16, o >= I.at ? 4294967295 : o, !0);
	let g = [];
	if (h) {
		let e = /* @__PURE__ */ new Uint8Array(76), t = new DataView(e.buffer);
		t.setUint32(0, 101075792, !0), t.setBigUint64(4, 44n, !0), t.setUint16(12, 45, !0), t.setUint16(14, 45, !0), t.setBigUint64(24, BigInt(s), !0), t.setBigUint64(32, BigInt(s), !0), t.setBigUint64(40, BigInt(d), !0), t.setBigUint64(48, BigInt(o), !0), t.setUint32(56, 117853008, !0), t.setBigUint64(64, BigInt(o + d), !0), t.setUint32(72, 1, !0), g.push(e);
	}
	return new Blob([
		...i,
		...a,
		...g,
		f
	], { type: n });
}
function Re(e, t = "application/zip") {
	return Le(null, e, t);
}
// src/core/zip.ts
var ze = 101010256, Be = 117853008, Ve = 101075792, He = 33639248, Ue = 67324752, We = (e, t) => Number(e.getBigUint64(t, !0)), Ge = {
	entries: 2e5,
	directory: 268435456,
	whole: 1073741824,
	stream: 17179869184
}, Ke = 1032, qe = class extends Error {}, Je = (e, t) => new qe(`${e} is too large to open (over ${Math.round(t / 1048576)} MB unpacked)`);
function Ye(e, t, n) {
	let r = 0;
	return e.pipeThrough(new TransformStream({ transform(e, i) {
		r += e.length, r > t ? i.error(Je(n, t)) : i.enqueue(e);
	} }));
}
var Xe = 67108864;
function Ze(e, t, n) {
	let r = e.getReader(), i = t.size <= Xe && t.crc !== 0, a = 0;
	return new ReadableStream({
		async pull(e) {
			try {
				let { done: n, value: o } = await r.read();
				if (n) {
					if (i && a !== t.crc) throw Error("crc");
					e.close();
					return;
				}
				i && (a = Ee(o, a)), e.enqueue(o);
			} catch (r) {
				e.error(n.err ?? (r instanceof qe ? r : /* @__PURE__ */ Error(`The file is damaged: the part “${t.name}” does not unpack correctly (an incomplete download or copy?)`)));
			}
		},
		cancel: (e) => r.cancel(e)
	});
}
function Qe(e, t) {
	let n = e.getReader();
	return new ReadableStream({
		async pull(e) {
			try {
				let { done: t, value: r } = await n.read();
				t ? e.close() : e.enqueue(r);
			} catch (n) {
				t.err = n, e.error(n);
			}
		},
		cancel: (e) => n.cancel(e)
	});
}
var $e = "ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■\xA0", et = new TextDecoder("utf-8", { fatal: !0 }), tt = new TextDecoder();
function nt(e, t) {
	if (t) return tt.decode(e);
	try {
		return et.decode(e);
	} catch {
		let t = "";
		for (let n of e) t += n < 128 ? String.fromCharCode(n) : $e[n - 128];
		return t;
	}
}
var rt = class e {
	src;
	entries = /* @__PURE__ */ new Map();
	constructor(e) {
		this.src = e;
	}
	static async open(t) {
		let n = new e(t);
		return await n.readDirectory(), n;
	}
	async readDirectory() {
		let { src: e } = this;
		if (e.size < 22) throw Error(we(await e.read(0, e.size), e.size));
		let t = Math.min(e.size, 65577), n = e.size - t, r = await e.read(n, t), i = new DataView(r.buffer, r.byteOffset, r.byteLength), a = -1, o = -1;
		for (let e = r.length - 22; e >= 0; e--) if (i.getUint32(e, !0) === ze && (o < 0 && (o = e), e + 22 + i.getUint16(e + 20, !0) === r.length)) {
			a = e;
			break;
		}
		if (a < 0 && (a = o), a < 0) throw Error(we(await e.read(0, 4096), e.size));
		let s = i.getUint16(a + 10, !0), c = i.getUint32(a + 12, !0), l = i.getUint32(a + 16, !0);
		if (s === 65535 || c === 4294967295 || l === 4294967295) {
			let t = a - 20;
			if (t >= 0 && i.getUint32(t, !0) === Be) {
				let n = We(i, t + 8);
				if (n + 56 > e.size) throw Error("The file is damaged: its ZIP64 record is outside the file");
				let r = await e.read(n, 56), a = new DataView(r.buffer, r.byteOffset, r.byteLength);
				a.getUint32(0, !0) === Ve && (s = We(a, 32), c = We(a, 40), l = We(a, 48));
			}
		}
		if (l + c > e.size) throw Error("The file is damaged: its list of parts is outside the file (an incomplete download or copy?)");
		if (c > Ge.directory || s > Ge.entries) throw Error(`Too many files in the package (over ${Ge.entries})`);
		let u = await e.read(l, c), d = new DataView(u.buffer, u.byteOffset, u.byteLength), f = 0;
		for (let e = 0; e < s && f + 46 <= u.length && d.getUint32(f, !0) === He; e++) {
			let e = d.getUint16(f + 8, !0), t = d.getUint16(f + 10, !0), n = d.getUint16(f + 12, !0), r = d.getUint16(f + 14, !0), i = d.getUint32(f + 16, !0), a = d.getUint32(f + 20, !0), o = d.getUint32(f + 24, !0), s = d.getUint16(f + 28, !0), c = d.getUint16(f + 30, !0), l = d.getUint16(f + 32, !0), p = d.getUint32(f + 42, !0), m = nt(u.subarray(f + 46, f + 46 + s), !!(e & 2048));
			if (o === 4294967295 || a === 4294967295 || p === 4294967295) {
				let e = f + 46 + s, t = e + c;
				for (; e + 4 <= t;) {
					let t = d.getUint16(e, !0), n = d.getUint16(e + 2, !0);
					if (t === 1) {
						let t = e + 4;
						o === 4294967295 && (o = We(d, t), t += 8), a === 4294967295 && (a = We(d, t), t += 8), p === 4294967295 && (p = We(d, t));
						break;
					}
					e += 4 + n;
				}
			}
			if (!m.endsWith("/")) {
				let s = it(m);
				if (this.entries.has(s)) throw Error(`The file is damaged: it holds two files named ${m}`);
				if (this.entries.size >= Ge.entries) throw Error(`Too many files in the package (over ${Ge.entries})`);
				this.entries.set(s, {
					name: m,
					method: t,
					flags: e,
					crc: i,
					time: n,
					date: r,
					compSize: a,
					size: o,
					localOffset: p
				});
			}
			f += 46 + s + c + l;
		}
	}
	list() {
		return [...this.entries.values()];
	}
	get(e) {
		return this.entries.get(it(e));
	}
	has(e) {
		return this.entries.has(it(e));
	}
	async dataOffset(e) {
		if (e.dataOffset !== void 0) return e.dataOffset;
		if (e.localOffset + 30 > this.src.size) throw Error(`The file is damaged: the part “${e.name}” cannot be found where the file says it is`);
		let t = await this.src.read(e.localOffset, 30), n = new DataView(t.buffer, t.byteOffset, t.byteLength);
		if (t.length < 30 || n.getUint32(0, !0) !== Ue) throw Error(`The file is damaged: the part “${e.name}” cannot be found where the file says it is`);
		let r = e.localOffset + 30 + n.getUint16(26, !0) + n.getUint16(28, !0);
		if (r + e.compSize > this.src.size) throw Error(`The file is damaged: the part “${e.name}” runs past the end of the file (an incomplete download or copy?)`);
		return e.dataOffset = r, r;
	}
	async rawData(e) {
		let t = await this.dataOffset(e);
		return this.src.slice ? this.src.slice(t, e.compSize) : this.src.read(t, e.compSize);
	}
	async stream(e, t, n = Ge.stream) {
		let r = this.get(e);
		if (!r) throw Error(`Missing part: ${e}`);
		if (r.flags & 1) throw Error(ve);
		if (r.size > n) throw Je(r.name, n);
		let i = await this.dataOffset(r), a = this.src.stream(i, r.compSize);
		if (t) {
			let e = 0, n = r.compSize;
			a = a.pipeThrough(new TransformStream({ transform(r, i) {
				e += r.length, t(e, n), i.enqueue(r);
			} }));
		}
		let o = {};
		if (r.method === 0) {
			let e = Ze(Qe(a, o), r, o);
			return r.compSize > n ? Ye(e, n, r.name) : e;
		}
		if (r.method === 8) return Ye(Ze(Qe(a, o).pipeThrough(new DecompressionStream("deflate-raw")), r, o), n, r.name);
		throw Error(`Unsupported ZIP compression method ${r.method} for ${r.name}`);
	}
	async bytes(e) {
		let t = this.get(e);
		if (!t) throw Error(`Missing part: ${e}`);
		let n = (await this.stream(e, void 0, Ge.whole)).getReader(), r = new Uint8Array(t.size <= (t.method === 0 ? t.compSize : t.compSize * Ke + 65536) ? t.size : 0), i = 0, a = 0, o = [];
		for (;;) {
			let { done: e, value: t } = await n.read();
			if (e) break;
			!o.length && a + t.length <= r.length ? (r.set(t, a), a += t.length) : o.push(t), i += t.length;
		}
		if (!o.length) return a === r.length ? r : r.subarray(0, a);
		let s = new Uint8Array(i);
		s.set(r.subarray(0, a));
		let c = a;
		for (let e of o) s.set(e, c), c += e.length;
		return s;
	}
	async text(e) {
		return p(await this.bytes(e));
	}
};
function it(e) {
	return e.replace(/^\/+/, "").replace(/\\/g, "/").toLowerCase();
}
// src/core/fonts.ts
var at = e({
	calibri: "Carlito",
	cambria: "Caladea",
	arial: "\"Liberation Sans\", Arimo",
	helvetica: "\"Liberation Sans\", Arimo",
	"times new roman": "\"Liberation Serif\", Tinos",
	"courier new": "\"Liberation Mono\", Cousine",
	"segoe ui": "system-ui",
	"calibri light": "Carlito",
	aptos: "\"Segoe UI\", system-ui",
	"aptos display": "\"Segoe UI\", system-ui"
}), ot = /times|cambria|georgia|garamond|book|serif|palatino|minion|baskerville|didot|caslon|mincho|song/i, st = /courier|mono|consolas|menlo|code/i, ct = /* @__PURE__ */ new Map();
function lt(e) {
	if (!e) return;
	let t = ct.get(e);
	if (t) return t;
	let n = e.toLowerCase(), r = st.test(e) ? "monospace" : ot.test(e) && !/sans/i.test(e) ? "serif" : "sans-serif", i = at[n];
	return t = `"${e.replace(/["\\\u0000-\u001f]/g, "")}"${i ? ", " + i : ""}, ${r}`, ct.set(e, t), t;
}
function ut(e) {
	return e.trim().replace(/^(["'])(.*)\1$/, "$2").replace(/\s+/g, " ").replace(/[A-Z]+/g, (e) => e.toLowerCase());
}
var dt = /* @__PURE__ */ new Map();
function ft(e) {
	let t = dt.get(e);
	if (t) return t;
	t = [];
	let n = "", r = "", i = () => {
		let e = ut(n);
		e && t.push(e), n = "";
	};
	for (let t of e) r ? t === r ? r = "" : n += t : t === "\"" || t === "'" ? r = t : t === "," ? i() : n += t;
	return i(), dt.size > 1e3 && dt.clear(), dt.set(e, t), t;
}
function pt(e, t) {
	if (!e.length) return [];
	let n = /* @__PURE__ */ new Set();
	for (let e of t) for (let t of ft(e)) n.add(t);
	return e.filter((e) => n.has(ut(e.family)));
}
function mt(e) {
	let t = {};
	return e.weight !== void 0 && e.weight !== "" && (t.weight = String(e.weight)), e.style && (t.style = e.style), e.unicodeRange && (t.unicodeRange = e.unicodeRange), t;
}
var ht = (e) => e.trim().replace(/^(["'])(.*)\1$/, "$2").replace(/["\\\u0000-\u001f]/g, ""), gt = (e) => `url("${e.replace(/["\\\n\r\f]/g, (e) => `\\${e.charCodeAt(0).toString(16)} `)}")`;
function _t(e, t = /* @__PURE__ */ new Set()) {
	let n = (e) => {
		if (e.t === "p") {
			e.markFont && t.add(e.markFont), e.marker?.s.font && t.add(e.marker.s.font);
			for (let r of e.runs) r.t === "box" ? r.blocks.forEach(n) : (r.t === "text" || r.t === "field" || r.t === "ref") && r.s.font && t.add(r.s.font);
		} else if (e.t === "tbl") for (let t of e.rows) for (let e of t.cells) e.blocks.forEach(n);
	};
	for (let t of e) n(t);
	return t;
}
function vt(e, t = /* @__PURE__ */ new Set()) {
	e.font && t.add(e.font);
	for (let n of [
		e.header,
		e.footer,
		e.firstHeader,
		e.firstFooter,
		e.evenHeader,
		e.evenFooter
	]) n && _t(n, t);
	return t;
}
// src/core/url.ts
var yt = /* @__PURE__ */ new Set([
	"http",
	"https",
	"mailto",
	"tel",
	"sms",
	"ftp",
	"ftps"
]);
function bt(e) {
	if (!e) return;
	let t = e.replace(/&(colon|newline|tab|#x[0-9a-f]+|#\d+);?/gi, (e, t) => {
		let n = t.toLowerCase();
		if (n === "colon") return ":";
		if (n === "newline") return "\n";
		if (n === "tab") return "	";
		let r = n[1] === "x" ? parseInt(n.slice(2), 16) : parseInt(n.slice(1), 10);
		return r > 0 && r <= 1114111 ? String.fromCodePoint(r) : e;
	}).replace(/^[\u0000- ]+|[\u0000- ]+$/g, "").replace(/[\t\n\r]/g, ""), n = /^([a-z][a-z0-9+.-]*):/i.exec(t)?.[1].toLowerCase();
	return !n || yt.has(n) ? e : void 0;
}
var xt = /\b(?:(?:https?|ftps?):\/\/[^\s<>"]+|www\.[^\s<>"]+|mailto:[^\s<>"]+|[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}\b)/giu, St = /[.,;:!?'"*_~]$/, Ct = (e, t) => e.split(t).length - 1;
function wt(e) {
	for (;;) {
		let t = e[e.length - 1];
		if (St.test(t)) e = e.slice(0, -1);
		else if (t === ")" && Ct(e, ")") > Ct(e, "(")) e = e.slice(0, -1);
		else if (t === "]" && Ct(e, "]") > Ct(e, "[")) e = e.slice(0, -1);
		else if (t === "}" && Ct(e, "}") > Ct(e, "{")) e = e.slice(0, -1);
		else return e;
	}
}
function Tt(e, t = 20) {
	if (!e || e.indexOf(":") < 0 && e.indexOf("@") < 0 && !/www\./i.test(e)) return [];
	let n = [];
	xt.lastIndex = 0;
	for (let r = xt.exec(e); r && n.length < t; r = xt.exec(e)) {
		let e = wt(r[0]), t = e.toLowerCase(), i;
		if (/^(?:https?|ftps?):\/\//.test(t)) {
			if (!/^[a-z]+:\/\/[^/?#\s]/.test(t)) continue;
			i = e;
		} else if (t.startsWith("www.")) {
			if (!/^www\.[^./?#\s]+\.[^./?#\s]/.test(t)) continue;
			i = "https://" + e;
		} else if (t.startsWith("mailto:")) {
			if (e.length < 8) continue;
			i = e;
		} else i = "mailto:" + e;
		n.push({
			start: r.index,
			end: r.index + e.length,
			href: i
		});
	}
	return n;
}
// src/core/html.ts
var Et = 512, Dt = /^data:image\/(?:png|jpe?g|gif|webp|bmp|svg\+xml)[;,]/i, Ot = 25e6, kt = /* @__PURE__ */ new Set([
	"P",
	"DIV",
	"H1",
	"H2",
	"H3",
	"H4",
	"H5",
	"H6",
	"LI",
	"TR",
	"BLOCKQUOTE",
	"PRE",
	"SECTION",
	"ARTICLE",
	"HEADER",
	"FOOTER",
	"UL",
	"OL",
	"TABLE",
	"TBODY",
	"THEAD",
	"DL",
	"DT",
	"DD",
	"FIGURE"
]), At = /* @__PURE__ */ new Set([
	"SCRIPT",
	"STYLE",
	"HEAD",
	"TITLE",
	"META",
	"LINK",
	"NOSCRIPT",
	"TEMPLATE"
]);
function jt(e) {
	if (!e) return;
	let t = e.trim().toLowerCase();
	if (/^#[0-9a-f]{6}$/.test(t)) return t;
	if (/^#[0-9a-f]{3}$/.test(t)) return "#" + [...t.slice(1)].map((e) => e + e).join("");
	let n = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(t);
	if (n) return n[4] !== void 0 && Number(n[4]) === 0 ? void 0 : "#" + [
		n[1],
		n[2],
		n[3]
	].map((e) => Number(e).toString(16).padStart(2, "0")).join("");
}
function Mt(e) {
	let t = /^([\d.]+)(pt|px|em|rem)?$/.exec(e.trim());
	if (!t) return;
	let n = Number(t[1]);
	return t[2] === "px" ? n * .75 : t[2] === "em" || t[2] === "rem" ? n * 11 : n;
}
function Nt(e, t) {
	let n = { ...t };
	switch (e.tagName) {
		case "B":
		case "STRONG":
			n.b = !0;
			break;
		case "I":
		case "EM":
			n.i = !0;
			break;
		case "U":
		case "INS":
			n.u = "single";
			break;
		case "S":
		case "STRIKE":
		case "DEL":
			n.strike = !0;
			break;
		case "SUP":
			n.va = "sup";
			break;
		case "SUB":
			n.va = "sub";
			break;
		case "A": {
			let t = bt(e.getAttribute("href")?.trim());
			t && (n.href = t, n.u = "single", n.color = "#0563c1");
			break;
		}
		case "FONT": {
			let t = jt(e.getAttribute("color"));
			t && (n.color = t);
			let r = e.getAttribute("face");
			r && (n.fontName = r.split(",")[0].replace(/['"]/g, "").trim());
			break;
		}
		case "CODE":
		case "KBD": n.fontName = "Courier New";
	}
	let r = e.style;
	r.fontWeight && (n.b = r.fontWeight === "bold" || r.fontWeight === "bolder" || Number(r.fontWeight) >= 600), r.fontStyle && (n.i = r.fontStyle === "italic" || r.fontStyle === "oblique");
	let i = `${r.textDecoration ?? ""} ${r.textDecorationLine ?? ""}`;
	i.includes("underline") && (n.u = "single"), i.includes("line-through") && (n.strike = !0), r.textDecoration === "none" && e.tagName !== "A" && (n.u = void 0);
	let a = jt(r.color);
	a && (n.color = a);
	let o = jt(r.backgroundColor);
	if (o && o !== "#ffffff" && (n.hl = o), r.fontSize) {
		let e = Mt(r.fontSize);
		e && e >= 4 && e <= 200 && (n.sz = Math.round(e * 2) / 2);
	}
	return r.fontFamily && (n.fontName = r.fontFamily.split(",")[0].replace(/['"]/g, "").trim()), r.verticalAlign === "super" ? n.va = "sup" : r.verticalAlign === "sub" && (n.va = "sub"), n;
}
function Pt(e) {
	let t = e && /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(e);
	if (!t) return !1;
	let [n, r, i] = [
		t[1],
		t[2],
		t[3]
	].map((e) => parseInt(e, 16) / 255);
	return .2126 * n + .7152 * r + .0722 * i > .75;
}
function Ft(e, t) {
	let n = t.box && !t.hl && Pt(t.color) && !Pt(t.box) ? {
		...t,
		hl: t.box
	} : t, { href: r, fontName: i, box: a, ...o } = n, s = { ...o };
	i && (s.font = lt(i));
	let c = {};
	return n.b !== void 0 && (c.b = n.b), n.i !== void 0 && (c.i = n.i), n.u && (c.u = n.u), n.strike && (c.strike = !0), n.color && (c.color = n.color), n.sz && (c.sz = n.sz), i && (c.font = i), n.hl && (c.hl = n.hl), n.va && (c.va = n.va), {
		t: "text",
		text: e,
		s,
		d: Object.keys(c).length ? c : void 0,
		href: r
	};
}
function It(e) {
	return e.nodeType === 3 ? e.textContent ?? "" : Array.from(e.childNodes).map(It).join("");
}
var Lt = /^(?:application\/x-tex|application\/x-latex|text\/x-tex|text\/x-latex|tex|latex)$/i;
function Rt(e) {
	for (let t of Array.from(e.childNodes)) {
		if (t.nodeType !== 1) continue;
		let e = t;
		if (e.tagName.toUpperCase() === "ANNOTATION" && Lt.test((e.getAttribute("encoding") ?? "").trim())) return It(e);
		let n = Rt(e);
		if (n !== null) return n;
	}
	return null;
}
var zt = /^\(?[\dA-Za-z]{1,4}[.)]$/;
function Bt(e) {
	let t = /^\s*([\d.]+)\s*(px|pt)?\s*$/i.exec(e ?? "");
	return t ? Math.round(Number(t[1]) * (t[2]?.toLowerCase() === "pt" ? 1 : .75) * 10) / 10 : 0;
}
function Vt(e) {
	let t = [...e.matchAll(/(?:^|;)\s*border\s*:\s*([^;]*)/gi)].at(-1)?.[1].trim();
	return t ? !t.split(/\s+/).some((e) => /^(?:none|hidden|(?:0+(?:\.0*)?|\.0+)[a-z%]*)$/i.test(e)) : !1;
}
function Ht(e, t = !0, n) {
	return Yt(t && typeof DOMParser < "u" ? new DOMParser().parseFromString(e, "text/html").body : dn(e), {}, !!n, !!n?.tables, !!n?.layout);
}
var Ut = /* @__PURE__ */ new Set([
	...kt,
	"TD",
	"TH",
	"TFOOT",
	"CENTER",
	"BODY",
	"HTML",
	"MAIN",
	"NAV",
	"ASIDE"
]);
function Wt(e, t, n) {
	let r = Nt(e, t);
	if (n && Ut.has(e.tagName)) {
		let n = r.hl === t.hl ? jt(e.getAttribute("bgcolor")) : r.hl;
		n && (r.box = n), r.hl = t.hl;
	}
	return r;
}
var Gt = (e, t) => Array.from(e.childNodes).some((e) => e.nodeType === 1 && (t.has(e.tagName) || Gt(e, t))), Kt = /* @__PURE__ */ new Set(["TABLE"]), qt = /* @__PURE__ */ new Set(["TABLE", "IMG"]), Jt = (e) => Gt(e, Kt) && Xt(e).every((e) => Zt(e).filter((e) => It(e).trim() || Gt(e, qt)).length <= 1);
function Yt(e, t, n, r, i = !1) {
	let a = [], o = null, s = (e = {}) => (o = {
		runs: [],
		...e
	}, a.push(o), o), c = null, l = (e, t, d, f, p) => {
		for (let m of Array.from(e.childNodes)) {
			if (m.nodeType === 3) {
				let e = m.textContent ?? "";
				if (p || (e = e.replace(/[\s ]+/g, (e) => e.includes("\xA0") && e.length === 1 ? "\xA0" : " ")), !e || !p && !o && !e.trim()) continue;
				(o ?? s()).runs.push(Ft(e, t));
				continue;
			}
			if (m.nodeType !== 1) continue;
			let e = m;
			if (At.has(e.tagName)) continue;
			let h = e.getAttribute("style") ?? "";
			if (/mso-list:\s*ignore/i.test(h)) {
				o && u.set(o, It(e).replace(/\s+/g, ""));
				continue;
			}
			if (e.tagName === "BR") {
				(o ?? s()).runs.push(Ft("\n", t));
				continue;
			}
			if (e.tagName.toUpperCase() === "MATH") {
				let n = Rt(e);
				if (n !== null) {
					let r = {
						tex: n,
						delim: e.getAttribute("display") === "block" ? "$$" : "$"
					};
					(o ?? s()).runs.push({
						t: "ref",
						text: n.trim(),
						s: t.sz ? { sz: t.sz } : {},
						math: r
					});
					continue;
				}
			}
			if (e.tagName === "IMG" && n) {
				let t = (e.getAttribute("src") ?? "").trim();
				if (Dt.test(t) && t.length <= Ot) {
					let n = e.style;
					(o ?? s()).runs.push({
						t: "img",
						target: t,
						w: Bt(e.getAttribute("width") ?? n.width),
						h: Bt(e.getAttribute("height") ?? n.height),
						alt: e.getAttribute("alt") || void 0
					});
				}
				continue;
			}
			if (e.tagName === "TABLE" && r) {
				if (o = null, i && Jt(e)) {
					let n = Wt(e, t, !0);
					for (let t of Xt(e)) for (let e of Zt(t)) l(e, Wt(e, Wt(t, n, !0), !0), d, f, p), o = null;
					continue;
				}
				let r = /^\s*[1-9]/.test(e.getAttribute("border") ?? "") || Vt(e.getAttribute("style") ?? "");
				a.push({
					runs: [],
					table: Qt(e, t, n, i),
					...r ? { border: r } : {}
				});
				continue;
			}
			if (e.tagName === "TD" || e.tagName === "TH") {
				o && o.runs.length && o.runs.push(Ft("	", t)), l(e, Wt(e, t, i), d, f, p);
				continue;
			}
			let g = Wt(e, t, i);
			if (kt.has(e.tagName)) {
				let t = e.tagName === "UL" || e.tagName === "OL", n = e.tagName === "UL" ? "bullet" : e.tagName === "OL" ? "number" : d, r = t ? f + 1 : f, i;
				if (!t && e.tagName !== "TABLE" && e.tagName !== "TBODY" && e.tagName !== "THEAD") {
					let t = /^H([1-6])$/.exec(e.tagName);
					i = s({
						heading: t ? Number(t[1]) : void 0,
						list: e.tagName === "LI" ? n ?? "bullet" : void 0,
						level: e.tagName === "LI" && f > 1 ? f - 1 : void 0
					}), e.tagName === "LI" && c?.depth === f && (i.start = c.n, c = null);
				}
				if (e.tagName === "OL") {
					let t = Number(e.getAttribute("start") ?? 1);
					c = {
						depth: r,
						n: Number.isInteger(t) && t >= 0 && t <= 32767 ? t : 1
					};
				}
				l(e, g, n, r, p || e.tagName === "PRE");
				let a = i && !i.list && !i.heading ? /mso-list:\s*[^;]*?level(\d+)/i.exec(h) : null;
				i && a && (i.list = zt.test(u.get(i) ?? "") ? "number" : "bullet", Number(a[1]) > 1 && (i.level = Math.min(8, Number(a[1]) - 1))), o = null;
			} else l(e, g, d, f, p);
		}
	}, u = /* @__PURE__ */ new Map();
	l(e, t, void 0, 0, !1);
	for (let e of a) {
		let t = e.runs[0];
		t?.t === "text" && (t.text = t.text.replace(/^ +/, ""));
		let n = e.runs[e.runs.length - 1];
		n?.t === "text" && (n.text = n.text.replace(/ +$/, "")), e.runs = e.runs.filter((e) => e.t !== "text" || e.text);
	}
	let d = (e) => !e.runs.length && !e.table;
	for (; a.length && d(a[0]);) a.shift();
	for (; a.length && d(a[a.length - 1]);) a.pop();
	return a;
}
function Xt(e) {
	let t = [], n = (e) => {
		for (let r of Array.from(e.childNodes)) {
			if (r.nodeType !== 1) continue;
			let e = r.tagName;
			e === "TR" ? t.push(r) : (e === "THEAD" || e === "TBODY" || e === "TFOOT") && n(r);
		}
	};
	return n(e), t;
}
var Zt = (e) => Array.from(e.childNodes).filter((e) => e.nodeType === 1 && (e.tagName === "TD" || e.tagName === "TH"));
function Qt(e, t, n, r = !1) {
	let i = (e, t, n) => Math.max(1, Math.min(n, parseInt(e.getAttribute(t) ?? "1", 10) || 1)), a = Wt(e, t, r);
	return Xt(e).map((e) => Zt(e).map((t) => {
		let o = jt(t.style.backgroundColor) ?? jt(t.getAttribute("bgcolor")) ?? jt(e.style.backgroundColor) ?? jt(e.getAttribute("bgcolor"));
		return {
			colSpan: i(t, "colspan", 64),
			rowSpan: i(t, "rowspan", 1e3),
			paras: Yt(t, Wt(t, a, r), n, !1, r),
			...o ? { fill: o } : {}
		};
	}));
}
var $t = /* @__PURE__ */ new Set([
	"AREA",
	"BASE",
	"BR",
	"COL",
	"EMBED",
	"HR",
	"IMG",
	"INPUT",
	"KEYGEN",
	"LINK",
	"META",
	"PARAM",
	"SOURCE",
	"TRACK",
	"WBR"
]), en = /* @__PURE__ */ new Set([
	"SCRIPT",
	"STYLE",
	"TEXTAREA",
	"TITLE",
	"XMP",
	"IFRAME",
	"NOEMBED",
	"NOFRAMES",
	"NOSCRIPT"
]), tn = /* @__PURE__ */ new Set([
	"BASE",
	"LINK",
	"META",
	"NOSCRIPT",
	"SCRIPT",
	"STYLE",
	"TEMPLATE",
	"TITLE"
]), nn = /* @__PURE__ */ new Set(/* @__PURE__ */ "ADDRESS.ARTICLE.ASIDE.BLOCKQUOTE.DD.DETAILS.DIV.DL.DT.FIELDSET.FIGCAPTION.FIGURE.FOOTER.FORM.H1.H2.H3.H4.H5.H6.HEADER.HGROUP.HR.LI.MAIN.MENU.NAV.OL.P.PRE.SECTION.TABLE.UL".split(".")), rn = [
	"TABLE",
	"TD",
	"TH",
	"CAPTION",
	"HTML",
	"TEMPLATE",
	"OBJECT",
	"BUTTON"
], an = /^H[1-6]$/, on = e({
	...Object.fromEntries("nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml".split(" ").map((e, t) => [e, 160 + t])),
	amp: 38,
	lt: 60,
	gt: 62,
	quot: 34,
	apos: 39,
	OElig: 338,
	oelig: 339,
	Scaron: 352,
	scaron: 353,
	Yuml: 376,
	fnof: 402,
	circ: 710,
	tilde: 732,
	ensp: 8194,
	emsp: 8195,
	thinsp: 8201,
	zwnj: 8204,
	zwj: 8205,
	lrm: 8206,
	rlm: 8207,
	ndash: 8211,
	mdash: 8212,
	lsquo: 8216,
	rsquo: 8217,
	sbquo: 8218,
	ldquo: 8220,
	rdquo: 8221,
	bdquo: 8222,
	dagger: 8224,
	Dagger: 8225,
	bull: 8226,
	hellip: 8230,
	permil: 8240,
	prime: 8242,
	Prime: 8243,
	lsaquo: 8249,
	rsaquo: 8250,
	euro: 8364,
	trade: 8482,
	larr: 8592,
	uarr: 8593,
	rarr: 8594,
	darr: 8595,
	harr: 8596,
	minus: 8722,
	infin: 8734,
	ne: 8800,
	le: 8804,
	ge: 8805
});
function sn(e) {
	return e.includes("&") ? e.replace(/&(?:#(\d{1,7})|#[xX]([0-9a-fA-F]{1,6})|([A-Za-z][A-Za-z0-9]{1,7}));?/g, (e, t, n, r) => {
		if (r) return on[r] ? String.fromCharCode(on[r]) : e;
		let i = t ? Number(t) : parseInt(n, 16);
		return i > 0 && i <= 1114111 && (i < 55296 || i > 57343) ? String.fromCodePoint(i) : "�";
	}) : e;
}
function cn(e) {
	let t = {};
	if (!e) return t;
	for (let n of e.split(";")) {
		let e = n.indexOf(":");
		if (e < 0) continue;
		let r = n.slice(0, e).trim().toLowerCase(), i = n.slice(e + 1).replace(/!\s*important\s*$/i, "").trim();
		if (i && (t[r.replace(/-([a-z])/g, (e, t) => t.toUpperCase())] = i, r === "background")) {
			let e = /#[0-9a-f]{3}(?:[0-9a-f]{3})?\b|rgba?\([^)]*\)/i.exec(i);
			e && (t.backgroundColor ??= e[0]);
		}
	}
	return t;
}
var ln = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
function un(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let e of t.matchAll(ln)) {
		let t = e[1].toLowerCase();
		n.has(t) || n.set(t, sn(e[2] ?? e[3] ?? e[4] ?? ""));
	}
	return {
		nodeType: 1,
		tagName: e,
		textContent: null,
		childNodes: [],
		style: cn(n.get("style") ?? null),
		getAttribute: (e) => n.get(e.toLowerCase()) ?? null
	};
}
function dn(e) {
	let t = un("#ROOT", ""), n = [t], r = () => n[n.length - 1], i = (e) => void (n.length = Math.max(e, 1)), a = (e, t) => {
		for (let r = n.length - 1; r > 0; r--) {
			let a = n[r].tagName;
			if (e.includes(a)) return i(r);
			if (t.includes(a)) return;
		}
	}, o = () => a(["HEAD"], []), s = (e) => {
		if (!e) return;
		/\S/.test(e) && o();
		let t = sn(e), n = r().childNodes, i = n[n.length - 1];
		i?.nodeType === 3 ? n[n.length - 1] = {
			nodeType: 3,
			textContent: i.textContent + t,
			childNodes: []
		} : n.push({
			nodeType: 3,
			textContent: t,
			childNodes: []
		});
	}, c = (e, t) => {
		!tn.has(e) && e !== "HEAD" && e !== "HTML" && o(), nn.has(e) && a(["P"], rn), e === "LI" ? a(["LI"], [
			...rn,
			"UL",
			"OL"
		]) : e === "DD" || e === "DT" ? a(["DD", "DT"], [...rn, "DL"]) : e === "TR" ? a(["TR"], [
			"TABLE",
			"THEAD",
			"TBODY",
			"TFOOT"
		]) : e === "TD" || e === "TH" ? a(["TD", "TH"], ["TR", "TABLE"]) : e === "THEAD" || e === "TBODY" || e === "TFOOT" ? a([
			"THEAD",
			"TBODY",
			"TFOOT"
		], ["TABLE"]) : e === "OPTION" ? a(["OPTION"], ["SELECT"]) : an.test(e) && an.test(r().tagName) && n.pop();
		let i = un(e, t);
		r().childNodes.push(i), !$t.has(e) && n.length < Et && n.push(i);
	}, l = e.length, u = +(e.charCodeAt(0) === 65279);
	for (; u < l;) {
		let t = e.indexOf("<", u);
		if (t < 0) {
			s(e.slice(u));
			break;
		}
		if (s(e.slice(u, t)), u = t, e.startsWith("<!--", u)) {
			let t = e.indexOf("-->", u + 4);
			u = t < 0 ? l : t + 3;
			continue;
		}
		let r = e[u + 1];
		if (r === "!" || r === "?") {
			let t = e.indexOf(">", u);
			u = t < 0 ? l : t + 1;
			continue;
		}
		let a = r === "/", o = u + (a ? 2 : 1), d = /^[A-Za-z][^\s/>]*/.exec(e.slice(o, o + 64));
		if (!d) {
			s("<"), u++;
			continue;
		}
		let f = o + d[0].length;
		for (let t = ""; f < l; f++) {
			let n = e[f];
			if (t) n === t && (t = "");
			else if (n === "\"" || n === "'") t = n;
			else if (n === ">") break;
		}
		let p = d[0].toUpperCase(), m = e.slice(o + d[0].length, f);
		if (u = f + 1, a) {
			for (let e = n.length - 1; e > 0; e--) if (n[e].tagName === p) {
				i(e);
				break;
			}
		} else if (c(p, m), en.has(p)) {
			let t = RegExp(`</${p}[\\s/>]`, "ig");
			t.lastIndex = u;
			let r = t.exec(e), i = e.slice(u, r ? r.index : l);
			p === "TEXTAREA" && s(i.replace(/^\r?\n/, "")), n.pop(), u = r && e.indexOf(">", r.index) + 1 || l;
		} else (p === "PRE" || p === "LISTING") && (e[u] === "\r" && u++, e[u] === "\n" && u++);
	}
	return t;
}
// src/core/svgfile.ts
var fn = "http://www.w3.org/2000/svg", pn = "http://www.w3.org/1999/xlink", mn = (e) => /^﻿?\s*(?:<\?xml[^>]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE\s+svg[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg[\s/>]/i.test(e);
function hn(e) {
	let t = /<svg(?=[\s/>])/i.exec(e);
	if (!t) return null;
	let n = "", r = t.index + 4;
	for (; r < e.length; r++) {
		let t = e[r];
		if (n) t === n && (n = "");
		else if (t === "\"" || t === "'") n = t;
		else if (t === ">") break;
	}
	return r >= e.length ? null : {
		at: t.index + 4,
		attrs: e.slice(t.index + 4, e[r - 1] === "/" ? r - 1 : r)
	};
}
function gn(e, t) {
	let n = RegExp(`(?:^|\\s)${t}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, "i").exec(e);
	return n ? n[1] ?? n[2] ?? n[3] : void 0;
}
var _n = e({
	"": 1,
	px: 1,
	pt: 96 / 72,
	pc: 16,
	in: 96,
	cm: 96 / 2.54,
	mm: 96 / 25.4,
	q: 96 / 101.6,
	em: 16,
	ex: 8
});
function vn(e) {
	if (e === void 0) return;
	let t = /^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([a-z%]*)\s*$/i.exec(e);
	if (!t) return;
	let n = _n[t[2].toLowerCase()];
	if (n === void 0) return;
	let r = +t[1] * n;
	return r > 0 && isFinite(r) ? r : void 0;
}
function yn(e) {
	let t = (e ?? "").trim().split(/[\s,]+/).map(Number);
	return t.length === 4 && t.every(isFinite) && t[2] > 0 && t[3] > 0 ? {
		w: t[2],
		h: t[3]
	} : void 0;
}
function bn(e) {
	let t = hn(e);
	if (!t) throw Error("no <svg> element");
	let n = yn(gn(t.attrs, "viewBox")), r = vn(gn(t.attrs, "width")), i = vn(gn(t.attrs, "height"));
	n && (r && !i ? i = r * n.h / n.w : i && !r ? r = i * n.w / n.h : !r && !i && ({w: r, h: i} = n));
	let a = "";
	/(?:^|\s)xmlns\s*=/.test(t.attrs) || (a += ` xmlns="${fn}"`), /\bxlink:/.test(e) && !/(?:^|\s)xmlns:xlink\s*=/.test(t.attrs) && (a += ` xmlns:xlink="${pn}"`);
	let o = a ? e.slice(0, t.at) + a + e.slice(t.at) : e, s = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(e)?.[1], c = s ? sn(s.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim() : "";
	return {
		svg: o,
		w: r ?? 300,
		h: i ?? 150,
		alt: c || "SVG picture"
	};
}
async function xn(e) {
	if (!/^image\/svg/i.test(e.type)) return URL.createObjectURL(e);
	let t = new Uint8Array(await e.arrayBuffer()), n = "";
	for (let e = 0; e < t.length; e += 32768) n += String.fromCharCode(...t.subarray(e, e + 32768));
	return `data:image/svg+xml;base64,${btoa(n)}`;
}
// src/core/color.ts
var Sn = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i, Cn = /^(?:rgb|hsl)a?\([-+.,%/\s0-9]{1,80}\)$/i, wn = /^[a-z]{3,30}$/i;
function Tn(e) {
	if (typeof e != "string" || e.length > 100) return;
	let t = e.trim();
	return Sn.test(t) || Cn.test(t) || wn.test(t) ? t : void 0;
}
var En = "-?\\d+(?:\\.\\d+)?(?:e[-+]?\\d+)?", Dn = RegExp(`^(?:linear-gradient\\(${En}deg|radial-gradient\\(circle)(?:,\\s*(?:#[0-9a-f]{3,8}|rgba?\\([-.,\\s0-9]{1,60}\\))(?:\\s+${En}%)?){1,400}\\)$`, "i");
function On(e) {
	let t = Tn(e);
	if (t !== void 0 || typeof e != "string" || e.length > 2e4) return t;
	let n = e.trim();
	return Dn.test(n) ? n : void 0;
}
function kn(e) {
	if (typeof e == "string") {
		if (/^[0-9a-f]{6}$/i.test(e)) return "#" + e.toLowerCase();
		if (/^[0-9a-f]{8}$/i.test(e)) return "#" + e.slice(2).toLowerCase();
		if (/^[0-9a-f]{3}$/i.test(e)) return "#" + e.toLowerCase().replace(/./g, "$&$&");
	}
}
function An(e) {
	let t = typeof e == "string" ? e.replace(/^#/, "") : "";
	return (t.length === 8 ? void 0 : kn(t))?.slice(1).toUpperCase();
}
function jn(e) {
	let t = e.replace("#", ""), n = t.length === 8 ? t.slice(2) : t.padStart(6, "0").slice(0, 6);
	return [
		parseInt(n.slice(0, 2), 16) || 0,
		parseInt(n.slice(2, 4), 16) || 0,
		parseInt(n.slice(4, 6), 16) || 0
	];
}
function Mn([e, t, n]) {
	let r = (e) => Math.max(0, Math.min(255, Math.round(e))).toString(16).padStart(2, "0");
	return "#" + r(e) + r(t) + r(n);
}
function Nn([e, t, n]) {
	e /= 255, t /= 255, n /= 255;
	let r = Math.max(e, t, n), i = Math.min(e, t, n), a = (r + i) / 2;
	if (r === i) return [
		0,
		0,
		a
	];
	let o = r - i, s = a > .5 ? o / (2 - r - i) : o / (r + i), c = 0;
	return c = r === e ? (t - n) / o + (t < n ? 6 : 0) : r === t ? (n - e) / o + 2 : (e - t) / o + 4, [
		c / 6,
		s,
		a
	];
}
function Pn([e, t, n]) {
	if (t === 0) return [
		n * 255,
		n * 255,
		n * 255
	];
	let r = n < .5 ? n * (1 + t) : n + t - n * t, i = 2 * n - r, a = (e) => (e < 0 && (e += 1), e > 1 && --e, e < 1 / 6 ? i + (r - i) * 6 * e : e < 1 / 2 ? r : e < 2 / 3 ? i + (r - i) * (2 / 3 - e) * 6 : i);
	return [
		a(e + 1 / 3) * 255,
		a(e) * 255,
		a(e - 1 / 3) * 255
	];
}
var Fn = (e) => Math.max(0, Math.min(1, e));
function In(e, t) {
	if (!t) return e;
	let n = Nn(jn(e));
	return n[2] = t < 0 ? n[2] * (1 + t) : n[2] * (1 - t) + t, Mn(Pn(n));
}
var Ln = (() => {
	let t = "aliceblue f0f8ff antiquewhite faebd7 aqua 00ffff aquamarine 7fffd4 azure f0ffff beige f5f5dc bisque ffe4c4 black 000000 blanchedalmond ffebcd blue 0000ff blueviolet 8a2be2 brown a52a2a burlywood deb887 cadetblue 5f9ea0 chartreuse 7fff00 chocolate d2691e coral ff7f50 cornflowerblue 6495ed cornsilk fff8dc crimson dc143c cyan 00ffff darkblue 00008b darkcyan 008b8b darkgoldenrod b8860b darkgray a9a9a9 darkgreen 006400 darkgrey a9a9a9 darkkhaki bdb76b darkmagenta 8b008b darkolivegreen 556b2f darkorange ff8c00 darkorchid 9932cc darkred 8b0000 darksalmon e9967a darkseagreen 8fbc8f darkslateblue 483d8b darkslategray 2f4f4f darkslategrey 2f4f4f darkturquoise 00ced1 darkviolet 9400d3 deeppink ff1493 deepskyblue 00bfff dimgray 696969 dimgrey 696969 dodgerblue 1e90ff firebrick b22222 floralwhite fffaf0 forestgreen 228b22 fuchsia ff00ff gainsboro dcdcdc ghostwhite f8f8ff gold ffd700 goldenrod daa520 gray 808080 green 008000 greenyellow adff2f grey 808080 honeydew f0fff0 hotpink ff69b4 indianred cd5c5c indigo 4b0082 ivory fffff0 khaki f0e68c lavender e6e6fa lavenderblush fff0f5 lawngreen 7cfc00 lemonchiffon fffacd lightblue add8e6 lightcoral f08080 lightcyan e0ffff lightgoldenrodyellow fafad2 lightgray d3d3d3 lightgreen 90ee90 lightgrey d3d3d3 lightpink ffb6c1 lightsalmon ffa07a lightseagreen 20b2aa lightskyblue 87cefa lightslategray 778899 lightslategrey 778899 lightsteelblue b0c4de lightyellow ffffe0 lime 00ff00 limegreen 32cd32 linen faf0e6 magenta ff00ff maroon 800000 mediumaquamarine 66cdaa mediumblue 0000cd mediumorchid ba55d3 mediumpurple 9370db mediumseagreen 3cb371 mediumslateblue 7b68ee mediumspringgreen 00fa9a mediumturquoise 48d1cc mediumvioletred c71585 midnightblue 191970 mintcream f5fffa mistyrose ffe4e1 moccasin ffe4b5 navajowhite ffdead navy 000080 oldlace fdf5e6 olive 808000 olivedrab 6b8e23 orange ffa500 orangered ff4500 orchid da70d6 palegoldenrod eee8aa palegreen 98fb98 paleturquoise afeeee palevioletred db7093 papayawhip ffefd5 peachpuff ffdab9 peru cd853f pink ffc0cb plum dda0dd powderblue b0e0e6 purple 800080 red ff0000 rosybrown bc8f8f royalblue 4169e1 saddlebrown 8b4513 salmon fa8072 sandybrown f4a460 seagreen 2e8b57 seashell fff5ee sienna a0522d silver c0c0c0 skyblue 87ceeb slateblue 6a5acd slategray 708090 slategrey 708090 snow fffafa springgreen 00ff7f steelblue 4682b4 tan d2b48c teal 008080 thistle d8bfd8 tomato ff6347 turquoise 40e0d0 violet ee82ee wheat f5deb3 white ffffff whitesmoke f5f5f5 yellow ffff00 yellowgreen 9acd32 ".split(" "), n = e({});
	for (let e = 0; e + 1 < t.length; e += 2) n[t[e]] = "#" + t[e + 1];
	return n;
})();
function Rn(e) {
	return Ln[(e ?? "").replace(/^dk/, "dark").replace(/^lt/, "light").replace(/^med/, "medium").toLowerCase()] ?? "#000000";
}
var zn = e({
	bg1: "lt1",
	tx1: "dk1",
	bg2: "lt2",
	tx2: "dk2"
}), Bn = /* @__PURE__ */ new Set([
	"srgbClr",
	"schemeClr",
	"sysClr",
	"prstClr",
	"scrgbClr",
	"hslClr"
]);
function Vn(e, n) {
	let r;
	switch (e.n) {
		case "srgbClr":
			r = e.a.val === void 0 ? "#000000" : kn(e.a.val);
			break;
		case "sysClr":
			r = kn(e.a.lastClr) ?? (e.a.val === "window" ? "#ffffff" : "#000000");
			break;
		case "prstClr":
			r = Rn(e.a.val);
			break;
		case "scrgbClr":
			r = Mn([
				(D(e.a.r) ?? 0) / 1e5 * 255,
				(D(e.a.g) ?? 0) / 1e5 * 255,
				(D(e.a.b) ?? 0) / 1e5 * 255
			]);
			break;
		case "hslClr":
			r = Mn(Pn([
				(D(e.a.hue) ?? 0) / 216e5,
				(D(e.a.sat) ?? 0) / 1e5,
				(D(e.a.lum) ?? 0) / 1e5
			]));
			break;
		case "schemeClr": {
			let i = e.a.val;
			if (i === "phClr") r = n.phClr;
			else {
				let e = t(n.clrMap, i) ?? zn[i] ?? i;
				r = t(n.theme?.colors, e) ?? t(n.theme?.colors, i);
			}
			break;
		}
	}
	if (r && Tn(r) !== void 0) return Hn(r, e);
}
function Hn(e, t) {
	if (!t.c.length) return e;
	let n = jn(e), r = 1;
	for (let e of t.c) {
		let t = (D(e.a.val) ?? 0) / 1e5;
		switch (e.n) {
			case "alpha":
				r = t;
				break;
			case "lumMod": {
				let e = Nn(n);
				e[2] = Fn(e[2] * t), n = Pn(e);
				break;
			}
			case "lumOff": {
				let e = Nn(n);
				e[2] = Fn(e[2] + t), n = Pn(e);
				break;
			}
			case "satMod": {
				let e = Nn(n);
				e[1] = Fn(e[1] * t), n = Pn(e);
				break;
			}
			case "tint":
				n = n.map((e) => e + (255 - e) * (1 - t));
				break;
			case "shade":
				n = n.map((e) => e * t);
				break;
			case "inv":
				n = n.map((e) => 255 - e);
				break;
			case "gray": {
				let e = n[0] * .3 + n[1] * .59 + n[2] * .11;
				n = [
					e,
					e,
					e
				];
				break;
			}
		}
	}
	let i = Mn(n);
	if (r >= 1) return i;
	let [a, o, s] = jn(i);
	return `rgba(${a},${o},${s},${+r.toFixed(3)})`;
}
function Un(e, t) {
	if (e) {
		for (let n of e.c) if (Bn.has(n.n)) return Vn(n, t);
	}
}
var Wn = "000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 800000 008000 000080 808000 800080 008080 C0C0C0 808080 9999FF 993366 FFFFCC CCFFFF 660066 FF8080 0066CC CCCCFF 000080 FF00FF FFFF00 00FFFF 800080 800000 008080 0000FF 00CCFF CCFFFF CCFFCC FFFF99 99CCFF FF99CC CC99FF FFCC99 3366FF 33CCCC 99CC00 FFCC00 FF9900 FF6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333".split(" ").map((e) => "#" + e), Gn = [
	"lt1",
	"dk1",
	"lt2",
	"dk2",
	"accent1",
	"accent2",
	"accent3",
	"accent4",
	"accent5",
	"accent6",
	"hlink",
	"folHlink"
];
function Kn(e, n, r = Wn) {
	if (!e || e.a.auto === "1" || e.a.auto === "true") return;
	let i;
	if (e.a.rgb) i = kn(e.a.rgb);
	else if (e.a.theme !== void 0) i = t(n?.colors, Gn[Number(e.a.theme)]);
	else if (e.a.indexed !== void 0) {
		let t = Number(e.a.indexed);
		if (t === 64 || t === 65) return;
		i = r[t];
	}
	if (!i || Tn(i) === void 0) return;
	let a = D(e.a.tint) ?? 0;
	return a ? In(i, a) : i.toLowerCase();
}
function qn(e) {
	let t = C(S(S(e, "colors"), "indexedColors"), "rgbColor");
	return t.length ? t.map((e, t) => kn(e.a.rgb) ?? Wn[t] ?? "#000000") : Wn;
}
// src/core/docx/styles.ts
var Jn = e({
	yellow: "#ffff00",
	green: "#00ff00",
	cyan: "#00ffff",
	magenta: "#ff00ff",
	blue: "#0000ff",
	red: "#ff0000",
	darkBlue: "#000080",
	darkCyan: "#008080",
	darkGreen: "#008000",
	darkMagenta: "#800080",
	darkRed: "#800000",
	darkYellow: "#808000",
	darkGray: "#808080",
	lightGray: "#c0c0c0",
	black: "#000000",
	white: "#ffffff"
}), Yn = (e) => e && e !== "auto" && /^[0-9a-fA-F]{6}$/.test(e) ? "#" + e.toLowerCase() : void 0;
function Xn(e) {
	if (e) return Yn(e.a.fill) ?? (e.a.val === "solid" ? Yn(e.a.color) : void 0);
}
var Zn = e({
	single: "solid",
	thick: "solid",
	double: "double",
	dotted: "dotted",
	dashed: "dashed",
	dotDash: "dashed",
	dotDotDash: "dotted",
	triple: "double",
	thinThickSmallGap: "double",
	thickThinSmallGap: "double",
	wave: "solid",
	dashSmallGap: "dashed",
	outset: "outset",
	inset: "inset"
});
function Qn(e) {
	if (!e) return;
	let t = e.a.val;
	if (!t || t === "nil" || t === "none") return null;
	let n = Math.max(.5, (D(e.a.sz) ?? 4) / 8), r = D(e.a.space);
	return {
		w: t === "double" ? Math.max(n, 2.25) : n,
		style: Zn[t] ?? "solid",
		color: Yn(e.a.color) ?? "#000000",
		...r ? { space: Math.max(0, Math.min(r, 31)) } : {}
	};
}
var $n = (e) => e === null ? "none" : e ? `${e.w}pt ${e.style} ${e.color}` : void 0;
function er(e, t) {
	let n = e.a.asciiTheme ?? e.a.hAnsiTheme;
	return n ? n.startsWith("major") ? t.major : t.minor : e.a.ascii ?? e.a.hAnsi ?? e.a.cs ?? e.a.eastAsia;
}
var tr = (e, t) => lt(er(e, t));
function nr(e, t) {
	let n = {};
	if (!e) return n;
	for (let r of e.c) switch (r.n) {
		case "b":
			n.b = O(r);
			break;
		case "i":
			n.i = O(r);
			break;
		case "strike":
			n.strike = O(r);
			break;
		case "dstrike":
			n.dstrike = O(r);
			break;
		case "caps":
			n.caps = O(r);
			break;
		case "smallCaps":
			n.smallCaps = O(r);
			break;
		case "vanish":
			n.vanish = O(r);
			break;
		case "u":
			n.u = r.a.val ?? "single";
			break;
		case "color": {
			let e = Yn(r.a.val);
			e && (n.color = e);
			break;
		}
		case "sz": {
			let e = D(r.a.val);
			e && (n.sz = e / 2);
			break;
		}
		case "rFonts": {
			let e = tr(r, t);
			e && (n.font = e);
			break;
		}
		case "highlight": {
			let e = Jn[r.a.val];
			e && (n.hl = e);
			break;
		}
		case "shd": {
			let e = Xn(r);
			e && (n.shd = e);
			break;
		}
		case "vertAlign":
			n.va = r.a.val === "superscript" ? "sup" : r.a.val === "subscript" ? "sub" : void 0;
			break;
		case "spacing": {
			let e = D(r.a.val);
			e && (n.spacing = e / 20);
			break;
		}
	}
	return n;
}
function rr(e) {
	let t = {}, n = { ps: t };
	if (!e) return n;
	for (let r of e.c) switch (r.n) {
		case "pStyle":
			n.styleId = r.a.val;
			break;
		case "numPr": {
			let e = S(r, "numId")?.a.val;
			e !== void 0 && (n.numPr = {
				numId: e,
				ilvl: D(S(r, "ilvl")?.a.val, 0)
			});
			break;
		}
		case "jc": {
			let e = r.a.val;
			t.align = e === "center" ? "center" : e === "right" || e === "end" ? "right" : e === "both" ? "justify" : e === "distribute" ? "distribute" : "left";
			break;
		}
		case "tabs": {
			let e = [];
			for (let t of C(r, "tab")) {
				let n = D(t.a.pos), r = t.a.val;
				if (n === void 0 || r === "bar" || e.length >= 200) continue;
				let i = r === "clear" ? "clear" : r === "center" ? "center" : r === "right" || r === "end" ? "right" : r === "decimal" ? "decimal" : "left", a = sr(t.a.leader);
				e.push(a ? {
					pos: n / 20,
					a: i,
					ld: a
				} : {
					pos: n / 20,
					a: i
				});
			}
			e.length && (t.tabs = e.sort((e, t) => e.pos - t.pos));
			break;
		}
		case "ind": {
			let e = D(r.a.left ?? r.a.start), n = D(r.a.right ?? r.a.end);
			e !== void 0 && (t.indL = e / 20), n !== void 0 && (t.indR = n / 20);
			let i = D(r.a.hanging), a = D(r.a.firstLine);
			i === void 0 ? a !== void 0 && (t.indFirst = a / 20) : t.indFirst = -i / 20;
			break;
		}
		case "spacing": {
			let e = D(r.a.before), n = D(r.a.after);
			r.a.beforeAutospacing === "1" || r.a.beforeAutospacing === "true" ? t.before = 14 : e !== void 0 && (t.before = e / 20), r.a.afterAutospacing === "1" || r.a.afterAutospacing === "true" ? t.after = 14 : n !== void 0 && (t.after = n / 20);
			let i = D(r.a.line);
			if (i !== void 0) {
				let e = r.a.lineRule ?? "auto";
				t.lineRule = e, t.line = e === "auto" ? i / 240 : i / 20;
			}
			break;
		}
		case "shd": {
			let e = Xn(r);
			e && (t.shd = e);
			break;
		}
		case "pBdr": {
			let e = Qn(S(r, "top")), n = Qn(S(r, "bottom")), i = Qn(S(r, "left") ?? S(r, "start")), a = Qn(S(r, "right") ?? S(r, "end"));
			e && (t.bTop = e), n && (t.bBottom = n), i && (t.bLeft = i), a && (t.bRight = a);
			break;
		}
		case "keepNext":
			t.keepNext = O(r);
			break;
		case "keepLines":
			t.keepLines = O(r);
			break;
		case "widowControl":
			t.widowControl = O(r);
			break;
		case "contextualSpacing":
			t.contextual = O(r);
			break;
		case "bidi":
			t.bidi = O(r);
			break;
		case "pageBreakBefore":
			t.pageBreakBefore = O(r);
			break;
		case "outlineLvl":
			t.outline = D(r.a.val);
			break;
		case "sectPr": n.sectPr = r;
	}
	return n;
}
var ir = (...e) => Object.assign({}, ...e.filter(Boolean));
function ar(...e) {
	let t = ir(...e), n = e.flatMap((e) => e?.tabs ? [e.tabs] : []);
	if (n.length > 1) {
		let e = /* @__PURE__ */ new Map();
		for (let t of n) for (let n of t) e.set(Math.round(n.pos * 20), n);
		t.tabs = [...e.values()].sort((e, t) => e.pos - t.pos);
	}
	return t;
}
var or = e({
	dot: "dot",
	hyphen: "hyphen",
	underscore: "underscore",
	heavy: "underscore",
	middleDot: "middleDot"
}), sr = (e) => e ? or[e] : void 0, cr = e({
	normal: "normal",
	title: "title",
	subtitle: "subtitle",
	"heading 1": "h1",
	"heading 2": "h2",
	"heading 3": "h3",
	"heading 4": "h4",
	"heading 5": "h5",
	"heading 6": "h6",
	heading1: "h1",
	heading2: "h2",
	heading3: "h3",
	heading4: "h4",
	heading5: "h5",
	heading6: "h6"
}), lr = (e) => e ? `Source Code (${e})` : "Source Code";
function ur(e) {
	let t = /^source ?code(?: \((.*)\))?$/i.exec(e.trim());
	return t ? t[1] ?? "" : void 0;
}
function dr(e) {
	let t = e.a.styleId;
	if (t) return {
		id: t,
		type: e.a.type ?? "paragraph",
		basedOn: S(e, "basedOn")?.a.val,
		el: e,
		isDefault: e.a.default === "1" || e.a.default === "true",
		name: S(e, "name")?.a.val ?? t,
		next: S(e, "next")?.a.val,
		quick: !!S(e, "qFormat"),
		hidden: !!S(e, "semiHidden") || !!S(e, "hidden")
	};
}
var fr = class {
	theme;
	defs = /* @__PURE__ */ new Map();
	paraCache = /* @__PURE__ */ new Map();
	charCache = /* @__PURE__ */ new Map();
	tblCache = /* @__PURE__ */ new Map();
	codeCache = /* @__PURE__ */ new Map();
	defaultPara;
	defaultTable;
	docRs = {};
	docPs = {};
	constructor(e, t) {
		if (this.theme = t, !e) return;
		let n = S(e, "docDefaults");
		this.docRs = nr(w(n, "rPrDefault", "rPr"), t), this.docPs = rr(w(n, "pPrDefault", "pPr")).ps;
		for (let t of C(e, "style")) {
			let e = dr(t);
			e && (this.defs.set(e.id, e), e.isDefault && e.type === "paragraph" && (this.defaultPara = e.id), e.isDefault && e.type === "table" && (this.defaultTable = e.id));
		}
	}
	add(e) {
		let t = dr(e);
		t && (this.defs.set(t.id, t), this.paraCache.clear(), this.codeCache.clear());
	}
	code(e) {
		if (!e) return;
		let t = this.codeCache.get(e);
		if (t === void 0) {
			t = null;
			let n = this.chain(e);
			for (let e = n.length - 1; e >= 0 && t === null; e--) n[e].type === "paragraph" && (t = ur(n[e].name) ?? null);
			this.codeCache.set(e, t);
		}
		return t ?? void 0;
	}
	own(e) {
		let t = this.defs.get(e);
		return t?.type === "paragraph" ? t.el : void 0;
	}
	inherited(e) {
		let t = this.defs.get(e)?.basedOn, n = t && t !== e && this.defs.has(t) ? this.para(t) : void 0;
		return {
			ps: ir(this.docPs, n?.ps),
			rs: ir(this.docRs, n?.rs)
		};
	}
	family(e) {
		let t = [];
		for (let n of this.defs.values()) n.type === "paragraph" && this.chain(n.id).some((t) => t.id === e) && t.push(n.id);
		return t;
	}
	canonical() {
		let e = {};
		this.defaultPara && (e.normal = this.defaultPara);
		for (let t of this.defs.values()) {
			if (t.type !== "paragraph") continue;
			let n = cr[t.name.toLowerCase()] ?? cr[t.id.toLowerCase()];
			n && !e[n] && (e[n] = t.id);
		}
		return e;
	}
	has(e) {
		return this.defs.has(e);
	}
	quickStyles() {
		let e = (e) => e.replace(/^heading (\d)$/i, "Heading $1").replace(/^\w/, (e) => e.toUpperCase()), t = this.canonical(), n = new Map(Object.entries(t).map(([e, t]) => [t, e]));
		return [...this.defs.values()].filter((e) => e.type === "paragraph" && (e.isDefault || n.has(e.id) || e.quick && !e.hidden)).map((t) => {
			let r = this.para(t.id), { b: i, i: a, color: o, sz: s, font: c } = r.rs;
			return {
				id: t.id,
				name: e(t.name),
				next: t.next,
				canon: n.get(t.id),
				outline: r.ps.outline,
				preview: {
					b: i,
					i: a,
					color: o,
					sz: s,
					font: c
				}
			};
		});
	}
	chain(e) {
		let t = [], n = /* @__PURE__ */ new Set(), r = e ? this.defs.get(e) : void 0;
		for (; r && !n.has(r.id);) n.add(r.id), t.unshift(r), r = r.basedOn ? this.defs.get(r.basedOn) : void 0;
		return t;
	}
	para(e) {
		let t = e ?? this.defaultPara ?? "", n = this.paraCache.get(t);
		if (n) return n;
		n = {
			ps: {},
			rs: {}
		};
		for (let e of this.chain(t)) {
			let t = rr(S(e.el, "pPr"));
			n.ps = ar(n.ps, t.ps), t.numPr && (n.numPr = t.numPr), n.rs = ir(n.rs, nr(S(e.el, "rPr"), this.theme));
		}
		return this.paraCache.set(t, n), n;
	}
	char(e) {
		if (!e) return {};
		let t = this.charCache.get(e);
		if (t) return t;
		t = {};
		for (let n of this.chain(e)) t = ir(t, nr(S(n.el, "rPr"), this.theme));
		return this.charCache.set(e, t), t;
	}
	table(t) {
		let n = t ?? this.defaultTable ?? "", r = this.tblCache.get(n);
		if (r) return r;
		r = {
			ps: {},
			rs: {},
			borders: {},
			cellMar: {},
			cond: e({})
		};
		for (let e of this.chain(n)) {
			r.ps = ir(r.ps, rr(S(e.el, "pPr")).ps), r.rs = ir(r.rs, nr(S(e.el, "rPr"), this.theme));
			let t = S(e.el, "tblPr");
			Object.assign(r.borders, pr(S(t, "tblBorders"))), Object.assign(r.cellMar, mr(S(t, "tblCellMar")));
			let n = Xn(w(e.el, "tcPr", "shd"));
			n && (r.shd = n);
			for (let t of C(e.el, "tblStylePr")) {
				let e = t.a.type;
				if (!e) continue;
				let n = r.cond[e] ?? { rs: {} };
				r.cond[e] = {
					rs: ir(n.rs, nr(S(t, "rPr"), this.theme)),
					shd: Xn(w(t, "tcPr", "shd")) ?? n.shd
				};
			}
		}
		return this.tblCache.set(n, r), r;
	}
};
function pr(t) {
	let n = e({});
	if (!t) return n;
	for (let e of t.c) {
		let t = e.n === "start" ? "left" : e.n === "end" ? "right" : e.n, r = Qn(e);
		r !== void 0 && (n[t] = r);
	}
	return n;
}
function mr(e) {
	let t = {};
	if (!e) return t;
	for (let n of e.c) {
		let e = n.n === "start" ? "left" : n.n === "end" ? "right" : n.n, r = D(n.a.w);
		r !== void 0 && (n.a.type === void 0 || n.a.type === "dxa") && (t[e] = r / 20);
	}
	return t;
}
// src/core/math/symbols.ts
var hr = (t) => {
	let n = e({}), r = t.trim().split(/\s+/);
	for (let e = 0; e + 1 < r.length; e += 2) n[r[e]] = r[e + 1];
	return n;
}, gr = hr("\n  alpha α beta β gamma γ delta δ epsilon ϵ varepsilon ε zeta ζ eta η theta θ vartheta ϑ iota ι kappa κ varkappa ϰ\n  lambda λ mu μ nu ν xi ξ omicron ο pi π varpi ϖ rho ρ varrho ϱ sigma σ varsigma ς tau τ upsilon υ phi ϕ varphi φ\n  chi χ psi ψ omega ω digamma ϝ\n  infty ∞ partial ∂ nabla ∇ forall ∀ exists ∃ nexists ∄ emptyset ∅ varnothing ∅ hbar ℏ hslash ℏ ell ℓ Re ℜ Im ℑ\n  aleph ℵ beth ℶ gimel ℷ daleth ℸ wp ℘ angle ∠ measuredangle ∡ sphericalangle ∢ triangle △ triangledown ▽\n  square □ Box □ blacksquare ■ Diamond ◊ lozenge ◊ blacklozenge ⧫ bigstar ★ clubsuit ♣ diamondsuit ♢ heartsuit ♡\n  spadesuit ♠ flat ♭ natural ♮ sharp ♯ backprime ‵ top ⊤ bot ⊥ degree ° checkmark ✓ mho ℧ eth ð imath ı jmath ȷ\n  complement ∁ Finv Ⅎ Game ⅁ circledS Ⓢ S § P ¶ copyright © pounds £ yen ¥ euro € dag † ddag ‡\n  vartriangle △ blacktriangle ▴ blacktriangledown ▾ diagup ╱ diagdown ╲\n"), _r = hr("\n  Gamma Γ Delta Δ Theta Θ Lambda Λ Xi Ξ Pi Π Sigma Σ Upsilon Υ Phi Φ Psi Ψ Omega Ω\n  Alpha Α Beta Β Epsilon Ε Zeta Ζ Eta Η Iota Ι Kappa Κ Mu Μ Nu Ν Omicron Ο Rho Ρ Tau Τ Chi Χ\n"), vr = hr("\n  pm ± mp ∓ times × div ÷ cdot ⋅ ast ∗ star ⋆ circ ∘ bullet ∙ oplus ⊕ ominus ⊖ otimes ⊗ oslash ⊘ odot ⊙ cap ∩ cup ∪\n  sqcap ⊓ sqcup ⊔ uplus ⊎ wedge ∧ land ∧ vee ∨ lor ∨ setminus ∖ smallsetminus ∖ wr ≀ amalg ⨿ diamond ⋄\n  bigtriangleup △ bigtriangledown ▽ triangleleft ◃ triangleright ▹ lhd ⊲ rhd ⊳ unlhd ⊴ unrhd ⊵ cdotp ⋅ centerdot ⋅\n  intercal ⊺ ltimes ⋉ rtimes ⋊ leftthreetimes ⋋ rightthreetimes ⋌ dotplus ∔ divideontimes ⋇ barwedge ⌅ veebar ⊻\n  curlywedge ⋏ curlyvee ⋎ boxplus ⊞ boxminus ⊟ boxtimes ⊠ boxdot ⊡ circledast ⊛ circledcirc ⊚ circleddash ⊝\n  Cap ⋒ Cup ⋓ gtrdot ⋗ lessdot ⋖ dagger † ddagger ‡ neg ¬ lnot ¬ prime ′ surd √ ldotp . colon :\n  leq ≤ le ≤ geq ≥ ge ≥ neq ≠ ne ≠ equiv ≡ approx ≈ approxeq ≊ sim ∼ simeq ≃ cong ≅ propto ∝ ll ≪ gg ≫ lll ⋘ ggg ⋙\n  prec ≺ succ ≻ preceq ⪯ succeq ⪰ subset ⊂ supset ⊃ subseteq ⊆ supseteq ⊇ subsetneq ⊊ supsetneq ⊋ sqsubset ⊏\n  sqsupset ⊐ sqsubseteq ⊑ sqsupseteq ⊒ in ∈ ni ∋ owns ∋ notin ∉ vdash ⊢ dashv ⊣ models ⊨ vDash ⊨ Vdash ⊩ Vvdash ⊪\n  perp ⊥ parallel ∥ nparallel ∦ mid ∣ nmid ∤ asymp ≍ bowtie ⋈ Join ⋈ smile ⌣ frown ⌢ doteq ≐ doteqdot ≑ Doteq ≑\n  leqslant ⩽ geqslant ⩾ leqq ≦ geqq ≧ lesssim ≲ gtrsim ≳ lessapprox ⪅ gtrapprox ⪆ lessgtr ≶ gtrless ≷ nless ≮ ngtr ≯\n  nleq ≰ ngeq ≱ nsim ≁ ncong ≇ nsubseteq ⊈ nsupseteq ⊉ triangleq ≜ coloneqq ≔ eqqcolon ≕ thicksim ∼ thickapprox ≈\n  backsim ∽ backsimeq ⋍ eqsim ≂ risingdotseq ≓ fallingdotseq ≒ circeq ≗ bumpeq ≏ Bumpeq ≎ therefore ∴ because ∵\n  varpropto ∝ between ≬ pitchfork ⋔ vartriangleleft ⊲ vartriangleright ⊳ trianglelefteq ⊴ trianglerighteq ⊵\n  lneq ⪇ gneq ⪈ lneqq ≨ gneqq ≩ precsim ≾ succsim ≿ nprec ⊀ nsucc ⊁ nvdash ⊬ nvDash ⊭ Subset ⋐ Supset ⋑\n  subseteqq ⫅ supseteqq ⫆ eqcirc ≖ gtreqless ⋛ lesseqgtr ⋚ shortmid ∣ shortparallel ∥ smallsmile ⌣ smallfrown ⌢\n  to → rightarrow → leftarrow ← gets ← leftrightarrow ↔ Rightarrow ⇒ Leftarrow ⇐ Leftrightarrow ⇔ implies ⟹\n  impliedby ⟸ iff ⟺ longrightarrow ⟶ longleftarrow ⟵ longleftrightarrow ⟷ Longrightarrow ⟹ Longleftarrow ⟸\n  Longleftrightarrow ⟺ mapsto ↦ longmapsto ⟼ hookrightarrow ↪ hookleftarrow ↩ uparrow ↑ downarrow ↓ updownarrow ↕\n  Uparrow ⇑ Downarrow ⇓ Updownarrow ⇕ nearrow ↗ searrow ↘ swarrow ↙ nwarrow ↖ rightharpoonup ⇀ rightharpoondown ⇁\n  leftharpoonup ↼ leftharpoondown ↽ rightleftharpoons ⇌ leftrightharpoons ⇋ upharpoonleft ↿ upharpoonright ↾\n  downharpoonleft ⇃ downharpoonright ⇂ rightrightarrows ⇉ leftleftarrows ⇇ rightleftarrows ⇄ leftrightarrows ⇆\n  twoheadrightarrow ↠ twoheadleftarrow ↞ rightarrowtail ↣ leftarrowtail ↢ looparrowright ↬ looparrowleft ↫\n  curvearrowright ↷ curvearrowleft ↶ circlearrowright ↻ circlearrowleft ↺ Rrightarrow ⇛ Lleftarrow ⇚\n  rightsquigarrow ⇝ leadsto ⇝ leftrightsquigarrow ↭ nrightarrow ↛ nleftarrow ↚ nRightarrow ⇏ nLeftarrow ⇍\n  nleftrightarrow ↮ nLeftrightarrow ⇎ dashrightarrow ⇢ dashleftarrow ⇠ Lsh ↰ Rsh ↱ multimap ⊸ restriction ↾\n  upuparrows ⇈ downdownarrows ⇊\n  ldots … dots … cdots ⋯ vdots ⋮ ddots ⋱ dotsb ⋯ dotsc … dotsi ⋯ dotsm ⋯ dotso … iddots ⋰ mathellipsis …\n"), yr = hr("\n  sum ∑ prod ∏ coprod ∐ bigcup ⋃ bigcap ⋂ bigsqcup ⨆ bigvee ⋁ bigwedge ⋀ bigoplus ⨁ bigotimes ⨂ bigodot ⨀\n  biguplus ⨄ int ∫ iint ∬ iiint ∭ iiiint ⨌ oint ∮ oiint ∯ oiiint ∰ intop ∫ smallint ∫\n"), br = /* @__PURE__ */ new Set([
	"∫",
	"∬",
	"∭",
	"⨌",
	"∮",
	"∯",
	"∰"
]), xr = new Set(Object.values(yr)), Sr = new Set("arccos arcsin arctan arg cos cosh cot coth csc deg dim exp hom ker lg ln log sec sin sinh tan tanh sgn sech csch arccot arcsec arccsc".split(" ")), Cr = new Set("det gcd inf lim liminf limsup max min Pr sup injlim projlim".split(" ")), wr = e({
	liminf: "lim inf",
	limsup: "lim sup",
	injlim: "inj lim",
	projlim: "proj lim"
}), Tr = (e) => wr[e] ?? e, Er = hr("\n  langle ⟨ rangle ⟩ lvert | rvert | vert | lVert ‖ rVert ‖ Vert ‖ lfloor ⌊ rfloor ⌋ lceil ⌈ rceil ⌉ lbrace { rbrace }\n  lbrack [ rbrack ] lgroup ⟮ rgroup ⟯ lmoustache ⎰ rmoustache ⎱ ulcorner ┌ urcorner ┐ llcorner └ lrcorner ┘\n  backslash \\ uparrow ↑ downarrow ↓ updownarrow ↕ Uparrow ⇑ Downarrow ⇓ Updownarrow ⇕ { { } } | ‖\n"), Dr = /* @__PURE__ */ new Set([
	"(",
	")",
	"[",
	"]",
	"|",
	"/",
	"<",
	">"
]), Or = e({
	",": .1667,
	":": .2222,
	">": .2222,
	";": .2778,
	"!": -.1667,
	" ": .3333,
	quad: 1,
	qquad: 2,
	enspace: .5,
	enskip: .5,
	thinspace: .1667,
	medspace: .2222,
	thickspace: .2778,
	negthinspace: -.1667,
	negmedspace: -.2222,
	negthickspace: -.2778,
	space: .3333
}), kr = e({
	hat: {
		c: "^",
		accent: !0
	},
	widehat: {
		c: "^",
		wide: !0,
		accent: !0
	},
	check: {
		c: "ˇ",
		accent: !0
	},
	widecheck: {
		c: "ˇ",
		wide: !0,
		accent: !0
	},
	tilde: {
		c: "~",
		accent: !0
	},
	widetilde: {
		c: "~",
		wide: !0,
		accent: !0
	},
	acute: {
		c: "´",
		accent: !0
	},
	grave: {
		c: "`",
		accent: !0
	},
	dot: {
		c: "˙",
		accent: !0
	},
	ddot: {
		c: "¨",
		accent: !0
	},
	dddot: {
		c: "⃛",
		accent: !0
	},
	ddddot: {
		c: "⃜",
		accent: !0
	},
	breve: {
		c: "˘",
		accent: !0
	},
	bar: {
		c: "¯",
		accent: !0
	},
	vec: {
		c: "→",
		accent: !0
	},
	mathring: {
		c: "˚",
		accent: !0
	},
	overline: {
		c: "‾",
		wide: !0,
		accent: !0
	},
	underline: {
		c: "_",
		wide: !0,
		under: !0
	},
	overrightarrow: {
		c: "→",
		wide: !0
	},
	overleftarrow: {
		c: "←",
		wide: !0
	},
	overleftrightarrow: {
		c: "↔",
		wide: !0
	},
	underrightarrow: {
		c: "→",
		wide: !0,
		under: !0
	},
	underleftarrow: {
		c: "←",
		wide: !0,
		under: !0
	},
	underleftrightarrow: {
		c: "↔",
		wide: !0,
		under: !0
	},
	overbrace: {
		c: "⏞",
		wide: !0
	},
	underbrace: {
		c: "⏟",
		wide: !0,
		under: !0
	},
	overgroup: {
		c: "⏠",
		wide: !0
	},
	undergroup: {
		c: "⏡",
		wide: !0,
		under: !0
	},
	utilde: {
		c: "~",
		wide: !0,
		under: !0
	}
}), Ar = e({
	"=": "≠",
	"<": "≮",
	">": "≯",
	"≤": "≰",
	"≥": "≱",
	"∈": "∉",
	"∋": "∌",
	"⊂": "⊄",
	"⊃": "⊅",
	"⊆": "⊈",
	"⊇": "⊉",
	"≡": "≢",
	"∼": "≁",
	"≈": "≉",
	"≅": "≇",
	"∣": "∤",
	"∥": "∦",
	"→": "↛",
	"←": "↚",
	"↔": "↮",
	"⇒": "⇏",
	"⇐": "⇍",
	"⇔": "⇎",
	"≺": "⊀",
	"≻": "⊁",
	"⊢": "⊬",
	"⊨": "⊭",
	"∃": "∄",
	"≃": "≄",
	"≍": "≭",
	"⊑": "⋢",
	"⊒": "⋣",
	"⊲": "⋪",
	"⊳": "⋫",
	"⊴": "⋬",
	"⊵": "⋭"
}), jr = e({
	"-": "−",
	"*": "∗",
	"'": "′"
}), Mr = {
	bold: 119808,
	italic: 119860,
	"bold-italic": 119912,
	script: 119964,
	"bold-script": 120016,
	fraktur: 120068,
	"double-struck": 120120,
	"bold-fraktur": 120172,
	"sans-serif": 120224,
	"bold-sans-serif": 120276,
	"sans-serif-italic": 120328,
	"sans-serif-bold-italic": 120380,
	monospace: 120432
}, Nr = {
	bold: 120782,
	"double-struck": 120792,
	"sans-serif": 120802,
	"bold-sans-serif": 120812,
	monospace: 120822
}, Pr = {
	bold: 120488,
	italic: 120546,
	"bold-italic": 120604,
	"bold-sans-serif": 120662,
	"sans-serif-bold-italic": 120720
}, Fr = {
	119893: 8462,
	119965: 8492,
	119968: 8496,
	119969: 8497,
	119971: 8459,
	119972: 8464,
	119975: 8466,
	119976: 8499,
	119981: 8475,
	119994: 8495,
	119996: 8458,
	120004: 8500,
	120070: 8493,
	120075: 8460,
	120076: 8465,
	120085: 8476,
	120093: 8488,
	120122: 8450,
	120127: 8461,
	120133: 8469,
	120135: 8473,
	120136: 8474,
	120137: 8477,
	120145: 8484
}, Ir = {
	1012: 17,
	8711: 25,
	8706: 51,
	1013: 52,
	977: 53,
	1008: 54,
	981: 55,
	1009: 56,
	982: 57
};
function Lr(e) {
	return e >= 913 && e <= 937 && e !== 930 ? e - 913 : e >= 945 && e <= 969 ? 26 + e - 945 : Ir[e];
}
function Rr(e, t) {
	let n = e.codePointAt(0), r, i = -1;
	if (n >= 65 && n <= 90) r = Mr[t], i = n - 65;
	else if (n >= 97 && n <= 122) r = Mr[t], i = n - 97 + 26;
	else if (n >= 48 && n <= 57) r = Nr[t], i = n - 48;
	else {
		let e = Lr(n);
		e !== void 0 && (r = Pr[t], i = e);
	}
	if (r === void 0 || i < 0) return e;
	let a = r + i;
	return String.fromCodePoint(Fr[a] ?? a);
}
// src/core/math/tex.ts
var zr = 2e4, Br = 40, Vr = 5e4, L = class extends Error {}, R = (e, t, n, r) => ({
	t: e,
	...t ? { k: t } : {},
	...n ? { a: n } : {},
	...r ? { n: r } : {}
}), Hr = (e, t, n, r) => ({
	t: e,
	x: t,
	...n ? { a: n } : {},
	...r ? { n: r } : {}
}), z = (e, t, n) => Hr("mo", e, t, n), Ur = (e, t) => Hr("mtext", e.replace(/^\s|\s$/g, "\xA0"), t), Wr = (e) => e.length === 1 ? e[0] : R("mrow", e), Gr = (e) => R("mspace", void 0, { width: `${+e.toFixed(4)}em` }), Kr = "⁡";
function qr(e, t) {
	let n = e.trim();
	if (t === "HTML" && /^[0-9a-f]{6}$/i.test(n)) return "#" + n.toLowerCase();
	if (t === "rgb" || t === "RGB") {
		let e = n.split(",").map((e) => Number(e.trim()));
		if (e.length !== 3 || e.some((e) => !Number.isFinite(e) || e < 0)) return;
		let r = t === "rgb" ? 255 : 1;
		return "#" + e.map((e) => Math.min(255, Math.round(e * r)).toString(16).padStart(2, "0")).join("");
	}
	if (/^[a-z]{1,20}$/i.test(n) || /^#(?:[0-9a-f]{3}){1,2}$/i.test(n)) return n.toLowerCase();
}
function Jr(e) {
	let t = /^\s*(-?\d*\.?\d+)\s*(em|ex|mu|pt|px|pc|bp|cm|mm|in)?\s*$/.exec(e);
	if (!t) return;
	let n = Number(t[1]);
	return Math.max(-10, Math.min(100, n * ({
		em: 1,
		ex: .43,
		mu: 1 / 18,
		pt: .1,
		px: 1 / 16,
		pc: 1.2,
		bp: .1,
		cm: 2.85,
		mm: .285,
		in: 7.23
	}[t[2] ?? "em"] ?? 1)));
}
var Yr = e({
	matrix: {},
	pmatrix: {
		open: "(",
		close: ")"
	},
	bmatrix: {
		open: "[",
		close: "]"
	},
	Bmatrix: {
		open: "{",
		close: "}"
	},
	vmatrix: {
		open: "|",
		close: "|"
	},
	Vmatrix: {
		open: "‖",
		close: "‖"
	},
	smallmatrix: { small: !0 },
	"matrix*": {},
	"pmatrix*": {
		open: "(",
		close: ")"
	},
	"bmatrix*": {
		open: "[",
		close: "]"
	},
	"Bmatrix*": {
		open: "{",
		close: "}"
	},
	"vmatrix*": {
		open: "|",
		close: "|"
	},
	"Vmatrix*": {
		open: "‖",
		close: "‖"
	},
	cases: {
		open: "{",
		align: ["left"]
	},
	dcases: {
		open: "{",
		align: ["left"],
		display: !0
	},
	rcases: {
		close: "}",
		align: ["left"]
	},
	aligned: {
		pairs: !0,
		display: !0
	},
	align: {
		pairs: !0,
		display: !0
	},
	"align*": {
		pairs: !0,
		display: !0
	},
	alignat: {
		pairs: !0,
		display: !0,
		count: !0
	},
	"alignat*": {
		pairs: !0,
		display: !0,
		count: !0
	},
	alignedat: {
		pairs: !0,
		display: !0,
		count: !0
	},
	split: {
		pairs: !0,
		display: !0
	},
	flalign: {
		pairs: !0,
		display: !0
	},
	"flalign*": {
		pairs: !0,
		display: !0
	},
	gathered: { display: !0 },
	gather: { display: !0 },
	"gather*": { display: !0 },
	multline: { display: !0 },
	"multline*": { display: !0 },
	equation: { display: !0 },
	"equation*": { display: !0 },
	eqnarray: {
		align: [
			"right",
			"center",
			"left"
		],
		display: !0
	},
	"eqnarray*": {
		align: [
			"right",
			"center",
			"left"
		],
		display: !0
	},
	array: { spec: !0 },
	subarray: {
		spec: !0,
		small: !0
	}
}), Xr = e({
	mathrm: "normal",
	mathup: "normal",
	mathbf: "bold",
	mathit: "italic",
	mathbb: "double-struck",
	mathcal: "script",
	mathscr: "script",
	mathfrak: "fraktur",
	mathsf: "sans-serif",
	mathtt: "monospace",
	boldsymbol: "bold-italic",
	bm: "bold-italic",
	mathbfit: "bold-italic",
	mathsfit: "sans-serif-italic",
	Bbb: "double-struck",
	frak: "fraktur"
}), Zr = e({
	rm: "normal",
	bf: "bold",
	it: "italic",
	sf: "sans-serif",
	tt: "monospace",
	cal: "script"
}), Qr = e({
	text: void 0,
	textrm: void 0,
	textnormal: void 0,
	mbox: void 0,
	hbox: void 0,
	textup: void 0,
	textbf: "bold",
	textit: "italic",
	textsf: "sans-serif",
	texttt: "monospace",
	emph: "italic"
}), $r = e({
	displaystyle: {
		displaystyle: "true",
		scriptlevel: "0"
	},
	textstyle: {
		displaystyle: "false",
		scriptlevel: "0"
	},
	scriptstyle: {
		displaystyle: "false",
		scriptlevel: "1"
	},
	scriptscriptstyle: {
		displaystyle: "false",
		scriptlevel: "2"
	}
}), ei = e({
	big: "1.2em",
	Big: "1.623em",
	bigg: "2.047em",
	Bigg: "2.470em"
}), ti = e({
	boxed: "box",
	fbox: "box",
	cancel: "updiagonalstrike",
	bcancel: "downdiagonalstrike",
	xcancel: "updiagonalstrike downdiagonalstrike"
}), ni = e({
	"%": "%",
	$: "$",
	"#": "#",
	"&": "&",
	_: "_",
	"{": "{",
	"}": "}"
}), ri = (e) => /^\p{L}$/u.test(e), ii = (e) => e !== void 0 && e >= "0" && e <= "9", ai = class e {
	s;
	i = 0;
	depth = 0;
	made = 0;
	font = null;
	dstyle;
	tag;
	unknown = [];
	constructor(e, t) {
		this.s = e, this.dstyle = t;
	}
	node(e) {
		if (++this.made > Vr) throw new L("Too many elements");
		return e;
	}
	ws() {
		let e = this.s;
		for (; this.i < e.length;) {
			let t = e[this.i];
			if (t === " " || t === "	" || t === "\n" || t === "\r" || t === "\f") this.i++;
			else if (t === "%") for (; this.i < e.length && e[this.i] !== "\n";) this.i++;
			else break;
		}
	}
	peek() {
		this.ws();
		let e = this.s;
		if (this.i >= e.length) return null;
		if (e[this.i] === "\\") {
			let t = this.i + 1;
			if (t >= e.length) throw new L("A backslash ends the text");
			if (/[a-zA-Z]/.test(e[t])) for (; t < e.length && /[a-zA-Z]/.test(e[t]);) t++;
			else t += e.codePointAt(t) > 65535 ? 2 : 1;
			return e.slice(this.i, t);
		}
		return String.fromCodePoint(e.codePointAt(this.i));
	}
	take() {
		let e = this.peek();
		return e !== null && (this.i += e.length), e;
	}
	expect(e) {
		let t = this.take();
		if (t !== e) throw new L(t === null ? `Missing ${e}` : `Expected ${e}, found ${t}`);
	}
	star() {
		return this.s[this.i] === "*" && (this.i++, !0);
	}
	raw() {
		this.ws();
		let e = this.s;
		if (e[this.i] !== "{") {
			let e = this.take();
			if (e === null) throw new L("Missing argument");
			return e;
		}
		let t = 0, n = this.i + 1;
		for (let r = this.i; r < e.length; r++) {
			let i = e[r];
			if (i === "\\") r++;
			else if (i === "{") t++;
			else if (i === "}" && --t === 0) return this.i = r + 1, e.slice(n, r);
		}
		throw new L("Missing }");
	}
	rawOpt() {
		if (this.ws(), this.s[this.i] !== "[") return;
		let e = this.s.indexOf("]", this.i);
		if (e < 0) throw new L("Missing ]");
		let t = this.s.slice(this.i + 1, e);
		return this.i = e + 1, t;
	}
	top() {
		let e = this.rows(() => !1);
		if (this.i < this.s.length) throw new L(`Unexpected ${this.peek()}`);
		let t;
		return t = e.length === 1 && e[0].length === 1 ? e[0][0] : this.table(e, {
			pairs: e.some((e) => e.length > 1),
			display: this.dstyle
		}), this.tag !== void 0 && (t = R("mrow", [
			t,
			Gr(2),
			Ur(this.tag)
		])), t;
	}
	expr(e) {
		let t = [];
		for (;;) {
			let n = this.peek();
			if (n === null || e(n)) return t;
			switch (n) {
				case "}": throw new L("Unexpected }");
				case "&": throw new L("Misplaced &");
				case "\\\\":
				case "\\cr": throw new L("Misplaced \\\\");
				case "\\end": throw new L("\\end without \\begin");
				case "\\right": throw new L("\\right without \\left");
				case "\\over":
				case "\\atop":
				case "\\choose": {
					this.take();
					let r = this.expr(e), i = this.node(R("mfrac", [Wr(t), Wr(r)], n === "\\over" ? void 0 : { linethickness: "0" }));
					return [n === "\\choose" ? R("mrow", [
						z("("),
						i,
						z(")")
					]) : i];
				}
			}
			let r = n.slice(1);
			if (n[0] === "\\" && $r[r]) {
				this.take();
				let n = this.dstyle;
				this.dstyle = r === "displaystyle";
				let i = this.expr(e);
				return this.dstyle = n, t.push(this.node(R("mstyle", i, { ...$r[r] }))), t;
			}
			if (n[0] === "\\" && Zr[r]) {
				this.take();
				let n = this.font;
				return this.font = Zr[r], t.push(...this.expr(e)), this.font = n, t;
			}
			if (n === "\\color") {
				this.take();
				let n = this.rawOpt(), r = qr(this.raw(), n), i = this.expr(e);
				return t.push(r ? this.node(R("mstyle", i, { mathcolor: r })) : Wr(i)), t;
			}
			let i = this.scripted();
			i && t.push(i);
		}
	}
	rows(e) {
		let t = [], n = [];
		for (;;) {
			for (; this.peek() === "\\hline" || this.peek() === "\\hdashline";) this.take();
			n.push(Wr(this.expr((t) => t === "&" || t === "\\\\" || t === "\\cr" || e(t))));
			let r = this.peek();
			if (r === "&") this.take();
			else if (r === "\\\\" || r === "\\cr") this.take(), this.rawOpt(), t.push(n), n = [];
			else {
				t.push(n);
				break;
			}
		}
		let r = t[t.length - 1];
		return t.length > 1 && r.length === 1 && r[0].t === "mrow" && !r[0].k?.length && t.pop(), t;
	}
	table(e, t, n) {
		let r = Math.max(...e.map((e) => e.length)), i = (e) => n ? n[e] ?? "center" : t.pairs ? e % 2 ? "left" : "right" : t.align ? t.align[e % t.align.length] : "center", a = e.map((e) => this.node(R("mtr", Array.from({ length: r }, (n, r) => {
			let a = e[r] ?? R("mrow", []);
			t.pairs && r % 2 && e[r] && (a = R("mrow", [R("mi", []), ...a.t === "mrow" && !a.n ? a.k ?? [] : [a]]));
			let o = i(r);
			return this.node(R("mtd", [a], o === "center" ? void 0 : { columnalign: o }));
		})))), o = {};
		t.display && (o.displaystyle = "true"), t.small && (o.scriptlevel = "1");
		let s = Array.from({ length: r }, (e, t) => i(t));
		return s.some((e) => e !== "center") && (o.columnalign = s.join(" ")), t.pairs ? o.columnspacing = "0em 2em" : t.align?.[0] === "left" && r > 1 && (o.columnspacing = "1em"), t.small && (o.rowspacing = "0.1em"), this.node(R("mtable", a, Object.keys(o).length ? o : void 0));
	}
	scripted() {
		let e = this.peek(), t = e === "^" || e === "_" || e === "'" ? null : this.atom(), n, r, i = 0, a;
		for (;;) {
			let e = this.peek();
			if (e === "\\limits" || e === "\\nolimits") this.take(), a = e === "\\limits";
			else if (e === "'") this.take(), i++;
			else if (e === "^" || e === "_") {
				if (this.take(), (e === "^" ? r : n) !== void 0) throw new L(e === "^" ? "Double superscript" : "Double subscript");
				let t = this.dstyle;
				this.dstyle = !1;
				let i = this.arg();
				this.dstyle = t, e === "^" ? r = i : n = i;
			} else break;
		}
		if (i) {
			let e = z(i <= 4 ? [
				"′",
				"″",
				"‴",
				"⁗"
			][i - 1] : "′".repeat(i));
			r = r ? R("mrow", [e, r]) : e;
		}
		if (!n && !r) return t && t.n?.fn ? this.apply(t) : t;
		let o = t ?? R("mrow", []), s = o.n?.op, c = s === "limits" || s !== void 0 && a !== !1 && (a === !0 || s === "display" && this.dstyle);
		c && a && o.t === "mo" && (o.a = {
			...o.a,
			movablelimits: "false"
		});
		let l;
		return l = c ? n && r ? R("munderover", [
			o,
			n,
			r
		]) : n ? R("munder", [o, n]) : R("mover", [o, r]) : n && r ? R("msubsup", [
			o,
			n,
			r
		]) : n ? R("msub", [o, n]) : R("msup", [o, r]), this.node(l), o.n?.fn ? this.apply(l) : l;
	}
	apply(e) {
		let t = this.peek();
		return R("mrow", [e, z(Kr, t === null || t === "(" || t === "[" || t === "|" || t === "\\left" || t === "}" || t === "&" || t === "\\\\" || t === "\\{" || t === "\\langle" ? void 0 : { rspace: "0.1667em" })]);
	}
	arg() {
		let e = this.peek();
		if (e === null || e === "}" || e === "&" || e === "^" || e === "_" || e === "\\\\" || e === "\\end" || e === "\\right") throw new L("Missing argument");
		if (ii(e)) {
			this.take();
			let t = this.font;
			return this.node(Hr("mn", t && t !== "normal" && t !== "italic" ? Rr(e, t) : e));
		}
		return this.atom() ?? R("mrow", []);
	}
	atom() {
		if (++this.depth > Br) throw new L("Nested too deeply");
		try {
			let e = this.take();
			if (e === "{") {
				let e = this.expr((e) => e === "}");
				return this.expect("}"), this.node(e.length === 1 ? e[0] : R("mrow", e));
			}
			return e[0] === "\\" && e.length > 1 ? this.command(e.slice(1)) : this.char(e);
		} finally {
			this.depth--;
		}
	}
	letter(e, t = !1) {
		let n = this.font;
		return n === "normal" || !n && t ? this.node(Hr("mi", e, { mathvariant: "normal" })) : this.node(Hr("mi", n ? Rr(e, n) : e));
	}
	char(e) {
		let t = this.s;
		if (ii(e) || e === "." && ii(t[this.i])) {
			let n = e;
			for (; this.i < t.length && (ii(t[this.i]) || t[this.i] === "." && ii(t[this.i + 1]));) n += t[this.i++];
			let r = this.font;
			return this.node(Hr("mn", r && r !== "normal" && r !== "italic" ? [...n].map((e) => Rr(e, r)).join("") : n));
		}
		if (ri(e)) {
			if (this.font === "normal") {
				let n = e;
				for (; this.i < t.length && /[a-zA-Z]/.test(t[this.i]);) n += t[this.i++];
				if (n.length > 1) return this.node(Hr("mi", n));
			}
			return this.letter(e);
		}
		switch (e) {
			case "~": return this.node(Ur("\xA0"));
			case "#":
			case "$": throw new L(`Unexpected ${e}`);
			case "(":
			case ")":
			case "[":
			case "]":
			case "|": return this.node(z(e, { stretchy: "false" }));
		}
		return xr.has(e) ? this.node(z(e, void 0, { op: br.has(e) ? "side" : "display" })) : this.node(z(jr[e] ?? e));
	}
	delim() {
		let e = this.take();
		if (e === null) throw new L("Missing delimiter");
		if (e === ".") return "";
		if (e[0] === "\\" && e.length > 1) {
			let t = Er[e.slice(1)];
			if (t !== void 0) return t;
		} else if (Dr.has(e)) return e === "<" ? "⟨" : e === ">" ? "⟩" : e;
		throw new L(`Not a delimiter: ${e}`);
	}
	command(e) {
		let t = gr[e];
		if (t !== void 0) return this.letter(t);
		let n = _r[e];
		if (n !== void 0) return this.letter(n, !0);
		if (/^var[A-Z]/.test(e) && _r[e.slice(3)] !== void 0) return this.node(Hr("mi", Rr(_r[e.slice(3)], "italic")));
		let r = vr[e];
		if (r !== void 0) return this.node(z(r));
		let i = yr[e];
		if (i !== void 0) return this.node(z(i, void 0, { op: br.has(i) ? "side" : "display" }));
		if (Sr.has(e) || Cr.has(e)) return this.node(Hr("mi", Tr(e), void 0, {
			fn: !0,
			...Cr.has(e) ? { op: "display" } : {}
		}));
		let a = Or[e];
		if (a !== void 0) return this.node(Gr(a));
		if (ni[e] !== void 0) return this.node(e === "_" || e === "#" || e === "%" || e === "&" ? Hr("mi", ni[e]) : z(ni[e], { stretchy: "false" }));
		let o = Er[e];
		if (o !== void 0) return this.node(z(o, { stretchy: "false" }));
		let s = kr[e];
		if (s) {
			let t = this.arg(), n = z(s.c, s.wide ? { stretchy: "true" } : { stretchy: "false" }), r = s.under ? R("munder", [t, n], s.accent ? { accentunder: "true" } : void 0) : R("mover", [t, n], s.accent ? { accent: "true" } : void 0);
			return (e === "overbrace" || e === "underbrace" || e === "overgroup" || e === "undergroup") && (r.n = { op: "limits" }), this.node(r);
		}
		let c = Xr[e];
		if (c) {
			let e = this.font;
			this.font = c;
			try {
				return this.arg();
			} finally {
				this.font = e;
			}
		}
		if (e in Qr) return this.text(this.raw(), Qr[e]);
		let l = ei[e.replace(/[lrm]$/, "")];
		if (l) {
			let e = this.delim();
			return this.node(z(e || "​", {
				minsize: l,
				maxsize: l,
				stretchy: "true",
				symmetric: "true"
			}));
		}
		switch (e) {
			case "frac":
			case "dfrac":
			case "tfrac":
			case "cfrac":
			case "binom":
			case "dbinom":
			case "tbinom": {
				let t = this.dstyle;
				this.dstyle = !1;
				let n = this.arg(), r = this.arg();
				this.dstyle = t;
				let i = e.endsWith("binom"), a = this.node(R("mfrac", [n, r], i ? { linethickness: "0" } : void 0));
				return i && (a = R("mrow", [
					z("("),
					a,
					z(")")
				])), e[0] === "d" || e === "cfrac" ? this.node(R("mstyle", [a], {
					displaystyle: "true",
					scriptlevel: "0"
				})) : e[0] === "t" ? this.node(R("mstyle", [a], {
					displaystyle: "false",
					scriptlevel: "0"
				})) : a;
			}
			case "sqrt": {
				this.ws();
				let e;
				this.s[this.i] === "[" && (this.i++, e = Wr(this.expr((e) => e === "]")), this.expect("]"));
				let t = this.arg();
				return this.node(e ? R("mroot", [t, e]) : R("msqrt", [t]));
			}
			case "left": {
				let e = this.delim(), t = this.expr((e) => e === "\\right");
				this.expect("\\right");
				let n = this.delim(), r = (e) => z(e, {
					fence: "true",
					stretchy: "true",
					symmetric: "true"
				});
				return this.node(R("mrow", [
					...e ? [r(e)] : [],
					...t,
					...n ? [r(n)] : []
				], void 0, { fence: [e, n] }));
			}
			case "middle": return this.node(z(this.delim() || "​", {
				stretchy: "true",
				symmetric: "true"
			}, { sep: !0 }));
			case "operatorname":
			case "operatornamewithlimits": {
				let t = this.star() || e === "operatornamewithlimits", n = this.font;
				this.font = "normal";
				let r = this.arg();
				this.font = n;
				let i = oi(r), a = /^[\p{L}\p{N} ]+$/u.test(i) ? Hr("mi", i, i.length === 1 ? { mathvariant: "normal" } : void 0) : r;
				return a.n = {
					fn: !0,
					...t ? { op: "display" } : {}
				}, this.node(a);
			}
			case "mathop": {
				let e = this.arg(), t = e.t === "mo" || e.t === "mi" ? { ...e } : R("mrow", [e]);
				return t.n = {
					...t.n,
					op: "display"
				}, this.node(t);
			}
			case "mathbin":
			case "mathrel":
			case "mathord":
			case "mathpunct":
			case "mathopen":
			case "mathclose":
			case "mathinner": return this.arg();
			case "begin": return this.env();
			case "textcolor": {
				let e = this.rawOpt(), t = qr(this.raw(), e), n = this.arg();
				return t ? this.node(R("mstyle", [n], { mathcolor: t })) : n;
			}
			case "colorbox":
			case "fcolorbox": return e === "fcolorbox" && this.raw(), this.raw(), this.text(this.raw());
			case "not": {
				let e = this.peek();
				if (e === null || e === "}") return this.node(z("/"));
				let t = this.atom();
				if (t && (t.t === "mo" || t.t === "mi") && t.x) {
					let e = Ar[t.x];
					return this.node({
						...t,
						t: "mo",
						x: e ?? t.x + "̸"
					});
				}
				return t;
			}
			case "bmod":
			case "mod": return this.node(R("mrow", [
				Gr(e === "mod" ? .6667 : .2222),
				Hr("mi", "mod"),
				Gr(e === "mod" ? .3333 : .2222)
			]));
			case "pmod":
			case "pod": {
				let t = this.arg();
				return this.node(R("mrow", [
					Gr(.6667),
					z("("),
					...e === "pmod" ? [Hr("mi", "mod"), Gr(.3333)] : [],
					t,
					z(")")
				]));
			}
			case "phantom": return this.node(R("mphantom", [this.arg()]));
			case "hphantom": return this.node(R("mpadded", [R("mphantom", [this.arg()])], {
				height: "0",
				depth: "0"
			}));
			case "vphantom": return this.node(R("mpadded", [R("mphantom", [this.arg()])], { width: "0" }));
			case "smash": return this.rawOpt(), this.node(R("mpadded", [this.arg()], {
				height: "0",
				depth: "0"
			}));
			case "overset":
			case "underset":
			case "stackrel": {
				let t = this.dstyle;
				this.dstyle = !1;
				let n = this.arg();
				this.dstyle = t;
				let r = this.arg();
				return this.node(R(e === "underset" ? "munder" : "mover", [r, n]));
			}
			case "xrightarrow":
			case "xleftarrow":
			case "xLeftarrow":
			case "xRightarrow":
			case "xleftrightarrow":
			case "xLeftrightarrow":
			case "xmapsto": {
				this.ws();
				let t;
				this.s[this.i] === "[" && (this.i++, t = Wr(this.expr((e) => e === "]")), this.expect("]"));
				let n = this.arg(), r = z({
					xrightarrow: "→",
					xleftarrow: "←",
					xLeftarrow: "⇐",
					xRightarrow: "⇒",
					xleftrightarrow: "↔",
					xLeftrightarrow: "⇔",
					xmapsto: "↦"
				}[e], {
					stretchy: "true",
					minsize: "2em"
				});
				return this.node(t ? R("munderover", [
					r,
					t,
					n
				]) : R("mover", [r, n]));
			}
			case "substack": {
				if (this.ws(), this.s[this.i] !== "{") throw new L("Missing argument");
				this.i++;
				let e = this.rows((e) => e === "}");
				return this.expect("}"), this.table(e, { small: !0 });
			}
			case "tag": {
				let e = this.star(), t = this.raw();
				return this.tag = e ? t : `(${t})`, null;
			}
			case "label": return this.raw(), null;
			case "nonumber":
			case "notag":
			case "limits":
			case "nolimits":
			case "relax":
			case "strut":
			case "mathstrut": return null;
			case "hspace":
			case "mspace":
			case "hskip":
			case "kern":
			case "mkern":
			case "mskip": {
				this.star(), this.ws();
				let t;
				if (this.s[this.i] === "{") t = this.raw();
				else {
					let n = /^\s*-?\d*\.?\d+\s*[a-z]{2}/.exec(this.s.slice(this.i, this.i + 40));
					if (!n) throw new L(`Missing length after \\${e}`);
					t = n[0], this.i += n[0].length;
				}
				let n = Jr(t);
				if (n === void 0) throw new L(`Not a length: ${t}`);
				return this.node(Gr(n));
			}
		}
		let u = ti[e];
		return u ? this.node(R("menclose", [this.arg()], { notation: u })) : (this.unknown.push("\\" + e), this.node(R("merror", [Ur("\\" + e)])));
	}
	text(t, n) {
		let r = [], i = "", a = () => {
			i && r.push(this.node(Ur(i, n ? { mathvariant: n } : void 0))), i = "";
		};
		for (let n = 0; n < t.length; n++) {
			let o = t[n];
			if (o === "\\") {
				let e = /^\\([a-zA-Z]+|.)/s.exec(t.slice(n, n + 40))?.[1] ?? "";
				n += e.length, ni[e] === void 0 ? e === " " || e === "," || e === ";" || e === ":" ? i += e === " " ? " " : " " : e === "quad" || e === "qquad" ? i += e === "quad" ? " " : "  " : e === "textbackslash" ? i += "\\" : e === "\\" && (i += " ") : i += ni[e];
			} else if (o === "$") {
				let i = t.indexOf("$", n + 1);
				if (i < 0) throw new L("Unclosed $ in \\text");
				a();
				let o = new e(t.slice(n + 1, i), !1);
				if (o.depth = this.depth + 1, o.depth > Br) throw new L("Nested too deeply");
				r.push(o.top()), this.made += o.made, n = i;
			} else o === "~" ? i += "\xA0" : o !== "{" && o !== "}" && (i += o);
		}
		return a(), r.length === 1 ? r[0] : this.node(R("mrow", r));
	}
	env() {
		let e = this.raw().trim(), t = Yr[e];
		if (!t) throw new L(`Unknown environment ${e}`);
		let n;
		if (t.spec) {
			n = [];
			let e = this.raw().replace(/@\{[^}]*\}|\*\{[^}]*\}\{[^}]*\}|[|:]/g, "");
			for (let t of e.replace(/[pmb]\{[^}]*\}/g, "l")) (t === "l" || t === "c" || t === "r") && n.push(t === "l" ? "left" : t === "r" ? "right" : "center");
		} else t.count ? this.raw() : e.endsWith("matrix*") && this.rawOpt();
		let r = this.dstyle;
		this.dstyle = !!t.display;
		let i = this.rows((e) => e === "\\end");
		this.dstyle = r, this.expect("\\end");
		let a = this.raw().trim();
		if (a !== e) throw new L(`\\begin{${e}} ended by \\end{${a}}`);
		let o = this.table(i, t, n);
		if (!t.open && !t.close) return o;
		let s = (e) => z(e, {
			fence: "true",
			stretchy: "true",
			symmetric: "true"
		});
		return this.node(R("mrow", [
			...t.open ? [s(t.open)] : [],
			o,
			...t.close ? [s(t.close)] : []
		], void 0, { fence: [t.open ?? "", t.close ?? ""] }));
	}
};
function oi(e) {
	return e.x ?? (e.k ?? []).map(oi).join("");
}
function si(e, t) {
	let n = Hr("annotation", e, { encoding: "application/x-tex" }), r = (e) => R("math", [R("semantics", [e, n])], t ? { display: "block" } : void 0), i = (t) => ({
		node: r(R("merror", [Hr("mtext", e.trim() || " ")])),
		error: t
	});
	if (e.length > 2e4) return i(`Longer than ${zr.toLocaleString("en-US")} characters`);
	try {
		let n = new ai(e, t);
		return {
			node: r(n.top()),
			...n.unknown.length ? { error: `Not supported: ${[...new Set(n.unknown)].join(", ")}` } : {}
		};
	} catch (e) {
		return i(e instanceof L ? e.message : "Cannot be read");
	}
}
var ci = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), li = (e) => ci(e).replace(/"/g, "&quot;");
function ui(e, t = !1) {
	let n = t && e.t === "math" ? " xmlns=\"http://www.w3.org/1998/Math/MathML\"" : "";
	for (let [t, r] of Object.entries(e.a ?? {})) n += ` ${t}="${li(r)}"`;
	return e.x === void 0 ? e.t === "mspace" || e.t === "none" ? `<${e.t}${n}/>` : `<${e.t}${n}>${(e.k ?? []).map((e) => ui(e)).join("")}</${e.t}>` : `<${e.t}${n}>${ci(e.x)}</${e.t}>`;
}
var di = (e, t, n = !0) => ui(si(e, t).node, n), fi = "http://schemas.openxmlformats.org/officeDocument/2006/math", pi = "http://schemas.openxmlformats.org/markup-compatibility/2006", mi = "urn:p10node:office-engine:math", hi = e({
	"^": "̂",
	ˇ: "̌",
	"~": "̃",
	"´": "́",
	"`": "̀",
	"˙": "̇",
	"¨": "̈",
	"⃛": "⃛",
	"⃜": "⃜",
	"˘": "̆",
	"¯": "̅",
	"→": "⃗",
	"←": "⃖",
	"↔": "⃡",
	"˚": "̊"
}), gi = /* @__PURE__ */ new Set([..."=<>≤≥≠≈≡∼≃≅≪≫∈∉⊂⊃⊆⊇→←↔⇒⇐⇔⟶⟹⟺↦∝,;:|"]), _i = e({
	black: "000000",
	white: "FFFFFF",
	red: "FF0000",
	green: "008000",
	blue: "0000FF",
	yellow: "FFFF00",
	cyan: "00FFFF",
	magenta: "FF00FF",
	gray: "808080",
	grey: "808080",
	orange: "FFA500",
	purple: "800080",
	brown: "A52A2A",
	pink: "FFC0CB",
	violet: "EE82EE",
	teal: "008080",
	olive: "808000",
	lime: "00FF00",
	navy: "000080",
	maroon: "800000",
	silver: "C0C0C0",
	aqua: "00FFFF",
	fuchsia: "FF00FF",
	darkgray: "A9A9A9",
	lightgray: "D3D3D3",
	darkgreen: "006400",
	darkblue: "00008B",
	darkred: "8B0000"
});
function vi(e) {
	if (e) return /^#[0-9a-f]{6}$/i.test(e) ? e.slice(1).toUpperCase() : /^#[0-9a-f]{3}$/i.test(e) ? [...e.slice(1)].map((e) => e + e).join("").toUpperCase() : _i[e.toLowerCase()];
}
var yi = class {
	w;
	constructor(e) {
		this.w = e;
	}
	run(e, t, n) {
		if (!e) return "";
		let r = t.text ? "<m:rPr><m:nor/></m:rPr>" : t.plain ? "<m:rPr><m:sty m:val=\"p\"/></m:rPr>" : "", i = this.w;
		return `<m:r>${r}${t.text ? n ? `<${i}rPr><${i}color ${i}val="${n}"/></${i}rPr>` : "" : `<${i}rPr><${i}rFonts ${i}ascii="Cambria Math" ${i}hAnsi="Cambria Math"/>${n ? `<${i}color ${i}val="${n}"/>` : ""}</${i}rPr>`}<m:t xml:space="preserve">${de(e)}</m:t></m:r>`;
	}
	arg(e, t, n) {
		let r = t ? this.node(t, n) : "";
		return r ? `<m:${e}>${r}</m:${e}>` : `<m:${e}/>`;
	}
	row(e, t) {
		let n = "";
		for (let r = 0; r < e.length; r++) {
			let i = e[r], a = bi(i);
			if (a) {
				let i = r + 1;
				for (; i < e.length && !xi(e[i]);) i++;
				n += this.nary(a, e.slice(r + 1, i), t), r = i - 1;
			} else n += this.node(i, t);
		}
		return n;
	}
	nary(e, t, n) {
		return `<m:nary>${`<m:naryPr><m:chr m:val="${P(e.op.x ?? "∫")}"/><m:limLoc m:val="${e.under ? "undOvr" : "subSup"}"/>` + (e.sub ? "" : "<m:subHide m:val=\"1\"/>") + (e.sup ? "" : "<m:supHide m:val=\"1\"/>") + "</m:naryPr>"}${this.arg("sub", e.sub, n)}${this.arg("sup", e.sup, n)}<m:e>${this.row(t, n)}</m:e></m:nary>`;
	}
	node(e, t) {
		let n = e.k ?? [];
		switch (e.t) {
			case "math":
			case "semantics": return n[0] ? this.node(n[0], t) : "";
			case "mi": {
				let n = e.x ?? "";
				return this.run(n, { plain: e.a?.mathvariant === "normal" || [...n].length > 1 }, t);
			}
			case "mn": return this.run(e.x ?? "", {}, t);
			case "mo": return this.run((e.x ?? "").replace(/[\u2061\u200b]/g, ""), {}, t);
			case "mtext":
			case "merror": return this.run(oi(e), { text: !0 }, t);
			case "mspace": {
				let n = parseFloat(e.a?.width ?? "0"), r = n >= 2 ? "  " : n >= 1 ? " " : n >= .5 ? " " : n >= .27 ? " " : n >= .2 ? " " : n >= .15 ? " " : "";
				return this.run(r, {}, t);
			}
			case "mstyle": {
				let r = vi(e.a?.mathcolor) ?? t;
				return this.row(n, r);
			}
			case "mrow":
			case "mpadded": {
				let r = e.n?.fence;
				if (!r) return this.row(n, t);
				let i = n.filter((e) => e.t !== "mo" || e.a?.fence !== "true"), a = [[]], o = "";
				for (let e of i) e.n?.sep ? (o ||= (e.x ?? "").replace("​", ""), a.push([])) : a[a.length - 1].push(e);
				return `<m:d>${`<m:dPr><m:begChr m:val="${P(r[0])}"/>${o ? `<m:sepChr m:val="${P(o)}"/>` : ""}<m:endChr m:val="${P(r[1])}"/></m:dPr>`}${a.map((e) => `<m:e>${this.row(e, t)}</m:e>`).join("")}</m:d>`;
			}
			case "mfrac": return `<m:f>${e.a?.linethickness === "0" ? "<m:fPr><m:type m:val=\"noBar\"/></m:fPr>" : ""}${this.arg("num", n[0], t)}${this.arg("den", n[1], t)}</m:f>`;
			case "msqrt": return `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/>${this.arg("e", n[0], t)}</m:rad>`;
			case "mroot": return `<m:rad>${this.arg("deg", n[1], t)}${this.arg("e", n[0], t)}</m:rad>`;
			case "msub":
			case "msup":
			case "msubsup":
			case "munder":
			case "mover":
			case "munderover": {
				let r = bi(e);
				if (r) return this.nary(r, [], t);
				let [i, a, o] = n;
				if (e.t === "msub") return `<m:sSub>${this.arg("e", i, t)}${this.arg("sub", a, t)}</m:sSub>`;
				if (e.t === "msup") return `<m:sSup>${this.arg("e", i, t)}${this.arg("sup", a, t)}</m:sSup>`;
				if (e.t === "msubsup") return `<m:sSubSup>${this.arg("e", i, t)}${this.arg("sub", a, t)}${this.arg("sup", o, t)}</m:sSubSup>`;
				let s = a?.t === "mo" ? a.x ?? "" : "";
				if (e.t === "mover" && (s === "‾" || s === "¯") && e.a?.accent === "true" && (a.a?.stretchy === "true" || s === "‾")) return `<m:bar><m:barPr><m:pos m:val="top"/></m:barPr>${this.arg("e", i, t)}</m:bar>`;
				if (e.t === "munder" && s === "_") return `<m:bar><m:barPr><m:pos m:val="bot"/></m:barPr>${this.arg("e", i, t)}</m:bar>`;
				if (s === "⏞" || s === "⏟" || s === "⏠" || s === "⏡") {
					let n = e.t === "mover";
					return `<m:groupChr><m:groupChrPr><m:chr m:val="${s}"/><m:pos m:val="${n ? "top" : "bot"}"/><m:vertJc m:val="${n ? "bot" : "top"}"/></m:groupChrPr>${this.arg("e", i, t)}</m:groupChr>`;
				}
				return e.t === "mover" && e.a?.accent === "true" && hi[s] ? `<m:acc><m:accPr><m:chr m:val="${hi[s]}"/></m:accPr>${this.arg("e", i, t)}</m:acc>` : e.t === "munder" ? `<m:limLow>${this.arg("e", i, t)}${this.arg("lim", a, t)}</m:limLow>` : e.t === "mover" ? `<m:limUpp>${this.arg("e", i, t)}${this.arg("lim", a, t)}</m:limUpp>` : `<m:limUpp><m:e><m:limLow>${this.arg("e", i, t)}${this.arg("lim", a, t)}</m:limLow></m:e>${this.arg("lim", o, t)}</m:limUpp>`;
			}
			case "mtable": {
				let e = n.filter((e) => e.t === "mtr"), r = Math.max(1, ...e.map((e) => (e.k ?? []).length)), i = Array.from({ length: r }, (t, n) => e[0]?.k?.[n]?.a?.columnalign ?? "center"), a = "";
				for (let e = 0; e < r;) {
					let t = e;
					for (; t < r && i[t] === i[e];) t++;
					a += `<m:mc><m:mcPr><m:count m:val="${t - e}"/><m:mcJc m:val="${i[e]}"/></m:mcPr></m:mc>`, e = t;
				}
				let o = e.map((e) => `<m:mr>${Array.from({ length: r }, (n, r) => this.arg("e", e.k?.[r]?.k?.[0], t)).join("")}</m:mr>`).join("");
				return `<m:m><m:mPr><m:mcs>${a}</m:mcs></m:mPr>${o}</m:m>`;
			}
			case "mphantom": return `<m:phant><m:phantPr><m:show m:val="0"/></m:phantPr><m:e>${this.row(n, t)}</m:e></m:phant>`;
			case "menclose": return `<m:borderBox><m:e>${this.row(n, t)}</m:e></m:borderBox>`;
			case "annotation": return "";
			default: return this.row(n, t);
		}
	}
};
function bi(e) {
	if (e.t === "mo" && e.n?.op && e.n.op !== "limits") return {
		op: e,
		under: e.n.op === "display"
	};
	let t = e.k?.[0];
	if (t && t.t === "mo" && t.n?.op && t.n.op !== "limits") switch (e.t) {
		case "msub": return {
			op: t,
			sub: e.k[1],
			under: !1
		};
		case "msup": return {
			op: t,
			sup: e.k[1],
			under: !1
		};
		case "msubsup": return {
			op: t,
			sub: e.k[1],
			sup: e.k[2],
			under: !1
		};
		case "munder": return {
			op: t,
			sub: e.k[1],
			under: !0
		};
		case "mover": return {
			op: t,
			sup: e.k[1],
			under: !0
		};
		case "munderover": return {
			op: t,
			sub: e.k[1],
			sup: e.k[2],
			under: !0
		};
	}
}
var xi = (e) => e.t === "mo" && gi.has(e.x ?? ""), Si = (e) => P(e).replace(/\r/g, "&#13;").replace(/\n/g, "&#10;").replace(/\t/g, "&#9;");
function Ci(e, t = "w:", n = !1) {
	let r = e.delim === "$$", i = new yi(t).node(si(e.tex, r).node) || "<m:r><m:t> </m:t></m:r>", a = `${n ? ` xmlns:m="${fi}" xmlns:oe="${mi}"` : ""} oe:tex="${Si(e.tex)}" oe:delim="${r ? "$$" : "$"}"`;
	return r ? `<m:oMathPara${a}><m:oMath>${i}</m:oMath></m:oMathPara>` : `<m:oMath${a}>${i}</m:oMath>`;
}
function wi(e) {
	let t = e.tex, n = e.delim;
	return typeof t == "string" && (n === "$" || n === "$$") ? {
		tex: t,
		delim: n
	} : void 0;
}
// src/core/docx/spec.ts
var Ti = /^(PAGE|NUMPAGES|SECTIONPAGES)((?:\s+\\\*\s+[A-Za-z]+|\s+\\#\s+"[^"\\]{0,64}")*)$/i;
function Ei(e) {
	switch (e.t) {
		case "text": return {
			text: e.text,
			src: e.src,
			set: e.d && Object.keys(e.d).length ? e.d : void 0,
			lk: e.lk,
			cm: e.cm?.length ? e.cm : void 0,
			...e.tc ? { tc: e.tc } : {}
		};
		case "field": return {
			obj: "field",
			kind: e.kind,
			...e.instr ? { instr: e.instr } : {}
		};
		case "img": return e.src ? {
			obj: "copy",
			src: e.src,
			size: e.resized ? [e.w, e.h] : void 0,
			alt: e.altSet ? e.alt ?? "" : void 0,
			rid: e.repl ? e.rid : void 0,
			cm: e.cm?.length ? e.cm : void 0,
			...e.tc ? { tc: e.tc } : {}
		} : e.rid ? {
			obj: "image",
			rid: e.rid,
			w: e.w,
			h: e.h,
			alt: e.alt,
			cm: e.cm?.length ? e.cm : void 0
		} : { text: "" };
		default: return e.src ? {
			obj: "copy",
			src: e.src,
			...e.tc ? { tc: e.tc } : {}
		} : e.t === "ref" && e.math ? {
			obj: "math",
			math: e.math,
			...e.tc ? { tc: e.tc } : {}
		} : e.t === "ref" && e.sym ? {
			obj: "sym",
			sym: e.sym,
			...e.tc ? { tc: e.tc } : {}
		} : { text: "" };
	}
}
function Di(e) {
	let t = e[0];
	return {
		pid: t.pid,
		from: t.from ?? t.pid,
		orig: t.orig,
		pd: t.pd,
		keepSect: t.keepSect,
		pristine: !e.some((e) => e.edited) && (t.from === void 0 || t.from === t.pid),
		parts: e.map((e) => e.runs.map(Ei))
	};
}
function Oi(e) {
	let t = [], n = [];
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		if (i.t === "tbl") {
			i.nest && n.push({
				at: t.length,
				src: i.nest
			});
			continue;
		}
		if (i.t !== "p" || i.pid === void 0) continue;
		let a = [i];
		for (let t = e[r + 1]; t?.t === "p" && t.pid === i.pid; t = e[r + 1]) a.push(t), r++;
		t.push(Di(a));
	}
	return n.length ? {
		paras: t,
		tables: n
	} : { paras: t };
}
function ki(e) {
	return {
		tid: e.tid,
		item: e.item,
		cols: e.cols,
		rows: e.rows.map((e) => ({
			src: e.src,
			cells: e.cells.map((e) => ({
				src: e.src,
				colSpan: e.colSpan,
				rowSpan: e.rowSpan,
				shd: e.set?.shd ? e.shd ?? "none" : void 0,
				borders: e.set?.borders ? e.borders : void 0,
				vAlign: e.set?.vAlign ? e.vAlign ?? "top" : void 0,
				...Oi(e.blocks)
			}))
		}))
	};
}
// src/core/same.ts
function Ai(e, t) {
	if (e === t) return !0;
	if (!e || !t) return !e && !t;
	let n = e, r = t;
	for (let e of Object.keys(n)) if (!Mi(n[e], r[e])) return !1;
	for (let e of Object.keys(r)) if (!(e in n) && r[e] !== void 0) return !1;
	return !0;
}
var ji = (e) => typeof e == "object" && !!e && !Array.isArray(e) && Object.getPrototypeOf(e) === Object.prototype, Mi = (e, t) => e === t || ji(e) && ji(t) && Ai(e, t), Ni = class {
	blob;
	name;
	size;
	type;
	constructor(e, t) {
		this.blob = e, this.name = t, this.size = e.size, this.type = e.type || void 0;
	}
	async read(e, t) {
		return new Uint8Array(await this.blob.slice(e, e + t).arrayBuffer());
	}
	stream(e, t) {
		let n = this.blob.slice(e, e + t).stream().getReader(), r = Math.max(0, Math.min(t, this.size - e));
		return new ReadableStream({
			async pull(e) {
				for (; r > 0;) {
					let { done: t, value: i } = await n.read();
					if (t) break;
					if (i.length && (e.enqueue(i.length > r ? i.subarray(0, r) : i), r -= i.length, r > 0)) return;
				}
				e.close(), n.cancel().catch(() => {});
			},
			cancel: (e) => n.cancel(e)
		});
	}
	slice(e, t) {
		return this.blob.slice(e, e + t);
	}
}, Pi = class {
	name;
	size;
	bytes;
	constructor(e, t) {
		this.name = t, this.bytes = e instanceof Uint8Array ? e : new Uint8Array(e), this.size = this.bytes.byteLength;
	}
	async read(e, t) {
		return this.bytes.subarray(e, e + t);
	}
	stream(e, t) {
		let n = this.bytes, r = Math.min(e + t, n.byteLength), i = e;
		return new ReadableStream({ pull(e) {
			if (i >= r) return e.close();
			let t = Math.min(i + 1048576, r);
			e.enqueue(n.slice(i, t)), i = t;
		} });
	}
}, Fi = class e {
	url;
	size;
	opts;
	name;
	type;
	cache = /* @__PURE__ */ new Map();
	inflight = /* @__PURE__ */ new Map();
	blockSize;
	maxBlocks;
	constructor(e, t, n, r, i) {
		this.url = e, this.size = t, this.opts = n, this.name = r, this.type = i, this.blockSize = n.blockSize ?? 262144, this.maxBlocks = n.maxBlocks ?? 128;
	}
	static async open(t, n = {}) {
		let r = t.split(/[?#]/)[0].split("/").pop() || "", i;
		try {
			i = decodeURIComponent(r) || void 0;
		} catch {
			i = r || void 0;
		}
		let a = {
			headers: { ...n.headers },
			credentials: n.credentials,
			signal: n.signal
		}, o = -1;
		try {
			let r = await fetch(t, {
				...a,
				headers: {
					...n.headers,
					Range: "bytes=0-0"
				}
			});
			if (r.status === 206) {
				let s = r.headers.get("Content-Range"), c = s && /\/(\d+)\s*$/.exec(s);
				if (c && (o = Number(c[1])), await r.body?.cancel(), o < 0) {
					let e = await fetch(t, {
						...a,
						method: "HEAD"
					}), n = e.headers.get("Content-Length");
					e.ok && n && (o = Number(n));
				}
				if (o > 0) return new e(t, o, n, i, r.headers.get("Content-Type") || void 0);
			} else if (r.ok) return new Ni(await Ii(r, n.onProgress), i);
		} catch (e) {
			if (e?.name === "AbortError") throw e;
		}
		let s = await fetch(t, a);
		if (!s.ok) throw Error(`HTTP ${s.status} while fetching ${t}`);
		return new Ni(await Ii(s, n.onProgress), i);
	}
	async fetchRange(e, t) {
		let n = await this.fetchOnce(e, t);
		if (n.length >= t - e) return n;
		let r = new Uint8Array(t - e);
		r.set(n);
		for (let i = e + n.length; i < t;) {
			let n = await this.fetchOnce(i, t);
			if (!n.length) throw Error(`The answer ended early (range ${i}-${t - 1})`);
			let a = Math.min(n.length, t - i);
			r.set(n.subarray(0, a), i - e), i += a;
		}
		return r;
	}
	async fetchOnce(e, t) {
		let n = await fetch(this.url, {
			headers: {
				...this.opts.headers,
				Range: `bytes=${e}-${t - 1}`
			},
			credentials: this.opts.credentials,
			signal: this.opts.signal
		});
		if (n.status !== 206 && !n.ok) throw Error(`HTTP ${n.status} (range ${e}-${t - 1})`);
		let r = new Uint8Array(await n.arrayBuffer());
		return n.status === 206 ? r : r.subarray(e, t);
	}
	async ensureBlocks(e, t) {
		let n = [], r = -1, i = (e) => {
			if (r < 0) return;
			let t = r, i = e, a = this.fetchRange(t * this.blockSize, Math.min((i + 1) * this.blockSize, this.size)).then((e) => {
				for (let n = t; n <= i; n++) {
					let r = (n - t) * this.blockSize;
					this.cache.set(n, e.subarray(r, Math.min(r + this.blockSize, e.length))), this.inflight.delete(n);
				}
				this.evict();
			}, (e) => {
				for (let e = t; e <= i; e++) this.inflight.get(e) === a && this.inflight.delete(e);
				throw e;
			});
			for (let e = t; e <= i; e++) this.inflight.set(e, a);
			n.push(a), r = -1;
		};
		for (let a = e; a <= t; a++) if (this.cache.has(a)) {
			i(a - 1);
			let e = this.cache.get(a);
			this.cache.delete(a), this.cache.set(a, e);
		} else this.inflight.has(a) ? (i(a - 1), n.push(this.inflight.get(a))) : r < 0 && (r = a);
		i(t), await Promise.all(n);
	}
	evict() {
		for (; this.cache.size > this.maxBlocks;) {
			let e = this.cache.keys().next().value;
			this.cache.delete(e);
		}
	}
	async read(e, t) {
		let n = Math.min(e + t, this.size);
		if (n <= e) return /* @__PURE__ */ new Uint8Array();
		if (n - e > this.maxBlocks * this.blockSize / 2) return this.fetchRange(e, n);
		let r = this.blockSize, i = Math.floor(e / r), a = Math.floor((n - 1) / r);
		await this.ensureBlocks(i, a);
		let o = new Uint8Array(n - e);
		for (let t = i; t <= a; t++) {
			let i = this.cache.get(t);
			if (!i) throw Error("range block evicted before use");
			let a = t * r, s = Math.max(e, a), c = Math.min(n, a + i.length);
			o.set(i.subarray(s - a, c - a), s - e);
		}
		return o;
	}
	stream(e, t) {
		if (t > 2 * this.blockSize) {
			let { url: n, opts: r } = this, i, a = 0, o = -1, s = async () => {
				let o = await fetch(n, {
					headers: {
						...r.headers,
						Range: `bytes=${e + a}-${e + t - 1}`
					},
					credentials: r.credentials,
					signal: r.signal
				});
				if (o.status !== 206) throw Error(`Range request not honoured (HTTP ${o.status})`);
				i = o.body.getReader();
			};
			return new ReadableStream({
				start: s,
				async pull(e) {
					for (;;) {
						let { done: n, value: r } = await i.read();
						if (!n) {
							a += r.length, e.enqueue(r);
							return;
						}
						if (a >= t) return e.close();
						if (o === a) throw Error(`The download ended early: ${a.toLocaleString("en-US")} of ${t.toLocaleString("en-US")} bytes`);
						o = a, await s();
					}
				},
				cancel() {
					return i?.cancel();
				}
			});
		}
		let n = e, r = e + t;
		return new ReadableStream({ pull: async (e) => {
			if (n >= r) return e.close();
			let t = Math.min(this.blockSize, r - n);
			e.enqueue(await this.read(n, t)), n += t;
		} });
	}
};
async function Ii(e, t) {
	let n = Number(e.headers.get("Content-Length") || 0);
	if (!e.body || !t) return e.blob();
	let r = e.headers.get("Content-Type") ?? "", i = e.body.getReader(), a = [], o = 0;
	for (;;) {
		let { done: e, value: r } = await i.read();
		if (e) break;
		a.push(r), o += r.length, t(o, n);
	}
	return new Blob(a, { type: r });
}
async function Li(e, t = {}) {
	if (typeof e == "string" || e instanceof URL) return Fi.open(String(e), t);
	if (e instanceof Uint8Array || e instanceof ArrayBuffer) return new Pi(e, t.name);
	if (typeof Blob < "u" && e instanceof Blob) return new Ni(e, t.name ?? e.name);
	throw Error("Unsupported document source");
}
// src/core/math/scan.ts
var Ri = (e) => e === " " || e === "	" || e === "\n" || e === "\r" || e === "\f" || e === "\v", zi = (e) => e !== void 0 && e >= "0" && e <= "9";
function Bi(e, t, n) {
	for (let r = e.indexOf("`", t); r >= 0; r = e.indexOf("`", r)) {
		let t = r;
		for (; e[t] === "`";) t++;
		if (t - r === n) return t;
		r = t;
	}
	return -1;
}
function Vi(e, t) {
	let n = t;
	for (; e[n] === "`";) n++;
	return {
		run: n,
		end: Bi(e, n, n - t)
	};
}
function Hi(e, t, n) {
	for (let r = t; r < e.length;) {
		let t = e[r];
		if (t === "\\") r += 2;
		else if (t === "`") {
			let t = Vi(e, r);
			if (t.end >= 0) return -1;
			r = t.run;
		} else if (t === "$" && (!n || e[r + 1] === "$")) return r;
		else r++;
	}
	return -1;
}
function Ui(e) {
	let t = [];
	if (!e.includes("$")) return t;
	let n = e.length;
	for (let r = 0; r < n;) {
		let i = e[r];
		if (i === "\\") r += 2;
		else if (i === "`") {
			let t = Vi(e, r);
			r = t.end < 0 ? t.run : t.end;
		} else if (i !== "$") r++;
		else if (e[r + 1] === "$") {
			let n = Hi(e, r + 2, !0);
			n >= 0 && e.slice(r + 2, n).trim() && t.push({
				start: r,
				end: n + 2,
				tex: e.slice(r + 2, n),
				delim: "$$"
			}), r = n >= 0 ? n + 2 : r + 2;
		} else {
			if (r + 1 < n && !Ri(e[r + 1])) {
				let n = Hi(e, r + 1, !1);
				if (n >= 0 && !Ri(e[n - 1]) && !zi(e[n + 1])) {
					t.push({
						start: r,
						end: n + 1,
						tex: e.slice(r + 1, n),
						delim: "$"
					}), r = n + 1;
					continue;
				}
			}
			r++;
		}
	}
	return t;
}
function Wi(e) {
	return e.delim === "$" && (!e.tex || /^\s|\s$/.test(e.tex) || /(^|[^\\])(\\\\)*\$/.test(e.tex) || /(^|[^\\])(\\\\)*\\$/.test(e.tex)) ? `$$${e.tex}$$` : e.delim + e.tex + e.delim;
}
function Gi(e, t) {
	let n = e[t], r = n.indexOf("$$");
	if (r < 0 || !/^ {0,3}\$\$/.test(n) || n.indexOf("$$", r + 2) >= 0) return -1;
	for (let n = t + 1; n < e.length && n < t + 1e3; n++) {
		if (!e[n].trim()) return -1;
		if (e[n].includes("$$")) return n;
	}
	return -1;
}
// src/core/convert.ts
function Ki(e, t = ",") {
	let n = (e) => e.includes(t) || /["\r\n]/.test(e) || /^\s|\s$/.test(e) ? `"${e.replace(/"/g, "\"\"")}"` : e;
	return e.map((e) => e.map(n).join(t)).join("\r\n") + "\r\n";
}
var qi = "application/vnd.openxmlformats-officedocument.wordprocessingml.document", Ji = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", B = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\n", Yi = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", Xi = "http://schemas.openxmlformats.org/package/2006/relationships", Zi = "<Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"xml\" ContentType=\"application/xml\"/>", Qi = (e) => `${B}<Relationships xmlns="${Xi}"><Relationship Id="rId1" Type="${Yi}/officeDocument" Target="${e}"/></Relationships>`;
function $i(e) {
	let t = e.slice(0, 4096).split(/\r?\n/, 1)[0].replace(/"(?:[^"]|"")*"/g, ""), n = (e) => t.split(e).length - 1, r = n("	"), i = n(";"), a = n(",");
	return r > 0 && r >= i && r >= a ? "	" : i > a ? ";" : ",";
}
function ea(e, t = $i(e)) {
	let n = [], r = [], i = "", a = !1, o = +(e.charCodeAt(0) === 65279), s = e.length;
	for (; o < s; o++) {
		let s = e[o];
		a ? s === "\"" ? e[o + 1] === "\"" ? (i += "\"", o++) : a = !1 : i += s : s === "\"" && i === "" ? a = !0 : s === t ? (r.push(i), i = "") : s === "\n" || s === "\r" ? (s === "\r" && e[o + 1] === "\n" && o++, r.push(i), n.push(r), r = [], i = "") : i += s;
	}
	return (i !== "" || r.length) && (r.push(i), n.push(r)), n;
}
function ta(e) {
	let t = "";
	for (let n = e + 1; n > 0; n = Math.floor((n - 1) / 26)) t = String.fromCharCode(65 + (n - 1) % 26) + t;
	return t;
}
var na = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/;
function ra(e, t = !1) {
	let n = e;
	(n.charCodeAt(0) <= 32 || n.charCodeAt(n.length - 1) <= 32) && (n = n.trim());
	let r = n.length;
	if (!r) return null;
	let i = n.charCodeAt(0);
	if (i >= 48 && i <= 57 || i === 45 || i === 43 || i === 46 || t && i === 44) {
		if (t && /^[-+]?\d*,\d+$/.test(n) && (n = n.replace(",", ".")), !na.test(n) || /^[-+]?0\d/.test(n)) return null;
		let e = 0;
		for (let t = 0; t < n.length; t++) {
			let r = n.charCodeAt(t);
			r >= 48 && r <= 57 && e++;
		}
		if (e > 15) return null;
		let r = Number(n);
		return Number.isFinite(r) ? r : null;
	}
	if ((r === 4 || r === 5) && (i === 116 || i === 84 || i === 102 || i === 70)) {
		let e = n.toLowerCase();
		if (e === "true") return !0;
		if (e === "false") return !1;
	}
	return null;
}
function ia(e, t, n) {
	if (t === "") return "";
	let r = ra(t, n);
	return typeof r == "number" ? `<c r="${e}"><v>${r}</v></c>` : typeof r == "boolean" ? `<c r="${e}" t="b"><v>${+!!r}</v></c>` : `<c r="${e}" t="inlineStr"><is><t xml:space="preserve">${de(t)}</t></is></c>`;
}
function aa(e, t = "Sheet1", n = !1) {
	let r = [], i = "";
	e.forEach((e, t) => {
		let a = "";
		e.forEach((e, i) => {
			a += ia(ta(i) + (t + 1), e, n);
			let o = Math.max(...e.split("\n").map((e) => e.length));
			o > (r[i] ?? 0) && (r[i] = o);
		}), a && (i += `<row r="${t + 1}">${a}</row>`);
	});
	let a = "";
	r.forEach((e, t) => {
		e > 9 && (a += `<col min="${t + 1}" max="${t + 1}" width="${Math.min(60, e + 2)}" customWidth="1"/>`);
	});
	let o = t.replace(/[\\/?*[\]:]/g, " ").slice(0, 31).trim() || "Sheet1", s = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
	return Re(/* @__PURE__ */ new Map([
		["[Content_Types].xml", `${B}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">${Zi}<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
		["_rels/.rels", Qi("xl/workbook.xml")],
		["xl/workbook.xml", `${B}<workbook xmlns="${s}" xmlns:r="${Yi}"><bookViews><workbookView/></bookViews><sheets><sheet name="${P(o)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
		["xl/_rels/workbook.xml.rels", `${B}<Relationships xmlns="${Xi}"><Relationship Id="rId1" Type="${Yi}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${Yi}/styles" Target="styles.xml"/></Relationships>`],
		["xl/styles.xml", `${B}<styleSheet xmlns="${s}"><fonts count="1"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
		["xl/worksheets/sheet1.xml", `${B}<worksheet xmlns="${s}" xmlns:r="${Yi}"><sheetViews><sheetView workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/>${a ? `<cols>${a}</cols>` : ""}<sheetData>${i}</sheetData></worksheet>`]
	]), Ji);
}
function oa(e) {
	return e.replace(/^﻿/, "").split(/\r\n|\r|\n/).map((e) => ({ runs: e ? [{ text: e }] : [] }));
}
var sa = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), ca = (e) => /\s/.test(e), la = (e, t) => t < e.length ? String.fromCodePoint(e.codePointAt(t)) : void 0, ua = (e, t) => t >= 2 && /[\udc00-\udfff]/.test(e[t - 1]) && /[\ud800-\udbff]/.test(e[t - 2]) ? e.slice(t - 2, t) : e[t - 1];
function da(e, t, n, r, i) {
	let a = e.length;
	if (!t.some((t) => e.includes(t))) return e;
	let o = t.map((t) => {
		let n = new Int32Array(a + 2).fill(-1);
		for (let i = a - 1; i >= 0; i--) n[i] = i >= 1 && e.startsWith(t, i) && !ca(e[i - 1]) && r(la(e, i + t.length)) ? i : n[i + 1];
		return n;
	}), s = "", c = 0, l = 0;
	for (; l < a;) {
		let r = !1;
		if (!n || l === 0 || l - 1 >= c && n.test(ua(e, l))) for (let n = 0; n < t.length && !r; n++) {
			let u = t[n];
			if (!e.startsWith(u, l) || l + u.length >= a || ca(e[l + u.length])) continue;
			let d = o[n][l + u.length + 1];
			d < 0 || (s += e.slice(c, l) + i(e.slice(l + u.length, d)), l = c = d + u.length, r = !0);
		}
		r || l++;
	}
	return s + e.slice(c);
}
function fa(e, t, n) {
	let r = t ? "![" : "[", i = "", a = 0, o = e.indexOf(r), s = {
		b: [-2, -2],
		r: [-2, -2]
	}, c = (t, n, r) => r[0] <= n && (r[1] === -1 || r[1] >= n) ? r[1] : (r[0] = n, r[1] = e.indexOf(t, n));
	for (; o >= 0;) {
		let l = o + r.length, u = c("]", l, s.b);
		if (u < 0) break;
		let d = u + 2;
		if ((t || u > l) && e[u + 1] === "(" && d < e.length && e[d] !== ")" && !ca(e[d])) {
			let t = d, f = 0;
			for (let n = Math.min(e.length, d + 2048); t < n && !ca(e[t]); t++) if (e[t] === "(") f++;
			else if (e[t] === ")" && f-- === 0) break;
			let p = e[t] === ")" ? t : c(")", t, s.r);
			if (p < 0) break;
			i += e.slice(a, o) + n(e.slice(l, u), e.slice(d, t)), a = p + 1, o = e.indexOf(r, a);
		} else o = e.indexOf(r, o + 1);
	}
	return i + e.slice(a);
}
var pa = /[^\p{L}\p{N}_]/u, ma = (e) => e === void 0 || pa.test(e);
function ha(e) {
	return e = da(e, ["**"], null, () => !0, (e) => `<b>${e}</b>`), e = da(e, ["__"], pa, ma, (e) => `<b>${e}</b>`), e = da(e, ["*"], /[^*\w]/, (e) => e !== "*", (e) => `<i>${e}</i>`), e = da(e, ["_"], pa, ma, (e) => `<i>${e}</i>`), da(e, ["~~"], null, () => !0, (e) => `<s>${e}</s>`);
}
function ga(e) {
	let t = [];
	e = e.replace(/`([^`]+)`/g, (e, n) => `\u0000${t.push(n) - 1}\u0000`);
	let n = [];
	return e = e.replace(/\\(&(?:amp|lt|gt|quot);|[!-/:-@[-`{-~])/g, (e, t) => `\u0001${n.push(t) - 1}\u0001`), e = fa(e, !0, (e) => e), e = fa(e, !1, (e, t) => bt(t.replace(/\u0001(\d+)\u0001/g, (e, t) => n[Number(t)] ?? "")) ? `<a href="${t}">${e}</a>` : e), e = e.split(/([\n\r\u2028\u2029])/).map((e, t) => t % 2 ? e : ha(e)).join(""), e.replace(/\u0000(\d+)\u0000/g, (e, n) => `<code>${t[Number(n)]}</code>`).replace(/\u0001(\d+)\u0001/g, (e, t) => n[Number(t)]);
}
function _a(e, t = !0) {
	let n = t ? Ui(e) : [], r = [], i = e;
	if (n.length) {
		i = "";
		let t = 0;
		for (let a of n) {
			let n = `<math${a.delim === "$$" ? " display=\"block\"" : ""}><annotation encoding="application/x-tex">${sa(a.tex)}</annotation></math>`;
			i += e.slice(t, a.start).replace(/\u0002/g, "�") + `\u0002${r.push(n) - 1}\u0002`, t = a.end;
		}
		i += e.slice(t).replace(/\u0002/g, "�");
	}
	let a = ga(sa(i.split("\n").map((e) => e.trim()).join(" ")));
	return r.length ? a.replace(/\u0002(\d+)\u0002/g, (e, t) => r[Number(t)]) : a;
}
function va(e) {
	let t = e.replace(/^﻿/, "").split(/\r\n|\r|\n/), n = [], r = [], i = null, a = () => {
		r.length && n.push(`<p>${_a(r.join("\n"), !/^(?: {4}|\t)/.test(r[0]))}</p>`), r = [];
	}, o = () => {
		i && n.push(`</${i}>`), i = null;
	};
	for (let e = 0; e < t.length; e++) {
		let s = t[e], c = /^\s*(```|~~~)/.exec(s);
		if (c) {
			a(), o();
			let r = [];
			for (; ++e < t.length && !t[e].trimStart().startsWith(c[1]);) r.push(t[e]);
			n.push(`<pre><code>${sa(r.join("\n"))}</code></pre>`);
			continue;
		}
		if (!s.trim()) {
			a(), o();
			continue;
		}
		let l = i ? -1 : Gi(t, e);
		if (l > e) {
			r.push(...t.slice(e, l + 1)), e = l;
			continue;
		}
		let u = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(s);
		if (u) {
			let e = u[2].trimEnd().length;
			for (; e > 0 && u[2][e - 1] === "#";) e--;
			u[2] = u[2].slice(0, e).trimEnd(), a(), o(), n.push(`<h${u[1].length}>${_a(u[2])}</h${u[1].length}>`);
			continue;
		}
		if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(s)) {
			a(), o();
			continue;
		}
		if (s.includes("|") && /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(t[e + 1] ?? "")) {
			a(), o();
			let r = (e) => e.trim().replace(/^\||\|$/g, "").split("|").map((e) => _a(e.trim())), i = [`<tr>${r(s).map((e) => `<th><b>${e}</b></th>`).join("")}</tr>`];
			for (e++; e + 1 < t.length && t[e + 1].includes("|") && t[e + 1].trim();) i.push(`<tr>${r(t[++e]).map((e) => `<td>${e}</td>`).join("")}</tr>`);
			n.push(`<table>${i.join("")}</table>`);
			continue;
		}
		let d = /^\s*(?:([-*+])|(\d+)[.)])\s+(.*)$/.exec(s);
		if (d) {
			a();
			let e = d[1] ? "ul" : "ol";
			if (i !== e) {
				o();
				let t = e === "ol" ? Number(d[2]) : 1;
				n.push(`<${e}${t !== 1 && t <= 32767 ? ` start="${t}"` : ""}>`), i = e;
			}
			n.push(`<li>${_a(d[3].replace(/^\[[ xX]\]\s+/, (e) => e[1] === " " ? "☐ " : "☑ "))}</li>`);
			continue;
		}
		let f = /^\s*>\s?(.*)$/.exec(s);
		f ? (a(), o(), n.push(`<blockquote><i>${_a(f[1])}</i></blockquote>`)) : i && /^\s{2,}\S/.test(s) ? n[n.length - 1] = n[n.length - 1].replace(/<\/li>$/, () => ` ${_a(s.trim())}</li>`) : (o(), r.push(s));
	}
	return a(), o(), n.join("\n");
}
var ya = e(Object.fromEntries(Object.entries(Jn).map(([e, t]) => [t, e])));
function ba(e) {
	if (!e) return "";
	let t = "";
	e.font && (t += `<w:rFonts w:ascii="${P(e.font)}" w:hAnsi="${P(e.font)}" w:eastAsia="${P(e.font)}" w:cs="${P(e.font)}"/>`), e.b && (t += "<w:b/>"), e.i && (t += "<w:i/>"), e.strike && (t += "<w:strike/>");
	let n = An(e.color);
	n && (t += `<w:color w:val="${n}"/>`), e.sz && (t += `<w:sz w:val="${Math.round(e.sz * 2)}"/><w:szCs w:val="${Math.round(e.sz * 2)}"/>`);
	let r = e.hl ? ya[e.hl.toLowerCase()] : void 0;
	r && (t += `<w:highlight w:val="${r}"/>`), e.u && e.u !== "none" && (t += `<w:u w:val="${e.u}"/>`);
	let i = r ? void 0 : An(e.hl);
	return i && (t += `<w:shd w:val="clear" w:color="auto" w:fill="${i}"/>`), e.va && (t += `<w:vertAlign w:val="${e.va === "sup" ? "superscript" : "subscript"}"/>`), t ? `<w:rPr>${t}</w:rPr>` : "";
}
function xa(e) {
	if (e.math) return Ci(e.math);
	let t = "";
	for (let n of e.text.split(/(\t|\n)/)) n && (t += n === "	" ? "<w:tab/>" : n === "\n" ? "<w:br/>" : `<w:t xml:space="preserve">${de(n)}</w:t>`);
	return t ? `<w:r>${ba(e.set)}${t}</w:r>` : "";
}
function Sa() {
	let e = [
		20,
		16,
		14,
		12,
		11,
		11
	], t = "";
	return e.forEach((e, n) => {
		let r = n + 1;
		t += `<w:style w:type="paragraph" w:styleId="Heading${r}"><w:name w:val="heading ${r}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="${r <= 2 ? 360 : 240}" w:after="${r <= 2 ? 120 : 80}"/><w:outlineLvl w:val="${n}"/></w:pPr><w:rPr>${r <= 4 ? "<w:b/>" : ""}${r >= 5 ? "<w:i/>" : ""}<w:color w:val="${r <= 2 ? "1F3864" : "2F5496"}"/><w:sz w:val="${e * 2}"/><w:szCs w:val="${e * 2}"/></w:rPr></w:style>`;
	}), t;
}
function Ca(e) {
	let t = [
		"•",
		"◦",
		"▪"
	], n = [
		"decimal",
		"lowerLetter",
		"lowerRoman"
	], r = (e) => Array.from({ length: 9 }, (r, i) => {
		let a = e === "bullet" ? "bullet" : n[i % 3], o = e === "bullet" ? t[i % 3] : `%${i + 1}.`, s = e === "bullet" ? "<w:rPr><w:rFonts w:ascii=\"Arial\" w:hAnsi=\"Arial\"/></w:rPr>" : "";
		return `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${a}"/><w:lvlText w:val="${o}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 * (i + 1)}" w:hanging="360"/></w:pPr>${s}</w:lvl>`;
	}).join(""), i = `${B}<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">`;
	return i += `<w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>${r("bullet")}</w:abstractNum>`, i += `<w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>${r("number")}</w:abstractNum>`, e.forEach(({ kind: e, start: t }, n) => {
		i += `<w:num w:numId="${n + 1}"><w:abstractNumId w:val="${e === "bullet" ? 0 : 1}"/>`, e === "number" && (i += `<w:lvlOverride w:ilvl="0"><w:startOverride w:val="${t ?? 1}"/></w:lvlOverride>`), i += "</w:num>";
	}), i + "</w:numbering>";
}
var wa = 9525;
function Ta(e, t, n, r, i, a = "Diagram", o = `diagram${n}.svg`) {
	let s = Math.min(1, r / e.w, i / e.h), c = Math.max(1, Math.round(e.w * s * wa)), l = Math.max(1, Math.round(e.h * s * wa)), u = "http://schemas.openxmlformats.org/drawingml/2006/main", d = "http://schemas.openxmlformats.org/drawingml/2006/picture", f = e.alt ? ` descr="${P(e.alt)}"` : "";
	return `<w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${c}" cy="${l}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${n}" name="${a} ${n}"${f}/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="${u}" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="${u}"><a:graphicData uri="${d}"><pic:pic xmlns:pic="${d}"><pic:nvPicPr><pic:cNvPr id="${n}" name="${P(o)}"${f}/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${t}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${c}" cy="${l}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}
function Ea(e) {
	if (!e.size) return "";
	let t = "Courier New", n = `<w:style w:type="paragraph" w:customStyle="1" w:styleId="SourceCode"><w:name w:val="${lr("")}"/><w:basedOn w:val="Normal"/><w:uiPriority w:val="99"/><w:rPr><w:rFonts w:ascii="${t}" w:hAnsi="${t}" w:eastAsia="${t}" w:cs="${t}"/><w:noProof/></w:rPr></w:style>`;
	for (let [t, r] of e) t && (n += `<w:style w:type="paragraph" w:customStyle="1" w:styleId="${P(r)}"><w:name w:val="${P(lr(t))}"/><w:basedOn w:val="SourceCode"/><w:uiPriority w:val="99"/></w:style>`);
	return n;
}
var Da = {
	svg: "image/svg+xml",
	png: "image/png",
	jpeg: "image/jpeg",
	gif: "image/gif",
	bmp: "image/bmp",
	webp: "image/webp"
}, Oa = 15, ka = class {
	areaW;
	areaH;
	rels;
	links = [];
	media = [];
	nums = [];
	codeIds = /* @__PURE__ */ new Map();
	math = !1;
	constructor(e, t, n = !0) {
		this.areaW = e, this.areaH = t, this.rels = n;
	}
	codeId(e) {
		let t = this.codeIds.get(e);
		if (t === void 0) {
			let n = "SourceCode" + (e ? e.replace(/[^A-Za-z0-9]/g, "").replace(/^[a-z]/, (e) => e.toUpperCase()) || "Lang" : ""), r = /* @__PURE__ */ new Set([...this.codeIds.values(), ...e ? ["SourceCode"] : []]);
			t = n;
			for (let e = 2; r.has(t); e++) t = n + e;
			this.codeIds.set(e, t);
		}
		return t;
	}
	blocks(e, t = this.areaW) {
		let n, r = "", i = !1;
		for (let a of e) {
			if (a.table) {
				if (!a.table.rows.length) continue;
				i && (r += "<w:p><w:pPr><w:spacing w:after=\"0\" w:line=\"120\" w:lineRule=\"exact\"/></w:pPr></w:p>"), r += this.table(a.table, t), n = void 0, i = !0;
				continue;
			}
			i = !1;
			let e = "", o = this.rels ? a.list : void 0;
			a.code === void 0 ? a.heading && a.heading >= 1 && a.heading <= 6 ? e += `<w:pStyle w:val="Heading${a.heading}"/>` : o && (e += "<w:pStyle w:val=\"ListParagraph\"/>") : e += `<w:pStyle w:val="${this.codeId(a.code)}"/>`, o && ((o !== n || a.start !== void 0) && this.nums.push({
				kind: o,
				...a.start !== void 0 && o === "number" ? { start: a.start } : {}
			}), e += `<w:numPr><w:ilvl w:val="${Math.max(0, Math.min(8, a.level ?? 0))}"/><w:numId w:val="${this.nums.length}"/></w:numPr>`), n = o, a.rule && (e += "<w:pBdr><w:bottom w:val=\"single\" w:sz=\"4\" w:space=\"4\" w:color=\"BFBFBF\"/></w:pBdr>"), a.after !== void 0 && (e += `<w:spacing w:after="${Math.round(a.after * 20)}"/>`), a.align === "center" && (e += "<w:jc w:val=\"center\"/>");
			let s = "";
			a.image && this.rels && (this.media.push({
				name: `diagram${this.media.length + 1}.svg`,
				data: a.image.svg
			}), s += Ta(a.image, `rIdM${this.media.length}`, this.media.length, t, this.areaH));
			for (let e = 0; e < a.runs.length;) {
				let n = this.rels ? a.runs[e].href : void 0;
				if (!n) {
					s += this.run(a.runs[e++], t);
					continue;
				}
				let r = "";
				for (; e < a.runs.length && a.runs[e].href === n;) r += this.run(a.runs[e++], t);
				bt(n) ? (this.links.push(n), s += `<w:hyperlink r:id="rIdL${this.links.length}" w:history="1">${r}</w:hyperlink>`) : s += r;
			}
			r += `<w:p>${e ? `<w:pPr>${e}</w:pPr>` : ""}${s}</w:p>`;
		}
		return r;
	}
	run(e, t) {
		if (e.math) {
			if (!this.rels) return xa({
				text: e.math.delim + e.math.tex + e.math.delim,
				set: e.set
			});
			this.math = !0;
		}
		let n = e.picture;
		if (!n) return xa(e);
		if (!this.rels || !Da[n.ext] || !(n.w > 0) || !(n.h > 0)) return "";
		let r = this.media.length + 1, i = `image${r}.${n.ext}`;
		return this.media.push({
			name: i,
			data: n.data
		}), Ta(n, `rIdM${r}`, r, t, this.areaH, "Picture", i);
	}
	table(e, t) {
		let n = [], r = [], i = e.rows.map((e) => {
			let t = [], i = 0, a = () => {
				for (; (n[i] ?? 0) > 0;) {
					let e = 1;
					for (; (n[i + e] ?? 0) > 0 && r[i + e] === r[i];) e++;
					t.push({
						cell: null,
						col: i,
						span: e
					});
					for (let t = 0; t < e; t++) n[i + t]--;
					i += e;
				}
			};
			for (let o of e) {
				a();
				let e = Math.max(1, Math.min(64, o.colSpan ?? 1));
				t.push({
					cell: o,
					col: i,
					span: e
				});
				for (let t = 0; t < e; t++) n[i + t] = Math.max(0, Math.min(1e3, o.rowSpan ?? 1) - 1), r[i + t] = o;
				i += e;
			}
			return a(), t;
		}), a = Math.max(1, ...i.map((e) => e.reduce((e, t) => Math.max(e, t.col + t.span), 0))), o = Math.round(t * Oa), s = (e.widths?.length === a ? e.widths : Array.from({ length: a }, () => 1 / a)).map((e) => Math.max(1, Math.round(e * o))), c = e.borders ? "w:val=\"single\" w:sz=\"4\" w:space=\"0\" w:color=\"BFBFBF\"" : "w:val=\"nil\"", l = `<w:tbl><w:tblPr><w:tblW w:w="${o}" w:type="dxa"/><w:tblBorders>${[
			"top",
			"left",
			"bottom",
			"right",
			"insideH",
			"insideV"
		].map((e) => `<w:${e} ${c}/>`).join("")}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblLook w:val="0000"/></w:tblPr>`;
		return l += `<w:tblGrid>${s.map((e) => `<w:gridCol w:w="${e}"/>`).join("")}</w:tblGrid>`, i.forEach((e, t) => {
			l += "<w:tr>";
			let n = 0;
			for (let { cell: r, col: a, span: o } of e) {
				let e = s.slice(a, a + o).reduce((e, t) => e + t, 0), c = `<w:tcW w:w="${e}" w:type="dxa"/>${o > 1 ? `<w:gridSpan w:val="${o}"/>` : ""}`;
				if (!r) l += `<w:tc><w:tcPr>${c}<w:vMerge/></w:tcPr><w:p/></w:tc>`;
				else {
					(r.rowSpan ?? 1) > 1 && t + 1 < i.length && (c += "<w:vMerge w:val=\"restart\"/>");
					let n = An(r.fill);
					n && (c += `<w:shd w:val="clear" w:color="auto" w:fill="${n}"/>`);
					let a = this.blocks(r.paras, Math.max(16, e / Oa - 14));
					l += `<w:tc><w:tcPr>${c}</w:tcPr>${a.endsWith("</w:p>") ? a : a + "<w:p/>"}</w:tc>`;
				}
				n = a + o;
			}
			for (let e = n; e < a; e++) l += `<w:tc><w:tcPr><w:tcW w:w="${s[e]}" w:type="dxa"/></w:tcPr><w:p/></w:tc>`;
			l += "</w:tr>";
		}), l + "</w:tbl>";
	}
};
function Aa(e, t = {}) {
	return new ka(t.landscape ? 864 : 624, t.landscape ? 600 : 840, !1).blocks(e);
}
function ja(e, t = {}) {
	let n = "http://schemas.openxmlformats.org/wordprocessingml/2006/main", r = new ka(t.landscape ? 864 : 624, t.landscape ? 600 : 840), i = r.blocks(e) || "<w:p/>", { links: a, media: o, nums: s, codeIds: c } = r, l = r.math ? ` xmlns:m="${fi}" xmlns:mc="${pi}" xmlns:oe="${mi}" mc:Ignorable="oe"` : "", u = `<w:sectPr>${t.landscape ? "<w:pgSz w:w=\"15840\" w:h=\"12240\" w:orient=\"landscape\"/>" : "<w:pgSz w:w=\"12240\" w:h=\"15840\"/>"}<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>`, d = `${B}<w:styles xmlns:w="${n}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="259" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>` + Sa() + "<w:style w:type=\"paragraph\" w:styleId=\"ListParagraph\"><w:name w:val=\"List Paragraph\"/><w:basedOn w:val=\"Normal\"/><w:uiPriority w:val=\"34\"/><w:qFormat/><w:pPr><w:spacing w:after=\"40\"/><w:ind w:left=\"720\"/><w:contextualSpacing/></w:pPr></w:style><w:style w:type=\"character\" w:default=\"1\" w:styleId=\"DefaultParagraphFont\"><w:name w:val=\"Default Paragraph Font\"/><w:uiPriority w:val=\"1\"/><w:semiHidden/></w:style>" + Ea(c) + "</w:styles>", f = `${B}<Relationships xmlns="${Xi}"><Relationship Id="rId1" Type="${Yi}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${Yi}/numbering" Target="numbering.xml"/>` + a.map((e, t) => `<Relationship Id="rIdL${t + 1}" Type="${Yi}/hyperlink" Target="${P(e)}" TargetMode="External"/>`).join("") + o.map((e, t) => `<Relationship Id="rIdM${t + 1}" Type="${Yi}/image" Target="media/${e.name}"/>`).join("") + "</Relationships>";
	return Re(new Map([
		["[Content_Types].xml", `${B}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">${Zi}` + [...new Set(o.map((e) => e.name.slice(e.name.lastIndexOf(".") + 1)))].map((e) => `<Default Extension="${e}" ContentType="${Da[e]}"/>`).join("") + "<Override PartName=\"/word/document.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml\"/><Override PartName=\"/word/styles.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml\"/><Override PartName=\"/word/numbering.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml\"/></Types>"],
		["_rels/.rels", Qi("word/document.xml")],
		["word/_rels/document.xml.rels", f],
		["word/document.xml", `${B}<w:document xmlns:w="${n}" xmlns:r="${Yi}"${l}><w:body>${i}${u}</w:body></w:document>`],
		["word/styles.xml", d],
		["word/numbering.xml", Ca(s)],
		...o.map((e) => [`word/media/${e.name}`, e.data])
	]), qi);
}
var Ma = "http://schemas.openxmlformats.org/drawingml/2006/main", Na = `xmlns:a="${Ma}" xmlns:r="${Yi}" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"`, Pa = "<p:nvGrpSpPr><p:cNvPr id=\"1\" name=\"\"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x=\"0\" y=\"0\"/><a:ext cx=\"0\" cy=\"0\"/><a:chOff x=\"0\" y=\"0\"/><a:chExt cx=\"0\" cy=\"0\"/></a:xfrm></p:grpSpPr>";
function Fa(e, t, n, r, i, a = "<a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang=\"en-US\"/></a:p>") {
	return `<p:sp><p:nvSpPr><p:cNvPr id="${e}" name="${t}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph${(n ? ` type="${n}"` : "") + (r === null ? "" : ` idx="${r}"`)}/></p:nvPr></p:nvSpPr>${i ? `<p:spPr><a:xfrm><a:off x="${i[0]}" y="${i[1]}"/><a:ext cx="${i[2]}" cy="${i[3]}"/></a:xfrm></p:spPr>` : "<p:spPr/>"}<p:txBody>${a}</p:txBody></p:sp>`;
}
var Ia = `${B}<a:theme xmlns:a="${Ma}" name="Office Theme"><a:themeElements><a:clrScheme name="Office"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2><a:accent1><a:srgbClr val="4472C4"/></a:accent1><a:accent2><a:srgbClr val="ED7D31"/></a:accent2><a:accent3><a:srgbClr val="A5A5A5"/></a:accent3><a:accent4><a:srgbClr val="FFC000"/></a:accent4><a:accent5><a:srgbClr val="5B9BD5"/></a:accent5><a:accent6><a:srgbClr val="70AD47"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme><a:fontScheme name="Office"><a:majorFont><a:latin typeface="Calibri Light"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:tint val="60000"/></a:schemeClr></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:shade val="80000"/></a:schemeClr></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:tint val="95000"/></a:schemeClr></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:shade val="90000"/></a:schemeClr></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`, La = (e, t, n) => `<a:lvl${e}pPr marL="${n ? 228600 + (e - 1) * 457200 : 0}" indent="${n ? -228600 : 0}" algn="l">` + (n ? "<a:buFont typeface=\"Arial\"/><a:buChar char=\"•\"/>" : "<a:buNone/>") + `<a:defRPr sz="${t}" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/></a:defRPr></a:lvl${e}pPr>`;
function Ra() {
	let e = `${B}<p:sldMaster ${Na}><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg><p:spTree>${Pa}` + Fa(2, "Title Placeholder 1", "title", null, [
		838200,
		365125,
		10515600,
		1325563
	], "<a:bodyPr anchor=\"ctr\"/><a:lstStyle/><a:p><a:endParaRPr lang=\"en-US\"/></a:p>") + Fa(3, "Text Placeholder 2", "body", 1, [
		838200,
		1825625,
		10515600,
		4351338
	]) + `</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/><p:sldLayoutId id="2147483650" r:id="rId2"/><p:sldLayoutId id="2147483651" r:id="rId3"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle><a:lvl1pPr algn="l"><a:buNone/><a:defRPr sz="4400" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mj-lt"/></a:defRPr></a:lvl1pPr></p:titleStyle><p:bodyStyle>${La(1, 2800, !0)}${La(2, 2400, !0)}${La(3, 2e3, !0)}${La(4, 1800, !0)}${La(5, 1800, !0)}</p:bodyStyle><p:otherStyle>${La(1, 1800, !1)}</p:otherStyle></p:txStyles></p:sldMaster>`, t = (e, t, n) => `${B}<p:sldLayout ${Na} type="${e}" preserve="1"><p:cSld name="${t}"><p:spTree>${Pa}${n}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`, n = (e, t) => `<a:bodyPr anchor="${t}"/><a:lstStyle><a:lvl1pPr algn="ctr"><a:buNone/><a:defRPr sz="${e}"/></a:lvl1pPr></a:lstStyle><a:p><a:endParaRPr lang="en-US"/></a:p>`, r = t("title", "Title Slide", Fa(2, "Title 1", "ctrTitle", null, [
		1524e3,
		1122363,
		9144e3,
		2387600
	], n(6e3, "b")) + Fa(3, "Subtitle 2", "subTitle", 1, [
		1524e3,
		3602038,
		9144e3,
		1655762
	], n(2400, "t"))), i = `${B}<p:sld ${Na}><p:cSld><p:spTree>${Pa}` + Fa(2, "Title 1", "ctrTitle", null) + Fa(3, "Subtitle 2", "subTitle", 1) + "</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>", a = (e, t, n) => `<Relationship Id="rId${e}" Type="${Yi}/${t}" Target="${n}"/>`, o = (...e) => `${B}<Relationships xmlns="${Xi}">${e.join("")}</Relationships>`, s = "application/vnd.openxmlformats-officedocument.presentationml";
	return Re(new Map([
		["[Content_Types].xml", `${B}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">${Zi}<Override PartName="/ppt/presentation.xml" ContentType="${s}.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="${s}.slideMaster+xml"/>` + [
			1,
			2,
			3
		].map((e) => `<Override PartName="/ppt/slideLayouts/slideLayout${e}.xml" ContentType="${s}.slideLayout+xml"/>`).join("") + `<Override PartName="/ppt/slides/slide1.xml" ContentType="${s}.slide+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/></Types>`],
		["_rels/.rels", Qi("ppt/presentation.xml")],
		["ppt/presentation.xml", `${B}<p:presentation ${Na} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst><p:sldId id="256" r:id="rId2"/></p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`],
		["ppt/_rels/presentation.xml.rels", o(a(1, "slideMaster", "slideMasters/slideMaster1.xml"), a(2, "slide", "slides/slide1.xml"), a(3, "theme", "theme/theme1.xml"))],
		["ppt/slideMasters/slideMaster1.xml", e],
		["ppt/slideMasters/_rels/slideMaster1.xml.rels", o(a(1, "slideLayout", "../slideLayouts/slideLayout1.xml"), a(2, "slideLayout", "../slideLayouts/slideLayout2.xml"), a(3, "slideLayout", "../slideLayouts/slideLayout3.xml"), a(4, "theme", "../theme/theme1.xml"))],
		["ppt/slideLayouts/slideLayout1.xml", r],
		["ppt/slideLayouts/slideLayout2.xml", t("obj", "Title and Content", Fa(2, "Title 1", "title", null) + Fa(3, "Content Placeholder 2", null, 1))],
		["ppt/slideLayouts/slideLayout3.xml", t("blank", "Blank", "")],
		...[
			1,
			2,
			3
		].map((e) => [`ppt/slideLayouts/_rels/slideLayout${e}.xml.rels`, o(a(1, "slideMaster", "../slideMasters/slideMaster1.xml"))]),
		["ppt/slides/slide1.xml", i],
		["ppt/slides/_rels/slide1.xml.rels", o(a(1, "slideLayout", "../slideLayouts/slideLayout1.xml"))],
		["ppt/theme/theme1.xml", Ia]
	]), "application/vnd.openxmlformats-officedocument.presentationml.presentation");
}
// src/core/diagram/layout.ts
var za = 0, Ba = 1, Va = 2, Ha = 3;
function Ua(e, t, n, r) {
	let i = e.length, a = n.length, o = Array.from({ length: i }, () => []), s = Array(i).fill(!0);
	t.forEach((e, t) => {
		e.v !== e.w && (o[e.v].push(t), s[e.w] = !1);
	});
	let c = Array(t.length).fill(!1), l = new Uint8Array(i), u = [...Array.from({ length: i }, (e, t) => t).filter((e) => s[e]), ...Array.from({ length: i }, (e, t) => t)];
	for (let e of u) {
		if (l[e]) continue;
		l[e] = 1;
		let n = [[e, 0]];
		for (; n.length;) {
			let e = n[n.length - 1], r = e[0];
			if (e[1] < o[r].length) {
				let i = o[r][e[1]++], a = t[i].w;
				l[a] === 1 ? c[i] = !0 : l[a] || (l[a] = 1, n.push([a, 0]));
			} else l[r] = 2, n.pop();
		}
	}
	let d = /* @__PURE__ */ new Map();
	r.sameRank?.forEach((e, t) => e.forEach((e) => d.set(e, t)));
	let f = t.map((e, t) => {
		let n = d.has(e.v) && d.get(e.v) === d.get(e.w);
		return c[t] ? {
			v: e.w,
			w: e.v,
			minlen: n ? 0 : e.minlen,
			weight: e.weight
		} : {
			v: e.v,
			w: e.w,
			minlen: n ? 0 : e.minlen,
			weight: e.weight
		};
	}), p = Array.from({ length: i }, () => []), m = Array.from({ length: i }, () => []);
	f.forEach((e, t) => {
		e.v !== e.w && (m[e.v].push(t), p[e.w].push(t));
	});
	let h = [];
	{
		let e = p.map((e) => e.length), t = Array.from({ length: i }, (e, t) => t).filter((t) => !e[t]);
		for (; t.length;) {
			let n = t.shift();
			h.push(n);
			for (let r of m[n]) --e[f[r].w] || t.push(f[r].w);
		}
		if (h.length < i) for (let e = 0; e < i; e++) h.includes(e) || h.push(e);
	}
	let g = Array(i).fill(0), _ = () => {
		for (let e of h) for (let t of m[e]) g[f[t].w] = Math.max(g[f[t].w], g[e] + f[t].minlen);
	};
	_();
	for (let e = 0; e < 60; e++) {
		let t = !1, n = e % 2 ? [...h].reverse() : h;
		for (let e of n) {
			if (d.has(e)) continue;
			let n = -Infinity, r = Infinity, i = 0, a = 0;
			for (let t of p[e]) n = Math.max(n, g[f[t].v] + f[t].minlen), i += f[t].weight;
			for (let t of m[e]) r = Math.min(r, g[f[t].w] - f[t].minlen), a += f[t].weight;
			let o = g[e];
			i > a && n > -Infinity ? o = n : a > i && r < Infinity && (o = r), o !== g[e] && (g[e] = o, t = !0);
		}
		if (!t) break;
	}
	if (r.sameRank?.length) for (let e = 0; e < 12; e++) {
		let e = !1;
		for (let t of r.sameRank) {
			let n = Math.max(...t.map((e) => g[e]));
			for (let r of t) g[r] !== n && (g[r] = n, e = !0);
		}
		if (_(), !e) break;
	}
	let v = g.reduce((e, t) => Math.min(e, t), 0);
	for (let e = 0; e < i; e++) g[e] -= v;
	let y = g.reduce((e, t) => Math.max(e, t), 0), b = (e) => {
		let t = [];
		for (let r = e; r >= 0; r = n[r].parent) t.unshift(r);
		return t;
	}, x = (e, t) => {
		let n = b(e), r = b(t), i = 0;
		for (; i < n.length && i < r.length && n[i] === r[i];) i++;
		return i ? n[i - 1] : -1;
	}, S = e.map((e) => e.w), C = e.map((e) => e.h), w = e.map(() => za), T = e.map((e) => e.cluster), E = [...g], D = e.map((e) => e.loop ?? 0), O = e.map(() => -1), ee = (e, t, n, r, i) => (S.push(e), C.push(t), w.push(n), T.push(r), E.push(i), D.push(0), O.push(n === Va || n === Ha ? r : -1), S.length - 1), k = [], te = [], ne = (e, t, n) => {
		for (; k.length < S.length;) k.push([]), te.push([]);
		te[e].push([t, n]), k[t].push([e, n]);
	}, re = 6e4;
	for (let e of f) re -= Math.max(0, Math.abs(g[e.w] - g[e.v]) - 1);
	if (re < 0) throw Error("The diagram is too large to draw");
	let A = [], ie = [];
	f.forEach((e, n) => {
		if (e.v === e.w) {
			A.push(null), ie.push(-1);
			return;
		}
		let r = [e.v], i = g[e.w] - g[e.v], a = t[n].label, o = a && i >= 2 ? g[e.v] + Math.floor(i / 2) : -1, s = x(T[e.v], T[e.w]), c = -1;
		for (let t = g[e.v] + 1; t < g[e.w]; t++) {
			let e = t === o ? ee(a.w, a.h, Ba, s, t) : ee(0, 0, Ba, s, t);
			t === o && (c = e), r.push(e);
		}
		r.push(e.w), A.push(i > 0 ? r : null), ie.push(c);
		for (let t = 0; t + 1 < r.length && !(i <= 0); t++) {
			let n = r[t], i = r[t + 1], a = +(w[n] === Ba) + +(w[i] === Ba);
			ne(n, i, e.weight * (a === 2 ? 8 : a === 1 ? 2 : 1));
		}
	});
	let ae = f.map((e, t) => e.v !== e.w && g[e.v] === g[e.w] && !A[t]), j = Array(a).fill(Infinity), M = Array(a).fill(-Infinity);
	for (let e = 0; e < S.length; e++) for (let t of b(T[e])) j[t] = Math.min(j[t], E[e]), M[t] = Math.max(M[t], E[e]);
	let oe = Array.from({ length: a }, () => []), se = Array.from({ length: a }, () => []), ce = [];
	for (let e = 0; e < a; e++) if (!(j[e] > M[e])) for (let t = j[e]; t <= M[e]; t++) oe[e][t] = ee(0, 0, Va, e, t), se[e][t] = ee(0, 0, Ha, e, t);
	for (; k.length < S.length;) k.push([]), te.push([]);
	for (let e = 0; e < S.length; e++) ce.push([]);
	for (let e = 0; e < a; e++) for (let t = j[e]; t < M[e]; t++) ce[oe[e][t]].push([oe[e][t + 1], 1]), ce[oe[e][t + 1]].push([oe[e][t], 1]), ce[se[e][t]].push([se[e][t + 1], 1]), ce[se[e][t + 1]].push([se[e][t], 1]);
	let le = S.length;
	y = E.reduce((e, t) => Math.max(e, t), y);
	let N = Array.from({ length: y + 1 }, () => []);
	{
		let e = new Uint8Array(le), t = Array.from({ length: le }, (e, t) => t).filter((e) => w[e] !== Va && w[e] !== Ha).sort((e, t) => E[e] - E[t] || e - t);
		for (let n of t) {
			if (e[n]) continue;
			let t = [n];
			for (; t.length;) {
				let n = t.pop();
				if (!e[n]) {
					e[n] = 1, N[E[n]].push(n);
					for (let r = te[n].length - 1; r >= 0; r--) e[te[n][r][0]] || t.push(te[n][r][0]);
				}
			}
		}
		for (let e = 0; e < le; e++) (w[e] === Va || w[e] === Ha) && N[E[e]].push(e);
	}
	let ue = new Float64Array(le), de = () => N.forEach((e) => e.forEach((e, t) => ue[e] = t));
	de();
	let P = new Float64Array(le), fe = new Float64Array(a), pe = () => {
		for (let e = 0; e < a; e++) {
			if (j[e] > M[e]) continue;
			let t = 0;
			for (let n = j[e]; n <= M[e]; n++) t += ue[oe[e][n]] / Math.max(1, N[n].length);
			fe[e] = t / (M[e] - j[e] + 1);
		}
	}, me = (e, t) => {
		if (!a) return [...e].sort((e, t) => P[e] - P[t] || ue[e] - ue[t]);
		let r = {
			node: -1,
			cluster: -1,
			key: 0,
			idx: 0,
			items: []
		}, i = /* @__PURE__ */ new Map(), o = (e) => {
			if (e < 0) return r;
			let a = i.get(e);
			return a || (a = {
				node: -1,
				cluster: e,
				key: 0,
				idx: ue[oe[e][t]] ?? 0,
				items: []
			}, i.set(e, a), o(n[e].parent).items.push(a)), a;
		};
		for (let t of e) w[t] === Va ? o(O[t]) : w[t] !== Ha && o(T[t]).items.push({
			node: t,
			cluster: -1,
			key: P[t],
			idx: ue[t],
			items: []
		});
		let s = (e) => {
			let n = 0, r = 0;
			for (let t of e.items) if (t.node >= 0) n += t.key, r++;
			else {
				let [e, i] = s(t);
				n += e, r += i;
			}
			e.cluster >= 0 && (e.key = r ? n / r : P[oe[e.cluster][t]]), e.items.sort((e, t) => e.key - t.key || e.idx - t.idx);
			let i = e.items.map((e, t) => e.cluster >= 0 ? t : -1).filter((e) => e >= 0), a = i.map((t) => e.items[t]).sort((e, t) => fe[e.cluster] - fe[t.cluster]);
			return i.forEach((t, n) => e.items[t] = a[n]), [n, r];
		};
		s(r);
		let c = [], l = (e) => {
			for (let n of e.items) n.node >= 0 ? c.push(n.node) : (c.push(oe[n.cluster][t]), l(n), c.push(se[n.cluster][t]));
		};
		return l(r), c;
	}, he = (e) => {
		let t = 0;
		for (let n = 0; n + 1 < e.length; n++) {
			let r = [];
			for (let t of e[n]) for (let [e] of te[t]) r.push([ue[t], ue[e]]);
			r.sort((e, t) => e[0] - t[0] || e[1] - t[1]);
			let i = e[n + 1].length + 1, a = new Float64Array(i + 1);
			for (let e = 0; e < r.length; e++) {
				let n = 0;
				for (let t = r[e][1] + 1; t > 0; t -= t & -t) n += a[t];
				t += e - n;
				for (let t = r[e][1] + 1; t <= i; t += t & -t) a[t]++;
			}
		}
		return t;
	}, ge = (e, t) => {
		let n = 0, r = 0;
		for (let [i, a] of t[e]) n += ue[i] * a, r += a;
		return r ? n / r : ue[e];
	};
	for (let e of N) for (let t of e) P[t] = ue[t];
	pe(), N = N.map((e, t) => me(e, t)), de();
	let _e = N.map((e) => [...e]), ve = he(N);
	for (let e = 0; e < 24 && ve > 0; e++) {
		pe();
		let t = e % 2 == 0;
		for (let e = 1; e <= y; e++) {
			let n = t ? e : y - e, r = t ? k : te;
			for (let e of N[n]) P[e] = ge(e, r);
			N[n] = me(N[n], n), N[n].forEach((e, t) => ue[e] = t);
		}
		let n = he(N);
		n < ve && (ve = n, _e = N.map((e) => [...e]));
	}
	N = _e, de();
	let F = N.map((e) => e.reduce((e, t) => Math.max(e, C[t]), 0)), ye = Array.from({ length: a }, () => []);
	n.forEach((e, t) => e.parent >= 0 && ye[e.parent].push(t));
	let be = (e) => n[e].pad[2] + Math.max(0, ...ye[e].filter((t) => j[t] === j[e]).map(be)), xe = (e) => n[e].pad[3] + Math.max(0, ...ye[e].filter((t) => M[t] === M[e]).map(xe)), Se = Array(y + 1).fill(0), Ce = Array(y + 1).fill(0);
	for (let e = 0; e < a; e++) j[e] > M[e] || (Se[j[e]] = Math.max(Se[j[e]], be(e)), Ce[M[e]] = Math.max(Ce[M[e]], xe(e)));
	let we = [];
	for (let e = 0; e <= y; e++) we[e] = e === 0 ? F[0] / 2 + Se[0] : we[e - 1] + F[e - 1] / 2 + Ce[e - 1] + r.ranksep + Se[e] + F[e] / 2;
	let Te = we[y] + F[y] / 2 + Ce[y], Ee = (e) => w[e] === Va || w[e] === Ha ? 0 : S[e] / 2, De = (e, t) => {
		let i = D[e], a = w[e], o = w[t];
		return a === Va && (i += n[O[e]].pad[0]), a === Ha && (i += r.nodesep / 2), o === Ha && (i += n[O[t]].pad[1]), o === Va && (i += r.nodesep / 2), a < Va && o < Va && (i += a === Ba && o === Ba ? r.edgesep : a === Ba || o === Ba ? (r.nodesep + r.edgesep) / 2 : r.nodesep), Ee(e) + Ee(t) + i;
	}, I = new Float64Array(le);
	for (let e of N) for (let t = 1; t < e.length; t++) I[e[t]] = I[e[t - 1]] + De(e[t - 1], e[t]);
	let Oe = (e, t, n) => {
		let r = e.length, i = [0];
		for (let t = 1; t < r; t++) i[t] = i[t - 1] + De(e[t - 1], e[t]);
		let a = [];
		for (let e = 0; e < r; e++) for (a.push({
			s: e,
			e,
			w: n[e],
			wt: n[e] * (t[e] - i[e])
		}); a.length > 1;) {
			let e = a[a.length - 2], t = a[a.length - 1];
			if (e.wt / e.w < t.wt / t.w) break;
			e.e = t.e, e.w += t.w, e.wt += t.wt, a.pop();
		}
		for (let t of a) for (let n = t.s; n <= t.e; n++) I[e[n]] = t.wt / t.w + i[n];
	};
	for (let e = 0; e < 10; e++) {
		let t = e >= 8, n = e % 2 == 0;
		for (let e = 0; e <= y; e++) {
			let r = n ? e : y - e, i = N[r];
			if (!i.length) continue;
			let a = [], o = [];
			for (let e of i) {
				let r = 0, i = 0, s = (e) => {
					for (let [t, n] of e) r += I[t] * n, i += n;
				};
				(t || n) && s(k[e]), (t || !n) && s(te[e]), s(ce[e]), a.push(i ? r / i : I[e]), o.push(i || .01);
			}
			Oe(i, a, o);
		}
	}
	let ke = le, Ae = (e) => w[e] === Va ? ke + 2 * O[e] : w[e] === Ha ? ke + 2 * O[e] + 1 : e;
	if (a) {
		let e = le + 2 * a, t = new Float64Array(e);
		for (let e = 0; e < le; e++) t[e] = I[e];
		for (let e = 0; e < a; e++) t[ke + 2 * e] = Infinity, t[ke + 2 * e + 1] = -Infinity;
		for (let e = 0; e < le; e++) w[e] === Va && (t[Ae(e)] = Math.min(t[Ae(e)], I[e])), w[e] === Ha && (t[Ae(e)] = Math.max(t[Ae(e)], I[e]));
		let r = Array.from({ length: e }, () => []), i = new Int32Array(e), o = (e, t, n) => {
			r[e].push([t, n]), i[t]++;
		};
		for (let e of N) for (let t = 1; t < e.length; t++) o(Ae(e[t - 1]), Ae(e[t]), De(e[t - 1], e[t]));
		for (let e = 0; e < a; e++) j[e] <= M[e] && o(ke + 2 * e, ke + 2 * e + 1, Math.max(n[e].minW, n[e].pad[0] + n[e].pad[1]));
		let s = [];
		for (let t = 0; t < e; t++) i[t] || s.push(t);
		let c = 0, l = new Float64Array(t);
		for (; s.length;) {
			let e = s.pop();
			c++;
			for (let [t, n] of r[e]) Number.isFinite(l[e]) && (l[t] = Math.max(l[t], l[e] + n)), --i[t] || s.push(t);
		}
		if (c === e) for (let e = 0; e < le; e++) I[e] = l[Ae(e)];
	}
	let je = Infinity, Me = -Infinity;
	for (let e = 0; e < le; e++) je = Math.min(je, I[e] - Ee(e)), Me = Math.max(Me, I[e] + Ee(e) + D[e]);
	Number.isFinite(je) || (je = Me = 0);
	for (let e = 0; e < le; e++) I[e] -= je;
	let Ne = (e) => ({
		x: I[e],
		y: we[E[e]]
	}), Pe = /* @__PURE__ */ new Map();
	{
		let t = /* @__PURE__ */ new Map(), n = (e, n, r) => {
			let i = t.get(e);
			i || t.set(e, i = []), i.push({
				i: n,
				nx: r
			});
		};
		f.forEach((t, r) => {
			let i = A[r];
			i && !ae[r] && (e[i[0]]?.spread && n(`${i[0]}:b`, r, I[i[1]]), e[i[i.length - 1]]?.spread && n(`${i[i.length - 1]}:t`, r, I[i[i.length - 2]]));
		});
		for (let [e, n] of t) {
			if (n.length < 2) continue;
			let t = Number(e.split(":")[0]);
			n.sort((e, t) => e.nx - t.nx || e.i - t.i);
			let r = Math.min(36, S[t] * .7 / (n.length - 1));
			n.forEach((i, a) => Pe.set(`${e}:${i.i}`, I[t] + (a - (n.length - 1) / 2) * r));
		}
	}
	let Fe = f.map((e, n) => {
		if (e.v === e.w) return null;
		if (ae[n]) {
			let r = Ne(e.v), i = Ne(e.w), a = Math.sign(i.x - r.x) || 1, o = {
				x: r.x + a * S[e.v] / 2,
				y: r.y
			}, s = {
				x: i.x - a * S[e.w] / 2,
				y: i.y
			}, [l, u] = c[n] ? [s, o] : [o, s];
			return {
				start: l,
				segs: [{
					c: "L",
					p: [u]
				}],
				label: t[n].label ? {
					x: (l.x + u.x) / 2,
					y: l.y - 10
				} : void 0
			};
		}
		let r = A[n];
		if (!r) return null;
		let i = [], a = [], o = Ne(r[0]);
		i.push({
			x: Pe.get(`${r[0]}:b:${n}`) ?? o.x,
			y: o.y + C[r[0]] / 2
		});
		for (let e = 1; e + 1 < r.length; e++) {
			let t = Ne(r[e]), n = F[E[r[e]]] / 2;
			n > .5 ? (i.push({
				x: t.x,
				y: t.y - n
			}, {
				x: t.x,
				y: t.y + n
			}), a.push(!1, !0)) : (i.push(t), a.push(!1));
		}
		let s = Ne(r[r.length - 1]);
		i.push({
			x: Pe.get(`${r[r.length - 1]}:t:${n}`) ?? s.x,
			y: s.y - C[r[r.length - 1]] / 2
		}), a.push(!1);
		let l = i.length, u = Array(l).fill(0), d = (e) => (i[e + 1].x - i[e].x) / Math.max(.5, i[e + 1].y - i[e].y);
		for (let e = 1; e + 1 < l; e++) {
			if (a[e - 1] || a[e]) continue;
			let t = d(e - 1), n = d(e);
			if (t * n <= 0) continue;
			let r = i[e].y - i[e - 1].y, o = i[e + 1].y - i[e].y;
			u[e] = 3 * (r + o) / ((2 * o + r) / t + (o + 2 * r) / n);
		}
		let f = [];
		for (let e = 1; e < l; e++) {
			let t = i[e - 1], n = i[e], r = (n.y - t.y) / 3;
			a[e - 1] || Math.abs(t.x - n.x) < .5 && !u[e - 1] && !u[e] ? f.push({
				c: "L",
				p: [n]
			}) : f.push({
				c: "C",
				p: [
					{
						x: t.x + u[e - 1] * r,
						y: t.y + r
					},
					{
						x: n.x - u[e] * r,
						y: n.y - r
					},
					n
				]
			});
		}
		let p = ie[n] >= 0 ? Ne(ie[n]) : void 0;
		if (!c[n]) return {
			start: i[0],
			segs: f,
			label: p
		};
		let m = [];
		for (let e = l - 1; e >= 1; e--) {
			let t = f[e - 1];
			m.push(t.c === "C" ? {
				c: "C",
				p: [
					t.p[1],
					t.p[0],
					i[e - 1]
				]
			} : {
				c: "L",
				p: [i[e - 1]]
			});
		}
		return {
			start: i[l - 1],
			segs: m,
			label: p
		};
	}), Ie = n.map((e, t) => {
		if (j[t] > M[t]) return null;
		let n = Infinity, r = -Infinity;
		for (let e = j[t]; e <= M[t]; e++) n = Math.min(n, I[oe[t][e]]), r = Math.max(r, I[se[t][e]]);
		let i = we[j[t]] - F[j[t]] / 2 - be(t), a = we[M[t]] + F[M[t]] / 2 + xe(t);
		return {
			x: n,
			y: i,
			w: r - n,
			h: a - i
		};
	});
	return {
		nodes: Array.from({ length: i }, (e, t) => Ne(t)),
		edges: Fe,
		clusters: Ie,
		w: Me - je,
		h: Te
	};
}
// src/core/diagram/svg.ts
var Wa = "Helvetica, Arial, sans-serif", Ga = "Menlo, Consolas, \"Courier New\", monospace", Ka = [
	278,
	278,
	355,
	556,
	556,
	889,
	667,
	191,
	333,
	333,
	389,
	584,
	278,
	333,
	278,
	278,
	556,
	556,
	556,
	556,
	556,
	556,
	556,
	556,
	556,
	556,
	278,
	278,
	584,
	584,
	584,
	556,
	1015,
	667,
	667,
	722,
	722,
	667,
	611,
	778,
	722,
	278,
	500,
	667,
	556,
	833,
	722,
	778,
	667,
	778,
	722,
	667,
	611,
	722,
	667,
	944,
	667,
	667,
	611,
	278,
	278,
	278,
	469,
	556,
	333,
	556,
	556,
	500,
	556,
	556,
	278,
	556,
	556,
	222,
	222,
	500,
	222,
	833,
	556,
	556,
	556,
	556,
	333,
	500,
	278,
	556,
	500,
	722,
	500,
	500,
	500,
	334,
	260,
	334,
	584
];
function qa(e) {
	return e >= 32 && e <= 126 ? Ka[e - 32] : e >= 768 && e <= 879 || e >= 8203 && e <= 8207 || e === 65039 ? 0 : e >= 4352 && e <= 4447 || e >= 11904 && e <= 42191 || e >= 44032 && e <= 55203 || e >= 63744 && e <= 64255 || e >= 65072 && e <= 65103 || e >= 65280 && e <= 65376 || e >= 126976 ? 1e3 : 580;
}
function V(e, t = 14, n = !1, r = !1) {
	let i = 0;
	if (r) for (let t of e) i += qa(t.codePointAt(0)) ? 600 : 0;
	else for (let t of e) i += qa(t.codePointAt(0));
	return i * t * (n ? 1.08 : 1) / 1e3;
}
var Ja = (e) => Math.round(e * 1.3);
function Ya(e, t = 14, n = !1) {
	let r = 0;
	for (let i of e) r = Math.max(r, V(i, t, n));
	return {
		w: r,
		h: e.length * Ja(t)
	};
}
function Xa(e, t, n = 14, r = !1) {
	let i = [];
	for (let a of e) {
		if (V(a, n, r) <= t) {
			i.push(a);
			continue;
		}
		let e = "";
		for (let o of a.split(/ +/)) {
			let a = e ? e + " " + o : o;
			e && V(a, n, r) > t ? (i.push(e), e = o) : e = a;
		}
		i.push(e);
	}
	return i;
}
var Za = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, Qa = (e) => e.replace(Za, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), $a = /^[a-z]{3,24}$/;
function eo(e) {
	if (!e) return;
	let t = e.trim().toLowerCase();
	if (/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(t)) return t;
	if (/^[0-9a-f]{6}$/.test(t)) return "#" + t;
	if (/^rgba?\(\s*[\d.]+%?\s*,\s*[\d.]+%?\s*,\s*[\d.]+%?\s*(,\s*[\d.]+%?\s*)?\)$/.test(t) || /^rgba?\(\s*[\d.]+%?\s+[\d.]+%?\s+[\d.]+%?\s*(\/\s*[\d.]+%?\s*)?\)$/.test(t)) return t;
	if ($a.test(t)) return t === "transparent" ? "none" : t;
}
var H = {
	ink: "#1f2937",
	line: "#4b5563",
	fill: "#eef2fb",
	stroke: "#5b6f9a",
	muted: "#6b7280",
	cluster: "#f7f8fb",
	clusterStroke: "#a3adc2",
	note: "#fff6c8",
	noteStroke: "#c9a227",
	label: "#ffffff",
	dark: "#2d3748",
	series: [
		"#5b8def",
		"#f2994a",
		"#3fb68b",
		"#e5596b",
		"#9b6be0",
		"#d4b33a",
		"#3bb3c9",
		"#e07bb8",
		"#8c9aaf",
		"#7cbd4a"
	]
}, U = (e) => Number.isFinite(e) ? Math.round(e * 100) / 100 : 0;
function to(e) {
	let t = ` fill="${e.fill ?? "none"}"`;
	return e.stroke && (t += ` stroke="${e.stroke}" stroke-width="${U(e.sw ?? 1)}"`), e.stroke && e.dash && (t += ` stroke-dasharray="${e.dash}"`), e.opacity !== void 0 && (t += ` opacity="${U(e.opacity)}"`), t;
}
var no = class extends Error {
	constructor() {
		super("the picture is too large to draw"), this.name = "PictureTooLarge";
	}
}, ro = class {
	max;
	out = [];
	size = 0;
	constructor(e = Infinity) {
		this.max = e;
	}
	add(e) {
		if (this.size += e.length, this.size > this.max) throw new no();
		this.out.push(e);
	}
	rect(e, t, n, r, i, a = 0) {
		return this.add(`<rect x="${U(e)}" y="${U(t)}" width="${U(n)}" height="${U(r)}"${a ? ` rx="${U(a)}"` : ""}${to(i)}/>`), this;
	}
	circle(e, t, n, r) {
		return this.add(`<circle cx="${U(e)}" cy="${U(t)}" r="${U(n)}"${to(r)}/>`), this;
	}
	ellipse(e, t, n, r, i) {
		return this.add(`<ellipse cx="${U(e)}" cy="${U(t)}" rx="${U(n)}" ry="${U(r)}"${to(i)}/>`), this;
	}
	line(e, t, n, r, i) {
		return this.add(`<line x1="${U(e)}" y1="${U(t)}" x2="${U(n)}" y2="${U(r)}"${to(i)}/>`), this;
	}
	poly(e, t, n = !0) {
		let r = e.map(([e, t]) => `${U(e)},${U(t)}`).join(" ");
		return this.add(`<${n ? "polygon" : "polyline"} points="${r}"${to(t)}/>`), this;
	}
	path(e, t) {
		return this.add(`<path d="${e}"${to(t)}/>`), this;
	}
	text(e, t, n, r = {}) {
		let i = typeof n == "string" ? [n] : n, a = r.size ?? 14, o = Ja(a), s = t - i.length * o / 2, c = ` font-family="${Qa(r.mono ? Ga : Wa)}" font-size="${a}" fill="${r.color ?? H.ink}"`;
		return r.anchor && r.anchor !== "start" && (c += ` text-anchor="${r.anchor}"`), r.bold && (c += " font-weight=\"bold\""), r.italic && (c += " font-style=\"italic\""), r.underline && (c += " text-decoration=\"underline\""), i.forEach((t, n) => {
			t && this.add(`<text x="${U(e)}" y="${U(s + n * o + o / 2 + a * .35)}"${c}>${Qa(t)}</text>`);
		}), this;
	}
	raw(e) {
		return this.add(e), this;
	}
	body() {
		return this.out.join("");
	}
	toString(e, t, n = "#ffffff") {
		let r = Math.ceil(e), i = Math.ceil(t);
		return `<svg xmlns="http://www.w3.org/2000/svg" width="${r}" height="${i}" viewBox="0 0 ${r} ${i}">` + (n ? `<rect x="0" y="0" width="${r}" height="${i}" fill="${n}"/>` : "") + this.out.join("") + "</svg>";
	}
};
function io(e) {
	return e.map((e) => e.c + e.p.map((e) => `${U(e.x)} ${U(e.y)}`).join(" ")).join(" ");
}
function ao(e, t, n, r) {
	let i = "", a = 0;
	for (let o = e.indexOf(t); o >= 0; o = e.indexOf(t, a)) {
		let s = e.indexOf(n, o + t.length);
		if (s < 0) break;
		i += e.slice(a, o) + r(e.slice(o, s + n.length)), a = s + n.length;
	}
	return a ? i + e.slice(a) : e;
}
var oo = /^<\/?[a-z]/i;
function so(e, t = oo) {
	let n = "", r = 0;
	for (let i = e.indexOf("<"); i >= 0;) {
		if (!t.test(e.slice(i, i + 9))) {
			i = e.indexOf("<", i + 1);
			continue;
		}
		let a = e.indexOf(">", i);
		if (a < 0) break;
		n += e.slice(r, i), r = a + 1, i = e.indexOf("<", r);
	}
	return r ? n + e.slice(r) : e;
}
function co(e) {
	return so(e.replace(/<br\s*\/?>/gi, "\n").replace(/\\n/g, "\n")).replace(/#(\d+);/g, (e, t) => String.fromCodePoint(Math.min(Number(t), 1114111))).replace(/#([a-z]+);/gi, (e, t) => ({
		quot: "\"",
		amp: "&",
		lt: "<",
		gt: ">",
		nbsp: " ",
		apos: "'"
	})[t.toLowerCase()] ?? e).replace(/&(quot|amp|lt|gt|nbsp|apos|#\d+);/g, (e, t) => t[0] === "#" ? String.fromCodePoint(Math.min(Number(t.slice(1)), 1114111)) : {
		quot: "\"",
		amp: "&",
		lt: "<",
		gt: ">",
		nbsp: " ",
		apos: "'"
	}[t] ?? e);
}
var lo = (e) => e.replace(/\*\*(.+?)\*\*|__(.+?)__/g, "$1$2").replace(/(^|\W)[*_](\S.*?\S|\S)[*_](?=\W|$)/g, "$1$2"), W = class extends Error {}, uo = (e, t) => new W(`The diagram is too large to draw (${e} nodes, ${t} edges)`), fo = class {
	defShape;
	g;
	byId = /* @__PURE__ */ new Map();
	clusterIds = /* @__PURE__ */ new Map();
	constructor(e = "TB", t = "rect") {
		this.defShape = t, this.g = {
			dir: e,
			nodes: [],
			edges: [],
			clusters: []
		};
	}
	has(e) {
		return this.byId.has(e);
	}
	get(e) {
		return this.byId.get(e);
	}
	node(e, t = {}, n) {
		let r = this.byId.get(e);
		if (!r && (r = {
			id: e,
			label: e,
			shape: this.defShape,
			cluster: n
		}, this.byId.set(e, r), this.g.nodes.push(r) > 3e3)) throw uo(this.g.nodes.length, this.g.edges.length);
		for (let [e, n] of Object.entries(t)) n !== void 0 && (r[e] = n);
		return r;
	}
	edge(e, t) {
		if (this.clusterIds.has(e.from) || this.node(e.from, {}, t), this.clusterIds.has(e.to) || this.node(e.to, {}, t), this.g.edges.push(e) > 6e3) throw uo(this.g.nodes.length, this.g.edges.length);
		return e;
	}
	cluster(e, t, n) {
		let r = this.clusterIds.get(e);
		r ? t && (r.label = t) : (r = {
			id: e,
			label: t,
			parent: n
		}, this.clusterIds.set(e, r), this.g.clusters.push(r));
		let i = this.byId.get(e);
		return i && (this.byId.delete(e), this.g.nodes.splice(this.g.nodes.indexOf(i), 1)), r;
	}
	isCluster(e) {
		return this.clusterIds.has(e);
	}
}, po = 14, mo = 13, ho = 14, go = 9, _o = Ja(po), vo = (e) => e.split("\n"), yo = (e) => Math.round(e * 100) / 100;
function bo(e) {
	let t = [];
	for (let n of e.rows) n.forEach((n, r) => t[r] = Math.max(t[r] ?? 0, V(n, mo, e.bold)));
	return {
		w: t.reduce((e, t) => e + t, 0) + Math.max(0, t.length - 1) * 12,
		h: e.rows.length ? e.rows.length * Ja(mo) + 10 : 8,
		cols: t
	};
}
function xo(e, t) {
	let n = e.shape === "none" || e.label === "" ? vo(e.label) : Xa(vo(e.label), 260, po, e.style?.bold), r = e.label === "" ? {
		w: 0,
		h: 0
	} : Ya(n, po, e.style?.bold), i = t === "TB" || t === "BT";
	if (e.sections?.length) {
		let t = e.sections.map(bo);
		return {
			w: Math.max(90, ...t.map((e) => e.w + 28)),
			h: t.reduce((e, t) => e + t.h, 0),
			text: n
		};
	}
	let a = r.w + 28, o = r.h + 18;
	switch (e.shape) {
		case "start": return {
			w: 20,
			h: 20,
			text: []
		};
		case "end": return {
			w: 22,
			h: 22,
			text: []
		};
		case "point": return {
			w: 8,
			h: 8,
			text: []
		};
		case "bar": return i ? {
			w: 80,
			h: 7,
			text: []
		} : {
			w: 7,
			h: 80,
			text: []
		};
		case "none": return {
			w: r.w + 8,
			h: r.h + 6,
			text: n
		};
		case "circle": {
			let e = Math.max(r.w, r.h) + 18 + 4;
			return {
				w: e,
				h: e,
				text: n
			};
		}
		case "doublecircle": {
			let e = Math.max(r.w, r.h) + 18 + 14;
			return {
				w: e,
				h: e,
				text: n
			};
		}
		case "ellipse": return {
			w: Math.max(50, (r.w + ho) * 1.42),
			h: Math.max(36, (r.h + go) * 1.42),
			text: n
		};
		case "diamond": {
			let e = a + o / .6;
			return {
				w: e,
				h: .6 * e,
				text: n
			};
		}
		case "stadium": return {
			w: r.w + o + ho,
			h: o,
			text: n
		};
		case "hexagon":
		case "octagon": return {
			w: a + o / 2,
			h: o,
			text: n
		};
		case "lean-r":
		case "lean-l": return {
			w: a + o / 2,
			h: o,
			text: n
		};
		case "trap-b":
		case "trap-t": return {
			w: a + o * .7,
			h: o,
			text: n
		};
		case "flag": return {
			w: a + o / 3,
			h: o,
			text: n
		};
		case "cylinder": return {
			w: Math.max(a, 50),
			h: o + 16,
			text: n
		};
		case "subroutine":
		case "component": return {
			w: a + 16,
			h: o,
			text: n
		};
		case "note":
		case "folder": return {
			w: a + 8,
			h: o + (e.shape === "folder" ? 8 : 0),
			text: n
		};
		case "box3d": return {
			w: a + 8,
			h: o + 8,
			text: n
		};
		case "triangle": return {
			w: a * 1.6,
			h: o * 1.7,
			text: n
		};
		case "actor": return {
			w: Math.max(36, r.w + 8),
			h: 46 + r.h,
			text: n
		};
		default: return {
			w: Math.max(a, 40),
			h: o,
			text: n
		};
	}
}
function So(e) {
	let t = e.style ?? {};
	return {
		fill: t.fill ?? H.fill,
		stroke: t.stroke ?? H.stroke,
		sw: t.sw ?? 1.3,
		dash: t.dash
	};
}
function Co(e, t, n, r, i) {
	let { w: a, h: o } = n, s = r - a / 2, c = i - o / 2, l = So(t), u = t.style?.color ?? H.ink, d = (a = r, o = i) => e.text(a, o, n.text, {
		anchor: "middle",
		color: u,
		bold: t.style?.bold,
		italic: t.style?.italic
	}), f = (t) => e.poly(t, l);
	switch (t.shape) {
		case "start":
			e.circle(r, i, a / 2, { fill: t.style?.fill ?? H.dark });
			return;
		case "end":
			e.circle(r, i, a / 2, {
				fill: "#ffffff",
				stroke: t.style?.stroke ?? H.dark,
				sw: 1.5
			}).circle(r, i, a / 2 - 4, { fill: t.style?.fill ?? H.dark });
			return;
		case "point":
			e.circle(r, i, a / 2, { fill: t.style?.fill ?? H.dark });
			return;
		case "bar":
			e.rect(s, c, a, o, { fill: t.style?.fill ?? H.dark }, 2);
			return;
		case "none":
			d();
			return;
		case "round":
			if (t.sections?.length) return wo(e, t, s, c, a);
			e.rect(s, c, a, o, l, 6);
			break;
		case "stadium":
			e.rect(s, c, a, o, l, o / 2);
			break;
		case "subroutine":
			e.rect(s, c, a, o, l).line(s + 8, c, s + 8, c + o, l).line(s + a - 8, c, s + a - 8, c + o, l);
			break;
		case "component":
			e.rect(s + 6, c, a - 6, o, l), e.rect(s, c + o / 2 - 11, 12, 7, l).rect(s, c + o / 2 + 4, 12, 7, l), d(r + 4);
			return;
		case "cylinder":
			e.path(`M${yo(s)} ${yo(c + 7)} A${yo(a / 2)} 7 0 0 1 ${yo(s + a)} ${yo(c + 7)} L${yo(s + a)} ${yo(c + o - 7)} A${yo(a / 2)} 7 0 0 1 ${yo(s)} ${yo(c + o - 7)} Z`, l), e.path(`M${yo(s)} ${yo(c + 7)} A${yo(a / 2)} 7 0 0 0 ${yo(s + a)} ${yo(c + 7)}`, {
				...l,
				fill: "none"
			}), d(r, i + 7 / 2);
			return;
		case "circle":
			e.circle(r, i, a / 2, l);
			break;
		case "doublecircle":
			e.circle(r, i, a / 2, l).circle(r, i, a / 2 - 5, {
				...l,
				fill: "none"
			});
			break;
		case "ellipse":
			e.ellipse(r, i, a / 2, o / 2, l);
			break;
		case "diamond":
			f([
				[r, c],
				[s + a, i],
				[r, c + o],
				[s, i]
			]);
			break;
		case "hexagon": {
			let e = o / 4;
			f([
				[s + e, c],
				[s + a - e, c],
				[s + a, i],
				[s + a - e, c + o],
				[s + e, c + o],
				[s, i]
			]);
			break;
		}
		case "octagon": {
			let e = o / 4;
			f([
				[s + e, c],
				[s + a - e, c],
				[s + a, c + e],
				[s + a, c + o - e],
				[s + a - e, c + o],
				[s + e, c + o],
				[s, c + o - e],
				[s, c + e]
			]);
			break;
		}
		case "lean-r":
		case "lean-l": {
			let e = o / 2, n = t.shape === "lean-r";
			f([
				[n ? s + e : s, c],
				[n ? s + a : s + a - e, c],
				[n ? s + a - e : s + a, c + o],
				[n ? s : s + e, c + o]
			]);
			break;
		}
		case "trap-b":
		case "trap-t": {
			let e = o * .35, n = t.shape === "trap-b";
			f([
				[n ? s + e : s, c],
				[n ? s + a - e : s + a, c],
				[n ? s + a : s + a - e, c + o],
				[n ? s : s + e, c + o]
			]);
			break;
		}
		case "flag": {
			let e = o / 3;
			f([
				[s, c],
				[s + a, c],
				[s + a, c + o],
				[s, c + o],
				[s + e, i]
			]), d(r + e / 2);
			return;
		}
		case "note":
			f([
				[s, c],
				[s + a - 10, c],
				[s + a, c + 10],
				[s + a, c + o],
				[s, c + o]
			]), e.poly([
				[s + a - 10, c],
				[s + a - 10, c + 10],
				[s + a, c + 10]
			], {
				...l,
				fill: "none"
			}, !1);
			break;
		case "folder":
			e.rect(s, c, Math.min(a * .4, 40), 10, l, 2).rect(s, c + 8, a, o - 8, l), d(r, i + 4);
			return;
		case "box3d":
			f([
				[s, c + 8],
				[s + 8, c],
				[s + a, c],
				[s + a, c + o - 8],
				[s + a - 8, c + o],
				[s, c + o]
			]), e.poly([
				[s, c + 8],
				[s + a - 8, c + 8],
				[s + a, c]
			], {
				...l,
				fill: "none"
			}, !1).line(s + a - 8, c + 8, s + a - 8, c + o, l), d(r - 4, i + 4);
			return;
		case "cloud":
			e.rect(s, c, a, o, l, Math.min(o / 2, 20));
			break;
		case "triangle":
			f([
				[r, c],
				[s + a, c + o],
				[s, c + o]
			]), d(r, i + o / 6);
			return;
		case "actor": {
			let i = {
				fill: "none",
				stroke: t.style?.stroke ?? H.dark,
				sw: 1.5
			}, a = c + 2;
			e.circle(r, a + 7, 7, {
				...i,
				fill: t.style?.fill ?? H.fill
			}), e.line(r, a + 14, r, a + 28, i).line(r - 11, a + 19, r + 11, a + 19, i), e.line(r, a + 28, r - 9, a + 40, i).line(r, a + 28, r + 9, a + 40, i), e.text(r, a + 44 + n.text.length * _o / 2, n.text, {
				anchor: "middle",
				color: u
			});
			return;
		}
		default:
			if (t.sections?.length) return wo(e, t, s, c, a);
			e.rect(s, c, a, o, l);
	}
	d();
}
function wo(e, t, n, r, i) {
	let a = So(t), o = t.sections.map(bo), s = o.reduce((e, t) => e + t.h, 0);
	e.rect(n, r, i, s, a, t.shape === "round" ? 6 : 0);
	let c = r;
	t.sections.forEach((r, s) => {
		s && e.line(n, c, n + i, c, {
			stroke: a.stroke,
			sw: 1
		});
		let l = Ja(mo);
		r.rows.forEach((u, d) => {
			let f = c + 5 + d * l + l / 2;
			if (r.center || u.length === 1 && s === 0) {
				e.text(n + i / 2, f, u.join(" "), {
					anchor: "middle",
					size: mo,
					bold: r.bold,
					italic: r.italic,
					color: t.style?.color
				});
				return;
			}
			let p = n + ho;
			u.forEach((n, i) => {
				r.grid && i && d === 0 && e.line(p - 6, c, p - 6, c + o[s].h, {
					stroke: a.stroke,
					sw: 1
				}), e.text(p, f, n, {
					size: mo,
					bold: r.bold,
					italic: r.italic,
					color: t.style?.color
				}), p += o[s].cols[i] + 12;
			});
		}), c += o[s].h;
	});
}
var To = {
	arrow: 10,
	triangle: 13,
	diamond: 15,
	odiamond: 15,
	circle: 8,
	ocircle: 8
};
function Eo(e, t) {
	let n = t.x - e.x, r = t.y - e.y, i = Math.hypot(n, r) || 1;
	return {
		x: n / i,
		y: r / i
	};
}
function Do(e, t, n, r, i) {
	let a = -r.y, o = r.x, s = (e, t) => [n.x - r.x * e + a * t, n.y - r.y * e + o * t], c = (t, n) => e.line(t[0], t[1], n[0], n[1], {
		stroke: i,
		sw: 1.3
	});
	switch (t) {
		case "arrow":
			e.poly([
				s(0, 0),
				s(10, 4.5),
				s(10, -4.5)
			], {
				fill: i,
				stroke: i,
				sw: 1
			});
			break;
		case "open":
			e.poly([
				s(10, 5),
				s(0, 0),
				s(10, -5)
			], {
				stroke: i,
				sw: 1.4
			}, !1);
			break;
		case "triangle":
			e.poly([
				s(0, 0),
				s(13, 7),
				s(13, -7)
			], {
				fill: "#ffffff",
				stroke: i,
				sw: 1.2
			});
			break;
		case "diamond":
		case "odiamond":
			e.poly([
				s(0, 0),
				s(7.5, 5),
				s(15, 0),
				s(7.5, -5)
			], {
				fill: t === "diamond" ? i : "#ffffff",
				stroke: i,
				sw: 1.2
			});
			break;
		case "circle":
		case "ocircle": {
			let [n, r] = s(4, 0);
			e.circle(n, r, 4, {
				fill: t === "circle" ? i : "#ffffff",
				stroke: i,
				sw: 1.2
			});
			break;
		}
		case "cross":
			c(s(1, 5), s(11, -5)), c(s(1, -5), s(11, 5));
			break;
		case "one":
		case "zero-one":
		case "one-many":
		case "zero-many":
		case "many": {
			let n = t.endsWith("many");
			if (n && (c(s(0, 7), s(12, 0)), c(s(0, -7), s(12, 0))), (t === "one" || t === "one-many") && c(s(n ? 16 : 7, 6), s(n ? 16 : 7, -6)), t === "one" && c(s(12, 6), s(12, -6)), t === "zero-one" || t === "zero-many") {
				let [t, r] = s(n ? 20 : 17, 0);
				e.circle(t, r, 4.5, {
					fill: "#ffffff",
					stroke: i,
					sw: 1.2
				});
			}
			t === "zero-one" && c(s(7, 6), s(7, -6));
			break;
		}
	}
}
function Oo(e, t, n) {
	let r = t[t.length - 1], i = r.p[r.p.length - 1], a = Eo(r.c === "C" ? r.p[1] : t.length > 1 ? t[t.length - 2].p[t[t.length - 2].p.length - 1] : e, i);
	if (n) {
		let e = {
			x: i.x - a.x * n,
			y: i.y - a.y * n
		};
		if (r.p[r.p.length - 1] = e, r.c === "C") {
			let e = {
				x: r.p[1].x - a.x * Math.min(n, 6),
				y: r.p[1].y - a.y * Math.min(n, 6)
			}, t = Math.min(0, (e.x - r.p[0].x) * a.x + (e.y - r.p[0].y) * a.y);
			r.p[1] = {
				x: e.x - a.x * t,
				y: e.y - a.y * t
			};
		}
	}
	return a;
}
function ko(e) {
	return e.color ?? H.line;
}
var Ao = 16;
function jo(e) {
	if (!e.nodes.length) throw new W("The diagram has no nodes");
	if (e.nodes.length > 3e3 || e.edges.length > 6e3) throw uo(e.nodes.length, e.edges.length);
	let t = e.dir, n = t === "TB" || t === "BT", r = new ro(), i = new Map(e.clusters.map((e, t) => [e.id, t])), a = new Map(e.nodes.map((e, t) => [e.id, t])), o = (t) => e.clusters[t].parent === void 0 ? -1 : i.get(e.clusters[t].parent) ?? -1, s = (t, n) => {
		for (let r = e.nodes[t].cluster === void 0 ? -1 : i.get(e.nodes[t].cluster) ?? -1; r >= 0; r = o(r)) if (r === n) return !0;
		return !1;
	}, c = (t, n) => {
		let r = a.get(t);
		if (r !== void 0) return r;
		let o = i.get(t);
		if (o === void 0) return -1;
		if (!n) return e.nodes.findIndex((e, t) => s(t, o));
		for (let t = e.nodes.length - 1; t >= 0; t--) if (s(t, o)) return t;
		return -1;
	}, l = e.nodes.map((e) => xo(e, t)), u = e.edges.map((e) => ({
		e,
		v: c(e.from, !0),
		w: c(e.to, !1),
		cv: a.has(e.from) ? -1 : i.get(e.from) ?? -1,
		cw: a.has(e.to) ? -1 : i.get(e.to) ?? -1
	})).filter((e) => e.v >= 0 && e.w >= 0), d = u.some((e) => e.e.label), f = (e) => e ? Ya(vo(e), mo) : void 0, p = /* @__PURE__ */ new Map();
	for (let { e, v: t, w: r } of u) {
		if (t !== r) continue;
		let i = f(e.label);
		p.set(t, Math.max(p.get(t) ?? 0, 40 + (i ? (n ? i.w : i.h) + 6 : 0)));
	}
	let m = e.nodes.map((e, t) => {
		let r = l[t], a = e.cluster === void 0 ? -1 : i.get(e.cluster) ?? -1, o = !!e.sections?.length || No.has(e.shape);
		return n ? {
			w: r.w,
			h: r.h,
			cluster: a,
			loop: p.get(t),
			spread: o
		} : {
			w: r.h,
			h: r.w,
			cluster: a,
			loop: p.get(t),
			spread: o
		};
	}), h = u.map(({ e, v: t, w: r }) => {
		let i = f(e.label), a = i ? {
			w: i.w + 8,
			h: i.h + 4
		} : void 0;
		return {
			v: t,
			w: r,
			minlen: (e.minlen ?? 1) * (d ? 2 : 1),
			weight: 1,
			label: a ? n ? a : {
				w: a.h,
				h: a.w
			} : void 0
		};
	}), g = e.clusters.map((e, r) => {
		let i = e.label ? Ya(vo(e.label), mo, !0) : {
			w: 0,
			h: 0
		}, a = 12 + (e.label ? i.h + 6 : 0), s = t === "TB" ? [
			12,
			12,
			a,
			12
		] : t === "BT" ? [
			12,
			12,
			12,
			a
		] : [
			a,
			12,
			12,
			12
		];
		return {
			parent: o(r),
			pad: s,
			minW: n ? i.w + 24 : i.h + a + 12
		};
	}), _ = e.sameRank?.map((e) => e.map((e) => a.get(e)).filter((e) => e !== void 0)).filter((e) => e.length > 1), v = Ua(m, h, g, {
		nodesep: n ? 40 : 28,
		ranksep: (n ? 50 : 60) / (d ? 2 : 1),
		edgesep: 14,
		sameRank: _
	}), y = e.title ? 32 : 0, b = v.w, x = v.h, S = (e) => {
		let n = t === "TB" ? e : t === "BT" ? {
			x: e.x,
			y: x - e.y
		} : t === "LR" ? {
			x: e.y,
			y: e.x
		} : {
			x: x - e.y,
			y: e.x
		};
		return {
			x: n.x + Ao,
			y: n.y + Ao + y
		};
	}, C = (n ? b : x) + 32, w = (n ? x : b) + 32 + y, T = (e) => {
		let t = 0;
		for (let n = o(e); n >= 0; n = o(n)) t++;
		return t;
	}, E = e.clusters.map((e, t) => t).sort((e, t) => T(e) - T(t)), D = e.clusters.map(() => null), O = [];
	for (let n of E) {
		let i = v.clusters[n];
		if (!i) continue;
		let a = e.clusters[n], o = S({
			x: i.x,
			y: i.y
		}), s = S({
			x: i.x + i.w,
			y: i.y + i.h
		}), c = Math.min(o.x, s.x), l = Math.min(o.y, s.y), u = Math.abs(s.x - o.x), d = Math.abs(s.y - o.y), f = a.style ?? {};
		if (D[n] = {
			x: c,
			y: l,
			w: u,
			h: d
		}, r.rect(c, l, u, d, {
			fill: f.fill ?? H.cluster,
			stroke: f.stroke ?? H.clusterStroke,
			sw: f.sw ?? 1,
			dash: f.dash
		}, 4), a.label) {
			let e = vo(a.label), n = t === "BT" ? l + d - 8 - e.length * Ja(mo) / 2 : l + 8 + e.length * Ja(mo) / 2;
			O.push({
				x: c + u / 2,
				y: n,
				text: e,
				color: f.color ?? H.ink,
				bg: f.fill && f.fill !== "none" ? f.fill : H.cluster
			});
		}
	}
	let ee = [];
	u.forEach(({ e, v: t }, i) => {
		if (e.line === "hidden") return;
		let a = ko(e), o = {
			stroke: a,
			sw: e.sw ?? (e.line === "thick" ? 3 : 1.4),
			dash: e.line === "dashed" ? "6 4" : e.line === "dotted" ? "2 3" : void 0
		}, c = v.edges[i];
		if (!c) {
			if (u[i].v !== u[i].w) return;
			let s = S(v.nodes[t]), c = l[t], d, f, p, m, h;
			n ? (d = {
				x: s.x + c.w / 2,
				y: s.y - c.h / 4
			}, m = {
				x: s.x + c.w / 2,
				y: s.y + c.h / 4
			}, f = {
				x: d.x + 34,
				y: d.y - 12
			}, p = {
				x: m.x + 34,
				y: m.y + 12
			}, h = {
				x: s.x + c.w / 2 + 34,
				y: s.y
			}) : (d = {
				x: s.x - c.w / 4,
				y: s.y + c.h / 2
			}, m = {
				x: s.x + c.w / 4,
				y: s.y + c.h / 2
			}, f = {
				x: d.x - 12,
				y: d.y + 34
			}, p = {
				x: m.x + 12,
				y: m.y + 34
			}, h = {
				x: s.x,
				y: s.y + c.h / 2 + 34
			});
			let g = [{
				c: "C",
				p: [
					f,
					p,
					m
				]
			}], _ = e.head ?? "arrow", y = Oo(d, g, To[_] ?? 0);
			if (r.path(io([{
				c: "M",
				p: [d]
			}, ...g.map((e) => ({
				c: e.c,
				p: e.p
			}))]), o), Do(r, _, m, y, a), e.label) {
				let t = Ya(vo(e.label), mo);
				ee.push({
					p: n ? {
						x: h.x + t.w / 2 + 4,
						y: h.y
					} : {
						x: h.x,
						y: h.y + t.h / 2 + 4
					},
					text: vo(e.label)
				});
			}
			return;
		}
		let d = {
			start: S(c.start),
			segs: c.segs.map((e) => ({
				c: e.c,
				p: e.p.map(S)
			})),
			label: c.label && S(c.label)
		}, { cv: f, cw: p } = u[i];
		if (f >= 0 && !s(u[i].w, f) || p >= 0 && !s(u[i].v, p)) {
			let e = Po(d.start, d.segs);
			f >= 0 && D[f] && (e = Fo(e, D[f], !0)), p >= 0 && D[p] && (e = Fo(e, D[p], !1)), e.length > 1 && (d = {
				start: e[0],
				segs: e.slice(1).map((e) => ({
					c: "L",
					p: [e]
				})),
				label: d.label
			});
		}
		let m = e.head ?? "none", h = e.tail ?? "none", g = d.segs[d.segs.length - 1].p[d.segs[d.segs.length - 1].p.length - 1], _ = Oo(d.start, d.segs, To[m] ?? 0), y = d.segs[0], b = Eo((y.c, y.p[0]), d.start), x = d.start, C = To[h] ?? 0, w = C ? {
			x: d.start.x - b.x * C,
			y: d.start.y - b.y * C
		} : d.start;
		if (C && y.c === "C") {
			let e = {
				x: y.p[0].x - b.x * Math.min(C, 6),
				y: y.p[0].y - b.y * Math.min(C, 6)
			}, t = Math.max(0, (y.p[1].x - e.x) * b.x + (y.p[1].y - e.y) * b.y);
			y.p[0] = {
				x: e.x + b.x * t,
				y: e.y + b.y * t
			};
		}
		if (r.path(io([{
			c: "M",
			p: [w]
		}, ...d.segs.map((e) => ({
			c: e.c,
			p: e.p
		}))]), o), m !== "none" && Do(r, m, g, _, a), h !== "none" && Do(r, h, x, b, a), e.label) {
			let t = d.label ?? Mo(d.start, g);
			ee.push({
				p: t,
				text: vo(e.label)
			});
		}
		let T = (e, t, n) => {
			let r = Ya(vo(n), mo), i = -t.y, a = t.x, o = Math.abs(i) * (r.w / 2 + 5) + Math.abs(a) * (r.h / 2 + 3);
			ee.push({
				p: {
					x: e.x - t.x * (16 + r.h / 2) + i * o,
					y: e.y - t.y * (14 + r.h / 2) + a * o
				},
				text: vo(n),
				plain: !0
			});
		};
		e.headLabel && T(g, _, e.headLabel), e.tailLabel && T(x, b, e.tailLabel);
	});
	for (let e of O) {
		let t = Ya(e.text, mo, !0);
		r.rect(e.x - t.w / 2 - 4, e.y - t.h / 2 - 1, t.w + 8, t.h + 2, { fill: e.bg }, 2), r.text(e.x, e.y, e.text, {
			anchor: "middle",
			size: mo,
			bold: !0,
			color: e.color
		});
	}
	e.nodes.forEach((e, t) => {
		if (e.style?.hidden) return;
		let n = S(v.nodes[t]);
		Co(r, e, l[t], n.x, n.y);
	});
	for (let e of ee) {
		let t = Ya(e.text, mo);
		e.plain || r.rect(e.p.x - t.w / 2 - 3, e.p.y - t.h / 2 - 1, t.w + 6, t.h + 2, {
			fill: H.label,
			opacity: .92
		}, 2), r.text(e.p.x, e.p.y, e.text, {
			anchor: "middle",
			size: mo,
			color: e.color ?? H.ink
		});
	}
	return e.title && (C = Math.max(C, V(e.title, 16, !0) + 32), r.text(C / 2, 27, e.title, {
		anchor: "middle",
		size: 16,
		bold: !0
	})), {
		svg: r.toString(C, w),
		w: Math.ceil(C),
		h: Math.ceil(w)
	};
}
var Mo = (e, t) => ({
	x: (e.x + t.x) / 2,
	y: (e.y + t.y) / 2
}), No = /* @__PURE__ */ new Set([
	"rect",
	"round",
	"subroutine",
	"component",
	"note",
	"folder",
	"box3d",
	"cylinder",
	"stadium",
	"cloud"
]);
function Po(e, t) {
	let n = [e], r = e;
	for (let e of t) {
		if (e.c === "L") n.push(e.p[0]);
		else {
			let [t, i, a] = e.p;
			for (let e = 1; e <= 12; e++) {
				let o = e / 12, s = 1 - o;
				n.push({
					x: s * s * s * r.x + 3 * s * s * o * t.x + 3 * s * o * o * i.x + o * o * o * a.x,
					y: s * s * s * r.y + 3 * s * s * o * t.y + 3 * s * o * o * i.y + o * o * o * a.y
				});
			}
		}
		r = n[n.length - 1];
	}
	return n;
}
function Fo(e, t, n) {
	let r = (e) => e.x > t.x && e.x < t.x + t.w && e.y > t.y && e.y < t.y + t.h, i = n ? e : [...e].reverse(), a = i.findIndex((e) => !r(e));
	if (a <= 0) return e;
	let o = i[a - 1], s = i[a], c = 1, l = s.x - o.x, u = s.y - o.y;
	l > 0 && (c = Math.min(c, (t.x + t.w - o.x) / l)), l < 0 && (c = Math.min(c, (t.x - o.x) / l)), u > 0 && (c = Math.min(c, (t.y + t.h - o.y) / u)), u < 0 && (c = Math.min(c, (t.y - o.y) / u));
	let d = [{
		x: o.x + l * c,
		y: o.y + u * c
	}, ...i.slice(a)];
	return n ? d : d.reverse();
}
// src/core/diagram/dot.ts
function Io(e, t, n) {
	let r = 1;
	for (let n = e.indexOf("\n"); n >= 0 && n < t; n = e.indexOf("\n", n + 1)) r++;
	return new W(`Graphviz DOT, line ${r}: ${n}`);
}
function Lo(e) {
	let t = [], n = e.length, r = 0, i = !0;
	for (; r < n;) {
		let a = e[r];
		if (a === "\n") {
			i = !0, r++;
			continue;
		}
		if (a === " " || a === "	" || a === "\r" || a === "﻿") {
			r++;
			continue;
		}
		if (i && a === "#" || (i = !1, a === "/" && e[r + 1] === "/")) {
			for (; r < n && e[r] !== "\n";) r++;
			continue;
		}
		if (a === "/" && e[r + 1] === "*") {
			let t = e.indexOf("*/", r + 2);
			if (t < 0) throw Io(e, r, "unterminated comment");
			r = t + 2;
			continue;
		}
		if (a === "\"") {
			let i = "", a = r;
			for (r++; r < n && e[r] !== "\"";) e[r] === "\\" && e[r + 1] === "\"" ? (i += "\"", r += 2) : e[r] === "\\" && e[r + 1] === "\\" ? (i += "\\\\", r += 2) : e[r] === "\\" && e[r + 1] === "\n" ? r += 2 : i += e[r++];
			if (r >= n) throw Io(e, a, "unterminated string");
			r++;
			let o = t[t.length - 1], s = t[t.length - 2];
			o?.t === "p" && o.v === "+" && s?.t === "str" ? (t.pop(), s.v += i) : t.push({
				t: "str",
				v: i,
				pos: a
			});
			continue;
		}
		if (a === "<") {
			let i = 0, a = r;
			for (; r < n; r++) if (e[r] === "<") i++;
			else if (e[r] === ">" && --i === 0) break;
			if (r >= n) throw Io(e, a, "unterminated <…> label");
			t.push({
				t: "html",
				v: e.slice(a + 1, r),
				pos: a
			}), r++;
			continue;
		}
		if (a === "-" && (e[r + 1] === ">" || e[r + 1] === "-")) {
			t.push({
				t: "p",
				v: e.slice(r, r + 2),
				pos: r
			}), r += 2;
			continue;
		}
		if ("{}[]=;,:+".includes(a)) {
			t.push({
				t: "p",
				v: a,
				pos: r
			}), r++;
			continue;
		}
		let o = /^(-?(?:\.\d+|\d+(?:\.\d*)?)|[A-Za-z_\u0080-￿][\w\u0080-￿]*)/.exec(e.slice(r, r + 256));
		if (!o) throw Io(e, r, `unexpected “${a}”`);
		t.push({
			t: "id",
			v: o[0],
			pos: r
		}), r += o[0].length;
	}
	return t;
}
var Ro = e({
	box: "rect",
	rect: "rect",
	rectangle: "rect",
	square: "rect",
	msquare: "rect",
	ellipse: "ellipse",
	oval: "ellipse",
	egg: "ellipse",
	circle: "circle",
	doublecircle: "doublecircle",
	point: "point",
	plaintext: "none",
	plain: "none",
	none: "none",
	underline: "none",
	diamond: "diamond",
	mdiamond: "diamond",
	hexagon: "hexagon",
	octagon: "octagon",
	doubleoctagon: "octagon",
	tripleoctagon: "octagon",
	triangle: "triangle",
	invtriangle: "triangle",
	parallelogram: "lean-r",
	trapezium: "trap-b",
	invtrapezium: "trap-t",
	house: "trap-b",
	invhouse: "trap-t",
	cylinder: "cylinder",
	note: "note",
	tab: "folder",
	folder: "folder",
	box3d: "box3d",
	component: "component",
	cds: "flag",
	larrow: "flag",
	rarrow: "flag",
	lpromoter: "flag",
	rpromoter: "flag",
	star: "circle",
	record: "rect",
	mrecord: "round",
	underlinebox: "rect"
}), zo = e({
	normal: "arrow",
	inv: "arrow",
	empty: "triangle",
	onormal: "triangle",
	invempty: "triangle",
	oinv: "triangle",
	vee: "open",
	open: "open",
	halfopen: "open",
	diamond: "diamond",
	odiamond: "odiamond",
	ediamond: "odiamond",
	box: "diamond",
	obox: "odiamond",
	dot: "circle",
	odot: "ocircle",
	invdot: "circle",
	invodot: "ocircle",
	none: "none",
	crow: "many",
	tee: "one",
	curve: "open",
	icurve: "open"
});
function Bo(e, t) {
	if (!e) return t;
	let n = e.toLowerCase().replace(/^[lr](?=[a-z])/, "");
	return zo[n] ?? zo[n.replace(/^o/, "")] ?? t;
}
function Vo(e) {
	if (!e) return;
	let t = e.split(/[:;]/)[0].trim(), n = /^([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)$/.exec(t);
	if (n) {
		let [e, t, r] = [
			Number(n[1]),
			Number(n[2]),
			Number(n[3])
		], i = (n) => {
			let i = (n + e * 6) % 6;
			return Math.round((r - r * t * Math.max(0, Math.min(i, 4 - i, 1))) * 255);
		};
		return "#" + [
			i(5),
			i(3),
			i(1)
		].map((e) => e.toString(16).padStart(2, "0")).join("");
	}
	let r = t.replace(/^\/\w+\//, "").toLowerCase(), i = /^gr[ae]y(\d{1,3})$/.exec(r);
	if (i) {
		let e = Math.round(Math.min(100, Number(i[1])) * 255 / 100).toString(16).padStart(2, "0");
		return `#${e}${e}${e}`;
	}
	return eo(/^[a-z]+\d+$/.test(r) ? r.replace(/\d+$/, "") : r);
}
function Ho(e) {
	return co(e.replace(/<br\s*\/?>/gi, "\n").replace(/<\/tr>/gi, "\n").replace(/<\/td>\s*<td/gi, "  <td").replace(/<[^>]+>/g, "").replace(/\n\s*\n/g, "\n")).split("\n").map((e) => e.trim()).filter(Boolean).join("\n");
}
var Uo = {
	quot: "\"",
	amp: "&",
	lt: "<",
	gt: ">",
	nbsp: "\xA0",
	apos: "'"
};
function Wo(e, t = !1) {
	return e.replace(/&(?:#(\d+)|#[xX]([0-9a-fA-F]+)|([a-zA-Z]+));/g, (e, n, r, i) => {
		let a = n ? Number(n) : r ? parseInt(r, 16) : NaN, o = Number.isNaN(a) ? Uo[i] ?? e : a > 0 && a <= 1114111 ? String.fromCodePoint(a) : e;
		return t && "{}|<>".includes(o) ? `\\${o}` : o;
	});
}
function Go(e, t, n = "") {
	return Wo(e).replace(/\\[nlr]/g, "\n").replace(/\\N/g, t).replace(/\\G/g, n).replace(/\\(.)/g, "$1").replace(/\n$/, "");
}
function Ko(e, t) {
	let n = Wo(e, !0), r = 0, i = () => {
		let e = [], a = "", o = null, s = () => {
			e.push(o ?? a.replace(/^[ \t]+|[ \t]+$/g, "").split("").join(" ")), a = "", o = null;
		};
		for (; r < n.length;) {
			let e = n[r++];
			if (e === "\\" && r < n.length) {
				let e = n[r++];
				a += e === "n" || e === "l" || e === "r" ? "\n" : e === "N" ? t : e === " " ? "" : e;
			} else if (e === "{") o = i();
			else if (e === "}") break;
			else if (e === "|") s();
			else if (e === "<") {
				let e = n.indexOf(">", r);
				r = e < 0 ? n.length : e + 1;
			} else o || (a += e);
		}
		return s(), e;
	};
	return i();
}
var qo = (e) => typeof e == "string" ? e.split("\n") : e.flatMap(qo);
function Jo(e, t) {
	if (!t) return e.flatMap((e) => typeof e == "string" ? [{
		rows: e.split("\n").map((e) => [e]),
		center: !0
	}] : Jo(e, !0));
	let n = e.map(qo), r = Math.max(...n.map((e) => e.length));
	return [{
		rows: Array.from({ length: r }, (e, t) => n.map((e) => e[t] ?? "")),
		grid: !0
	}];
}
function Yo(e) {
	let t = Lo(e), n = 0, r = (e = 0) => t[n + e], i = (e, t = 0) => r(t)?.t === "p" && r(t).v === e, a = (e) => i(e) ? (n++, !0) : !1, o = (e) => r()?.t === "id" && r().v.toLowerCase() === e, s = [], c = (t, n) => Io(e, t?.pos ?? e.length, n);
	for (; n < t.length;) {
		let e = o("strict");
		if (e && n++, !o("graph") && !o("digraph")) throw c(r(), `“graph” or “digraph” expected, found “${r()?.v ?? "end of text"}”`);
		let l = r().v.toLowerCase() === "digraph";
		n++;
		let u = r()?.t === "p" ? "" : t[n++].v;
		if (!a("{")) throw c(r(), "“{” expected after the graph name");
		let d = new fo("TB", "ellipse"), f = /* @__PURE__ */ new Map(), p = [], m = [], h = 0, g = {}, _ = /* @__PURE__ */ new Map(), v = () => {
			let e = {};
			for (; a("[");) {
				let r = t[n - 1];
				for (; n < t.length && !i("]");) {
					let r = t[n++];
					if (r.t === "p") {
						if (r.v === "}" || r.v === "{" || r.v === "[" || r.v === "->") throw c(r, `“]” expected, found “${r.v}”`);
					} else if (a("=")) {
						let i = t[n++];
						if (!i || i.t === "p") throw c(i ?? r, `a value expected after “${r.v} =”`);
						e[r.v.toLowerCase()] = i.t === "html" ? "<" + i.v + ">" : i.v;
					} else e[r.v.toLowerCase()] = "true";
				}
				if (!a("]")) throw c(r, "“[” is never closed (“]” expected)");
			}
			return e;
		}, y = (e) => {
			let r = t[n++].v;
			for (; i(":");) n += 2;
			return f.has(r) ? e.cluster && d.get(r) && d.get(r).cluster === void 0 && (d.get(r).cluster = e.cluster) : (f.set(r, { ...e.node }), d.node(r, {}, e.cluster)), e.members.add(r), r;
		}, b = (e) => {
			for (; n < t.length && !i("}");) {
				if (a(";") || a(",")) continue;
				let s = r();
				if (s.t === "id" && [
					"graph",
					"node",
					"edge"
				].includes(s.v.toLowerCase()) && i("[", 1)) {
					n++;
					let t = v(), r = s.v.toLowerCase();
					r === "node" ? Object.assign(e.node, t) : r === "edge" ? Object.assign(e.edge, t) : x(e, t);
					continue;
				}
				if (s.t !== "p" && i("=", 1)) {
					let r = s.v.toLowerCase();
					n += 2;
					let i = t[n++];
					x(e, { [r]: i ? i.t === "html" ? "<" + i.v + ">" : i.v : "" });
					continue;
				}
				let u = [];
				for (;;) {
					if (o("subgraph") || i("{")) u.push([...S(e)]);
					else if (r() && r().t !== "p") u.push([y(e)]);
					else throw u.length ? c(r(-1), `a node or subgraph expected after “${r(-1)?.v}”`) : c(r(), `unexpected “${r()?.v ?? "end of text"}”`);
					if (i("->") || i("--")) {
						if (i("->") !== l) throw c(r(), `“${r().v}” in ${l ? "a digraph (use “->”)" : "an undirected graph (use “--”)"}`);
						n++;
					} else break;
				}
				let d = v();
				if (u.length === 1) {
					for (let e of u[0]) Object.keys(d).length && f.has(e) && Object.assign(f.get(e), d);
					continue;
				}
				let m = {
					...e.edge,
					...d
				};
				for (let e = 0; e + 1 < u.length; e++) for (let t of u[e]) for (let n of u[e + 1]) if (p.push({
					e: {
						from: t,
						to: n
					},
					attrs: m
				}) > 48e3) throw uo(f.size, p.length);
			}
		}, x = (e, t) => {
			e.cluster ? Object.assign(_.get(e.cluster), t) : e.name || Object.assign(g, t), t.rank && e.name !== void 0 && (e.rank = t.rank);
		}, S = (e) => {
			let i;
			o("subgraph") && (n++, r() && r().t !== "p" && (i = t[n++].v));
			let s = !!i && /^cluster/i.test(i), l = {
				node: { ...e.node },
				edge: { ...e.edge },
				cluster: e.cluster,
				members: /* @__PURE__ */ new Set(),
				name: i ?? `__anon${h++}`
			};
			if (s) {
				let t = `${i}`;
				d.cluster(t, "", e.cluster), _.set(t, {}), l.cluster = t;
			}
			if (a("{")) {
				let e = t[n - 1];
				if (b(l), !a("}")) throw c(e, "“{” is never closed (“}” expected)");
			}
			l.rank && /^(same|min|max|source|sink)$/.test(l.rank) && l.members.size > 1 && m.push([...l.members]);
			for (let t of l.members) e.members.add(t);
			return l.members;
		}, C = {
			node: {},
			edge: {},
			members: /* @__PURE__ */ new Set()
		}, w = t[n - 1];
		if (b(C), !a("}")) throw c(w, "“{” is never closed (“}” expected)");
		let T = {
			LR: "LR",
			RL: "RL",
			BT: "BT",
			TB: "TB"
		}[(g.rankdir ?? "TB").toUpperCase()] ?? "TB";
		d.g.dir = T, g.label && (d.g.title = g.label.startsWith("<") ? Ho(g.label.slice(1, -1)) : Go(g.label, "", u));
		for (let e of d.g.nodes) Xo(e, f.get(e.id) ?? {}, T);
		for (let e of d.g.clusters) {
			let t = _.get(e.id) ?? {};
			e.label = t.label ? t.label.startsWith("<") ? Ho(t.label.slice(1, -1)) : Go(t.label, "", e.id) : "";
			let n = {}, r = (t.style ?? "").toLowerCase();
			r.includes("filled") ? n.fill = Vo(t.fillcolor ?? t.color ?? t.bgcolor) ?? "#d3d3d3" : t.bgcolor && (n.fill = Vo(t.bgcolor)), (t.color || t.pencolor) && (n.stroke = Vo(t.pencolor ?? t.color)), r.includes("dashed") && (n.dash = "6 4"), r.includes("dotted") && (n.dash = "2 3"), t.fontcolor && (n.color = Vo(t.fontcolor)), r.includes("invis") && (n.stroke = n.fill = "none"), e.style = n;
		}
		let E = /* @__PURE__ */ new Map(), D = [];
		for (let t of p) {
			if (!e) {
				D.push(t);
				continue;
			}
			let n = l || t.e.from <= t.e.to ? `${t.e.from}\0${t.e.to}` : `${t.e.to}\0${t.e.from}`, r = E.get(n);
			if (r) Object.assign(r.attrs, t.attrs);
			else {
				let e = {
					e: t.e,
					attrs: { ...t.attrs }
				};
				E.set(n, e), D.push(e);
			}
		}
		for (let { e, attrs: t } of D) d.g.edges.push(Zo(e, t, l));
		d.g.sameRank = m, s.push(d.g);
	}
	if (!s.length) throw new W("No “graph” or “digraph” found");
	return s;
}
function Xo(e, t, n) {
	let r = (t.shape ?? "ellipse").toLowerCase();
	e.shape = Ro[r] ?? "ellipse";
	let i = t.label;
	if (i !== void 0) {
		if (r !== "record" && r !== "mrecord" && i.startsWith("<") && i.endsWith(">")) e.label = Ho(i.slice(1, -1));
		else if (r === "record" || r === "mrecord") {
			let t = Ko(i, e.id);
			e.label = t.flatMap(qo).filter(Boolean).join("\n");
			let r = t, a = n !== "LR" && n !== "RL";
			for (; r.length === 1 && Array.isArray(r[0]);) r = r[0], a = !a;
			r.length > 1 && (e.sections = Jo(r, a));
		} else e.label = Go(i, e.id);
	}
	e.shape === "point" && (e.label = "");
	let a = {}, o = (t.style ?? "").toLowerCase();
	o.includes("filled") || t.fillcolor ? a.fill = Vo(t.fillcolor ?? t.color) ?? "#d3d3d3" : e.shape !== "point" && (a.fill = "#ffffff"), a.stroke = t.color ? Vo(t.color) : "#000000", t.fontcolor && (a.color = Vo(t.fontcolor)), o.includes("dashed") && (a.dash = "6 4"), o.includes("dotted") && (a.dash = "2 3"), o.includes("bold") && (a.sw = 2.4), t.penwidth && (a.sw = Math.min(8, Number(t.penwidth) || 1)), o.includes("invis") && (a.hidden = !0), o.includes("rounded") && e.shape === "rect" && (e.shape = "round"), e.shape === "none" && (a.fill = void 0), e.style = a;
}
function Zo(e, t, n) {
	let r = (t.style ?? "").toLowerCase(), i = (t.dir ?? (n ? "forward" : "none")).toLowerCase(), a = Bo(t.arrowhead, "arrow"), o = Bo(t.arrowtail, "arrow");
	e.head = i === "forward" || i === "both" ? a : "none", e.tail = i === "back" || i === "both" ? o : "none";
	let s = t.label ?? t.xlabel;
	return s && (e.label = s.startsWith("<") && s.endsWith(">") ? Ho(s.slice(1, -1)) : Go(s, "")), t.headlabel && (e.headLabel = Go(t.headlabel, "")), t.taillabel && (e.tailLabel = Go(t.taillabel, "")), e.line = r.includes("invis") ? "hidden" : r.includes("dashed") ? "dashed" : r.includes("dotted") ? "dotted" : r.includes("bold") ? "thick" : "solid", e.color = Vo(t.color) ?? "#000000", t.penwidth && (e.sw = Math.min(8, Number(t.penwidth) || 1)), t.minlen && (e.minlen = Math.max(1, Math.min(6, Math.round(Number(t.minlen)) || 1))), e;
}
function Qo(e) {
	return Yo(e).map(jo);
}
// src/core/diagram/charts.ts
var $o = 16, es = (e) => Math.round(e * 100) / 100;
function ts(e) {
	let t = e.slices.filter((e) => e.value > 0 && Number.isFinite(e.value));
	if (!t.length) throw Error("The pie chart has no values");
	let n = t.reduce((e, t) => e + t.value, 0), r = new ro(), i = $o + (e.title ? 36 : 0) + 130, a = (e) => H.series[e % H.series.length], o = -Math.PI / 2, s = (e, t) => ({
		x: 146 + Math.cos(e) * t,
		y: i + Math.sin(e) * t
	});
	t.forEach((e, t) => {
		let c = e.value / n, l = o + c * 2 * Math.PI;
		if (c >= .9999) r.circle(146, i, 130, {
			fill: a(t),
			stroke: "#ffffff",
			sw: 2
		});
		else {
			let e = s(o, 130), n = s(l, 130);
			r.path(`M${es(146)} ${es(i)} L${es(e.x)} ${es(e.y)} A130 130 0 ${+(c > .5)} 1 ${es(n.x)} ${es(n.y)} Z`, {
				fill: a(t),
				stroke: "#ffffff",
				sw: 2
			});
		}
		if (c >= .06) {
			let e = s((o + l) / 2, 85.8);
			r.text(e.x, e.y, `${Math.round(c * 1e3) / 10}%`, {
				anchor: "middle",
				size: 13,
				bold: !0,
				color: "#ffffff"
			});
		}
		o = l;
	});
	let c = i - t.length * 24 / 2 + 12, l = 0;
	t.forEach((t, n) => {
		let i = e.showData ? `${t.label} [${ns(t.value)}]` : t.label;
		r.rect(306, c + n * 24 - 8, 16, 16, { fill: a(n) }, 3), r.text(330, c + n * 24, i), l = Math.max(l, V(i, 14));
	});
	let u = 330 + l + $o, d = Math.max(i + 130, c + t.length * 24) + $o;
	return e.title && (u = Math.max(u, V(e.title, 16, !0) + 32), r.text(u / 2, 28, e.title, {
		anchor: "middle",
		size: 16,
		bold: !0
	})), {
		svg: r.toString(u, d),
		w: Math.ceil(u),
		h: Math.ceil(d)
	};
}
var ns = (e) => String(Number.isInteger(e) ? e : Math.round(e * 100) / 100), rs = 36e5, is = 24 * rs, as = 3e3, os = 864e13, ss = (e) => String(e).padStart(2, "0");
function cs(e) {
	let t = e.sections.flatMap((e) => e.tasks);
	if (!t.length) throw Error("The Gantt chart has no tasks");
	if (t.length > as) throw new W(`The Gantt chart is too large to draw (${t.length} tasks)`);
	let n = Infinity, r = -Infinity;
	for (let e of t) n = Math.min(n, e.start), r = Math.max(r, e.end, e.start);
	if (!(Math.abs(n) <= os && Math.abs(r) <= os)) throw new W("The Gantt chart has a date out of range");
	let i = Math.max(r - n, rs), a = Math.min(180, Math.max(0, ...e.sections.map((e) => V(e.name, 13, !0))) + 24), o = Math.max(560, Math.min(1100, t.length * 60)), s = o / i, c = e.title ? 36 : 0, l = $o + a, u = $o + c, d = (e) => l + (e - n) * s, f = new ro(), p = u + t.length * 28 + 24 + $o + 6, m = [
		rs,
		3 * rs,
		6 * rs,
		12 * rs,
		is,
		2 * is,
		7 * is,
		14 * is,
		30 * is,
		91 * is,
		365 * is
	].find((e) => i / e <= 12) ?? 365 * is;
	for (let e = 0; i / m > 12; e++) m *= e % 3 == 1 ? 2.5 : 2;
	let h = Math.ceil(n / m) * m, g = (e) => {
		let t = new Date(e);
		return m < is ? `${ss(t.getUTCHours())}:${ss(t.getUTCMinutes())}` : m >= 365 * is ? String(t.getUTCFullYear()) : m >= 30 * is ? `${t.getUTCFullYear()}-${ss(t.getUTCMonth() + 1)}` : `${t.getUTCFullYear()}-${ss(t.getUTCMonth() + 1)}-${ss(t.getUTCDate())}`;
	}, _ = u + t.length * 28 + 4;
	for (let e = h; e <= r; e += m) {
		let t = d(e);
		f.line(t, u, t, _, {
			stroke: "#e3e6ec",
			sw: 1
		}), f.text(t, _ + 12, g(e), {
			anchor: "middle",
			size: 11,
			color: H.muted
		});
	}
	let v = 0;
	e.sections.forEach((e, t) => {
		let n = H.series[t % H.series.length], r = u + v * 28;
		t % 2 == 0 && f.rect($o, r, a + o, e.tasks.length * 28, { fill: "#f6f7fa" }), e.name && f.text(22, r + e.tasks.length * 28 / 2, Xa([e.name], a - 12, 13, !0), {
			size: 13,
			bold: !0
		});
		for (let t of e.tasks) {
			let e = u + v * 28 + 14;
			if (t.milestone) {
				let n = d(t.start);
				f.poly([
					[n, e - 8],
					[n + 8, e],
					[n, e + 8],
					[n - 8, e]
				], { fill: t.crit ? "#e5596b" : H.dark }), f.text(n + 14, e, t.name, { size: 12 });
			} else {
				let r = d(t.start), i = Math.max(3, d(t.end) - r), a = t.done ? "#c7ccd6" : n;
				f.rect(r, e - 9, i, 18, {
					fill: a,
					stroke: t.crit ? "#c0392b" : t.active ? H.dark : void 0,
					sw: t.crit || t.active ? 2 : 0
				}, 3);
				let s = V(t.name, 12);
				s + 10 < i ? f.text(r + i / 2, e, t.name, {
					anchor: "middle",
					size: 12,
					color: t.done ? H.ink : "#ffffff"
				}) : r + i + 6 + s < l + o + 200 ? f.text(r + i + 6, e, t.name, { size: 12 }) : f.text(r - 6, e, t.name, {
					anchor: "end",
					size: 12
				});
			}
			v++;
		}
	});
	let y = l + o + $o;
	for (let e of t) y = Math.max(y, d(e.end) + 12 + V(e.name, 12) + $o);
	return e.title && (y = Math.max(y, V(e.title, 16, !0) + 32), f.text(y / 2, 28, e.title, {
		anchor: "middle",
		size: 16,
		bold: !0
	})), {
		svg: f.toString(y, p),
		w: Math.ceil(y),
		h: Math.ceil(p)
	};
}
var ls = 44, us = 12;
function ds(e, t) {
	let n = new ro(), r = (e, t) => {
		let n = t === 0 ? 16 : t === 1 ? 14 : 13, r = Xa(e.label.split("\n"), 220, n, t === 0), i = Ya(r, n, t === 0), a = e.shape === "circle", o = Math.max(i.w, i.h) + 20;
		return {
			text: r,
			w: a ? o : i.w + (e.shape === "none" ? 8 : 24),
			h: a ? o : i.h + (e.shape === "none" ? 6 : 14),
			fs: n
		};
	}, i = (e, t, n) => {
		let a = r(e, t), o = e.children.map((e, r) => i(e, t + 1, t === 0 ? H.series[r % H.series.length] : n)), s = Math.max(a.h, o.reduce((e, t) => e + t.span, 0) + Math.max(0, o.length - 1) * us);
		return {
			n: e,
			w: a.w,
			h: a.h,
			text: a.text,
			x: 0,
			y: 0,
			color: n,
			depth: t,
			kids: o,
			span: s
		};
	}, a = i(e, 0, H.dark), o = [], s = [];
	if (a.kids.some((e) => e.n.side)) o = a.kids.filter((e) => e.n.side !== "left"), s = a.kids.filter((e) => e.n.side === "left");
	else if (a.kids.length > 3) {
		let e = a.kids.reduce((e, t) => e + t.span, 0), t = 0;
		for (let n of a.kids) t < e / 2 ? o.push(n) : s.push(n), t += n.span;
	} else o = a.kids;
	let c = (e, t, n, r) => {
		e.x = t;
		let i = n + (e.span - (e.kids.reduce((e, t) => e + t.span, 0) + Math.max(0, e.kids.length - 1) * us)) / 2;
		for (let n of e.kids) c(n, t + r * (e.w / 2 + ls + n.w / 2), i, r), i += n.span + us;
		e.y = e.kids.length ? (e.kids[0].y + e.kids[e.kids.length - 1].y) / 2 : n + e.span / 2;
	}, l = (e) => e.reduce((e, t) => e + t.span, 0) + Math.max(0, e.length - 1) * us, u = l(o), d = l(s), f = Math.max(a.h, u, d), p = (f - u) / 2;
	for (let e of o) c(e, a.w / 2 + ls + e.w / 2, p, 1), p += e.span + us;
	p = (f - d) / 2;
	for (let e of s) c(e, -(a.w / 2 + ls + e.w / 2), p, -1), p += e.span + us;
	a.x = 0, a.y = f / 2;
	let m = Infinity, h = -Infinity, g = Infinity, _ = -Infinity, v = [], y = (e) => {
		v.push(e), m = Math.min(m, e.x - e.w / 2), h = Math.max(h, e.x + e.w / 2), g = Math.min(g, e.y - e.h / 2), _ = Math.max(_, e.y + e.h / 2), e.kids.forEach(y);
	};
	y(a);
	let b = t ? 36 : 0, x = $o - m, S = $o + b - g, C = (e) => ({
		x: e.x + x,
		y: e.y + S
	});
	for (let e of v) for (let t of e.kids) {
		let r = C(e), i = C(t), a = Math.sign(i.x - r.x) || 1, o = {
			x: r.x + a * e.w / 2,
			y: r.y
		}, s = {
			x: i.x - a * t.w / 2,
			y: i.y
		}, c = (o.x + s.x) / 2;
		n.path(io([{
			c: "M",
			p: [o]
		}, {
			c: "C",
			p: [
				{
					x: c,
					y: o.y
				},
				{
					x: c,
					y: s.y
				},
				s
			]
		}]), {
			stroke: t.color,
			sw: Math.max(1.2, 3.2 - t.depth * .6)
		});
	}
	for (let e of v) {
		let t = C(e), r = e.depth === 0 ? 16 : e.depth === 1 ? 14 : 13, i = t.x - e.w / 2, a = t.y - e.h / 2, o = e.n.shape ?? (e.depth, "round"), s = e.depth === 0 ? H.dark : e.depth === 1 ? e.color : fs(e.color), c = e.depth <= 1 ? "#ffffff" : H.ink;
		if (o === "none") n.line(i, a + e.h, i + e.w, a + e.h, {
			stroke: e.color,
			sw: 1.5
		}), n.text(t.x, t.y, e.text, {
			anchor: "middle",
			size: r
		});
		else {
			if (o === "circle") n.circle(t.x, t.y, e.w / 2, {
				fill: s,
				stroke: e.color,
				sw: 1.2
			});
			else if (o === "hexagon") {
				let r = e.h / 4;
				n.poly([
					[i + r, a],
					[i + e.w - r, a],
					[i + e.w, t.y],
					[i + e.w - r, a + e.h],
					[i + r, a + e.h],
					[i, t.y]
				], {
					fill: s,
					stroke: e.color,
					sw: 1.2
				});
			} else n.rect(i, a, e.w, e.h, {
				fill: s,
				stroke: e.depth === 0 ? void 0 : e.color,
				sw: 1.2
			}, o === "rect" ? 2 : o === "cloud" ? e.h / 2 : 8);
			n.text(t.x, t.y, e.text, {
				anchor: "middle",
				size: r,
				bold: e.depth === 0,
				color: c
			});
		}
	}
	let w = h - m + 32, T = _ - g + 32 + b;
	return t && (w = Math.max(w, V(t, 16, !0) + 32), n.text(w / 2, 28, t, {
		anchor: "middle",
		size: 16,
		bold: !0
	})), {
		svg: n.toString(w, T),
		w: Math.ceil(w),
		h: Math.ceil(T)
	};
}
function fs(e) {
	let t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(e);
	return t ? "#" + [
		t[1],
		t[2],
		t[3]
	].map((e) => Math.round(parseInt(e, 16) * .22 + 198.9).toString(16).padStart(2, "0")).join("") : "#f1f3f7";
}
// src/core/diagram/sequence.ts
var ps = (e) => Math.round(e * 100) / 100, ms = class {
	s = {
		participants: [],
		events: []
	};
	ids = /* @__PURE__ */ new Map();
	open;
	beginBox(e, t) {
		(this.s.boxes ??= []).push({
			label: e,
			fill: t
		}), this.open = this.s.boxes.length - 1;
	}
	endBox() {
		this.open = void 0;
	}
	participant(e, t = {}) {
		let n = this.ids.get(e);
		n || (n = {
			id: e,
			label: e,
			kind: "participant",
			box: this.open
		}, this.ids.set(e, n), this.s.participants.push(n));
		for (let [e, r] of Object.entries(t)) r !== void 0 && (n[e] = r);
		return n;
	}
	has(e) {
		return this.ids.has(e);
	}
	push(e) {
		e.t === "msg" ? (this.participant(e.from), this.participant(e.to)) : e.t === "note" ? e.who.forEach((e) => this.participant(e)) : (e.t === "act" || e.t === "destroy") && this.participant(e.who), this.s.events.push(e);
	}
}, hs = 14, gs = 13, _s = Ja(gs), vs = 16, ys = (e) => e ? e.split("\n") : [];
function bs(e) {
	let t = ys(e.label), n = Ya(t, hs);
	switch (e.kind) {
		case "actor": return {
			w: Math.max(44, n.w + 8),
			h: 44 + n.h,
			text: t
		};
		case "boundary":
		case "control":
		case "entity": return {
			w: Math.max(44, n.w + 8),
			h: 34 + n.h,
			text: t
		};
		case "database": return {
			w: Math.max(64, n.w + 24),
			h: n.h + 30,
			text: t
		};
		default: return {
			w: Math.max(64, n.w + 24),
			h: n.h + 18,
			text: t
		};
	}
}
function xs(e, t, n, r, i) {
	let a = t.fill ?? H.fill, o = {
		fill: a,
		stroke: H.stroke,
		sw: 1.3
	}, s = {
		fill: "none",
		stroke: H.dark,
		sw: 1.5
	}, c = (t) => e.text(r, t + n.text.length * Ja(hs) / 2, n.text, { anchor: "middle" }), l = r - n.w / 2;
	switch (t.kind) {
		case "actor":
			e.circle(r, i + 8, 7, {
				...s,
				fill: a
			}), e.line(r, i + 15, r, i + 29, s).line(r - 11, i + 20, r + 11, i + 20, s), e.line(r, i + 29, r - 9, i + 41, s).line(r, i + 29, r + 9, i + 41, s), c(i + 44);
			return;
		case "boundary":
			e.circle(r + 4, i + 14, 12, o).line(r - 14, i + 4, r - 14, i + 24, s).line(r - 14, i + 14, r - 8, i + 14, s), c(i + 32);
			return;
		case "control":
			e.circle(r, i + 15, 12, o).poly([
				[r + 4, i - 1],
				[r - 2, i + 3],
				[r + 4, i + 7]
			], s, !1), c(i + 32);
			return;
		case "entity":
			e.circle(r, i + 13, 12, o).line(r - 12, i + 27, r + 12, i + 27, s), c(i + 32);
			return;
		case "database": {
			let t = n.w, a = n.h;
			e.path(`M${ps(l)} ${ps(i + 6)} A${ps(t / 2)} 6 0 0 1 ${ps(l + t)} ${ps(i + 6)} L${ps(l + t)} ${ps(i + a - 6)} A${ps(t / 2)} 6 0 0 1 ${ps(l)} ${ps(i + a - 6)} Z`, o), e.path(`M${ps(l)} ${ps(i + 6)} A${ps(t / 2)} 6 0 0 0 ${ps(l + t)} ${ps(i + 6)}`, {
				...o,
				fill: "none"
			}), e.text(r, i + a / 2 + 3, n.text, { anchor: "middle" });
			return;
		}
		case "collections":
			e.rect(l + 4, i - 4, n.w, n.h, o, 3), e.rect(l, i, n.w, n.h, o, 3);
			break;
		case "queue":
			e.rect(l, i, n.w, n.h, o, n.h / 2);
			break;
		default: e.rect(l, i, n.w, n.h, o, 3);
	}
	e.text(r, i + n.h / 2, n.text, { anchor: "middle" });
}
function Ss(e, t, n, r, i) {
	let a = H.line;
	switch (t) {
		case "filled":
			e.poly([
				[n, r],
				[n - i * 10, r - 4.5],
				[n - i * 10, r + 4.5]
			], {
				fill: a,
				stroke: a,
				sw: 1
			});
			break;
		case "open":
			e.poly([
				[n - i * 10, r - 5],
				[n, r],
				[n - i * 10, r + 5]
			], {
				stroke: a,
				sw: 1.4
			}, !1);
			break;
		case "half":
			e.poly([[n - i * 10, r - 5], [n, r]], {
				stroke: a,
				sw: 1.4
			}, !1);
			break;
		case "cross": e.line(n - 5 - i * 4, r - 5, n + 5 - i * 4, r + 5, {
			stroke: a,
			sw: 1.6
		}).line(n - 5 - i * 4, r + 5, n + 5 - i * 4, r - 5, {
			stroke: a,
			sw: 1.6
		});
	}
}
function Cs(e) {
	let t = e.participants;
	if (!t.length) throw new W("The sequence diagram has no participants");
	if (t.length > 300 || e.events.length > 8e3) throw new W("The sequence diagram is too large to draw");
	let n = new Map(t.map((e, t) => [e.id, t])), r = t.map(bs), i = t.length, a = Array(i).fill(0);
	for (let e = 1; e < i; e++) a[e] = (r[e - 1].w + r[e].w) / 2 + 28;
	let o = 0, s = 0, c = (e, t, n) => {
		if (e > t && ([e, t] = [t, e]), e === t) return;
		let r = 0;
		for (let n = e + 1; n <= t; n++) r += a[n];
		if (r >= n) return;
		let i = (n - r) / (t - e);
		for (let n = e + 1; n <= t; n++) a[n] += i;
	}, l = (t) => e.autonumber ? V(String(t), 10) + 14 : 0, u = 0;
	for (let t of e.events) if (t.t === "msg") {
		u++;
		let e = n.get(t.from), a = n.get(t.to), o = Math.max(0, ...ys(t.text).map((e) => V(e, gs))) + l(u);
		e === a ? e + 1 < i ? c(e, e + 1, r[e + 1].w / 2 + o + 44) : s = Math.max(s, o + 44 - r[e].w / 2) : c(e, a, o + 30);
	} else if (t.t === "note") {
		let e = Ya(ys(t.text), gs).w + 20, a = t.who.map((e) => n.get(e)), l = Math.min(...a), u = Math.max(...a);
		t.pos === "over" ? l !== u && c(l, u, e - 50) : t.pos === "left" ? l > 0 ? c(l - 1, l, e + 16 + r[l - 1].w / 2) : o = Math.max(o, e + 16 - r[0].w / 2) : u + 1 < i ? c(u, u + 1, e + 16 + r[u + 1].w / 2) : s = Math.max(s, e + 16 - r[u].w / 2);
	}
	let d = [], f = (() => {
		let t = 0, n = 0;
		for (let r of e.events) r.t === "block" ? n = Math.max(n, ++t) : r.t === "end" && (t = Math.max(0, t - 1));
		return n;
	})(), p = f ? 12 + f * 8 : 0;
	d[0] = vs + Math.max(r[0].w / 2, o + r[0].w / 2, p + 10);
	for (let e = 1; e < i; e++) d[e] = d[e - 1] + a[e];
	let m = d[i - 1] + Math.max(r[i - 1].w / 2, s + r[i - 1].w / 2, p + 10) + vs, h = e.title ? 34 : 0, g = e.boxes?.length ? 26 : 0, _ = vs + h + g, v = Math.max(...r.map((e) => e.h)), y = _ + v + 18, b = new ro(), x = new ro(), S = new ro(), C = t.map(() => []), w = [], T = [], E = [], D = /* @__PURE__ */ new Map(), O = (e, t) => {
		for (let n of E) n.lo = Math.min(n.lo, e), n.hi = Math.max(n.hi, t);
	}, ee = (e, t) => {
		let n = C[e].length;
		return d[e] + (n ? t * 5 + (n - 1) * 5 : 0);
	}, k = (e, t) => C[e].push(t), te = (e, t) => {
		let n = C[e].pop();
		n !== void 0 && w.push({
			k: e,
			y0: n,
			y1: t,
			depth: C[e].length
		});
	};
	u = 0;
	for (let t of e.events) switch (t.t) {
		case "msg": {
			u++;
			let r = n.get(t.from), i = n.get(t.to), a = ys(t.text), o = a.length * _s, s = {
				stroke: H.line,
				sw: 1.4,
				dash: t.dashed ? "6 4" : void 0
			}, c = l(u);
			if (r === i) {
				y += o + 4;
				let n = ee(r, 1);
				x.poly([
					[n, y],
					[n + 34, y],
					[n + 34, y + 20],
					[n + 2, y + 20]
				], s, !1), Ss(x, t.head, n, y + 20, -1), S.text(n + 6 + c, y - 4 - o / 2, a, { size: gs }), e.autonumber && ws(S, n, y, u), O(d[r] - 10, n + 34 + 6 + c + Math.max(...a.map((e) => V(e, gs)))), y += 20, t.activate && k(i, y), t.deactivate && te(r, y), y += 14;
				break;
			}
			y += o + 6;
			let f = i > r ? 1 : -1;
			t.activate && k(i, y);
			let p = ee(r, f), m = ee(i, -f);
			x.line(p, y, m, y, s), Ss(x, t.head, m, y, f), t.both && Ss(x, t.head, p, y, -f), S.text((p + m) / 2 + f * c / 2, y - 5 - o / 2, a, {
				anchor: "middle",
				size: gs
			}), e.autonumber && ws(S, p, y, u), t.deactivate && te(r, y), O(Math.min(d[r], d[i]), Math.max(d[r], d[i])), y += 14;
			break;
		}
		case "act": {
			let e = n.get(t.who);
			t.on ? k(e, y - 6) : te(e, y - 6);
			break;
		}
		case "note": {
			let e = t.who.map((e) => n.get(e)), r = Math.min(...e), i = Math.max(...e), a = ys(t.text), o = Ya(a, gs), s = Math.max(o.w + 20, t.pos === "over" && r !== i ? d[i] - d[r] + 50 : 0, 60), c = o.h + 12;
			y += 6;
			let l = t.pos === "left" ? d[r] - 12 - s : t.pos === "right" ? d[i] + 12 : (d[r] + d[i]) / 2 - s / 2;
			S.poly([
				[l, y],
				[l + s - 8, y],
				[l + s, y + 8],
				[l + s, y + c],
				[l, y + c]
			], {
				fill: H.note,
				stroke: H.noteStroke,
				sw: 1
			}), S.text(l + 10, y + c / 2, a, { size: gs }), O(l, l + s), y += c + 8;
			break;
		}
		case "block": {
			y += 10;
			let e = {
				kind: t.kind,
				label: t.label,
				fill: t.fill,
				y0: y,
				y1: y,
				lo: Infinity,
				hi: -Infinity,
				depth: E.length,
				elses: []
			};
			T.push(e), E.push(e), y += t.kind === "rect" ? 8 : 26;
			break;
		}
		case "else": {
			let e = E[E.length - 1];
			if (!e) break;
			y += 8, e.elses.push({
				y,
				label: t.label
			}), y += 24;
			break;
		}
		case "end": {
			let e = E.pop();
			if (!e) break;
			y += 10, e.y1 = y, y += 6;
			break;
		}
		case "divider": {
			y += 16;
			let e = Ya(ys(t.text), gs);
			S.line(vs / 2, y - 2, m - vs / 2, y - 2, {
				stroke: H.muted,
				sw: 1
			}).line(vs / 2, y + 2, m - vs / 2, y + 2, {
				stroke: H.muted,
				sw: 1
			}), t.text && (S.rect(m / 2 - e.w / 2 - 10, y - e.h / 2 - 4, e.w + 20, e.h + 8, {
				fill: "#ffffff",
				stroke: H.muted,
				sw: 1
			}, 3), S.text(m / 2, y, ys(t.text), {
				anchor: "middle",
				size: gs,
				bold: !0
			})), y += 22;
			break;
		}
		case "delay":
			y += 14, t.text && S.text(m / 2, y, ys(t.text), {
				anchor: "middle",
				size: gs,
				italic: !0,
				color: H.muted
			}), y += 18;
			break;
		case "space":
			y += t.h;
			break;
		case "destroy": {
			let e = n.get(t.who);
			y += 6, S.line(d[e] - 8, y - 8, d[e] + 8, y + 8, {
				stroke: "#c0392b",
				sw: 2
			}).line(d[e] - 8, y + 8, d[e] + 8, y - 8, {
				stroke: "#c0392b",
				sw: 2
			}), D.set(e, y), y += 14;
			break;
		}
	}
	for (let e = 0; e < i; e++) for (; C[e].length;) te(e, y);
	for (let e of E.splice(0)) e.y1 = y;
	y += 14;
	let ne = e.footer !== !1, re = y + (ne ? v : 0) + vs;
	for (let e of T) {
		let t = 12 + (f - e.depth) * 8;
		e.lo > e.hi && (e.lo = d[0], e.hi = d[i - 1]);
		let n = Math.max(4, e.lo - t), r = V(e.kind, 12, !0) + 16, a = [e.label ? r + 8 + V(`[${e.label}]`, 12) : r, ...e.elses.map((e) => 10 + V(`[${e.label}]`, 12))], o = Math.max(Math.min(m - 4, e.hi + t), e.kind === "rect" ? 0 : n + Math.max(...a) + 10);
		if (m = Math.max(m, o + 4), e.kind === "rect") {
			b.rect(n, e.y0, o - n, e.y1 - e.y0, { fill: e.fill ?? "rgba(200, 210, 230, 0.35)" }, 2);
			continue;
		}
		let s = {
			stroke: H.muted,
			sw: 1.2
		};
		x.rect(n, e.y0, o - n, e.y1 - e.y0, s);
		let c = r;
		x.poly([
			[n, e.y0],
			[n + c, e.y0],
			[n + c, e.y0 + 12],
			[n + c - 7, e.y0 + 19],
			[n, e.y0 + 19]
		], {
			fill: "#eef0f4",
			stroke: H.muted,
			sw: 1.2
		}), x.text(n + 7, e.y0 + 10, e.kind, {
			size: 12,
			bold: !0
		}), e.label && x.text(n + c + 8, e.y0 + 11, `[${e.label}]`, {
			size: 12,
			color: H.ink,
			italic: !0
		});
		for (let t of e.elses) x.line(n, t.y, o, t.y, {
			...s,
			dash: "5 4"
		}), t.label && x.text(n + 10, t.y + 12, `[${t.label}]`, {
			size: 12,
			italic: !0
		});
	}
	let A = new ro(), ie = _ + v;
	e.boxes?.forEach((e, n) => {
		let i = t.map((e, t) => e.box === n ? t : -1).filter((e) => e >= 0);
		if (!i.length) return;
		let a = Math.max(2, d[i[0]] - r[i[0]].w / 2 - 10), o = Math.max(d[i[i.length - 1]] + r[i[i.length - 1]].w / 2 + 10, a + (e.label ? V(e.label, 12, !0) + 16 : 0));
		m = Math.max(m, o + 2), A.rect(a, _ - g + 2, o - a, re - vs / 2 - (_ - g + 2), {
			fill: e.fill ?? "rgba(200, 210, 230, 0.35)",
			stroke: H.muted,
			sw: 1
		}, 2), e.label && A.text((a + o) / 2, _ - g + 14, e.label, {
			anchor: "middle",
			size: 12,
			bold: !0
		});
	});
	for (let e = 0; e < i; e++) A.line(d[e], ie, d[e], D.get(e) ?? (ne ? y : y - 6), {
		stroke: "#9aa3b2",
		sw: 1,
		dash: "5 4"
	});
	A.raw(b.body());
	for (let e of w) {
		let t = d[e.k] - 5 + e.depth * 5;
		A.rect(t, e.y0, 10, Math.max(8, e.y1 - e.y0), {
			fill: "#f3f4f6",
			stroke: H.stroke,
			sw: 1
		});
	}
	return A.raw(x.body()), A.raw(S.body()), t.forEach((e, t) => {
		xs(A, e, r[t], d[t], _ + v - r[t].h), ne && !D.has(t) && xs(A, e, r[t], d[t], y);
	}), e.title && (m = Math.max(m, V(e.title, 16, !0) + 32), A.text(m / 2, 28, e.title, {
		anchor: "middle",
		size: 16,
		bold: !0
	})), {
		svg: A.toString(m, re),
		w: Math.ceil(m),
		h: Math.ceil(re)
	};
}
function ws(e, t, n, r) {
	let i = Math.max(8, V(String(r), 10) / 2 + 4);
	e.circle(t, n, i, { fill: H.dark }), e.text(t, n, String(r), {
		anchor: "middle",
		size: 10,
		color: "#ffffff",
		bold: !0
	});
}
// src/core/diagram/model.ts
function Ts(e) {
	switch (e.t) {
		case "graph": return jo(e.graph);
		case "sequence": return Cs(e.seq);
		case "pie": return ts(e.pie);
		case "gantt": return cs(e.gantt);
		case "tree": return ds(e.root, e.title);
	}
}
// src/core/diagram/mermaid.ts
var Es = 5e5, Ds = 4e3;
function Os(e) {
	if (e.length > Es) throw new W("The diagram is too large to draw");
	let t = e.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n"), n, r = (e) => e.replace(/[^\n]/g, ""), i = /^\s*---\n([\s\S]*?)\n---[ \t]*(\n|$)/.exec(t);
	i && (n = /^title:\s*(.+)$/m.exec(i[1])?.[1].trim().replace(/^(["'])(.*)\1$/, "$2"), t = r(i[0]) + t.slice(i[0].length)), t = ao(t, "%%{", "}%%", r);
	let a = [], o = [];
	return t.split("\n").forEach((e, t) => {
		if (!/^\s*%%/.test(e)) {
			if (e.length > Ds) throw ks(t + 1, e);
			a.push(e), o.push(t + 1);
		}
	}), {
		lines: a,
		nums: o,
		title: n
	};
}
var ks = (e, t) => new W(`Mermaid, line ${e}: too long to read (${t.length} characters, ${Ds} at most)`), As = (e, t, n, r = "cannot read") => new W(`Mermaid ${e}, line ${t}: ${r} “${n.replace(/\s+/g, " ").trim().slice(0, 60)}”`);
function js(e, t, n) {
	let r = [], i = [];
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = t[a], c = !1, l = 0, u = (e) => {
			for (let t = 0; t < e.length; t++) e[t] === "\"" ? c = !c : !c && e[t] === "@" && e[t + 1] === "{" ? l++ : !c && e[t] === "}" && l && l--;
		};
		for (u(o); c || l > 0;) {
			if (++a >= e.length) throw As(n, s, o, "unterminated string or block in");
			if (o += "\n" + e[a], o.length > Ds) throw ks(s, o);
			u("\n" + e[a]);
		}
		r.push(o), i.push(s);
	}
	return {
		lines: r,
		nums: i
	};
}
function Ms(e) {
	let { lines: t, nums: n, title: r } = Os(e), i = t.findIndex((e) => e.trim());
	if (i < 0) throw new W("The diagram is empty");
	let a = t[i].trim(), o = /^[\w-]+/.exec(a)?.[0] ?? a, s = t.slice(i + 1), c = n.slice(i + 1);
	switch (o) {
		case "graph":
		case "flowchart":
		case "flowchart-elk": return {
			t: "graph",
			graph: Ws(a, s, c, r)
		};
		case "sequenceDiagram": return {
			t: "sequence",
			seq: Js(s, c, r)
		};
		case "classDiagram":
		case "classDiagram-v2": return {
			t: "graph",
			graph: Zs(s, r)
		};
		case "stateDiagram":
		case "stateDiagram-v2": return {
			t: "graph",
			graph: Qs(s, r)
		};
		case "erDiagram": return {
			t: "graph",
			graph: tc(s, r)
		};
		case "pie": return {
			t: "pie",
			pie: nc(a, s, r)
		};
		case "gantt": return {
			t: "gantt",
			gantt: ac(s, r)
		};
		case "mindmap": return {
			t: "tree",
			root: sc(s),
			title: r
		};
		default: throw new W(`Mermaid “${o}” diagrams are not supported yet`);
	}
}
var Ns = (e) => Ts(Ms(e)), Ps = e({
	TB: "TB",
	TD: "TB",
	BT: "BT",
	LR: "LR",
	RL: "RL"
});
function G(e) {
	let t = e.trim();
	return /^".*"$/s.test(t) && (t = t.slice(1, -1)), /^`.*`$/s.test(t) && (t = lo(t.slice(1, -1))), t = t.replace(/\bfa[bkrs]?:fa-[\w-]+\s*/g, ""), co(t).trim();
}
function Fs(e) {
	let t = {};
	for (let n of e.split(/,(?![^(]*\))/)) {
		let e = n.indexOf(":");
		if (e < 0) continue;
		let r = n.slice(0, e).trim().toLowerCase(), i = n.slice(e + 1).trim().replace(/;$/, "");
		r === "fill" || r === "background" ? t.fill = eo(i) : r === "stroke" ? t.stroke = eo(i) : r === "color" ? t.color = eo(i) : r === "stroke-width" ? t.sw = Math.min(8, parseFloat(i) || 1) : r === "stroke-dasharray" ? t.dash = /^[\d.\s]+$/.test(i) ? i : "5 5" : r === "font-weight" ? t.bold = /bold|[6-9]00/.test(i) : r === "font-style" && (t.italic = i === "italic");
	}
	return t;
}
var Is = (e, t) => {
	let n = { ...e };
	for (let [e, r] of Object.entries(t)) r !== void 0 && (n[e] = r);
	return n;
};
function Ls(e, t) {
	let n = [], r = 0, i = "", a = "";
	for (let o of e) {
		if (i) o === i && (i = "");
		else if (o === "\"" || o === "`") i = o;
		else if ("([{".includes(o)) r++;
		else if (")]}".includes(o)) r = Math.max(0, r - 1);
		else if (o === t && !r) {
			n.push(a), a = "";
			continue;
		}
		a += o;
	}
	return n.push(a), n;
}
var Rs = [
	[
		"(((",
		[")))"],
		["doublecircle"]
	],
	[
		"((",
		["))"],
		["circle"]
	],
	[
		"([",
		["])"],
		["stadium"]
	],
	[
		"[[",
		["]]"],
		["subroutine"]
	],
	[
		"[(",
		[")]"],
		["cylinder"]
	],
	[
		"{{",
		["}}"],
		["hexagon"]
	],
	[
		"[/",
		["/]", "\\]"],
		["lean-r", "trap-b"]
	],
	[
		"[\\",
		["\\]", "/]"],
		["lean-l", "trap-t"]
	],
	[
		"[",
		["]"],
		["rect"]
	],
	[
		"(",
		[")"],
		["round"]
	],
	[
		"{",
		["}"],
		["diamond"]
	],
	[
		">",
		["]"],
		["flag"]
	]
], zs = e({
	rect: "rect",
	rectangle: "rect",
	proc: "rect",
	process: "rect",
	rounded: "round",
	event: "round",
	stadium: "stadium",
	pill: "stadium",
	terminal: "stadium",
	subproc: "subroutine",
	subprocess: "subroutine",
	subroutine: "subroutine",
	"fr-rect": "subroutine",
	cyl: "cylinder",
	cylinder: "cylinder",
	database: "cylinder",
	db: "cylinder",
	circle: "circle",
	circ: "circle",
	"dbl-circ": "doublecircle",
	"double-circle": "doublecircle",
	diam: "diamond",
	diamond: "diamond",
	decision: "diamond",
	question: "diamond",
	hex: "hexagon",
	hexagon: "hexagon",
	prepare: "hexagon",
	"lean-r": "lean-r",
	"lean-right": "lean-r",
	"in-out": "lean-r",
	"lean-l": "lean-l",
	"lean-left": "lean-l",
	"out-in": "lean-l",
	"trap-b": "trap-b",
	trapezoid: "trap-b",
	priority: "trap-b",
	"trap-t": "trap-t",
	"inv-trapezoid": "trap-t",
	manual: "trap-t",
	odd: "flag",
	flag: "flag",
	doc: "note",
	document: "note",
	"sm-circ": "start",
	start: "start",
	"small-circle": "start",
	"fr-circ": "end",
	stop: "end",
	"framed-circle": "end",
	fork: "bar",
	join: "bar",
	text: "none",
	"notch-rect": "note",
	card: "note",
	"f-circ": "point",
	junction: "point"
}), Bs = /^[\p{L}\p{N}_$]+(?:-[\p{L}\p{N}_$]+)*/u;
function Vs(e, t, n) {
	for (; e[t] === " " || e[t] === "	";) t++;
	let r = Bs.exec(e.slice(t));
	if (!r) return null;
	let i = r[0];
	t += i.length;
	let a = {};
	if (e.startsWith("@{", t)) {
		let n = e.indexOf("}", t);
		if (n > 0) {
			let r = e.slice(t + 2, n), i = /shape\s*:\s*["']?([\w-]+)/.exec(r)?.[1], o = /label\s*:\s*("([^"]*)"|'([^']*)'|[^,]+)/.exec(r);
			i && zs[i] && (a.shape = zs[i]), o && (a.label = G(o[2] ?? o[3] ?? o[1])), t = n + 1;
		}
	} else for (let [n, r, i] of Rs) {
		if (!e.startsWith(n, t)) continue;
		let o = t + n.length, s = "";
		for (; e[o] === " ";) o++;
		if (e[o] === "\"") {
			let t = e.indexOf("\"", o + 1);
			if (t < 0) break;
			for (s = e.slice(o, t + 1), o = t + 1; e[o] === " ";) o++;
		}
		let c = -1, l = 0;
		if (r.forEach((t, n) => {
			let r = e.indexOf(t, o);
			r >= 0 && (c < 0 || r < c) && (c = r, l = n);
		}), c < 0) break;
		s ||= e.slice(o, c), a = {
			label: G(s),
			shape: i[l]
		}, t = c + r[l].length;
		break;
	}
	let o = /^:::([\w-]+)/.exec(e.slice(t));
	if (o && (n.classes.set(i, [...n.classes.get(i) ?? [], o[1]]), t += o[0].length), !n.b.isCluster(i)) {
		let e = n.b.node(i, a), t = n.clusters[n.clusters.length - 1];
		t !== void 0 && t !== i && (e.cluster === void 0 || n.clusters.includes(e.cluster)) && (e.cluster = t);
	}
	return [i, t];
}
var Hs = e({
	">": "arrow",
	o: "circle",
	x: "cross"
});
function Us(e, t) {
	let n = /^\s*([\p{L}\p{N}_-]+)@(?=[-=.~<ox])/u.exec(e.slice(t));
	n && (t += n[0].length);
	let r = e.slice(t), i = /^\s*([<ox]?)(--|==|-\.)\s+("[^"]*")\s*(-{2,}|={2,}|\.+-)([>ox]?)(?=[\s\p{L}\p{N}_$"]|$)/u.exec(r) ?? /^\s*([<ox]?)(--|==|-\.)\s+(.+?)\s*(-{2,}|={2,}|\.+-)([>ox]?)(?=[\s\p{L}\p{N}_$"]|$)/u.exec(r), a, o = "", s = "", c = "", l = !1;
	if (i) [, o, , a, s, c] = i, l = i[2] === "-.";
	else {
		if (i = /^\s*(~{3,})/.exec(r), i) return [{
			line: "hidden",
			minlen: 1
		}, t + i[0].length];
		if (i = /^\s*([<ox]?)(-{2,}|={2,}|-\.+-)([>ox]?)(?![-=.])/.exec(r), !i) return null;
		[, o, s, c] = i, l = s.includes(".");
	}
	let u = i[0].length, d = /^\s*\|(?:\s*("[^"]*")\s*|([^|]*))\|/.exec(r.slice(u));
	d && (a = d[1] ?? d[2], u += d[0].length), (c === "x" || c === "o") && /^[\p{L}\p{N}_]/u.test(r.slice(u)) && !d && (c = "", u--);
	let f = s.includes("="), p = l ? (s.match(/\./g)?.length ?? 1) - 1 : s.length - (c ? 2 : 3);
	return [{
		id: n?.[1],
		label: a !== void 0 && a.trim() ? G(a) : void 0,
		head: Hs[c] ?? "none",
		tail: o === "<" ? "arrow" : o === "o" ? "circle" : o === "x" ? "cross" : "none",
		line: f ? "thick" : l ? "dashed" : "solid",
		minlen: 1 + Math.max(0, Math.min(p, 6))
	}, t + u];
}
function Ws(e, t, n, r) {
	let { lines: i, nums: a } = js(t, n, "flowchart"), o = /^\w+\s+(\w+)/.exec(e)?.[1]?.toUpperCase(), s = new fo(Ps[o ?? "TB"] ?? "TB", "rect"), c = {
		b: s,
		clusters: [],
		classes: /* @__PURE__ */ new Map(),
		defs: /* @__PURE__ */ new Map()
	}, l = [], u = /* @__PURE__ */ new Set(), d = i.flatMap((e, t) => Ls(e, ";").map((e) => ({
		st: e.trim(),
		line: a[t]
	}))).filter((e) => e.st), f = Ls(e, ";").slice(1).map((e) => ({
		st: e.trim(),
		line: (n[0] ?? 2) - 1
	})).filter((e) => e.st), p = !1;
	for (let { st: e, line: t } of [...f, ...d]) {
		let n;
		if (p) {
			e.endsWith("}") && (p = !1);
			continue;
		}
		if (/^accDescr\s*\{/.test(e)) {
			p = !e.endsWith("}");
			continue;
		}
		if ((n = /^([\p{L}\p{N}_-]+)@\{/u.exec(e)) && u.has(n[1])) continue;
		if (n = /^subgraph\s+([\s\S]*)$/.exec(e)) {
			let e = n[1].trim(), t = e, r = e, i = /^([^\s[]+)\s*\[([\s\S]*)\]$/.exec(e);
			i && (t = i[1], r = i[2]), r = G(r.replace(/^'([\s\S]*)'$/, "$1")), t = t.replace(/^(["'])([\s\S]*)\1$/, "$2");
			let a = c.clusters[c.clusters.length - 1];
			s.cluster(t, r, a), c.clusters.push(t);
			continue;
		}
		if (e === "end") {
			c.clusters.pop();
			continue;
		}
		if (/^direction\s+\w+$/.test(e)) continue;
		if (n = /^classDef\s+([\w,-]+)\s+(.+)$/.exec(e)) {
			for (let e of n[1].split(",")) c.defs.set(e.trim(), Is(c.defs.get(e.trim()), Fs(n[2])));
			continue;
		}
		if (n = /^class\s+([^\s]+)\s+([\w-]+)$/.exec(e)) {
			for (let e of n[1].split(",")) c.classes.set(e.trim(), [...c.classes.get(e.trim()) ?? [], n[2]]);
			continue;
		}
		if (n = /^style\s+([^\s]+)\s+(.+)$/.exec(e)) {
			let e = Fs(n[2]);
			for (let t of n[1].split(",")) if (s.isCluster(t)) {
				let n = s.g.clusters.find((e) => e.id === t);
				n.style = Is(n.style, e);
			} else s.node(t).style = Is(s.get(t)?.style, e);
			continue;
		}
		if (n = /^linkStyle\s+([\d,\s]+|default)\s+(.+)$/.exec(e)) {
			l.push([n[1].trim(), Fs(n[2])]);
			continue;
		}
		if (/^(?:accTitle\s*:|accDescr\b\s*[:{]|(?:click|callback|link)\s+[\w"'])/.test(e)) continue;
		let r = 0, i = [], a = null;
		for (;;) {
			let n = [];
			for (;;) {
				let t = Vs(e, r, c);
				if (!t) break;
				n.push(t[0]), r = t[1];
				let i = /^\s*&\s*/.exec(e.slice(r));
				if (!i) break;
				r += i[0].length;
			}
			if (!n.length) throw As("flowchart", t, e);
			if (a) for (let e of i) for (let t of n) s.edge({
				...a,
				from: e,
				to: t
			});
			i = n;
			let o = Us(e, r);
			if (!o) {
				let n = e.slice(r).trim();
				if (n && !n.startsWith("%%")) throw As("flowchart", t, n);
				break;
			}
			o[0].id && u.add(o[0].id), a = o[0], r = o[1];
		}
	}
	let m = c.defs.get("default");
	for (let e of s.g.nodes) {
		let t = m ? Is(void 0, m) : e.style;
		m && e.style && (t = Is(t, e.style));
		for (let n of c.classes.get(e.id) ?? []) t = Is(t, c.defs.get(n) ?? {});
		t && (e.style = t);
	}
	for (let e of s.g.clusters) for (let t of c.classes.get(e.id) ?? []) e.style = Is(e.style, c.defs.get(t) ?? {});
	for (let [e, t] of l) {
		let n = e === "default" ? s.g.edges.map((e, t) => t) : e.split(",").map((e) => Number(e.trim()));
		for (let e of n) {
			let n = s.g.edges[e];
			n && (t.stroke && (n.color = t.stroke), t.sw && (n.sw = t.sw), t.dash && (n.line = "dashed"));
		}
	}
	return s.g.title = r, s.g;
}
var Gs = [
	[
		"<<-->>",
		!0,
		"filled",
		!0
	],
	[
		"<<->>",
		!1,
		"filled",
		!0
	],
	[
		"-->>",
		!0,
		"filled",
		!1
	],
	[
		"->>",
		!1,
		"filled",
		!1
	],
	[
		"--x",
		!0,
		"cross",
		!1
	],
	[
		"-x",
		!1,
		"cross",
		!1
	],
	[
		"--)",
		!0,
		"open",
		!1
	],
	[
		"-)",
		!1,
		"open",
		!1
	],
	[
		"-->",
		!0,
		"none",
		!1
	],
	[
		"->",
		!1,
		"none",
		!1
	]
], Ks = new Set("aqua black blue brown coral cyan fuchsia gold gray grey green indigo ivory khaki lavender lime magenta maroon navy olive orange orchid pink plum purple red salmon silver tan teal tomato turquoise violet wheat white yellow transparent lightblue lightgreen lightgrey lightgray lightyellow lightpink darkblue darkgreen darkred darkgray darkgrey skyblue steelblue crimson beige azure".split(" ")), qs = e({
	participant: "participant",
	actor: "actor",
	boundary: "boundary",
	control: "control",
	entity: "entity",
	database: "database",
	collections: "collections",
	queue: "queue"
});
function Js(e, t, n) {
	let r = new ms();
	r.s.title = n;
	let i = [], a = RegExp(`^(.+?)\\s*(${Gs.map(([e]) => e.replace(/[()|]/g, "\\$&")).join("|")})\\s*([+-]?)\\s*([^:>][^:]*?)\\s*(?::(.*))?$`), o = !1;
	for (let [n, s] of e.entries()) {
		let e = s.trim();
		if (!e) continue;
		let c;
		if (o) e.endsWith("}") && (o = !1);
		else if (/^accDescr\s*\{/.test(e)) o = !e.endsWith("}");
		else if (!/^(accTitle|accDescr|links?|properties|details)\b/.test(e)) {
			if (c = /^(?:create\s+)?(participant|actor)\s+(.+?)(?:@\{(.*)\})?(?:\s+as\s+(.+))?$/.exec(e)) {
				let e = c[2].trim(), t = c[3] ? /"type"\s*:\s*"(\w+)"/.exec(c[3])?.[1] : void 0;
				r.participant(e, {
					kind: qs[t ?? c[1]] ?? "participant",
					label: c[4] ? G(c[4]) : e
				});
			} else if (c = /^destroy\s+(.+)$/.exec(e)) r.push({
				t: "destroy",
				who: c[1].trim()
			});
			else if (/^autonumber\b/.test(e)) r.s.autonumber = !/\boff\b/.test(e);
			else if (c = /^title\s*:?\s*(.+)$/.exec(e)) r.s.title = G(c[1]);
			else if (c = /^(activate|deactivate)\s+(.+)$/.exec(e)) r.push({
				t: "act",
				who: c[2].trim(),
				on: c[1] === "activate"
			});
			else if (c = /^note\s+(left of|right of|over)\s+([^:]+):(.*)$/i.exec(e)) {
				let e = c[1].toLowerCase().startsWith("left") ? "left" : c[1].toLowerCase().startsWith("right") ? "right" : "over";
				r.push({
					t: "note",
					pos: e,
					who: c[2].split(",").map((e) => e.trim()),
					text: G(c[3])
				});
			} else if (c = /^box\b\s*(.*)$/.exec(e)) {
				i.push("box");
				let e = /^(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8}|[A-Za-z]+)(?:\s+(.*)|$)/.exec(c[1].trim()), t = e && (/^(?:rgb|#)/i.test(e[1]) || Ks.has(e[1].toLowerCase())) ? eo(e[1]) : void 0;
				r.beginBox(G(t !== void 0 && e ? e[2] ?? "" : c[1]), t);
			} else if (c = /^(loop|alt|opt|par|par_over|critical|break|rect)\b\s*(.*)$/.exec(e)) {
				i.push("frag");
				let e = c[1] === "par_over" ? "par" : c[1];
				r.push({
					t: "block",
					kind: e,
					label: e === "rect" ? "" : G(c[2]),
					fill: e === "rect" ? eo(c[2]) : void 0
				});
			} else if (c = /^(else|and|option)\b\s*(.*)$/.exec(e)) r.push({
				t: "else",
				label: G(c[2])
			});
			else if (e === "end") i.pop() === "frag" ? r.push({ t: "end" }) : r.endBox();
			else if (c = a.exec(e)) {
				let e = Gs.find(([e]) => e === c[2]);
				r.push({
					t: "msg",
					from: c[1].trim(),
					to: c[4].trim(),
					text: G(c[5] ?? ""),
					dashed: e[1],
					head: e[2],
					both: e[3],
					activate: c[3] === "+",
					deactivate: c[3] === "-"
				});
			} else throw As("sequence diagram", t[n], e);
		}
	}
	return r.s;
}
var Ys = (e) => e.replace(/~([^~]*)~/g, "<$1>"), Xs = e({
	"<|": "triangle",
	"|>": "triangle",
	"*": "diamond",
	o: "odiamond",
	"<": "open",
	">": "open",
	"()": "ocircle"
});
function Zs(e, t) {
	let n = new fo("TB", "rect"), r = /* @__PURE__ */ new Map(), i = [], a = (e) => {
		let t = e.replace(/~.*~$/, "");
		return r.has(t) || r.set(t, {
			attrs: [],
			methods: [],
			label: e === t ? void 0 : Ys(e)
		}), n.node(t, {}, i[i.length - 1]), r.get(t);
	}, o = (e, t) => {
		let n = Ys(t.trim());
		if (!n) return;
		let r = /^<<(.+)>>$/.exec(n);
		r ? e.stereo = r[1] : n.includes("(") ? e.methods.push(n.replace(/[$*]$/, "")) : e.attrs.push(n.replace(/[$*]$/, ""));
	}, s = null, c = 0, l = /^([^\s"]+?)\s*(?:"([^"]*)"\s*)?(<\||\*|o|<|\(\))?(--|\.\.)(\|>|\*|o|>|\(\))?\s*(?:"([^"]*)"\s*)?([^\s":]+)\s*(?::\s*(.*))?$/;
	for (let t of e) {
		let e = t.trim();
		if (!e) continue;
		if (s) {
			e === "}" ? s = null : o(s, e);
			continue;
		}
		let r;
		if (r = /^direction\s+(\w+)$/.exec(e)) n.g.dir = Ps[r[1].toUpperCase()] ?? "TB";
		else if (r = /^namespace\s+([\w.]+)\s*\{$/.exec(e)) n.cluster(r[1], r[1], i[i.length - 1]), i.push(r[1]);
		else if (e === "}" && i.length) i.pop();
		else if (r = /^class\s+([\w$~,<>.-]+?)(?:\["([^"]*)"\])?(?::::[\w-]+)?\s*(\{)?\s*(\})?$/.exec(e)) {
			let e = a(r[1]);
			r[2] && (e.label = r[2]), r[3] && !r[4] && (s = e);
		} else if (r = /^<<(.+)>>\s+(\S+)$/.exec(e)) a(r[2]).stereo = r[1];
		else if (r = /^note\s+(?:for\s+(\S+)\s+)?"(.*)"$/.exec(e)) {
			let e = `__note${c++}`;
			n.node(e, {
				label: G(r[2]),
				shape: "note",
				style: {
					fill: "#fff6c8",
					stroke: "#c9a227"
				}
			}), r[1] && n.edge({
				from: e,
				to: r[1].replace(/~.*~$/, ""),
				line: "dashed",
				head: "none"
			});
		} else if (!/^(classDef|cssClass|click|callback|link|style)\b/.test(e)) {
			if (r = l.exec(e)) {
				let [, e, t, i, o, s, c, l, u] = r;
				a(e), a(l), n.edge({
					from: e.replace(/~.*~$/, ""),
					to: l.replace(/~.*~$/, ""),
					tail: i ? Xs[i] : "none",
					head: s ? Xs[s] : "none",
					line: o === ".." ? "dashed" : "solid",
					label: u ? G(u) : void 0,
					tailLabel: t || void 0,
					headLabel: c || void 0
				});
			} else (r = /^([\w$~.-]+)\s*:\s*(.+)$/.exec(e)) && o(a(r[1]), r[2]);
		}
	}
	for (let e of n.g.nodes) {
		let t = r.get(e.id);
		if (!t) continue;
		let n = [];
		t.stereo && n.push([`«${t.stereo}»`]), n.push([t.label ?? e.id]);
		let i = [{
			rows: n,
			bold: !0,
			center: !0
		}];
		(t.attrs.length || t.methods.length) && i.push({ rows: t.attrs.map((e) => [e]) }, { rows: t.methods.map((e) => [e]) }), e.sections = i;
	}
	return n.g.title = t, n.g;
}
function Qs(e, t) {
	let n = new fo("TB", "round"), r = [], i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = 0, c = null, l = null, u = () => r[r.length - 1], d = (e, t) => {
		let r = e.trim(), i = /:::([\w-]+)$/.exec(r);
		if (i && (r = r.slice(0, i.index), o.set(r, [...o.get(r) ?? [], i[1]])), r === "[*]") {
			let e = `${u() ?? ""}__${t ? "end" : "start"}`;
			return n.node(e, {
				label: "",
				shape: t ? "end" : "start"
			}, u()), e;
		}
		return n.isCluster(r) || n.node(r, {}, u()), r;
	};
	for (let t of e) {
		let e = t.trim();
		if (c) {
			if (/^end\s*note$/i.test(e)) {
				let e = `__note${s++}`;
				n.node(e, {
					label: c.join("\n"),
					shape: "note",
					style: {
						fill: "#fff6c8",
						stroke: "#c9a227"
					}
				}, u()), l && n.edge({
					from: l.id,
					to: e,
					line: "dashed",
					head: "none"
				}), c = null;
			} else c.push(e);
			continue;
		}
		if (!e || e === "--") continue;
		let f;
		if (f = /^direction\s+(\w+)$/.exec(e)) r.length || (n.g.dir = Ps[f[1].toUpperCase()] ?? "TB");
		else if (f = /^state\s+(?:"([^"]+)"\s+as\s+)?([\w.-]+)\s*(<<(fork|join|choice)>>)?\s*(\{)?$/.exec(e)) {
			let e = f[2];
			if (f[5]) {
				n.cluster(e, f[1] ? G(f[1]) : e, u()), r.push(e);
				continue;
			}
			let t = f[4];
			n.node(e, t === "fork" || t === "join" ? {
				shape: "bar",
				label: ""
			} : t === "choice" ? {
				shape: "diamond",
				label: ""
			} : f[1] ? { label: G(f[1]) } : {}, u());
		} else if (f = /^state\s+"([^"]+)"\s+as\s+([\w.-]+)\s*\{$/.exec(e)) n.cluster(f[2], G(f[1]), u()), r.push(f[2]);
		else if (e === "}") r.pop();
		else if (f = /^note\s+(left of|right of|over)\s+([\w.-]+)\s*(?::\s*(.*))?$/i.exec(e)) {
			let e = f[2];
			if (f[3] !== void 0) {
				let t = `__note${s++}`;
				n.node(t, {
					label: G(f[3]),
					shape: "note",
					style: {
						fill: "#fff6c8",
						stroke: "#c9a227"
					}
				}, u()), n.edge({
					from: e,
					to: t,
					line: "dashed",
					head: "none"
				});
			} else c = [], l = { id: e };
		} else if (f = /^classDef\s+([\w-]+)\s+(.+)$/.exec(e)) a.set(f[1], Fs(f[2]));
		else if (f = /^class\s+([\w,\s-]+?)\s+([\w-]+)$/.exec(e)) for (let e of f[1].split(",")) o.set(e.trim(), [...o.get(e.trim()) ?? [], f[2]]);
		else if (f = /^(.+?)\s*-->\s*([^:]+?)\s*(?::\s*(.*))?$/.exec(e)) {
			let e = d(f[1], !1), t = d(f[2], !0);
			n.edge({
				from: e,
				to: t,
				head: "arrow",
				label: f[3] ? G(f[3]) : void 0
			});
		} else (f = /^([\w.-]+)\s*:\s*(.+)$/.exec(e)) ? (d(f[1], !1), i.set(f[1], [...i.get(f[1]) ?? [], G(f[2])])) : (f = /^([\w.-]+)$/.exec(e)) && d(f[1], !1);
	}
	for (let e of n.g.nodes) {
		let t = i.get(e.id);
		t && e.shape === "round" && (e.sections = [{
			rows: [[e.label]],
			bold: !0,
			center: !0
		}, { rows: t.map((e) => [e]) }]);
		for (let t of o.get(e.id) ?? []) e.style = Is(e.style, a.get(t) ?? {});
	}
	return n.g.title = t, n.g;
}
var $s = e({
	"|o": "zero-one",
	"o|": "zero-one",
	"||": "one",
	"}o": "zero-many",
	"o{": "zero-many",
	"}|": "one-many",
	"|{": "one-many"
}), ec = e({
	"one or zero": "zero-one",
	"zero or one": "zero-one",
	"one or more": "one-many",
	"one or many": "one-many",
	"many(1)": "one-many",
	"1+": "one-many",
	"zero or more": "zero-many",
	"zero or many": "zero-many",
	"many(0)": "zero-many",
	"0+": "zero-many",
	"only one": "one",
	1: "one"
});
function tc(e, t) {
	let n = new fo("TB", "rect"), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = null, o = (e) => {
		let t = /^([\w-]+)(?:\[\s*"?([^"\]]*)"?\s*\])?$/.exec(e.trim().replace(/^"(.*)"$/, "$1")), a = t ? t[1] : e.trim().replace(/^"(.*)"$/, "$1");
		return t?.[2] && i.set(a, t[2]), n.node(a), r.has(a) || r.set(a, []), a;
	}, s = Object.keys(ec).sort((e, t) => t.length - e.length).map((e) => e.replace(/[()+]/g, "\\$&")).join("|"), c = /^(\S+)\s+(\|o|\|\||\}o|\}\|)(--|\.\.)(o\||\|\||o\{|\|\{)\s+(\S+)\s*:\s*(.*)$/, l = RegExp(`^(\\S+)\\s+(${s})\\s+(to|optionally to)\\s+(${s})\\s+(\\S+)\\s*:\\s*(.*)$`, "i");
	for (let t of e) {
		let e = t.trim();
		if (!e) continue;
		if (a) {
			if (e === "}") {
				a = null;
				continue;
			}
			let t = /^(\S+)\s+(\S+)((?:\s+(?:PK|FK|UK)(?:\s*,)?)*)\s*(?:"(.*)")?$/.exec(e);
			t && r.get(a).push([
				t[1].replace(/~([^~]*)~/g, "<$1>"),
				t[2],
				t[3].replace(/\s+/g, " ").trim(),
				t[4] ?? ""
			]);
			continue;
		}
		let i;
		if (i = /^direction\s+(\w+)$/.exec(e)) n.g.dir = Ps[i[1].toUpperCase()] ?? "TB";
		else if (i = /^(.+?)\s*\{$/.exec(e)) a = o(i[1]);
		else if (i = c.exec(e)) {
			let e = o(i[1]), t = o(i[5]);
			n.edge({
				from: e,
				to: t,
				tail: $s[i[2]],
				head: $s[i[4]],
				line: i[3] === ".." ? "dashed" : "solid",
				label: G(i[6]) || void 0
			});
		} else if (i = l.exec(e)) {
			let e = o(i[1]), t = o(i[5]);
			n.edge({
				from: e,
				to: t,
				tail: ec[i[2].toLowerCase()],
				head: ec[i[4].toLowerCase()],
				line: i[3].toLowerCase() === "to" ? "solid" : "dashed",
				label: G(i[6]) || void 0
			});
		} else (i = /^([\w-]+(?:\[[^\]]*\])?)$/.exec(e)) && o(i[1]);
	}
	for (let e of n.g.nodes) {
		let t = r.get(e.id) ?? [], n = t.map((e) => e.filter((e, t) => t < 2 || e));
		e.sections = [{
			rows: [[i.get(e.id) ?? e.id]],
			bold: !0,
			center: !0
		}], t.length && e.sections.push({ rows: n });
	}
	return n.g.title = t, n.g;
}
function nc(e, t, n) {
	let r = /\bshowData\b/.test(e), i = /\btitle\s+(.+)$/.exec(e)?.[1] ?? n, a = [];
	for (let e of t) {
		let t = e.trim(), n;
		(n = /^title\s+(.+)$/.exec(t)) ? i = n[1] : (n = /^"([^"]*)"\s*:\s*([-\d.eE+]+)$/.exec(t)) && a.push({
			label: G(n[1]),
			value: Number(n[2])
		});
	}
	return {
		title: i ? G(i) : void 0,
		showData: r,
		slices: a
	};
}
var rc = e({
	ms: 1,
	s: 1e3,
	m: 6e4,
	h: 36e5,
	d: 864e5,
	w: 6048e5,
	M: 2592e6,
	y: 31536e6
});
function ic(e, t) {
	if (e = e.trim(), t === "X") return Number(e) * 1e3;
	if (t === "x") return Number(e);
	let n = [], r = t.replace(/YYYY|YY|MM|M|DD|D|HH|H|mm|ss|SSS|[.*+?^${}()|[\]\\]/g, (e) => /^[.*+?^${}()|[\]\\]$/.test(e) ? "\\" + e : (n.push(e), e === "YYYY" ? "(\\d{4})" : e === "SSS" ? "(\\d{3})" : e.length === 1 ? "(\\d{1,2})" : "(\\d{2})")), i = RegExp(`^${r}$`).exec(e);
	if (!i) {
		let t = Date.parse(e.length === 10 ? e + "T00:00:00Z" : e);
		return Number.isFinite(t) ? t : void 0;
	}
	let a = {};
	n.forEach((e, t) => a[e[0]] = Number(i[t + 1]));
	let o = a.Y === void 0 ? 1970 : n.includes("YY") ? 2e3 + a.Y : a.Y;
	return Date.UTC(o, (a.M ?? 1) - 1, a.D ?? 1, a.H ?? 0, a.m ?? 0, a.s ?? 0, a.S ?? 0);
}
function ac(e, t) {
	let n = "YYYY-MM-DD", r = t, i = [], a = /* @__PURE__ */ new Map(), o, s = (() => {
		let e = /* @__PURE__ */ new Date();
		return Date.UTC(e.getUTCFullYear(), e.getUTCMonth(), e.getUTCDate());
	})();
	for (let t of e) {
		let e = t.trim();
		if (!e) continue;
		let c;
		if (c = /^dateFormat\s+(.+)$/.exec(e)) n = c[1].trim();
		else if (c = /^title\s+(.+)$/.exec(e)) r = c[1];
		else if (/^(axisFormat|tickInterval|excludes|includes|todayMarker|weekday|inclusiveEndDates|topAxis|displayMode)\b/.test(e)) continue;
		else if (c = /^section\s+(.*)$/.exec(e)) i.push({
			name: G(c[1]),
			tasks: []
		});
		else if (c = /^(.+?)\s*:\s*(.+)$/.exec(e)) {
			let e = G(c[1]), t = c[2].split(",").map((e) => e.trim()).filter(Boolean), r = {
				name: e,
				start: 0,
				end: 0
			};
			for (; t.length && /^(done|active|crit|milestone)$/.test(t[0]);) {
				let e = t.shift();
				r[e] = !0;
			}
			let l;
			t.length >= 3 && (l = t.shift());
			let u, d;
			t.length >= 2 ? [u, d] = t : d = t[0], t.length === 2 && !/^after\s/.test(u) && ic(u, n) === void 0 && !/^\d/.test(u) && (l = u, u = void 0), r.start = ((e) => {
				if (!e) return o ? o.end : s;
				let t = /^after\s+(.+)$/.exec(e);
				if (t) {
					let e = t[1].split(/\s+/).map((e) => a.get(e)?.end).filter((e) => e !== void 0);
					return e.length ? Math.max(...e) : o ? o.end : s;
				}
				return ic(e, n) ?? (o ? o.end : s);
			})(u);
			let f = d && /^([\d.]+)\s*(ms|s|m|h|d|w|M|y)$/.exec(d), p = d && /^until\s+(.+)$/.exec(d);
			r.end = f ? r.start + Number(f[1]) * rc[f[2]] : p ? a.get(p[1].trim())?.start ?? r.start : d ? ic(d, n) ?? r.start + 864e5 : r.start + 864e5, r.milestone && (r.end = r.start), l && a.set(l, r), i.length || i.push({
				name: "",
				tasks: []
			}), i[i.length - 1].tasks.push(r), o = r;
		}
	}
	return {
		title: r ? G(r) : void 0,
		sections: i
	};
}
var oc = [
	[/^[\w-]*\(\((.*)\)\)$/, "circle"],
	[/^[\w-]*\)\)(.*)\(\($/, "cloud"],
	[/^[\w-]*\)(.*)\($/, "cloud"],
	[/^[\w-]*\{\{(.*)\}\}$/, "hexagon"],
	[/^[\w-]*\[(.*)\]$/, "rect"],
	[/^[\w-]*\((.*)\)$/, "round"]
];
function sc(e) {
	let t = [], n;
	for (let r of e) {
		if (!r.trim()) continue;
		let e = r.trim().replace(/:::[\w\s-]+$/, "").trim();
		if (/^::icon\(/.test(e) || !e) continue;
		let i = r.replace(/\t/g, "    ").search(/\S/), a = e, o;
		for (let [t, n] of oc) {
			let r = t.exec(e);
			if (r) {
				a = r[1], o = n;
				break;
			}
		}
		let s = {
			label: G(a),
			shape: o,
			children: []
		};
		if (!n) n = s, t.push({
			indent: i,
			n: s
		});
		else {
			for (; t.length > 1 && t[t.length - 1].indent >= i;) t.pop();
			t[t.length - 1].n.children.push(s), t.push({
				indent: i,
				n: s
			});
		}
	}
	if (!n) throw new W("The mind map is empty");
	return n;
}
// src/core/diagram/plantuml.ts
function cc(e) {
	let t = e.replace(/^﻿/, "").replace(/\r\n?/g, "\n"), n = [], r = t.split("\n"), i = /* @__PURE__ */ new Map();
	for (let [e, t] of r.entries()) {
		let n = /^[ \t]*@end(\w+)/.exec(t)?.[1];
		if (!n) continue;
		let r = i.get(n);
		r ? r.push(e) : i.set(n, [e]);
	}
	let a = [...new Set([...i.keys()].map((e) => e.length))].sort((e, t) => t - e), o = (e, t) => {
		if (!e || e[e.length - 1] <= t) return -1;
		let n = 0, r = e.length - 1;
		for (; n < r;) {
			let i = n + r >> 1;
			e[i] > t ? r = i : n = i + 1;
		}
		return e[n];
	};
	for (let e = 0; e + 1 < r.length; e++) {
		let t = /^[ \t]*@start(\w+)/.exec(r[e])?.[1];
		if (t) for (let s of a) {
			if (s > t.length) continue;
			let a = o(i.get(t.slice(0, s)), e);
			if (!(a < 0)) {
				n.push({
					kind: t.slice(0, s).toLowerCase(),
					lines: [...r.slice(e + 1, a), ""]
				}), e = a;
				break;
			}
		}
	}
	return n.length || n.push({
		kind: "uml",
		lines: t.split("\n")
	}), n;
}
function lc(e) {
	let t = cc(e), n = 0;
	for (let e of t) if (e.kind !== "dot") for (let t of e.lines) n += t.length + 1;
	if (n > dc) throw new W("The diagram is too large to draw");
	return t.map(({ kind: e, lines: t }) => hc(e, t));
}
var uc = (e) => lc(e).map(Ts), dc = 5e5, fc = 4e3, pc = (e) => new W(`PlantUML: a line is too long to read (${e.length} characters, ${fc} at most): “${e.trim().slice(0, 40)}…”`), mc = (e) => {
	for (let t of e) if (t.length > fc) throw pc(t);
	return e;
};
function hc(e, t) {
	if (e === "dot") return {
		t: "graph",
		graph: Yo(t.join("\n"))[0]
	};
	let { lines: n, title: r, dir: i } = Sc(mc(bc(mc(t)))), a = n.find((e) => /^(nwdiag|blockdiag|actdiag|packetdiag|rackdiag|seqdiag)\s*\{/.test(e))?.match(/^\w+/)?.[0] ?? (n.some((e) => /^(robust|concise|clock|binary|analog)\s+("|\w+\s+(as|with)\b)/.test(e)) ? "timing" : "");
	if (e === "uml" && a) throw new W(`PlantUML “${a}” diagrams are not supported yet`);
	switch (e) {
		case "uml": break;
		case "mindmap":
		case "wbs": return {
			t: "tree",
			root: Lc(n, e === "wbs"),
			title: r
		};
		default: throw new W(`PlantUML “${e}” diagrams are not supported yet`);
	}
	switch (Cc(n)) {
		case "activity": return {
			t: "graph",
			graph: {
				...Ic(n),
				title: r
			}
		};
		case "sequence": return {
			t: "sequence",
			seq: {
				...Tc(n),
				title: r
			}
		};
		case "state": return {
			t: "graph",
			graph: {
				...Fc(n, i),
				title: r
			}
		};
		default: return {
			t: "graph",
			graph: {
				...Pc(n, i),
				title: r
			}
		};
	}
}
var gc = (e) => e.trim().replace(/^"(.*)"$/s, "$1").replace(/^\((.*)\)$|^\[(.*)\]$|^:(.*):$/s, "$1$2$3");
function _c(e) {
	let t = /^("[^"]*"|\([^)]*\)|\[[^\]]*\]|:[^:]*:|\S+)\s+as\s+(.+)$/.exec(e.trim());
	if (!t) {
		let t = gc(e);
		return {
			id: t,
			label: t
		};
	}
	let [n, r] = [t[1], t[2].trim()];
	return r.startsWith("\"") && !/^["([:]/.test(n) ? {
		id: gc(n),
		label: gc(r)
	} : {
		id: gc(r),
		label: gc(n)
	};
}
var vc = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), yc = 2e6;
function bc(e) {
	if (!e.some((e) => e.trimStart().startsWith("!"))) return e;
	let t = /* @__PURE__ */ new Map(), n = [], r = [], i = (e) => e.trim().replace(/^(["'])(.*)\1$/, "$2"), a = null, o = (e, n) => {
		t.set(e, n), a = null;
	}, s = 0, c = (e) => {
		if (s += e.length, s > yc) throw new W("PlantUML: the text its definitions make is too large to draw");
		return e;
	}, l = (e) => {
		for (let n = 0; n < 4 && t.size; n++) {
			a ??= RegExp(`(?<![\\w$])(${[...t.keys()].sort((e, t) => t.length - e.length).map(vc).join("|")})(?![\\w])(\\([^)]*\\))?`, "g");
			let n = e;
			if (e = e.replace(a, (e, n, r) => {
				let a = t.get(n);
				if (!a.params) return c(a.body + (r ?? ""));
				if (!r) return e;
				let o = r.slice(1, -1).split(",").map((e) => i(e));
				return c(a.params.reduce((e, t, n) => e.replace(RegExp(`(?<![\\w$])${vc(t)}(?!\\w)`, "g"), () => o[n] ?? ""), a.body));
			}), e === n) break;
		}
		return e;
	}, u = (e) => {
		let t = l(e).trim(), n;
		if (n = /^(.*?)\s*(==|!=|<=|>=|<|>)\s*(.*)$/.exec(t)) {
			let [e, t] = [i(n[1]), i(n[3])], [r, a] = [Number(e), Number(t)], o = e !== "" && t !== "" && !Number.isNaN(r) && !Number.isNaN(a);
			switch (n[2]) {
				case "==": return e === t;
				case "!=": return e !== t;
				case "<": return o && r < a;
				case ">": return o && r > a;
				case "<=": return o && r <= a;
				default: return o && r >= a;
			}
		}
		let r = i(t).toLowerCase();
		return !!r && r !== "0" && r !== "false" && r !== "%false()";
	}, d = () => n.every((e) => e.on);
	for (let s of e) {
		let e = s.trim(), c;
		if (!e.startsWith("!")) d() && r.push(l(s));
		else if (c = /^!(ifdef|ifndef)\s+(\S+)/i.exec(e)) {
			let e = t.has(c[2]) === (c[1].toLowerCase() === "ifdef");
			n.push({
				on: e,
				taken: e
			});
		} else if (c = /^!if\s+(.*)$/i.exec(e)) {
			let e = u(c[1]);
			n.push({
				on: e,
				taken: e
			});
		} else if ((c = /^!elseif\s+(.*)$/i.exec(e)) && n.length) {
			let e = n[n.length - 1];
			e.on = !e.taken && u(c[1]), e.taken ||= e.on;
		} else if (/^!else\b/i.test(e) && n.length) {
			let e = n[n.length - 1];
			e.on = !e.taken, e.taken = !0;
		} else if (/^!endif\b/i.test(e)) n.pop();
		else if (d()) (c = /^!(\$[\w]+)\s*(\?)?=\s*(.*)$/.exec(e)) ? c[2] && t.has(c[1]) || o(c[1], { body: i(l(c[3])) }) : (c = /^!define\s+(\w+)\(([^)]*)\)\s*(.*)$/i.exec(e)) ? o(c[1], {
			params: c[2].split(",").map((e) => e.trim()).filter(Boolean),
			body: c[3]
		}) : (c = /^!define\s+(\w+)\s*(.*)$/i.exec(e)) ? o(c[1], { body: c[2] }) : (c = /^!undef\s+(\S+)/i.exec(e)) ? (t.delete(c[1]), a = null) : r.push(s);
		else continue;
	}
	return r;
}
var xc = /^<\/?(?:b|i|u|s|font|color|size|back|code|plain|strike|w|sub|sup)\b/i;
function K(e) {
	return co(so(e.trim().replace(/^"(.*)"$/s, "$1").replace(/\*\*(.+?)\*\*|\/\/(.+?)\/\/|""(.+?)""|__(.+?)__|~~(.+?)~~|--(.+?)--/g, (...e) => e.slice(1, 7).find((e) => e !== void 0) ?? ""), xc).replace(/<&[\w-]+>/g, "").replace(/\\t/g, "  "));
}
function Sc(e) {
	let t = [], n, r, i = null, a = null, o = !1;
	for (let s of e) {
		if (o) {
			let e = s.indexOf("'/");
			if (e < 0) continue;
			s = s.slice(e + 2), o = !1;
		}
		s = s.replace(/\/'.*?'\//g, "");
		let e = s.indexOf("/'");
		e >= 0 && (s = s.slice(0, e), o = !0);
		let c = s.trim();
		if (i) {
			i.test(c) && (i = null);
			continue;
		}
		if (a) {
			/^end\s*title$/i.test(c) ? (n = K(a.join("\n")), a = null) : a.push(c);
			continue;
		}
		if (!c || c.startsWith("'")) continue;
		let l;
		/^skinparam\b.*\{$/i.test(c) || /^(legend|header|footer)\b(?!.*:)/i.test(c) && !/^(header|footer)\s+\S/i.test(c) ? i = /^(\}|end\s*legend|endlegend|end\s*header|endheader|end\s*footer|endfooter)$/i : /^(skinparam|!|hide|show|scale|caption|header|footer|newpage|allowmixing|autoactivate|set\s+namespaceSeparator|page|mainframe|sprite|remove|restore|together|left\s+header|right\s+footer)\b/i.test(c) || ((l = /^title\s*:?\s*(.*)$/i.exec(c)) ? l[1] ? n = K(l[1]) : a = [] : /^left\s+to\s+right\s+direction$/i.test(c) ? r = "LR" : /^top\s+to\s+bottom\s+direction$/i.test(c) ? r = "TB" : t.push(c));
	}
	return {
		lines: t,
		title: n,
		dir: r
	};
}
function Cc(e) {
	let t = (t) => e.some((e) => t.test(e)), n = /^:[^:;]+:(?:\s+as\s|\s*[-.=<o*]{1,3}[->|]|\s*$)/;
	return t(/^(start|stop)$/) || t(/^:[\s\S]*[;|<>/\]}]$/) || e.some((e) => e.startsWith(":") && !n.test(e)) || t(/^(if\s*\(.*\)\s*then|while\s*\(|repeat\b|fork$|endif$)/) ? "activity" : t(/\[\*\]/) || t(/^state\s/) ? "state" : t(/^(participant|autonumber|activate|deactivate|alt|loop|return|ref\s+over)\b/) || t(/^(==.*==|\.\.\.|\|\|\d*\|\|)$/) ? "sequence" : t(/^(abstract|class|interface|enum|annotation|struct|protocol|object|map|json|usecase|component|node|cloud|package|namespace|folder|frame|rectangle|artifact|storage|card|file|agent|person|hexagon|together)\b/) ? "description" : t(/^(actor|database|entity|boundary|control|queue|collections)\b/) && !t(/^[(\[:]|<\|--|--\|>|\*--|\bo--|\.\.>/) ? "sequence" : t(/\([^)]*\)|\[[^\]*]+\]|<\|--|--\|>|\*--|o--|\.\.>/) ? "description" : t(/^(actor|database|entity|boundary|control|queue|collections)\b/) || t(/^\S+\s*<?-{1,2}>?>?\s*\S+\s*:/) ? "sequence" : "description";
}
var wc = e({
	participant: "participant",
	actor: "actor",
	boundary: "boundary",
	control: "control",
	entity: "entity",
	database: "database",
	collections: "collections",
	queue: "queue"
});
function Tc(e) {
	let t = new ms(), n = [], r = null, i = null, a = null, o = (e) => e.trim().replace(/^"(.*)"$/, "$1");
	for (let s of e) {
		if (r) {
			/^end\s*(note|ref|rnote|hnote)$/i.test(s) ? (i && i.who.length && t.push({
				t: "note",
				pos: i.pos,
				who: i.who,
				text: K(r.join("\n"))
			}), r = null) : r.push(s);
			continue;
		}
		let e;
		if (e = /^(?:create\s+)?(participant|actor|boundary|control|entity|database|collections|queue)\s+(.+)$/.exec(s)) {
			let n = e[2].replace(/\s+order\s+-?\d+/, "").trim(), r = /\s+(#\w+)\s*$/.exec(n);
			r && (n = n.slice(0, r.index).trim()), n = n.replace(/<<[^>]*>>/g, "").trim();
			let { id: i, label: a } = _c(n);
			t.participant(i, {
				kind: wc[e[1].toLowerCase()],
				label: K(a),
				fill: r ? eo(r[1].slice(1)) ?? eo(r[1]) : void 0
			});
			continue;
		}
		if (/^hide\s+footbox$/i.test(s)) {
			t.s.footer = !1;
			continue;
		}
		if (/^autonumber\b/i.test(s)) {
			t.s.autonumber = !/\bstop\b/i.test(s);
			continue;
		}
		if (e = /^(activate|deactivate|destroy)\s+(\S+)/i.exec(s)) {
			let n = o(e[2]);
			e[1].toLowerCase() === "destroy" ? t.push({
				t: "destroy",
				who: n
			}) : t.push({
				t: "act",
				who: n,
				on: e[1].toLowerCase() === "activate"
			});
			continue;
		}
		if (e = /^return\b\s*(.*)$/i.exec(s)) {
			let r = n.pop() ?? (a ? {
				from: a.from,
				to: a.to
			} : null);
			r && t.push({
				t: "msg",
				from: r.to,
				to: r.from,
				text: K(e[1]),
				dashed: !0,
				head: "filled",
				deactivate: !0
			});
			continue;
		}
		if ((e = /^[rh]?note\s+(left|right|over)(?:\s+of)?\s*([^:]*?)\s*(?:#\w+)?\s*(?::\s*(.*))?$/i.exec(s)) || (e = /^ref\s+over\s+()([^:]+?)\s*(?::\s*(.*))?$/i.exec(s))) {
			let n = (e[1] || "over").toLowerCase(), s = e[2] ? e[2].split(",").map(o).filter(Boolean) : [];
			!s.length && a && (s = [n === "left" ? a.from : a.to]), !s.length && t.s.participants.length && (s = [t.s.participants[0].id]), e[3] === void 0 ? (r = [], i = {
				pos: n,
				who: s
			}) : s.length && t.push({
				t: "note",
				pos: n,
				who: s,
				text: K(e[3])
			});
			continue;
		}
		if (e = /^note\s+across\s*:\s*(.*)$/i.exec(s)) {
			let n = t.s.participants;
			n.length && t.push({
				t: "note",
				pos: "over",
				who: [n[0].id, n[n.length - 1].id],
				text: K(e[1])
			});
			continue;
		}
		if (e = /^(alt|opt|loop|par|break|critical|group)\b\s*(.*)$/i.exec(s)) {
			let n = e[1].toLowerCase();
			t.push({
				t: "block",
				kind: n === "group" ? K(e[2]) || "group" : n,
				label: n === "group" ? "" : K(e[2])
			});
			continue;
		}
		if (e = /^else\b\s*(.*)$/i.exec(s)) {
			t.push({
				t: "else",
				label: K(e[1])
			});
			continue;
		}
		if (/^end$/i.test(s)) {
			t.push({ t: "end" });
			continue;
		}
		if (/^(box\b|end\s*box)/i.test(s)) continue;
		if (e = /^==\s*(.*?)\s*==$/.exec(s)) {
			t.push({
				t: "divider",
				text: K(e[1])
			});
			continue;
		}
		if (e = /^\.\.\.\s*(.*?)\s*(?:\.\.\.)?$/.exec(s)) {
			t.push({
				t: "delay",
				text: K(e[1])
			});
			continue;
		}
		if ((e = /^\|\|(\d*)\|\|$/.exec(s)) || s === "|||") {
			t.push({
				t: "space",
				h: e?.[1] ? Math.min(400, Number(e[1])) : 20
			});
			continue;
		}
		let c = Dc(s);
		if (c) {
			let { from: e, to: r, dashed: i, head: o, both: s, act: l, text: u } = c;
			t.push({
				t: "msg",
				from: e,
				to: r,
				text: u,
				dashed: i,
				head: o,
				both: s,
				activate: l === "++",
				deactivate: l === "--"
			}), a = {
				from: e,
				to: r
			}, l === "++" && n.push({
				from: e,
				to: r
			}), l === "--" && n.length && n.pop(), l === "**" && t.participant(r), l === "!!" && t.push({
				t: "destroy",
				who: r
			});
		}
	}
	return t.s;
}
var Ec = /^(\[|\]|[\w.$À-￿]+|"[^"]+")?\s*(<<?|[\\/]{1,2})?(-{1,2}|\.{1,2})(?:\[[^\]]*\])?(-?)(>>?|[\\/]{1,2})?(?:\s*([ox]))?(?:\s*(\[|\]|[\w.$À-￿]+|"[^"]+"))?(?:\s*(\+\+|--|\*\*|!!))?(?:\s*:\s*(.*))?\s*$/u;
function Dc(e) {
	let t = Ec.exec(e.replace(/^(\S+)\s*([ox])(?=<|-)/, "$1 "));
	if (!t) return null;
	let [, n, r, i, , a, , o, s, c] = t;
	if (!r && !a || !n || !o) return null;
	let l = (e) => e.replace(/^"(.*)"$/, "$1"), u = l(n), d = l(o);
	if (u === "[" || u === "]" || d === "[" || d === "]") return null;
	let f = i === "--" || i.startsWith("."), p = (e) => e ? e === ">>" || e === "<<" ? "open" : e.length && /[\\/]/.test(e) ? "half" : "filled" : "none", m, h = !1;
	return r && a ? (m = p(a), h = !0) : r ? ([u, d] = [d, u], m = p(r)) : m = p(a), /x\s*$/.test(e.split(":")[0].replace(o, "").trim()) && !r && (m = "cross"), {
		from: u,
		to: d,
		dashed: f,
		head: m,
		both: h,
		act: s,
		text: K(c ?? "")
	};
}
var Oc = e({
	actor: "actor",
	person: "actor",
	usecase: "ellipse",
	component: "component",
	node: "box3d",
	database: "cylinder",
	cloud: "cloud",
	folder: "folder",
	frame: "folder",
	package: "folder",
	artifact: "note",
	file: "note",
	storage: "stadium",
	queue: "stadium",
	stack: "rect",
	card: "rect",
	rectangle: "rect",
	agent: "rect",
	label: "none",
	boundary: "circle",
	control: "circle",
	entity: "rect",
	collections: "rect",
	hexagon: "hexagon",
	interface: "rect",
	circle: "circle",
	port: "point",
	portin: "point",
	portout: "point",
	action: "rect",
	process: "round",
	usecase_: "ellipse",
	object: "rect",
	map: "rect",
	json: "rect",
	diamond: "diamond",
	state: "round"
}), kc = /* @__PURE__ */ new Set([
	"class",
	"abstract",
	"abstract class",
	"interface",
	"enum",
	"annotation",
	"struct",
	"protocol",
	"entity",
	"exception",
	"metaclass",
	"stereotype",
	"object",
	"map",
	"json"
]), Ac = e({
	">": "arrow",
	"<": "arrow",
	"|>": "triangle",
	"<|": "triangle",
	"^": "triangle",
	"*": "diamond",
	o: "odiamond",
	"#": "odiamond",
	x: "cross",
	"+": "ocircle",
	"{": "many",
	"}": "many",
	">>": "open",
	"<<": "open",
	"|o": "zero-one",
	"o|": "zero-one",
	"||": "one",
	"}o": "zero-many",
	"o{": "zero-many",
	"}|": "one-many",
	"|{": "one-many"
}), jc = String.raw`[\w$À-￿](?:[\w.$À-￿-]*[\w$À-￿])?`, Mc = String.raw`\[\*\]|\[[^\]]+\]|\([^)]*\)|:[^:]+:|"[^"]+"|\(\)\s*"[^"]+"|\(\)\s*\w(?:[\w.]*\w)?|${jc}`, Nc = new RegExp(String.raw`^(${Mc})(?:\s*"([^"]*)")?\s*((?:<\||<<|\}o|\}\||\|o|\|\||[<*o#x+^}])?)([-.=~]+)(?:\[([^\]]*)\])?((?:up|down|left|right|u|d|l|r|le|ri|do)?)([-.=~]*)(?:\[([^\]]*)\])?((?:\|>|>>|o\{|\|\{|o\||\|\||[>*#+^{]|[ox](?=\s|\[|\(|"|:|$))?)(?:\s*"([^"]*)")?\s*(${Mc})\s*(?::\s*(.*))?$`, "u");
function Pc(e, t) {
	let n = new fo(t ?? "TB", "rect"), r = /* @__PURE__ */ new Map(), i = [], a = [], o = null, s = null, c, l = "", u = 0, d = 0, f = () => i[i.length - 1], p = (e) => {
		let t = e.trim(), r;
		return t === "(*)" ? "start" : (r = /^\[(.+)\]$/.exec(t)) ? m(r[1], "component") : (r = /^\((.*)\)$/.exec(t)) ? m(r[1], "ellipse") : (r = /^:(.+):$/.exec(t)) ? m(r[1], "actor") : (r = /^\(\)\s*"?([^"]+)"?$/.exec(t)) ? m(r[1], "circle") : (t = t.replace(/^"(.*)"$/, "$1"), !n.has(t) && !n.isCluster(t) && n.node(t, { label: K(t) }, f()), t);
	}, m = (e, t) => {
		let r = e.trim();
		return !n.has(r) && !n.isCluster(r) && n.node(r, {
			label: K(r),
			shape: t
		}, f()), r;
	};
	for (let t of e) {
		if (s) {
			/^end\s*note$/i.test(t) ? (n.node(l, {
				label: K(s.join("\n")),
				shape: "note",
				style: {
					fill: "#fff6c8",
					stroke: "#c9a227"
				}
			}, f()), c && n.edge({
				from: c,
				to: l,
				line: "dashed",
				head: "none"
			}), s = null) : s.push(t);
			continue;
		}
		if (o) {
			if (t === "}") {
				o = null;
				continue;
			}
			/^(--|==|\.\.|__)(.*?)(--|==|\.\.|__)?$/.test(t) ? o.c.sections.push([]) : o.c.sections[o.c.sections.length - 1].push(K(t.replace(/\{(static|abstract|classifier|field|method)\}\s*/g, "")));
			continue;
		}
		let e;
		if (t === "}" || /^end\s*(package|namespace|rectangle|node|folder|frame|together)$/i.test(t)) i.pop(), a.pop();
		else if (e = /^note\s+(left|right|top|bottom)(?:\s+of)?\s+(\S+?)(?:\s*#\w+)?(?:\s*:\s*(.*))?\s*$/i.exec(t)) {
			let t = p(e[2]), r = `__note${u++}`;
			e[3] === void 0 ? (s = [], c = t, l = r) : (n.node(r, {
				label: K(e[3]),
				shape: "note",
				style: {
					fill: "#fff6c8",
					stroke: "#c9a227"
				}
			}, f()), n.edge({
				from: t,
				to: r,
				line: "dashed",
				head: "none"
			}));
		} else if (e = /^note\s+"([^"]*)"\s+as\s+(\S+)$/i.exec(t)) n.node(e[2], {
			label: K(e[1]),
			shape: "note",
			style: {
				fill: "#fff6c8",
				stroke: "#c9a227"
			}
		}, f());
		else if (e = /^note\s+as\s+(\S+)$/i.exec(t)) s = [], c = void 0, l = e[1];
		else if (e = /^(package|namespace|rectangle|node|folder|frame|cloud|database|component|card|storage|artifact|file|stack|queue|agent|hexagon|together)(?:\s*(?:"([^"]*)"|([^\s{<#]+)))?(?:\s*as\s+(\S+))?(?:\s*(<<[^>]*>>))?(?:\s*(#\S+))?\s*\{$/.exec(t)) {
			let t = e[1].toLowerCase(), r = e[2] ?? e[3] ?? "", o = e[4] ?? (e[3] || e[2] || `__group${d++}`), s = n.cluster(o, t === "together" ? "" : K(r), f()), c = e[6] ? eo(e[6].slice(1)) ?? eo(e[6]) : void 0;
			c && (s.style = { fill: c }), t === "together" && (s.style = {
				fill: "none",
				stroke: "none"
			}), i.push(o), a.push(t);
		} else if ((e = /^(abstract\s+class|abstract|class|interface|enum|annotation|struct|protocol|entity|exception|metaclass|stereotype|object|map|json)\s+("[^"]+"|[^\s{<#"]+)(?:\s+as\s+("[^"]+"|[^\s{<#]+))?(?:\s*<([^>]+)>)?(?:\s*(<<.+?>>))?(?:\s*(#\S+))?(?:\s*(\{))?(?:\s*(\}))?\s*$/.exec(t)) && kc.has(e[1].toLowerCase().replace(/\s+/, " "))) {
			let t = e[1].toLowerCase().replace(/\s+/, " "), { id: i, label: a } = _c(e[3] ? `${e[2]} as ${e[3]}` : e[2]), s = e[4] ? `<${e[4]}>` : "";
			n.node(i, {
				label: K(a) + s,
				shape: "rect"
			}, f());
			let c = r.get(i) ?? {
				kind: t,
				sections: [[], []]
			};
			c.kind = t, e[5] && (c.stereo = e[5].replace(/^<<|>>$/g, "").trim());
			let l = e[6] ? eo(e[6].slice(1)) ?? eo(e[6]) : void 0;
			l && (n.node(i).style = { fill: l }), r.set(i, c), e[7] && !e[8] && (c.sections = [[]], o = {
				id: i,
				c
			});
		} else if (e = /^(actor\/?|usecase\/?|component|node|database|cloud|folder|frame|package|artifact|file|storage|queue|stack|card|rectangle|agent|label|boundary|control|entity|collections|hexagon|interface|circle|person|port|portin|portout|action|process|diamond)\s+(.+)$/.exec(t)) {
			let t = e[1].toLowerCase().replace("/", ""), r = e[2].trim(), i = /\s+(#[\w]+)\s*$/.exec(r);
			i && (r = r.slice(0, i.index).trim());
			let a = /\s*<<(.+?)>>\s*$/.exec(r);
			a && (r = r.slice(0, a.index).trim());
			let { id: o, label: s } = _c(r), c = t === "usecase" ? "ellipse" : t === "actor" ? "actor" : Oc[t] ?? "rect", l = n.node(o, {
				label: K(s) + (a ? `\n«${a[1]}»` : ""),
				shape: c
			}, f()), u = i ? eo(i[1].slice(1)) ?? eo(i[1]) : void 0;
			u && (l.style = {
				...l.style,
				fill: u
			});
		} else if (e = /^(\[[^\]]+\]|\([^)]+\)|:[^:]+:)(?:\s+as\s+(\S+))?$/.exec(t)) {
			let t = p(e[1]);
			if (e[2]) {
				let r = n.get(t);
				n.node(gc(e[2]), {
					label: r.label,
					shape: r.shape
				}, f()), n.g.nodes.splice(n.g.nodes.indexOf(r), 1);
			}
		} else if (e = Nc.exec(t)) {
			let [, t, r, i, a, , o, s, , c, l, u, d] = e, f = p(t), m = p(u), h = a + s, g = i ? Ac[i] ?? "none" : "none", _ = c ? Ac[c] ?? "none" : "none", v = r, y = l;
			/^(up|u|left|l|le)$/i.test(o) && ([f, m] = [m, f], [g, _] = [_, g], [v, y] = [y, v]);
			let b = {
				from: f,
				to: m,
				head: _,
				tail: g,
				line: h.includes(".") ? "dashed" : h.includes("=") ? "thick" : h.includes("~") ? "dotted" : "solid"
			};
			d && (b.label = K(d.replace(/\s*[<>]\s*$|^\s*[<>]\s*/g, ""))), v && (b.tailLabel = v), y && (b.headLabel = y), n.edge(b);
		} else if ((e = /^([\w.$]+)\s*:\s*(.+)$/.exec(t)) && (r.has(e[1]) || n.has(e[1]))) {
			let t = r.get(e[1]) ?? {
				kind: "class",
				sections: [[], []]
			};
			r.set(e[1], t);
			let n = K(e[2]);
			n.includes("(") && t.sections.length > 1 ? t.sections[1].push(n) : t.sections[0].push(n);
		}
	}
	let h = n.get("start");
	if (h && h.label === "start" && n.g.edges.some((e) => e.from === "start" || e.to === "start")) {
		h.shape = "start", h.label = "";
		let e = n.g.edges.filter((e) => e.to === "start");
		if (e.length) {
			n.node("__end", {
				shape: "end",
				label: ""
			});
			for (let t of e) t.to = "__end";
		}
	}
	for (let e of n.g.nodes) {
		let t = r.get(e.id);
		if (!t) continue;
		let n = [], i = t.stereo ?? (t.kind === "interface" ? "interface" : t.kind === "enum" ? "enumeration" : t.kind === "annotation" ? "annotation" : t.kind === "abstract" || t.kind === "abstract class" ? "abstract" : void 0);
		i && n.push([`«${i}»`]), n.push([e.label]);
		let a = [{
			rows: n,
			bold: !0,
			center: !0,
			italic: t.kind.startsWith("abstract")
		}];
		for (let e of t.sections) a.push({ rows: e.map((e) => [e]) });
		e.sections = a;
	}
	return n.g;
}
function Fc(e, t) {
	let n = new fo(t ?? "TB", "round"), r = [], i = /* @__PURE__ */ new Map(), a = 0, o = null, s, c = () => r[r.length - 1], l = (e, t) => {
		let r = e.trim().replace(/^"(.*)"$/, "$1");
		if (r === "[*]") {
			let e = `${c() ?? ""}__${t ? "end" : "start"}`;
			return n.node(e, {
				label: "",
				shape: t ? "end" : "start"
			}, c()), e;
		}
		return !n.isCluster(r) && !n.has(r) && n.node(r, { label: r }, c()), r;
	};
	for (let t of e) {
		if (o) {
			if (/^end\s*note$/i.test(t)) {
				let e = `__note${a++}`;
				n.node(e, {
					label: K(o.join("\n")),
					shape: "note",
					style: {
						fill: "#fff6c8",
						stroke: "#c9a227"
					}
				}, c()), s && n.edge({
					from: s,
					to: e,
					line: "dashed",
					head: "none"
				}), o = null;
			} else o.push(t);
			continue;
		}
		if (t === "--" || t === "||") continue;
		let e;
		if (e = /^state\s+("[^"]+"|[^\s{<#"]+)(?:\s+as\s+("[^"]+"|[^\s{<#]+))?(?:\s*(<<(\w+)>>))?(?:\s*(#\S+))?(?:\s*(\{))?\s*$/i.exec(t)) {
			let { id: t, label: i } = _c(e[2] ? `${e[1]} as ${e[2]}` : e[1]), a = e[4]?.toLowerCase();
			if (e[6]) {
				n.cluster(t, K(i), c()), r.push(t);
				continue;
			}
			let o = a === "fork" || a === "join" ? "bar" : a === "choice" ? "diamond" : a === "start" || a === "entrypoint" ? "start" : a === "end" || a === "exitpoint" ? "end" : void 0;
			n.node(t, {
				label: o ? "" : K(i),
				shape: o
			}, c());
			let s = e[5] ? eo(e[5].slice(1)) ?? eo(e[5]) : void 0;
			s && (n.node(t).style = { fill: s });
		} else if (t === "}") r.pop();
		else if (e = /^note\s+(left|right|top|bottom)\s+of\s+(\S+)\s*(?::\s*(.*))?$/i.exec(t)) {
			if (e[3] !== void 0) {
				let t = `__note${a++}`;
				n.node(t, {
					label: K(e[3]),
					shape: "note",
					style: {
						fill: "#fff6c8",
						stroke: "#c9a227"
					}
				}, c()), n.edge({
					from: l(e[2], !1),
					to: t,
					line: "dashed",
					head: "none"
				});
			} else o = [], s = l(e[2], !1);
		} else if (e = /^(\[\*\]|"[^"]+"|[\w$À-￿](?:[\w.$À-￿]*[\w$À-￿])?)\s*(-+|\.+)(?:\[[^\]]*\])?((?:up|down|left|right|u|d|l|r)?)(-*|\.*)(?:\[[^\]]*\])?>\s*(\[\*\]|"[^"]+"|[\w.$À-￿]+)\s*(?::\s*(.*))?$/u.exec(t)) {
			let t = l(e[1], !1), r = l(e[5], !0), i = !1;
			/^(up|u|left|l)$/i.test(e[3]) && ([t, r] = [r, t], i = !0), n.edge({
				from: t,
				to: r,
				head: i ? "none" : "arrow",
				tail: i ? "arrow" : "none",
				line: e[2].includes(".") ? "dashed" : "solid",
				label: e[6] ? K(e[6]) : void 0
			});
		} else (e = /^([\w.$À-￿]+)\s*:\s*(.+)$/u.exec(t)) && (l(e[1], !1), i.set(e[1], [...i.get(e[1]) ?? [], K(e[2])]));
	}
	for (let e of n.g.nodes) {
		let t = i.get(e.id);
		t && e.shape === "round" && (e.sections = [{
			rows: [[e.label]],
			bold: !0,
			center: !0
		}, { rows: t.map((e) => [e]) }]);
	}
	return n.g;
}
function Ic(e) {
	let t = new fo("TB", "round"), n = [];
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (/^:/.test(r) && !/[;|<>/\]}]$/.test(r)) {
			for (let n = !1; !n && t + 1 < e.length; n = /[;|<>/\]}]$/.test(e[t])) if (r += "\n" + e[++t], r.length > fc) throw pc(r);
		}
		n.push(r);
	}
	let r = 0, i = 0, a = [], o, s, c = () => a[a.length - 1] ?? o, l = (e, n = "") => {
		let r = `a${i++}`;
		return t.node(r, {
			shape: e,
			label: n
		}, c()), s = r, r;
	}, u, d = (e, n) => {
		for (let r of e) t.edge({
			from: r.from,
			to: n,
			head: "arrow",
			label: r.label
		});
	}, f = (e) => K(e.replace(/^\((.*)\)$/, "$1")), p = (e, m) => {
		let h = e, g = (e) => {
			u !== void 0 && (h = h.map((e) => ({
				...e,
				label: e.label ?? u
			}))), u = void 0, d(h, e);
		};
		for (; r < n.length;) {
			let e = n[r];
			if (m.test(e)) return h;
			r++;
			let _;
			if (/^start$/i.test(e)) {
				let e = l("start");
				g(e), h = [{ from: e }];
			} else if (/^(stop|end)$/i.test(e)) g(l("end")), h = [];
			else if (/^(kill|detach|break)$/i.test(e)) h = [];
			else if (_ = /^:([\s\S]*?)[;|<>/\]}]$/.exec(e)) {
				let e = l("round", K(_[1]));
				g(e), h = [{ from: e }];
			} else if (_ = /^->\s*(.*?);?$/.exec(e)) u = K(_[1]) || void 0;
			else if ((_ = /^if\s*(\(.*?\))\s*(?:then\s*(?:\((.*)\))?)?\s*$/i.exec(e)) || (_ = /^if\s*(\(.*\))\s*(?:is\s*\((.*)\))?\s*then\s*$/i.exec(e))) {
				let e = l("diamond", f(_[1]));
				g(e);
				let i = p([{
					from: e,
					label: _[2] ? K(_[2]) : void 0
				}], /^(elseif|else\s*if|else|endif|end\s*if)\b/i), a = !0;
				for (; r < n.length;) {
					let o = n[r++], s;
					if (s = /^(?:elseif|else\s*if)\s*(\(.*?\))\s*(?:then\s*(?:\((.*)\))?)?$/i.exec(o)) {
						let n = l("diamond", f(s[1]));
						t.edge({
							from: e,
							to: n,
							head: "arrow"
						}), e = n, i = i.concat(p([{
							from: n,
							label: s[2] ? K(s[2]) : void 0
						}], /^(elseif|else\s*if|else|endif|end\s*if)\b/i));
					} else if (s = /^else\s*(?:\((.*)\))?$/i.exec(o)) i = i.concat(p([{
						from: e,
						label: s[1] ? K(s[1]) : void 0
					}], /^(endif|end\s*if)\b/i)), a = !1;
					else break;
				}
				a && i.push({ from: e }), h = i;
			} else if (_ = /^switch\s*(\(.*\))$/i.exec(e)) {
				let e = l("diamond", f(_[1]));
				g(e);
				let t = [];
				for (; r < n.length;) {
					let i = n[r++], a = /^case\s*(\(.*\))$/i.exec(i);
					if (!a) break;
					t = t.concat(p([{
						from: e,
						label: f(a[1])
					}], /^(case\s*\(|endswitch)/i));
				}
				h = t;
			} else if (_ = /^while\s*(\(.*?\))\s*(?:is\s*\((.*)\))?$/i.exec(e)) {
				let e = l("diamond", f(_[1]));
				g(e);
				let t = p([{
					from: e,
					label: _[2] ? K(_[2]) : void 0
				}], /^(endwhile|end\s*while)\b/i);
				d(t, e);
				let i = /^(?:endwhile|end\s*while)\s*(?:\((.*)\))?$/i.exec(n[r++] ?? "");
				h = [{
					from: e,
					label: i?.[1] ? K(i[1]) : void 0
				}];
			} else if ((_ = /^repeat\s*(?::([\s\S]*?)[;|<>/\]}])?$/i.exec(e)) && !/^repeat\s*while/i.test(e)) {
				let e = _[1] === void 0 ? l("diamond", "") : l("round", K(_[1]));
				g(e);
				let i = p([{ from: e }], /^(repeat\s*while|backward)/i), a, o;
				(o = /^backward\s*:([\s\S]*?)[;|<>/\]}]$/i.exec(n[r] ?? "")) && (a = l("round", K(o[1])), r++);
				let s = /^repeat\s*while(?:\s*(\(.*?\)))?(?:\s*is\s*\((.*?)\))?(?:\s*not\s*\((.*?)\))?\s*$/i.exec(n[r++] ?? ""), c = l("diamond", s?.[1] ? f(s[1]) : "");
				d(i, c), a ? (t.edge({
					from: c,
					to: a,
					head: "arrow",
					label: s?.[2] ? K(s[2]) : void 0
				}), t.edge({
					from: a,
					to: e,
					head: "arrow"
				})) : t.edge({
					from: c,
					to: e,
					head: "arrow",
					label: s?.[2] ? K(s[2]) : void 0
				}), h = [{
					from: c,
					label: s?.[3] ? K(s[3]) : void 0
				}];
			} else if (/^(fork|split)$/i.test(e)) {
				let t = /^fork$/i.test(e), i, a = h;
				t ? (i = l("bar"), g(i), a = [{ from: i }]) : u !== void 0 && (u = void 0);
				let o = [];
				for (;;) {
					o = o.concat(p(a, /^(fork\s+again|split\s+again|end\s*fork|end\s*merge|end\s*split)\b/i));
					let e = n[r++] ?? "";
					if (!/again/i.test(e)) break;
				}
				if (t) {
					let e = l("bar");
					d(o, e), h = [{ from: e }];
				} else h = o;
			} else if (_ = /^(?:partition|group|package|rectangle|card)\s+(?:"([^"]*)"|(\S[^{]*?))(?:\s*#\S+)?\s*\{?$/i.exec(e)) {
				let e = (_[1] ?? _[2]).trim(), n = `__p${i++}`;
				t.cluster(n, K(e), c()), a.push(n);
			} else if (e === "}" || /^end\s*group$/i.test(e)) a.pop();
			else if (_ = /^(floating\s+)?[rh]?note\s+(?:left|right|top|bottom)\b(?:\s*#\w+)?(?:\s*:\s*(.*))?\s*$/i.exec(e)) {
				let e = _[2];
				if (e === void 0) {
					let t = [];
					for (; r < n.length && !/^end\s*note$/i.test(n[r]);) t.push(n[r++]);
					r++, e = t.join("\n");
				}
				let a = `a${i++}`;
				t.node(a, {
					shape: "note",
					label: K(e),
					style: {
						fill: "#fff6c8",
						stroke: "#c9a227"
					}
				}, c()), !_[1] && s && t.edge({
					from: s,
					to: a,
					line: "dashed",
					head: "none"
				});
			} else (_ = /^\|(?:#\w+\|)?([^|]+)\|$/.exec(e)) && (o = `__lane:${_[1].trim()}`, t.cluster(o, K(_[1])));
		}
		return h;
	};
	return p([], /^\u0000$/), t.g;
}
function Lc(e, t) {
	let n = [], r;
	for (let i = 0; i < e.length; i++) {
		let a = e[i], o = /^([*+\-#]+)(_)?\s*(?:\[#[\w]+\])?\s*(.*)$/.exec(a);
		if (!o) continue;
		let s = o[3];
		if (s.startsWith(":")) {
			s = s.slice(1);
			for (let t = /;\s*$/.test(s); !t && i + 1 < e.length; t = /;\s*$/.test(e[i])) if (s += "\n" + e[++i], s.length > fc) throw pc(s);
			s = s.replace(/;\s*$/, "");
		}
		let c = o[1].length, l = o[1][0] === "-" ? "left" : "right", u = {
			label: K(s),
			shape: o[2] ? "none" : void 0,
			side: t ? void 0 : l,
			children: []
		};
		if (!r) r = u, n.push({
			depth: c,
			n: u
		});
		else {
			for (; n.length > 1 && n[n.length - 1].depth >= c;) n.pop();
			n[n.length - 1].n.children.push(u), n.push({
				depth: c,
				n: u
			});
		}
	}
	if (!r) throw new W("The mind map is empty");
	let i = (e, t) => e.children.forEach((e) => (t || (e.side = void 0), i(e, !1)));
	return i(r, !0), r;
}
// src/core/diagram/index.ts
var Rc = e({
	mmd: "mermaid",
	mermaid: "mermaid",
	puml: "plantuml",
	plantuml: "plantuml",
	pu: "plantuml",
	iuml: "plantuml",
	wsd: "plantuml",
	dot: "graphviz",
	gv: "graphviz"
}), zc = e({
	mermaid: "mermaid",
	mmd: "mermaid",
	plantuml: "plantuml",
	puml: "plantuml",
	uml: "plantuml",
	dot: "graphviz",
	graphviz: "graphviz",
	gv: "graphviz"
}), Bc = {
	mermaid: "Mermaid",
	plantuml: "PlantUML",
	graphviz: "Graphviz"
}, Vc = /^(?:(?:graph|flowchart)(?:\s+(?:TB|TD|BT|RL|LR))?\s*(?:;.*)?|(?:sequenceDiagram|classDiagram(?:-v2)?|stateDiagram(?:-v2)?|erDiagram|gantt|mindmap|journey|gitGraph|timeline|quadrantChart|requirementDiagram|C4Context|C4Container|C4Component|C4Dynamic|C4Deployment|sankey-beta|xychart-beta|block-beta|packet-beta|kanban|architecture-beta)\s*|pie(?:\s+showData)?(?:\s+title\s+.*)?\s*)$/, Hc = /^(strict\s+)?(di)?graph(\s+("[^"]*"|[\w.]+))?\s*\{/i;
function Uc(e) {
	if (/^\s*@start(uml|mindmap|wbs|dot|salt|gantt|json|yaml)\b/m.test(e.slice(0, 2e3))) return "plantuml";
	let t = ao(e.replace(/^\ufeff/, "").replace(/^\s*---\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n/, ""), "%%{", "}%%", () => "").split(/\r?\n/).map((e) => e.trim()), n = ao(e, "/*", "*/", () => "").split(/\r?\n/).map((e) => e.trim()).find((e) => e && !e.startsWith("//") && !e.startsWith("#"));
	if (n && (Hc.test(n) || /^(strict\s+)?(di)?graph(\s+("[^"]*"|[\w.]+))?\s*$/i.test(n) && /^[^\S\r\n\u2028\u2029]*\{/m.test(e) && !Vc.test(n))) return "graphviz";
	let r = t.find((e) => e && !e.startsWith("%%"));
	return r && Vc.test(r) ? "mermaid" : null;
}
var Wc = 2e6;
function Gc(e, t) {
	if (t.length > Wc) throw new W("The diagram is too large to draw");
	try {
		switch (e) {
			case "mermaid": return [Ns(t)];
			case "plantuml": return uc(t);
			case "graphviz": return Qo(t);
		}
	} catch (e) {
		throw e instanceof W ? e : new W(e?.message || String(e));
	}
}
// src/core/encoding.ts
var Kc = /[\u0300\u0301\u0303\u0309\u0323]/g, qc = /[aeiouyAEIOUY\u00e2\u00ea\u00f4\u00c2\u00ca\u00d4\u0103\u0102\u01a1\u01a0\u01b0\u01af][\u0300\u0301\u0303\u0309\u0323]/g;
function Jc(e) {
	let t = e.length > 1 << 22 ? e.subarray(0, 1 << 22) : e, n;
	try {
		n = new TextDecoder("windows-1258").decode(t);
	} catch {
		return !1;
	}
	let r = n.match(qc)?.length ?? 0;
	return !(!r || (n.match(Kc)?.length ?? 0) - r > r);
}
function Yc(e) {
	try {
		return new TextDecoder(e.trim()).encoding;
	} catch {
		return null;
	}
}
var Xc = (e) => e === "windows-1258", Zc = 3e5, Qc = 1e4, $c = 32, el = "", tl = "", nl = "";
function q(e, t, n) {
	if (!n) return;
	let r = e[e.length - 1];
	r && r[0] === t ? r[1] += n : e.push([t, n]);
}
var J = (e, t) => e.charCodeAt(t), Y = (e) => e >= 48 && e <= 57, rl = (e) => Y(e) || e >= 97 && e <= 102 || e >= 65 && e <= 70, X = (e) => e >= 97 && e <= 122 || e >= 65 && e <= 90 || e === 95 || e > 127 && e !== 160, il = (e) => X(e) || Y(e), Z = (e) => e === 32 || e === 9 || e === 11 || e === 12 || e === 160, al = (e) => e >= 65 && e <= 90, Q = (e) => new Set(e.split(" "));
function ol(e, t, n = !1) {
	let r = t;
	for (; r < e.length && (il(J(e, r)) || n && J(e, r) === 36);) r++;
	return r;
}
function $(e, t) {
	let n = t;
	for (; n < e.length && Z(J(e, n));) n++;
	return n;
}
function sl(e, t) {
	let n = e.length, r = t;
	if (J(e, r) === 48 && "xXbBoO".includes(e[r + 1] || " ") && rl(J(e, r + 2))) for (r += 2; r < n && (rl(J(e, r)) || e[r] === "_");) r++;
	else {
		for (; r < n && (Y(J(e, r)) || e[r] === "_");) r++;
		if (e[r] === "." && Y(J(e, r + 1))) for (r++; r < n && (Y(J(e, r)) || e[r] === "_");) r++;
		if ((e[r] === "e" || e[r] === "E") && (Y(J(e, r + 1)) || (e[r + 1] === "+" || e[r + 1] === "-") && Y(J(e, r + 2)))) for (r += 2; r < n && Y(J(e, r));) r++;
	}
	for (; r < n && il(J(e, r));) r++;
	return r;
}
function cl(e, t, n, r = !0, i = !1) {
	for (let a = t; a < e.length; a++) {
		let t = e[a];
		if (r && t === "\\") a++;
		else if (t === n) {
			if (i && e[a + 1] === n) a++;
			else return a + 1;
		}
	}
	return -1;
}
function ll(e, t) {
	return e[$(e, t)] === "(";
}
function ul(e) {
	if (e.length < 2) return !1;
	let t = !1;
	for (let n = 0; n < e.length; n++) {
		let r = J(e, n);
		if (r >= 97 && r <= 122) return !1;
		al(r) && (t = !0);
	}
	return t;
}
function dl(e) {
	return (t, n, r) => {
		let i = n ? n.split(el) : [], a = t.length, o = (e) => i.length < $c && i.push(e) > 0, s = (e) => i[i.length - 1] = e, c = 0, l = !1, u = !!e.regex, d = "", f = !1, p = !0;
		if (e.pre && !i.length) {
			let e = /^([ \t]*)(#[ \t]*[A-Za-z]+)/.exec(t);
			if (e) {
				q(r, "", e[1]), q(r, "m", e[2]), c = e[0].length;
				let n = /^([ \t]*)(<[^<>]*>)/.exec(t.slice(c, c + 300));
				n && /include|import/.test(e[2]) && (q(r, "", n[1]), q(r, "s", n[2]), c += n[0].length);
			}
		}
		for (; c < a;) {
			let n = i.length ? i[i.length - 1] : "", m = n[0], h = t[c], g = J(t, c);
			if (m === "C") {
				if (!e.nested) {
					let e = t.indexOf("*/", c);
					if (e < 0) {
						q(r, "c", t.slice(c));
						break;
					}
					q(r, "c", t.slice(c, e + 2)), i.pop(), c = e + 2;
					continue;
				}
				let o = Number(n.slice(1)) || 1, l = c;
				for (; l < a; l++) if (t[l] === "/" && t[l + 1] === "*") o = Math.min(o + 1, 999), l++;
				else if (t[l] === "*" && t[l + 1] === "/" && (o--, l++, !o)) break;
				if (!o) {
					q(r, "c", t.slice(c, l + 1)), i.pop(), c = l + 1;
					continue;
				}
				q(r, "c", t.slice(c)), s("C" + o);
				break;
			}
			if (m === "S") {
				let a = n[1], o = cl(t, c, a, !e.doubled, !!e.doubled), s = e.names?.includes(a) ? "a" : "s";
				if (o < 0) {
					q(r, s, t.slice(c));
					break;
				}
				q(r, s, t.slice(c, o)), i.pop(), c = o, l = !0;
				continue;
			}
			if (m === "T") {
				let e = n[1].repeat(3), o = c;
				for (; o < a && !t.startsWith(e, o);) o += t[o] === "\\" ? 2 : 1;
				if (o >= a) {
					q(r, "s", t.slice(c));
					break;
				}
				q(r, "s", t.slice(c, o + 3)), i.pop(), c = o + 3, l = !0;
				continue;
			}
			if (m === "B" || m === "R" || m === "Q") {
				let e = m === "B" ? "`" : m === "R" ? "\"" + "#".repeat(Number(n.slice(1)) || 0) : ")" + n.slice(1) + "\"", a = t.indexOf(e, c);
				if (a < 0) {
					q(r, "s", t.slice(c));
					break;
				}
				q(r, "s", t.slice(c, a + e.length)), i.pop(), c = a + e.length, l = !0;
				continue;
			}
			if (m === "V") {
				let e = c;
				for (; e < a && (t[e] !== "\"" || t[e + 1] === "\"");) e += t[e] === "\"" ? 2 : 1;
				if (e >= a) {
					q(r, "s", t.slice(c));
					break;
				}
				q(r, "s", t.slice(c, e + 1)), i.pop(), c = e + 1, l = !0;
				continue;
			}
			if (m === "t") {
				let e = c;
				for (; e < a && t[e] !== "`" && (t[e] !== "$" || t[e + 1] !== "{");) e += t[e] === "\\" ? 2 : 1;
				if (e >= a) {
					q(r, "s", t.slice(c));
					break;
				}
				if (t[e] === "`") {
					q(r, "s", t.slice(c, e + 1)), i.pop(), c = e + 1, l = !0;
					continue;
				}
				q(r, "s", t.slice(c, e)), q(r, o("e0") ? "o" : "s", "${"), c = e + 2, l = !1;
				continue;
			}
			if (m === "x") {
				let e = c;
				for (; e < a && t[e] !== "<" && t[e] !== "{";) e++;
				if (q(r, "", t.slice(c, e)), c = e, c >= a) break;
				t[c] === "{" ? (q(r, "", "{"), o("j0"), c++, l = !1) : t[c + 1] === "/" ? (q(r, "t", "</"), o("g1") || i.pop(), c += 2) : (q(r, "t", "<"), o("g0"), c++);
				continue;
			}
			if (m === "g") {
				let e = n[1] === "1", u = n.length > 2;
				if (Z(g)) {
					let e = $(t, c);
					q(r, "", t.slice(c, e)), c = e;
					continue;
				}
				if (h === "/" && t[c + 1] === ">") {
					q(r, "t", "/>"), i.pop(), c += 2, l = !0;
					continue;
				}
				if (h === ">") {
					q(r, "t", ">"), i.pop(), c++, e ? i[i.length - 1] === "x" && i.pop() : t[$(t, c)] !== "(" && o("x"), l = !0;
					continue;
				}
				if (h === "{") {
					q(r, "", "{"), o("j0"), c++;
					continue;
				}
				if (h === "\"" || h === "'") {
					let e = cl(t, c + 1, h, !1);
					q(r, "s", t.slice(c, e < 0 ? a : e)), c = e < 0 ? a : e;
					continue;
				}
				if (X(g) || g === 36) {
					let e = c;
					for (; e < a && (il(J(t, e)) || "$-:.".includes(t[e]));) e++;
					q(r, u ? "a" : "t", t.slice(c, e)), u || s(n + "n"), c = e;
					continue;
				}
				if (h === "=") {
					q(r, "", h), c++;
					continue;
				}
				i.pop();
				continue;
			}
			if (Z(g)) {
				let e = $(t, c);
				q(r, "", t.slice(c, e)), c = e;
				continue;
			}
			let _ = p;
			if (p = !1, e.line && fl(e.line, t, c)) {
				q(r, "c", t.slice(c));
				break;
			}
			if (e.block && h === "/" && t[c + 1] === "*" && o("C1")) q(r, "c", "/*"), c += 2;
			else if (e.tmpl && h === "`" && o("t")) q(r, "s", "`"), c++;
			else if (e.raw === "go" && h === "`") q(r, "s", "`"), o("B"), c++;
			else if (e.triple?.includes(h) && t.startsWith(h + h + h, c) && o("T" + h)) q(r, "s", h + h + h), c += 3;
			else {
				if (e.raw === "cs" && (h === "@" || h === "$")) {
					let e = /^(?:@\$?|\$@?)"/.exec(t.slice(c, c + 3));
					if (e) {
						if (q(r, "s", e[0]), c += e[0].length, e[0].includes("@")) o("V");
						else {
							let e = cl(t, c, "\"");
							q(r, "s", t.slice(c, e < 0 ? a : e)), c = e < 0 ? a : e;
						}
						l = !0;
						continue;
					}
				}
				if (e.lifetimes && h === "'" && X(J(t, c + 1)) && t[c + 2] !== "'") {
					let e = ol(t, c + 1);
					q(r, "k", t.slice(c, e)), c = e;
				} else {
					if (e.quotes.includes(h)) {
						let n = cl(t, c + 1, h, !e.doubled, !!e.doubled), i = e.names?.includes(h) ? "a" : "s";
						if (l = !0, n >= 0) {
							q(r, i, t.slice(c, n)), c = n;
							continue;
						}
						q(r, i, t.slice(c)), e.multi?.includes(h) && o("S" + h);
						break;
					}
					if (e.regex && h === "/" && !l && u) {
						let e = c + 1, n = !1;
						for (; e < a; e++) {
							let r = t[e];
							if (r === "\\") e++;
							else if (r === "[") n = !0;
							else if (r === "]") n = !1;
							else if (r === "/" && !n) break;
						}
						if (e < a) {
							for (e++; e < a && X(J(t, e));) e++;
							q(r, "s", t.slice(c, e)), c = e, l = !0;
							continue;
						}
						u = !1;
					}
					if (e.jsx && h === "<" && !l && (X(J(t, c + 1)) || t[c + 1] === ">") && o("g0")) q(r, "t", "<"), c++;
					else if (e.deco && h === "@" && X(J(t, c + 1)) && (e.deco === "any" || _)) {
						let e = ol(t, c + 1);
						for (; t[e] === "." && X(J(t, e + 1));) e = ol(t, e + 1);
						q(r, "m", t.slice(c, e)), c = e;
					} else if (e.attrs && h === "#" && (t[c + 1] === "[" || t[c + 1] === "!" && t[c + 2] === "[")) {
						let e = t.indexOf("[", c), n = 0;
						for (; e < a; e++) if (t[e] === "[") n++;
						else if (t[e] === "]" && !--n) break;
						q(r, "m", t.slice(c, Math.min(a, e + 1))), c = Math.min(a, e + 1);
					} else if (e.vars?.includes(h) && il(J(t, c + 1))) {
						let e = ol(t, c + 1);
						q(r, "a", t.slice(c, e)), c = e, l = !0;
					} else if (Y(g) || h === "." && Y(J(t, c + 1))) {
						let e = sl(t, c);
						q(r, "n", t.slice(c, e)), c = e, l = !0, f = !1, d = "";
					} else if (X(g) || e.dollar && g === 36) {
						let n = ol(t, c, e.dollar), a = t.slice(c, n), o = t[n];
						if (o === "\"" || o === "'" || e.raw === "rust" && o === "#") {
							let o = pl(e, t, c, n, a, i, r);
							if (o >= 0) {
								c = o, l = !0;
								continue;
							}
						}
						let s = e.ci ? a.toLowerCase() : a, u = "";
						!f && e.kw.has(s) ? u = "k" : !f && e.consts?.has(s) ? u = "n" : d ? u = d : !f && e.types?.has(s) ? u = "y" : e.macros && o === "!" && t[n + 1] !== "=" || ll(t, n) ? u = "f" : e.constCaps !== !1 && ul(a) ? u = "n" : e.caps && al(g) && (u = "y"), q(r, u, a), d = u === "k" ? e.fnKw?.has(s) ? "f" : e.typeKw?.has(s) ? "y" : "" : "", l = u !== "k" || a === "this" || a === "super" || a === "self", f = !1, c = n;
					} else {
						if ((m === "e" || m === "j") && (h === "{" || h === "}")) {
							let e = Number(n.slice(1)) || 0;
							if (h === "{") s(m + (e + 1));
							else if (e > 0) s(m + (e - 1));
							else {
								i.pop(), q(r, m === "e" ? "o" : "", "}"), c++, l = !0;
								continue;
							}
						}
						q(r, "", h), c++, l = h === ")" || h === "]", f = h === ".", d = "";
					}
				}
			}
		}
		return i.join(el);
	};
}
function fl(e, t, n) {
	for (let r of e) if (t.charCodeAt(n) === r.charCodeAt(0) && t.startsWith(r, n)) return !0;
	return !1;
}
function pl(e, t, n, r, i, a, o) {
	let s = t.length, c = t[r];
	if (e.raw === "rust" && (i === "r" || i === "br")) {
		let e = r;
		for (; t[e] === "#";) e++;
		if (t[e] !== "\"") return -1;
		let i = "\"" + "#".repeat(e - r), c = t.indexOf(i, e + 1);
		return c >= 0 ? (q(o, "s", t.slice(n, c + i.length)), c + i.length) : (q(o, "s", t.slice(n)), a.length < $c && a.push("R" + (e - r)), s);
	}
	if (e.raw === "cpp" && c === "\"" && /^(?:u8|[uUL])?R$/.test(i)) {
		let e = r + 1;
		for (; e < s && e <= r + 17 && t[e] !== "(";) e++;
		if (t[e] !== "(") return -1;
		let i = t.slice(r + 1, e);
		if (/[\s\\)]/.test(i)) return -1;
		let c = ")" + i + "\"", l = t.indexOf(c, e + 1);
		return l >= 0 ? (q(o, "s", t.slice(n, l + c.length)), l + c.length) : (q(o, "s", t.slice(n)), a.length < $c && a.push("Q" + i), s);
	}
	if (!(e.prefixes ? e.prefixes.test(i) : e.raw === "rust" && i === "b" || e.raw === "cpp" && /^(?:u8|[uUL])$/.test(i)) || c === "#") return -1;
	if (e.triple?.includes(c) && t.startsWith(c + c + c, r)) return q(o, "s", t.slice(n, r + 3)), a.length < $c && a.push("T" + c), r + 3;
	let l = cl(t, r + 1, c);
	return l >= 0 ? (q(o, "s", t.slice(n, l)), l) : (q(o, "s", t.slice(n)), e.multi?.includes(c) && a.length < $c && a.push("S" + c), s);
}
var ml = "break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new return super switch this throw try typeof var void while with yield async await of static get set from as", hl = Q("true false null undefined NaN Infinity"), gl = Q("function"), _l = Q("class interface type enum extends implements namespace"), vl = dl({
	kw: Q(ml),
	consts: hl,
	line: ["//"],
	block: !0,
	quotes: "\"'",
	tmpl: !0,
	regex: !0,
	jsx: !0,
	dollar: !0,
	deco: "any",
	caps: !0,
	fnKw: gl,
	typeKw: _l
}), yl = {
	kw: Q(ml + " type interface enum namespace module declare abstract implements readonly private protected public override keyof infer is asserts satisfies unique global"),
	consts: hl,
	types: Q("string number boolean any unknown never object symbol bigint"),
	line: ["//"],
	block: !0,
	quotes: "\"'",
	tmpl: !0,
	regex: !0,
	dollar: !0,
	deco: "any",
	caps: !0,
	fnKw: gl,
	typeKw: _l
}, bl = dl(yl), xl = dl({
	...yl,
	jsx: !0
}), Sl = dl({
	kw: Q("and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield"),
	consts: Q("True False None NotImplemented Ellipsis __debug__"),
	types: Q("int float complex str bytes bytearray bool list dict set frozenset tuple object type range memoryview"),
	line: ["#"],
	quotes: "\"'",
	triple: "\"'",
	prefixes: /^(?:[rbuf]|rb|br|fr|rf)$/i,
	deco: "line",
	caps: !0,
	fnKw: Q("def"),
	typeKw: Q("class")
}), Cl = dl({
	kw: Q("break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var"),
	consts: Q("true false nil iota"),
	types: Q("bool byte complex64 complex128 error float32 float64 int int8 int16 int32 int64 rune string uint uint8 uint16 uint32 uint64 uintptr any comparable"),
	line: ["//"],
	block: !0,
	quotes: "\"'",
	raw: "go",
	fnKw: Q("func"),
	typeKw: Q("type")
}), wl = dl({
	kw: Q("as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self static struct super trait type union unsafe use where while yield"),
	consts: Q("true false"),
	types: Q("bool char str i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64 Self"),
	line: ["//"],
	block: !0,
	nested: !0,
	quotes: "\"'",
	multi: "\"",
	raw: "rust",
	attrs: !0,
	lifetimes: !0,
	macros: !0,
	caps: !0,
	fnKw: Q("fn"),
	typeKw: Q("struct enum trait type union")
}), Tl = dl({
	kw: Q("abstract assert break case catch class continue default do else enum extends final finally for if implements import instanceof interface native new package permits private protected public record return sealed static strictfp super switch synchronized this throw throws transient try var volatile while yield"),
	consts: Q("true false null"),
	types: Q("boolean byte char double float int long short void"),
	line: ["//"],
	block: !0,
	quotes: "\"'",
	triple: "\"",
	deco: "any",
	caps: !0,
	typeKw: Q("class interface enum record")
}), El = "auto break case const continue default do else enum extern for goto if inline register restrict return sizeof static struct switch typedef union volatile while _Alignas _Alignof _Atomic _Generic _Noreturn _Static_assert _Thread_local", Dl = "char double float int long short signed unsigned void bool _Bool size_t ssize_t ptrdiff_t intptr_t uintptr_t int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t wchar_t FILE", Ol = dl({
	kw: Q(El),
	consts: Q("NULL true false"),
	types: Q(Dl),
	line: ["//"],
	block: !0,
	quotes: "\"'",
	raw: "cpp",
	pre: !0,
	typeKw: Q("struct union enum")
}), kl = dl({
	kw: Q(El + " alignas alignof and and_eq asm bitand bitor catch class compl concept consteval constexpr constinit const_cast co_await co_return co_yield decltype delete dynamic_cast explicit export friend mutable namespace new noexcept not not_eq operator or or_eq private protected public reinterpret_cast requires static_assert static_cast template this thread_local throw try typeid typename using virtual xor xor_eq override final"),
	consts: Q("NULL true false nullptr"),
	types: Q(Dl + " char8_t char16_t char32_t"),
	line: ["//"],
	block: !0,
	quotes: "\"'",
	raw: "cpp",
	pre: !0,
	caps: !0,
	typeKw: Q("class struct union enum namespace")
}), Al = dl({
	kw: Q("abstract as base break case catch checked class const continue default delegate do else enum event explicit extern finally fixed for foreach goto if implicit in interface internal is lock namespace new operator out override params private protected public readonly ref return sealed sizeof stackalloc static struct switch this throw try typeof unchecked unsafe using virtual volatile while async await var dynamic get set init record required yield when where partial global nameof with"),
	consts: Q("true false null"),
	types: Q("bool byte char decimal double float int long object sbyte short string uint ulong ushort void nint nuint"),
	line: ["//"],
	block: !0,
	quotes: "\"'",
	triple: "\"",
	raw: "cs",
	pre: !0,
	caps: !0,
	typeKw: Q("class struct interface enum record namespace")
}), jl = dl({
	kw: Q("select from where and or not insert into values update set delete create alter drop table view index trigger procedure function database schema if exists primary key foreign references unique check default constraint join inner left right full outer cross on using group by order asc desc having limit offset union intersect except all distinct as case when then else end is like ilike in between returning with recursive begin commit rollback transaction grant revoke truncate replace declare cursor fetch over partition window rows range current row lateral natural top merge matched cascade restrict add column rename to temporary temp materialized do return returns language"),
	consts: Q("true false null"),
	types: Q("int integer smallint bigint tinyint serial bigserial decimal numeric real float double precision char varchar nvarchar nchar text clob blob bytea boolean bool date time timestamp timestamptz interval json jsonb uuid xml money bit varbinary binary"),
	line: ["--"],
	block: !0,
	quotes: "'\"`",
	multi: "'",
	names: "\"`",
	doubled: !0,
	ci: !0,
	vars: "@$",
	constCaps: !1
}), Ml = (e, t, n) => {
	let r = e.length, i = 0;
	if (t === "C") {
		let t = e.indexOf("*/");
		if (t < 0) return q(n, "c", e), "C";
		q(n, "c", e.slice(0, t + 2)), i = t + 2;
	}
	for (; i < r;) {
		let t = e[i], a = J(e, i);
		if (t === "\"" || t === "'") {
			let a = cl(e, i + 1, t);
			a < 0 && (a = r), q(n, e[$(e, a)] === ":" ? "a" : "s", e.slice(i, a)), i = a;
			continue;
		}
		if (t === "/" && e[i + 1] === "/") {
			q(n, "c", e.slice(i));
			break;
		}
		if (t === "/" && e[i + 1] === "*") {
			let t = e.indexOf("*/", i + 2);
			if (t < 0) return q(n, "c", e.slice(i)), "C";
			q(n, "c", e.slice(i, t + 2)), i = t + 2;
			continue;
		}
		let o = (t === "-" || t === "+") && (Y(J(e, i + 1)) || e[i + 1] === ".");
		if (Y(a) || o || t === "." && Y(J(e, i + 1))) {
			let t = sl(e, o ? i + 1 : i);
			q(n, "n", e.slice(i, t)), i = t;
		} else if (X(a) || a === 36) {
			let t = ol(e, i, !0), r = e.slice(i, t);
			q(n, /^(?:true|false|null|NaN|Infinity)$/.test(r) ? "n" : e[$(e, t)] === ":" ? "a" : "", r), i = t;
		} else q(n, "", t), i++;
	}
	return "";
};
function Nl(e) {
	return (t, n, r) => {
		let i = t.length, a = parseInt(n, 10) || 0, o = n.includes("C"), s = n.includes("V"), c = !1, l = -1, u = 0;
		for (; u < i;) {
			let n = t[u], d = J(t, u);
			if (o) {
				let e = t.indexOf("*/", u);
				if (e < 0) {
					q(r, "c", t.slice(u));
					break;
				}
				q(r, "c", t.slice(u, e + 2)), u = e + 2, o = !1;
				continue;
			}
			if (n === "/" && t[u + 1] === "*") {
				q(r, "c", "/*"), o = !0, u += 2;
				continue;
			}
			if (e && n === "/" && t[u + 1] === "/" && t[u - 1] !== ":") {
				q(r, "c", t.slice(u));
				break;
			}
			if (Z(d)) {
				let e = $(t, u);
				q(r, "", t.slice(u, e)), u = e;
				continue;
			}
			if (n === "\"" || n === "'") {
				let e = cl(t, u + 1, n);
				q(r, "s", t.slice(u, e < 0 ? i : e)), u = e < 0 ? i : e;
				continue;
			}
			if (n === "{" || n === "}" || n === ";") {
				n === "{" ? a = Math.min(a + 1, 99) : n === "}" && (a = Math.max(0, a - 1)), s = c = !1, l = -1, q(r, "", n), u++;
				continue;
			}
			if (n === "@" && X(J(t, u + 1))) {
				let e = u + 1;
				for (; e < i && (il(J(t, e)) || t[e] === "-");) e++;
				q(r, "k", t.slice(u, e)), t[$(t, e)] === ":" ? s = !0 : c = !0, u = e;
				continue;
			}
			if (n === "$" && e && X(J(t, u + 1))) {
				let e = u + 1;
				for (; e < i && (il(J(t, e)) || t[e] === "-");) e++;
				q(r, "a", t.slice(u, e)), t[$(t, e)] === ":" && (s = !0), u = e;
				continue;
			}
			let f = X(d) || n === "-" && (X(J(t, u + 1)) || t[u + 1] === "-");
			if (s || c) {
				let e = (n === "-" || n === "+") && (Y(J(t, u + 1)) || t[u + 1] === "." && Y(J(t, u + 2)));
				if ((Y(d) || e || n === "." && Y(J(t, u + 1))) && !il(J(t, u - 1))) {
					let e = u + 1;
					for (; e < i && (Y(J(t, e)) || t[e] === ".");) e++;
					for (; e < i && (X(J(t, e)) || t[e] === "%");) e++;
					q(r, "n", t.slice(u, e)), u = e;
					continue;
				}
				if (n === "#" && rl(J(t, u + 1))) {
					let e = ol(t, u + 1);
					q(r, "n", t.slice(u, e)), u = e;
					continue;
				}
				if (n === "!" && X(J(t, u + 1))) {
					let e = ol(t, u + 1);
					q(r, "k", t.slice(u, e)), u = e;
					continue;
				}
				if (f) {
					let e = u;
					for (; e < i && (il(J(t, e)) || t[e] === "-");) e++;
					let n = t.slice(u, e);
					q(r, t[e] === "(" ? "f" : n.startsWith("--") || c && t[$(t, e)] === ":" ? "a" : "", n), u = e;
					continue;
				}
				q(r, "", n), u++;
			} else {
				if (a > 0 && u > l && f) {
					let e = u;
					for (; e < i && (il(J(t, e)) || t[e] === "-");) e++;
					let n = $(t, e);
					if (t[n] === ":") {
						let a = n;
						for (; a < i && t[a] !== ";" && t[a] !== "{" && t[a] !== "}";) a++;
						if (t[a] !== "{") {
							q(r, "a", t.slice(u, e)), q(r, "", t.slice(e, n + 1)), u = n + 1, s = !0;
							continue;
						}
						l = a;
					}
				}
				if ((n === "." || n === "#") && (X(J(t, u + 1)) || t[u + 1] === "-")) {
					let e = u + 1;
					for (; e < i && (il(J(t, e)) || t[e] === "-");) e++;
					q(r, "a", t.slice(u, e)), u = e;
				} else if (n === ":" && (X(J(t, u + 1)) || t[u + 1] === ":" || t[u + 1] === "-")) {
					let e = u + 1;
					for (t[e] === ":" && e++; e < i && (il(J(t, e)) || t[e] === "-");) e++;
					q(r, "k", t.slice(u, e)), u = e;
				} else if (n === "[") {
					let e = t.indexOf("]", u);
					q(r, "a", t.slice(u, e < 0 ? i : e + 1)), u = e < 0 ? i : e + 1;
				} else if (f || n === "&" || n === "*") {
					let e = u + 1;
					for (; e < i && (il(J(t, e)) || t[e] === "-");) e++;
					q(r, n === "&" ? "k" : "t", t.slice(u, e)), u = e;
				} else q(r, "", n), u++;
			}
		}
		return `${a || ""}${o ? "C" : ""}${s ? "V" : ""}`;
	};
}
var Pl = /<\/script\b/gi, Fl = /<\/style\b/gi, Il = /&(?:#\d{1,7}|#x[0-9a-fA-F]{1,6}|\w{1,32});/y, Ll = (e, t, n) => {
	let r = e.length, i = t ? t[0] : "", a = i === "J" || i === "Y" ? t.slice(2) : "", o = i === "T" ? t.slice(1) : "", s = 0;
	for (; s < r;) {
		if (i === "c" || i === "d") {
			let t = i === "c" ? "-->" : "]]>", r = e.indexOf(t, s);
			if (r < 0) {
				q(n, "c", e.slice(s));
				break;
			}
			q(n, "c", e.slice(s, r + 3)), s = r + 3, i = "";
			continue;
		}
		if (i === "J" || i === "Y") {
			let t = i === "J" ? Pl : Fl;
			t.lastIndex = s;
			let o = t.exec(e), c = o ? o.index : r;
			if (c > s && (a = (i === "J" ? vl : Rl)(e.slice(s, c), a, n)), !o) break;
			i = a = "", s = c;
			continue;
		}
		let t = e[s];
		if (i === "T") {
			if (Z(J(e, s))) {
				let t = $(e, s);
				q(n, "", e.slice(s, t)), s = t;
				continue;
			}
			if (t === ">" || t === "/" && e[s + 1] === ">" || t === "?" && e[s + 1] === ">") {
				let e = t === ">" ? ">" : t + ">";
				q(n, "t", e), s += e.length, i = e === ">" && o === "script" ? "J" : e === ">" && o === "style" ? "Y" : "";
				continue;
			}
			if (t === "\"" || t === "'") {
				let i = cl(e, s + 1, t, !1);
				q(n, "s", e.slice(s, i < 0 ? r : i)), s = i < 0 ? r : i;
				continue;
			}
			if (t === "=") {
				q(n, "", t), s++;
				let i = $(e, s);
				if (i < r && e[i] !== "\"" && e[i] !== "'" && e[i] !== ">") {
					let t = i;
					for (; t < r && !Z(J(e, t)) && e[t] !== ">";) t++;
					q(n, "", e.slice(s, i)), q(n, "s", e.slice(i, t)), s = t;
				}
				continue;
			}
			let a = s;
			for (; a < r && !Z(J(e, a)) && !"=>\"'".includes(e[a]) && (e[a] !== "/" || e[a + 1] !== ">");) a++;
			q(n, "a", e.slice(s, Math.max(a, s + 1))), s = Math.max(a, s + 1);
			continue;
		}
		let c = s;
		for (; c < r && e[c] !== "<" && e[c] !== "&";) c++;
		if (c > s) {
			q(n, "", e.slice(s, c)), s = c;
			continue;
		}
		if (t === "&") {
			Il.lastIndex = s;
			let t = Il.exec(e);
			q(n, t ? "n" : "", t ? t[0] : "&"), s += t ? t[0].length : 1;
			continue;
		}
		if (e.startsWith("<!--", s)) {
			q(n, "c", "<!--"), i = "c", s += 4;
			continue;
		}
		if (e.startsWith("<![CDATA[", s)) {
			q(n, "c", "<![CDATA["), i = "d", s += 9;
			continue;
		}
		if (e[s + 1] === "!" || e[s + 1] === "?") {
			let t = e[s + 1] === "?" ? "?>" : ">", i = e.indexOf(t, s + 2), a = i < 0 ? r : i + t.length;
			q(n, e[s + 1] === "?" ? "m" : "k", e.slice(s, a)), s = a;
			continue;
		}
		let l = e[s + 1] === "/", u = s + (l ? 2 : 1);
		if (!X(J(e, u))) {
			q(n, "", t), s++;
			continue;
		}
		let d = u;
		for (; d < r && (il(J(e, d)) || ":-.".includes(e[d]));) d++;
		q(n, "t", e.slice(s, d)), o = l ? "/" : e.slice(u, d).toLowerCase(), i = "T", s = d;
	}
	return i === "J" || i === "Y" ? i + tl + a : i === "T" ? "T" + o : i;
}, Rl = Nl(!1), zl = /^(?:true|false|yes|no|on|off|null|~|[-+]?\.inf|\.nan)$/i, Bl = /^[-+]?(?:\d[\d_]*(?:\.\d*)?(?:[eE][-+]?\d+)?|\.\d+|0x[0-9a-fA-F_]+|0o[0-7_]+)$/, Vl = (e, t, n) => {
	let r = e.length, i = $(e, 0);
	if (t) {
		let a = Number(t.slice(1));
		if (i >= r || i > a) return q(n, "s", e), t;
	}
	let a = i;
	q(n, "", e.slice(0, a)), a === 0 && /^(?:---|\.\.\.)(?:\s|$)/.test(e) && (q(n, "k", e.slice(0, 3)), a = 3);
	let o = "";
	for (; e[a] === "-" && (a + 1 >= r || Z(J(e, a + 1)));) {
		let t = $(e, a + 1);
		q(n, "o", "-"), q(n, "", e.slice(a + 1, t)), a = t;
	}
	if (e[a] === "\"" || e[a] === "'") {
		let t = cl(e, a + 1, e[a], e[a] === "\"", e[a] === "'"), i = t < 0 ? -1 : $(e, t);
		i >= 0 && e[i] === ":" && (i + 1 >= r || Z(J(e, i + 1))) && (q(n, "a", e.slice(a, t)), q(n, "", e.slice(t, i + 1)), a = i + 1);
	} else if (a < r && e[a] !== "#" && !"[{&*!|>%@`".includes(e[a])) {
		let t = a;
		for (; t < r && !(e[t] === ":" && (t + 1 >= r || Z(J(e, t + 1)))) && !(e[t] === "#" && Z(J(e, t - 1)));) t++;
		e[t] === ":" && (q(n, "a", e.slice(a, t)), q(n, "", ":"), a = t + 1);
	}
	for (; a < r;) {
		let t = e[a];
		if (Z(J(e, a))) {
			let t = $(e, a);
			q(n, "", e.slice(a, t)), a = t;
			continue;
		}
		if (t === "#" && (a === 0 || Z(J(e, a - 1)))) {
			q(n, "c", e.slice(a));
			break;
		}
		if (t === "\"" || t === "'") {
			let i = cl(e, a + 1, t, t === "\"", t === "'");
			q(n, "s", e.slice(a, i < 0 ? r : i)), a = i < 0 ? r : i;
			continue;
		}
		if ((t === "&" || t === "*" || t === "!") && a + 1 < r && !Z(J(e, a + 1))) {
			let t = a + 1;
			for (; t < r && !Z(J(e, t)) && !",[]{}".includes(e[t]);) t++;
			q(n, "m", e.slice(a, t)), a = t;
			continue;
		}
		if ((t === "|" || t === ">") && /^[|>][-+0-9]*\s*(?:#.*)?$/.test(e.slice(a, a + 200))) {
			let t = /^[|>][-+0-9]*/.exec(e.slice(a));
			q(n, "o", t[0]), a += t[0].length, o = "B" + i;
			continue;
		}
		if (",[]{}".includes(t)) {
			q(n, "", t), a++;
			continue;
		}
		let s = a;
		for (; s < r && !(e[s] === "#" && Z(J(e, s - 1))) && !",[]{}".includes(e[s]);) s++;
		let c = s;
		for (; c > a && Z(J(e, c - 1));) c--;
		let l = e.slice(a, c);
		q(n, zl.test(l) || Bl.test(l) ? "n" : "s", l), q(n, "", e.slice(c, s)), a = s;
	}
	return o;
}, Hl = Q("if then else elif fi for while until do done case esac in function select time coproc return break continue export local declare readonly typeset unset shift source alias set trap exit eval exec let"), Ul = Q("then do else elif if while until time ! { ("), Wl = /^<<(-?)[ \t]*(['"]?)([\w.-]+)\2/, Gl = (e, t, n) => {
	let r = e.length, i = 0, a = "";
	if (t[0] === "H") {
		let r = t[1] === "-", i = t.slice(2);
		return (r ? e.replace(/^\t+/, "") : e) === i ? (q(n, "k", e), "") : (q(n, "s", e), t);
	}
	let o = t === "q" ? "'" : t === "Q" ? "\"" : "", s = !o;
	for (; i < r;) {
		if (o) {
			let t = i;
			for (; t < r && e[t] !== o && (o !== "\"" || e[t] !== "$");) t += o === "\"" && e[t] === "\\" ? 2 : 1;
			if (q(n, "s", e.slice(i, Math.min(t, r))), i = t, i >= r) break;
			if (e[i] === "$") {
				i = Kl(e, i, n);
				continue;
			}
			q(n, "s", o), o = "", i++;
			continue;
		}
		let t = e[i];
		if (Z(J(e, i))) {
			let t = $(e, i);
			q(n, "", e.slice(i, t)), i = t;
			continue;
		}
		if (t === "#" && (i === 0 || Z(J(e, i - 1)) || ";|&(".includes(e[i - 1]))) {
			q(n, i === 0 && e[1] === "!" ? "m" : "c", e.slice(i));
			break;
		}
		if (t === "'" || t === "\"") {
			q(n, "s", t), o = t, i++, s = !1;
			continue;
		}
		if (t === "$") {
			i = Kl(e, i, n), s = !1;
			continue;
		}
		if (t === "`") {
			let t = e.indexOf("`", i + 1);
			q(n, "s", e.slice(i, t < 0 ? r : t + 1)), i = t < 0 ? r : t + 1;
			continue;
		}
		if (t === "<" && e[i + 1] === "<" && e[i + 2] !== "<") {
			let t = Wl.exec(e.slice(i, i + 200));
			if (t) {
				q(n, "o", t[0]), a = "H" + (t[1] ? "-" : "+") + t[3], i += t[0].length;
				continue;
			}
		}
		if ("|&;<>()".includes(t)) {
			let a = i + 1;
			for (; a < r && a < i + 3 && "|&;<>".includes(e[a]);) a++;
			q(n, t === "(" || t === ")" ? "" : "o", e.slice(i, a)), s = t !== ")" && t !== ">" && t !== "<", i = a;
			continue;
		}
		let c = i;
		for (; c < r && !Z(J(e, c)) && !"'\"$`|&;<>()".includes(e[c]);) c++;
		let l = e.slice(i, c), u = l.indexOf("=");
		if (s && u > 0 && /^[A-Za-z_]\w*(?:\[[^\]]*\])?$/.test(l.slice(0, u))) q(n, "a", l.slice(0, u)), q(n, "", "="), q(n, /^-?\d+$/.test(l.slice(u + 1)) ? "n" : "", l.slice(u + 1));
		else if (Hl.has(l)) {
			q(n, "k", l), s = Ul.has(l), i = c;
			continue;
		} else s && l !== "{" && l !== "}" ? (q(n, "f", l), s = !1) : q(n, /^-?\d+$/.test(l) ? "n" : "", l);
		i = c;
	}
	return a || (o === "'" ? "q" : o === "\"" ? "Q" : "");
};
function Kl(e, t, n) {
	let r = e.length, i = e[t + 1];
	if (i === "{") {
		let i = e.indexOf("}", t + 2);
		return q(n, "a", e.slice(t, i < 0 ? r : i + 1)), i < 0 ? r : i + 1;
	}
	if (i === "(") {
		let r = e[t + 2] === "(";
		return q(n, "o", r ? "$((" : "$("), t + (r ? 3 : 2);
	}
	if (i !== void 0 && X(J(e, t + 1))) {
		let r = ol(e, t + 1);
		return q(n, "a", e.slice(t, r)), r;
	}
	return i !== void 0 && /[0-9@*#?$!-]/.test(i) ? (q(n, "a", e.slice(t, t + 2)), t + 2) : (q(n, "", "$"), t + 1);
}
var ql = (e, t, n) => (q(n, /^(?:\+\+\+|---)(?:\s|$)|^(?:diff|index|similarity|rename|new file|deleted file) /.test(e) ? "k" : e.startsWith("@@") ? "m" : e[0] === "+" ? "s" : e[0] === "-" ? "t" : e[0] === "!" ? "o" : "", e), ""), Jl = (e, t, n) => {
	let r = e.length, i = 0;
	if (t) {
		let r = t.slice(1), a = e.indexOf(r);
		if (a < 0) return q(n, "s", e), t;
		q(n, "s", e.slice(0, a + 3)), i = a + 3;
	} else {
		if (i = $(e, 0), q(n, "", e.slice(0, i)), e[i] === "#" || e[i] === ";") return q(n, "c", e.slice(i)), "";
		if (e[i] === "[") {
			let t = e.lastIndexOf("]");
			q(n, "y", e.slice(i, t > i ? t + 1 : r)), i = t > i ? t + 1 : r;
		} else {
			let t = i;
			for (; t < r && e[t] !== "=" && e[t] !== ":" && e[t] !== "\"" && e[t] !== "'";) t++;
			(e[t] === "=" || e[t] === ":") && (q(n, "a", e.slice(i, t)), q(n, "", e[t]), i = t + 1);
		}
	}
	for (; i < r;) {
		let t = e[i];
		if (Z(J(e, i)) || ",[]{}=".includes(t)) {
			q(n, "", t), i++;
			continue;
		}
		if (t === "#") {
			q(n, "c", e.slice(i));
			break;
		}
		if (t === "\"" || t === "'") {
			if (e.startsWith(t + t + t, i)) {
				let r = e.indexOf(t + t + t, i + 3);
				if (r < 0) return q(n, "s", e.slice(i)), "T" + t + t + t;
				q(n, "s", e.slice(i, r + 3)), i = r + 3;
				continue;
			}
			let a = cl(e, i + 1, t, t === "\"");
			q(n, "s", e.slice(i, a < 0 ? r : a)), i = a < 0 ? r : a;
			continue;
		}
		let a = i;
		for (; a < r && !Z(J(e, a)) && !",[]{}#".includes(e[a]);) a++;
		let o = e.slice(i, a);
		q(n, /^(?:true|false|[-+]?(?:\d[\d_:.+-]*(?:[eEtTzZ][\d:.+-]*)*|inf|nan|0x[0-9a-fA-F_]+))$/i.test(o) ? "n" : "", o), i = a;
	}
	return "";
}, Yl = (e) => e.map(([e, t]) => [new RegExp(e.source, "y" + e.flags.replace(/[gy]/g, "")), t]);
function Xl(e, t, n) {
	let r = 0;
	for (; r < e.length;) {
		let i = !1;
		for (let [a, o] of t) {
			a.lastIndex = r;
			let t = a.exec(e);
			if (t && t[0].length) {
				q(n, o, t[0]), r += t[0].length, i = !0;
				break;
			}
		}
		if (!i) {
			let t = il(J(e, r)) ? ol(e, r) : r + 1;
			q(n, "", e.slice(r, t)), r = t;
		}
	}
}
var Zl = {
	mermaid: Yl([
		[/%%.*/, "c"],
		[/"[^"]{0,500}"/, "s"],
		[/\|[^|\n]{0,200}\|(?=\s*[\w"([{])/, "s"],
		[/* @__PURE__ */ RegExp("\\b(?:graph|flowchart|subgraph|end|direction|classDef|class|style|linkStyle|click|sequenceDiagram|participant|actor|loop|alt|else|opt|par|and|critical|option|break|rect|[Nn]ote|over|left of|right of|activate|deactivate|autonumber|title|classDiagram(?:-v2)?|stateDiagram(?:-v2)?|state|erDiagram|pie|showData|gantt|dateFormat|axisFormat|excludes|section|mindmap|namespace|TB|TD|BT|RL|LR|as|box|create|destroy|done|active|crit|milestone|after)\\b"), "k"],
		[/<<-->>|<<->>|-->>|->>|--[x)]|-[x)]|<?-\.{1,20}->?|<?={2,}>?|<?-{2,}[>ox]?|->|~~~|<\|--|--\|>|\*--|--\*|o--|--o|\.\.>|\.\.\|>|<\.\.|\.\.|[|}][|o]--[|o][|{]|[|}][|o]\.\.[|o][|{]|:::|&/, "o"],
		[/\b\d+(?:\.\d+)?\b/, "n"],
		[/#[0-9a-fA-F]{3,8}\b/, "n"]
	]),
	plantuml: Yl([
		[/@(?:start|end)\w*/, "k"],
		[/![a-z]+\b.*/, "k"],
		[/"[^"]{0,500}"/, "s"],
		[/^\s*:[^;\n]*[;|<>/\]}]?/, "s"],
		[/\b(?:participant|actor|boundary|control|entity|database|collections|queue|class|interface|abstract|enum|annotation|package|namespace|node|component|usecase|rectangle|cloud|folder|frame|artifact|storage|card|file|object|state|start|stop|end|if|then|else|elseif|endif|while|endwhile|repeat|fork|again|merge|note|of|left|right|top|bottom|over|alt|opt|loop|par|break|critical|group|return|activate|deactivate|destroy|create|autonumber|title|skinparam|as|is|not|detach|kill|partition|split|switch|case|endswitch|hide|show|footbox|direction|to)\b/, "k"],
		[/<<[^>\n]{0,100}>>/, "a"],
		[/[<*o#x}|^+]{0,2}(?:-{1,10}|\.{2,10}|={1,10})(?:\[[^\]\n]{0,80}\])?(?:up|down|left|right)?(?:-{1,10}|\.{1,10}|={1,10})?(?:\|>|>>?|[*o#x{|^+\\/]{1,2})|<\|?(?:-{1,10}|\.{1,10})|-{2,}|\.{2,}|\+\+|\*\*|!!/, "o"],
		[/#[0-9a-zA-Z]{3,8}\b/, "n"],
		[/\b\d+\b/, "n"]
	]),
	graphviz: Yl([
		[/\/\/.*/, "c"],
		[/"(?:\\.|[^"\\]){0,500}"/, "s"],
		[/<(?:[^<>]|<[^<>]{0,200}>){0,500}>/, "s"],
		[/\b(?:strict|graph|digraph|subgraph|node|edge)\b/i, "k"],
		[/[\w.]{1,64}(?=\s*=)/, "a"],
		[/->|--/, "o"],
		[/-?\b\d+(?:\.\d+)?\b/, "n"]
	]),
	markdown: Yl([
		[/`[^`\n]{1,500}`/, "m"],
		[/!?\[[^\]\n]{0,200}\]\([^)\n]{0,500}\)/, "a"],
		[/<https?:\/\/[^>\s]{1,500}>/, "a"],
		[/(\*\*|__)(?=\S)[^\n]{0,300}?\S\1/, "b"],
		[/(?<![\w*])\*(?=\S)[^*\n]{0,300}?\S\*(?!\*)|(?<!\w)_(?=\S)[^_\n]{0,300}?\S_(?!\w)/, "i"],
		[/~~(?=\S)[^\n]{0,300}?\S~~/, "c"],
		[/<\/?[A-Za-z][^>\n]{0,300}>/, "t"]
	])
}, Ql = {
	mermaid: null,
	plantuml: ["/'", "'/"],
	graphviz: ["/*", "*/"]
};
function $l(e) {
	let t = Zl[e], n = Ql[e];
	return (r, i, a) => {
		let o = 0, s = r.length;
		if (i && n) {
			let e = r.indexOf(n[1]);
			if (e < 0) return q(a, "c", r), i;
			q(a, "c", r.slice(0, e + n[1].length)), o = e + n[1].length;
		}
		if (o === 0 && (e === "plantuml" && /^\s*'/.test(r) || e === "graphviz" && /^\s*#/.test(r))) return q(a, "c", r), "";
		for (; o < s;) {
			let e = n ? r.indexOf(n[0], o) : -1;
			if (Xl(e < 0 ? r.slice(o) : r.slice(o, e), t, a), e < 0) break;
			let i = r.indexOf(n[1], e + n[0].length);
			if (i < 0) return q(a, "c", r.slice(e)), "C";
			q(a, "c", r.slice(e, i + n[1].length)), o = i + n[1].length;
		}
		return "";
	};
}
var eu = e({
	javascript: vl,
	typescript: bl,
	tsx: xl,
	json: Ml,
	python: Sl,
	css: Rl,
	scss: Nl(!0),
	html: Ll,
	xml: Ll,
	yaml: Vl,
	shell: Gl,
	sql: jl,
	go: Cl,
	rust: wl,
	java: Tl,
	c: Ol,
	cpp: kl,
	csharp: Al,
	markdown: (e, t, n) => {
		let r = /^(\s*)(`{3,}|~{3,})\s*([^\s`]*)/.exec(e);
		if (t) {
			let i = t.indexOf(nl), a = t.indexOf(nl, i + 1), o = t.slice(1, i), s = t.slice(i + 1, a);
			if (r && r[2][0] === o[0] && r[2].length >= o.length && !r[3] && !e.slice(r[0].length).trim()) return q(n, "k", e), "";
			let c = eu[s];
			if (!c) return q(n, "m", e), t;
			let l = e.length > Qc ? (q(n, "", e), t.slice(a + 1)) : c(e, t.slice(a + 1), n);
			return t.slice(0, a + 1) + l;
		}
		if (r) return q(n, "k", e), "F" + r[2] + nl + (ru(r[3]) ?? "") + nl;
		if (/^\s{0,3}#{1,6}(\s|$)/.test(e)) return q(n, "h", e), "";
		if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(e)) return q(n, "o", e), "";
		let i = /^(\s*(?:>\s*)*)((?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?)?/.exec(e);
		return i[1] && q(n, i[1].includes(">") ? "c" : "", i[1]), i[2] && q(n, "o", i[2]), Xl(e.slice(i[0].length), Zl.markdown, n), "";
	},
	mermaid: $l("mermaid"),
	plantuml: $l("plantuml"),
	graphviz: $l("graphviz"),
	diff: ql,
	toml: Jl,
	ini: Jl
}), tu = e({
	javascript: "JavaScript",
	typescript: "TypeScript",
	tsx: "TSX",
	json: "JSON",
	python: "Python",
	css: "CSS",
	scss: "SCSS",
	html: "HTML",
	xml: "XML",
	yaml: "YAML",
	shell: "Shell",
	sql: "SQL",
	go: "Go",
	rust: "Rust",
	java: "Java",
	c: "C",
	cpp: "C++",
	csharp: "C#",
	markdown: "Markdown",
	mermaid: "Mermaid",
	plantuml: "PlantUML",
	graphviz: "Graphviz",
	diff: "Diff",
	toml: "TOML",
	ini: "INI",
	text: "Plain text"
}), nu = e({
	js: "javascript",
	mjs: "javascript",
	cjs: "javascript",
	jsx: "javascript",
	node: "javascript",
	ecmascript: "javascript",
	ts: "typescript",
	mts: "typescript",
	cts: "typescript",
	jsonc: "json",
	json5: "json",
	webmanifest: "json",
	py: "python",
	py3: "python",
	python3: "python",
	pyw: "python",
	gyp: "python",
	less: "scss",
	sass: "scss",
	htm: "html",
	xhtml: "html",
	vue: "html",
	svelte: "html",
	svg: "xml",
	xsl: "xml",
	xslt: "xml",
	xsd: "xml",
	rss: "xml",
	atom: "xml",
	plist: "xml",
	wsdl: "xml",
	yml: "yaml",
	sh: "shell",
	bash: "shell",
	zsh: "shell",
	ksh: "shell",
	shellscript: "shell",
	console: "shell",
	bashrc: "shell",
	zshrc: "shell",
	mysql: "sql",
	postgresql: "sql",
	postgres: "sql",
	psql: "sql",
	plsql: "sql",
	tsql: "sql",
	sqlite: "sql",
	golang: "go",
	rs: "rust",
	h: "c",
	"c++": "cpp",
	cc: "cpp",
	cxx: "cpp",
	hpp: "cpp",
	hh: "cpp",
	hxx: "cpp",
	"h++": "cpp",
	ino: "cpp",
	cs: "csharp",
	"c#": "csharp",
	md: "markdown",
	mkd: "markdown",
	mmd: "mermaid",
	puml: "plantuml",
	uml: "plantuml",
	pu: "plantuml",
	dot: "graphviz",
	gv: "graphviz",
	patch: "diff",
	cfg: "ini",
	properties: "ini",
	editorconfig: "ini",
	gitconfig: "ini",
	dosini: "ini",
	txt: "text",
	plain: "text",
	plaintext: "text"
});
function ru(e) {
	if (!e) return;
	let t = e.trim().toLowerCase();
	return nu[t] ?? (t in eu || t === "text" ? t : void 0);
}
var iu = e({
	js: "javascript",
	mjs: "javascript",
	cjs: "javascript",
	jsx: "javascript",
	ts: "typescript",
	mts: "typescript",
	cts: "typescript",
	tsx: "tsx",
	json: "json",
	jsonc: "json",
	json5: "json",
	py: "python",
	pyw: "python",
	css: "css",
	scss: "scss",
	less: "scss",
	xml: "xml",
	xsl: "xml",
	xslt: "xml",
	xsd: "xml",
	yaml: "yaml",
	yml: "yaml",
	sh: "shell",
	bash: "shell",
	zsh: "shell",
	bashrc: "shell",
	zshrc: "shell",
	sql: "sql",
	go: "go",
	rs: "rust",
	java: "java",
	c: "c",
	h: "c",
	cpp: "cpp",
	cc: "cpp",
	cxx: "cpp",
	hpp: "cpp",
	hh: "cpp",
	hxx: "cpp",
	cs: "csharp",
	toml: "toml",
	ini: "ini",
	cfg: "ini",
	properties: "ini",
	diff: "diff",
	patch: "diff",
	vue: "html",
	svelte: "html"
}), au = e({
	javascript: "js",
	typescript: "ts",
	tsx: "tsx",
	json: "json",
	python: "py",
	css: "css",
	scss: "scss",
	html: "html",
	xml: "xml",
	yaml: "yaml",
	shell: "sh",
	sql: "sql",
	go: "go",
	rust: "rs",
	java: "java",
	c: "c",
	cpp: "cpp",
	csharp: "cs",
	markdown: "md",
	mermaid: "mmd",
	plantuml: "puml",
	graphviz: "dot",
	diff: "diff",
	toml: "toml",
	ini: "ini",
	text: "txt"
}), ou = e({
	"application/json": "json",
	"application/ld+json": "json",
	"application/manifest+json": "json",
	"text/json": "json",
	"text/javascript": "javascript",
	"application/javascript": "javascript",
	"application/x-javascript": "javascript",
	"text/jsx": "javascript",
	"application/typescript": "typescript",
	"text/typescript": "typescript",
	"application/x-typescript": "typescript",
	"text/x-python": "python",
	"text/x-script.python": "python",
	"application/x-python-code": "python",
	"text/css": "css",
	"text/x-scss": "scss",
	"text/x-less": "scss",
	"application/xml": "xml",
	"text/xml": "xml",
	"application/x-yaml": "yaml",
	"application/yaml": "yaml",
	"text/yaml": "yaml",
	"text/x-yaml": "yaml",
	"application/x-sh": "shell",
	"text/x-sh": "shell",
	"text/x-shellscript": "shell",
	"application/x-shellscript": "shell",
	"application/sql": "sql",
	"text/x-sql": "sql",
	"text/x-go": "go",
	"text/x-rust": "rust",
	"text/rust": "rust",
	"text/x-java": "java",
	"text/x-java-source": "java",
	"text/x-c": "c",
	"text/x-csrc": "c",
	"text/x-chdr": "c",
	"text/x-c++src": "cpp",
	"text/x-c++hdr": "cpp",
	"text/x-csharp": "csharp",
	"application/toml": "toml",
	"text/x-toml": "toml",
	"text/x-diff": "diff",
	"text/x-patch": "diff"
}), su = (e) => /\.([^./\\]+)$/.exec(e ?? "")?.[1].toLowerCase() ?? "";
function cu(e, t) {
	return iu[su(e)] ?? ou[(t ?? "").split(";")[0].trim().toLowerCase()];
}
var lu = /* @__PURE__ */ new Map(), uu = 2e4, du = 2e3;
function fu(e, t, n, r) {
	let i = n.length <= du ? e + nl + r + nl + n : "", a = i ? lu.get(i) : void 0;
	if (a) return a;
	let o;
	if (n.length > Qc) o = {
		toks: [["", n]],
		end: r
	};
	else {
		let e = n.endsWith("\r"), i = [], a = t(e ? n.slice(0, -1) : n, r, i);
		e && i.push(["", "\r"]), o = {
			toks: i,
			end: a
		};
	}
	return i && (lu.size >= uu && lu.clear(), lu.set(i, o)), o;
}
function pu(e, t, n = Zc) {
	let r = t.split("\n"), i = ru(e), a = i ? eu[i] : void 0;
	if (!a || t.length > n) return r.map((e) => e ? [["", e]] : []);
	let o = "";
	return r.map((e) => {
		let t = fu(i, a, e, o);
		return o = t.end, t.toks;
	});
}
function mu(e, t, n = Zc) {
	let r = [];
	return pu(e, t, n).forEach((e, t) => {
		t && r.push(["", "\n"]);
		for (let t of e) r.push(t);
	}), r;
}
// src/core/plain.ts
var hu = e({
	...Object.fromEntries(Object.keys(iu).map((e) => [e, "code"])),
	csv: "csv",
	tsv: "tsv",
	tab: "tsv",
	txt: "text",
	text: "text",
	log: "text",
	md: "markdown",
	markdown: "markdown",
	html: "html",
	htm: "html",
	xhtml: "html",
	svg: "svg",
	svgz: "svg",
	...Rc
}), gu = /* @__PURE__ */ new Set([
	"doc",
	"xls",
	"xlt"
]), _u = /* @__PURE__ */ new Set(/* @__PURE__ */ "docx.dotx.docm.dotm.xlsx.xltx.xlsm.xltm.pptx.potx.pptm.potm.ppsx.ppsm.pages.key.numbers.doc.xls.xlt.ppt.pot.pps.rtf.odt.ott.fodt.ods.ots.fods.odp.otp.fodp.vsdx.vsdm.vstx.vstm.vssx.vssm".split(".")), vu = e({
	...Object.fromEntries(Object.keys(ou).map((e) => [e, "code"])),
	"text/csv": "csv",
	"application/csv": "csv",
	"text/comma-separated-values": "csv",
	"text/tab-separated-values": "tsv",
	"text/plain": "text",
	"text/markdown": "markdown",
	"text/x-markdown": "markdown",
	"text/html": "html",
	"application/xhtml+xml": "html",
	"image/svg+xml": "svg",
	"text/vnd.graphviz": "graphviz",
	"text/x-mermaid": "mermaid",
	"text/vnd.mermaid": "mermaid",
	"text/x-plantuml": "plantuml"
}), yu = /* @__PURE__ */ new Set([
	"markdown",
	"html",
	"svg",
	"mermaid",
	"plantuml",
	"graphviz",
	"code"
]), bu = {
	csv: {
		ext: "csv",
		mime: "text/csv"
	},
	tsv: {
		ext: "tsv",
		mime: "text/tab-separated-values"
	},
	text: {
		ext: "txt",
		mime: "text/plain"
	},
	markdown: {
		ext: "md",
		mime: "text/markdown"
	},
	html: {
		ext: "html",
		mime: "text/html"
	},
	svg: {
		ext: "svg",
		mime: "image/svg+xml"
	},
	mermaid: {
		ext: "mmd",
		mime: "text/plain"
	},
	plantuml: {
		ext: "puml",
		mime: "text/plain"
	},
	graphviz: {
		ext: "dot",
		mime: "text/vnd.graphviz"
	},
	code: {
		ext: "txt",
		mime: "text/plain"
	}
}, xu = (e) => /\.([^./\\]+)$/.exec(e ?? "")?.[1].toLowerCase() ?? "";
function Su(e = "") {
	let t = xu(e);
	return t === "svgz" ? e.slice(0, -1) : t === "gz" ? e.slice(0, -3) : null;
}
var Cu = (e) => e[0] === 31 && e[1] === 139;
async function wu(e, t = Infinity) {
	if (!Cu(await e.read(0, 2))) return e;
	let n = new Blob([await e.read(0, e.size)]), r = 0, i = n.stream().pipeThrough(new DecompressionStream("gzip")).pipeThrough(new TransformStream({ transform(e, n) {
		r += e.length, r > t ? n.error(/* @__PURE__ */ Error(`The file is too large to open (over ${Math.round(t / 1048576)} MB unpacked)`)) : n.enqueue(e);
	} }));
	return new Ni(await new Response(i, e.type ? { headers: { "content-type": e.type } } : void 0).blob(), e.name);
}
var Tu = (e) => !_u.has(xu(e)), Eu = (e) => /;\s*charset=["']?([^;"'\s]+)/i.exec(e ?? "")?.[1];
function Du(e) {
	if (e[0] === 255 && e[1] === 254 || e[0] === 254 && e[1] === 255) return !0;
	if (e[0] === 37 && e[1] === 80 && e[2] === 68 && e[3] === 70) return !1;
	for (let t of e) if (t < 9 || t > 13 && t < 32 && t !== 27 || t === 127) return !1;
	return !0;
}
function Ou(e, t, n) {
	if (n) {
		let t = Yc(n);
		if (!t) throw Error(`Unknown text encoding “${n}”`);
		let r = new TextDecoder(t, { ignoreBOM: !1 }).decode(e);
		return Xc(t) ? r.normalize("NFC") : r;
	}
	if (e[0] === 239 && e[1] === 187 && e[2] === 191) return new TextDecoder("utf-8").decode(e);
	if (e[0] === 255 && e[1] === 254) return new TextDecoder("utf-16le").decode(e);
	if (e[0] === 254 && e[1] === 255) {
		let t = new Uint8Array(e.length - 2);
		for (let n = 2; n + 1 < e.length; n += 2) t[n - 2] = e[n + 1], t[n - 1] = e[n];
		return new TextDecoder("utf-16le").decode(t);
	}
	let r = Eu(t);
	if (r) try {
		return new TextDecoder(r).decode(e);
	} catch {}
	try {
		return new TextDecoder("utf-8", { fatal: !0 }).decode(e);
	} catch {
		return Jc(e) ? new TextDecoder("windows-1258").decode(e).normalize("NFC") : new TextDecoder("windows-1252").decode(e);
	}
}
var ku = (e) => /^\s*(?:(?:From|Subject|Date|MIME-Version|Content-Type):[^\r\n]*\r?\n)+/i.test(e) && /^Content-Type:\s*(?:multipart\/related|text\/html)/im.test(e.slice(0, 2048));
function Au(e) {
	let t = e.replace(/\r\n?/g, "\n"), n = (e, t) => RegExp(`^${t}:\\s*([^\\n]*(?:\\n[ \\t][^\\n]*)*)`, "im").exec(e)?.[1].replace(/\n[ \t]+/g, " "), r = /boundary="?([^"\s;]+)"?/i.exec(t.slice(0, t.indexOf("\n\n") < 0 ? 2048 : t.indexOf("\n\n")))?.[1], i = r ? t.split(`--${r}`).slice(1) : [t];
	for (let e of i) {
		let t = e.indexOf("\n\n");
		if (t < 0) continue;
		let i = e.slice(0, t);
		if (!/^\s*text\/html/i.test(n(i, "Content-Type") ?? "") && r) continue;
		let a = e.slice(t + 2), o = (n(i, "Content-Transfer-Encoding") ?? "").trim().toLowerCase(), s = /charset="?([^"\s;]+)/i.exec(n(i, "Content-Type") ?? "")?.[1] ?? "utf-8", c;
		if (o === "base64") {
			let e = atob(a.replace(/[^A-Za-z0-9+/=]/g, ""));
			c = Uint8Array.from(e, (e) => e.charCodeAt(0));
		} else if (o === "quoted-printable") {
			let e = a.replace(/=\n/g, "").replace(/=([0-9A-F]{2})/gi, (e, t) => String.fromCharCode(parseInt(t, 16)));
			c = Uint8Array.from(e, (e) => e.charCodeAt(0));
		} else c = new TextEncoder().encode(a);
		try {
			a = new TextDecoder(s).decode(c);
		} catch {
			a = new TextDecoder().decode(c);
		}
		return a;
	}
	return e;
}
function ju(e, t) {
	let n = e.trimStart(), r = Uc(n);
	if (r) return r;
	if (mn(n)) return "svg";
	if (/^<(!doctype\s+html|html|head|body)[\s>]/i.test(n) || n[0] === "<" && /<\/(p|div|h[1-6]|table|ul|ol|li|span|a|b|i|em|strong)>/i.test(n)) return "html";
	let i = n.split(/\r\n|\r|\n/);
	t || i.pop();
	let a = i.filter((e) => e.trim()).slice(0, 20);
	if (a.length >= 2) {
		let e = $i(a[0]), t = (t) => ea(t, e)[0]?.length ?? 0, n = t(a[0]);
		if (n >= 2 && a.every((e) => t(e) === n)) return e === "	" ? "tsv" : "csv";
	}
	return "text";
}
function Mu(e, t, n, r, i) {
	if (n[0] === 80 && n[1] === 75 || n[0] === 208 && n[1] === 207) return null;
	let a = xu(e);
	if (_u.has(a)) {
		if (!gu.has(a) || !n.length || Cu(n) || !Du(n)) return null;
		let e = Ou(n, t), i = Ce(e);
		if (i) throw Error(i);
		return ku(e) ? "html" : ju(e, r);
	}
	let o = Su(e), s = i ? "code" : hu[a] ?? (o ? hu[xu(o)] : void 0);
	if (Cu(n)) {
		if (s) return s;
		throw Error(`${e ? `“${e}”` : "The file"} is a gzip file: only gzip-compressed CSV / text / Markdown / HTML / SVG and diagram files open (.svgz, .csv.gz…)`);
	}
	if (!Du(n)) {
		if (s) {
			let t = xe(n);
			throw Error(`“${e}” is ${t ? `${t}, not a text file` : "not a text file"}`);
		}
		return null;
	}
	if (s) return s;
	if (!n.length) return null;
	let c = vu[(t ?? "").split(";")[0].trim().toLowerCase()];
	if (c === "text") {
		let e = new TextDecoder().decode(n);
		return Uc(e) ?? (mn(e) ? "svg" : c);
	}
	return c ?? ju(new TextDecoder().decode(n), r);
}
var Nu = (e, t = !0) => Ht(e, t).map((e) => ({
	heading: e.heading,
	list: e.list,
	...e.start === void 0 ? {} : { start: e.start },
	runs: e.runs.flatMap((e) => e.t === "text" ? [{
		text: e.text,
		set: e.d,
		href: e.href
	}] : e.t === "ref" && e.math ? [{
		text: "",
		math: e.math
	}] : [])
}));
function Pu(e, t) {
	try {
		return Gc(e, t).map((t) => ({
			runs: [],
			align: "center",
			image: {
				...t,
				alt: `${Bc[e]} diagram`
			}
		}));
	} catch (n) {
		let r = n.message || "unknown error";
		return [{ runs: [{
			text: `${Bc[e]} diagram not drawn: ${r}`,
			set: {
				i: !0,
				color: "#9c2a2a"
			}
		}] }, { runs: [{
			text: t.replace(/\s+$/, ""),
			set: {
				font: "Courier New",
				sz: 10
			}
		}] }];
	}
}
function Fu(e, t) {
	for (let n of t) e.push(n);
}
function Iu(e) {
	let t = /^([ \t]*)(`{3,}|~{3,})[ \t]*([^\s`]*)/.exec(e);
	return t ? {
		indent: t[1].length,
		mark: t[2],
		lang: t[3]
	} : null;
}
function Lu(e, t) {
	let n = e.trim();
	if (n.length < t.mark.length) return !1;
	for (let e = 0; e < n.length; e++) if (n[e] !== t.mark[0]) return !1;
	return !0;
}
function Ru(e, t) {
	let n = t.map((t) => {
		let n = 0;
		for (; n < e.indent && t[n] === " ";) n++;
		return t.slice(n);
	}).join("\n");
	return {
		runs: n ? [{ text: n }] : [],
		code: e.lang
	};
}
function zu(e, t = !0) {
	let n = e.replace(/^﻿/, "").split(/\r\n|\r|\n/), r = [], i = [], a = () => {
		i.length && Fu(r, Nu(va(i.join("\n")), t)), i = [];
	};
	for (let e = 0; e < n.length; e++) {
		let t = Iu(n[e]);
		if (!t) {
			i.push(n[e]);
			continue;
		}
		let o = e + 1;
		for (; o < n.length && !Lu(n[o], t);) o++;
		let s = zc[t.lang.toLowerCase()];
		a(), s ? Fu(r, Pu(s, n.slice(e + 1, o).join("\n"))) : r.push(Ru(t, n.slice(e + 1, o))), e = o;
	}
	return a(), r;
}
var Bu = /<(pre|div)\b[^>]*\bclass\s*=\s*["'][^"']*\b(mermaid|plantuml|graphviz)\b[^"']*["'][^>]*>([\s\S]*?)<\/\1>|<pre\b[^>]*>\s*<code\b[^>]*\bclass\s*=\s*["'][^"']*\blang(?:uage)?-([\w-]+)[^"']*["'][^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi;
function Vu(e, t = !0) {
	let n = [], r = 0;
	for (let i of e.matchAll(Bu)) {
		let a = zc[(i[2] ?? i[4]).toLowerCase()];
		a && (Fu(n, Nu(e.slice(r, i.index), t)), Fu(n, Pu(a, sn((i[3] ?? i[5]).replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")))), r = i.index + i[0].length);
	}
	return Fu(n, Nu(e.slice(r), t)), n;
}
function Hu(e) {
	try {
		return [{
			runs: [],
			align: "center",
			image: bn(e)
		}];
	} catch (t) {
		return [{ runs: [{
			text: `SVG picture not drawn: ${t.message}`,
			set: {
				i: !0,
				color: "#9c2a2a"
			}
		}] }, { runs: [{
			text: e.replace(/\s+$/, ""),
			set: {
				font: "Courier New",
				sz: 10
			}
		}] }];
	}
}
function Uu(e) {
	return ja(e, { landscape: e.some((e) => e.image && e.image.w > 640 && e.image.w > e.image.h * 1.25) });
}
function Wu(e, t, n = "", r = "") {
	switch (t) {
		case "csv":
		case "tsv": {
			let r = t === "tsv" ? "	" : $i(e);
			return aa(ea(e, r), (Su(n) ?? n).replace(/\.[^./\\]+$/, "") || "Sheet1", r === ";");
		}
		case "text": return ja(oa(e));
		case "markdown": return ja(zu(e));
		case "html": return ja(Vu(e));
		case "svg": return Uu(Hu(e));
		case "mermaid":
		case "plantuml":
		case "graphviz": return Uu(Pu(t, e));
		case "code": {
			let t = e.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
			return ja([{
				runs: t ? [{ text: t }] : [],
				code: r
			}]);
		}
	}
}
// src/core/xlsx/formula/types.ts
var Gu = [
	"#NULL!",
	"#DIV/0!",
	"#VALUE!",
	"#REF!",
	"#NAME?",
	"#NUM!",
	"#N/A"
], Ku = {
	"#SPILL!": 9,
	"#CALC!": 14
}, qu = class {
	code;
	constructor(e) {
		this.code = e;
	}
	toString() {
		return this.code;
	}
}, Ju = class extends Error {}, Yu = class extends Ju {}, Xu = 1048575, Zu = 268435455, Qu = 16383, $u = {
	DIV0: new qu("#DIV/0!"),
	VALUE: new qu("#VALUE!"),
	REF: new qu("#REF!"),
	NAME: new qu("#NAME?"),
	NA: new qu("#N/A"),
	NUM: new qu("#NUM!"),
	NULL: new qu("#NULL!"),
	SPILL: new qu("#SPILL!"),
	CALC: new qu("#CALC!")
};
// src/core/xlsx/formula/refs.ts
function ed(e) {
	let t = "", n = e + 1;
	for (; n > 0;) {
		let e = (n - 1) % 26;
		t = String.fromCharCode(65 + e) + t, n = Math.floor((n - 1) / 26);
	}
	return t;
}
function td(e) {
	let t = 0, n = e.toUpperCase();
	for (let e = 0; e < n.length; e++) t = t * 26 + (n.charCodeAt(e) - 64);
	return t - 1;
}
function nd(e, t) {
	return e === void 0 || t === void 0 ? e === t : e.toLowerCase() === t.toLowerCase();
}
function rd(e) {
	return /^[A-Za-z_\u00A1-\uFFFF][\w.\u00A1-\uFFFF]*$/.test(e) && !/^[A-Za-z]{1,3}\d+$/.test(e) && !/^(R\d*C?\d*|C\d*)$/i.test(e) && !/^(TRUE|FALSE)$/i.test(e) ? e : `'${e.replace(/'/g, "''")}'`;
}
var id = (e, t, n, r) => `${r ? "$" : ""}${ed(t)}${n ? "$" : ""}${e + 1}`;
function ad(e, t) {
	let n = e.sheet === void 0 ? "" : `${t ?? rd(e.sheet)}!`;
	switch (e.kind) {
		case "cell": return n + id(e.r0, e.c0, e.ar0, e.ac0);
		case "area": return `${n}${id(e.r0, e.c0, e.ar0, e.ac0)}:${id(e.r1, e.c1, e.ar1, e.ac1)}`;
		case "cols": return `${n}${e.ac0 ? "$" : ""}${ed(e.c0)}:${e.ac1 ? "$" : ""}${ed(e.c1)}`;
		case "rows": return `${n}${e.ar0 ? "$" : ""}${e.r0 + 1}:${e.ar1 ? "$" : ""}${e.r1 + 1}`;
	}
}
function od(e) {
	return e.r0 > e.r1 && ([e.r0, e.r1] = [e.r1, e.r0], [e.ar0, e.ar1] = [e.ar1, e.ar0]), e.c0 > e.c1 && ([e.c0, e.c1] = [e.c1, e.c0], [e.ac0, e.ac1] = [e.ac1, e.ac0]), e;
}
function sd(e, t = Xu) {
	return e.r0 >= 0 && e.c0 >= 0 && e.r1 <= t && e.c1 <= 16383 && e.r1 >= 0 && e.c1 >= 0;
}
// src/core/xlsx/formula/lexer.ts
var cd = class extends Error {
	pos;
	constructor(e, t) {
		super(e), this.pos = t, this.name = "FormulaSyntaxError";
	}
}, ld = [
	["#DIV/0!", "#DIV/0!"],
	["#VALUE!", "#VALUE!"],
	["#REF!", "#REF!"],
	["#NAME?", "#NAME?"],
	["#N/A", "#N/A"],
	["#NUM!", "#NUM!"],
	["#NULL!", "#NULL!"],
	["#SPILL!", "#SPILL!"],
	["#CALC!", "#CALC!"]
], ud = /[\w.$\\\u00A1-\uFFFF]/, dd = /(\$?)([A-Za-z]{1,3})(\$?)(\d+):(\$?)([A-Za-z]{1,3})(\$?)(\d+)/y, fd = /(\$?)([A-Za-z]{1,3})(\$?)(\d+)/y, pd = /(\$?)([A-Za-z]{1,3}):(\$?)([A-Za-z]{1,3})/y, md = /(\$?)(\d+):(\$?)(\d+)/y, hd = /(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/y, gd = [
	"_XLFN.",
	"_XLWS.",
	"_XLUDF.",
	"_XLPM."
];
function _d(e, t, n) {
	return e.lastIndex = n, e.exec(t);
}
var vd = (e) => e !== void 0 && ud.test(e);
function yd(e) {
	let t = Number(e) - 1;
	return t >= 0 && t <= 268435455 ? t : -1;
}
function bd(e) {
	let t = td(e);
	return t <= 16383 ? t : -1;
}
function xd(e, t) {
	let n, r = null;
	if (n = _d(dd, e, t)) {
		let [e, t, i, a] = [
			yd(n[4]),
			bd(n[2]),
			yd(n[8]),
			bd(n[6])
		];
		e >= 0 && t >= 0 && i >= 0 && a >= 0 && (r = {
			kind: "area",
			r0: e,
			c0: t,
			r1: i,
			c1: a,
			ac0: !!n[1],
			ar0: !!n[3],
			ac1: !!n[5],
			ar1: !!n[7]
		});
	}
	if (!r && (n = _d(fd, e, t))) {
		let [e, t] = [yd(n[4]), bd(n[2])];
		e >= 0 && t >= 0 && (r = {
			kind: "cell",
			r0: e,
			c0: t,
			r1: e,
			c1: t,
			ac0: !!n[1],
			ar0: !!n[3],
			ac1: !!n[1],
			ar1: !!n[3]
		});
	}
	if (!r && (n = _d(pd, e, t))) {
		let [e, t] = [bd(n[2]), bd(n[4])];
		e >= 0 && t >= 0 && (r = {
			kind: "cols",
			r0: 0,
			c0: e,
			r1: Xu,
			c1: t,
			ac0: !!n[1],
			ar0: !1,
			ac1: !!n[3],
			ar1: !1
		});
	}
	if (!r && (n = _d(md, e, t))) {
		let [e, t] = [yd(n[2]), yd(n[4])];
		e >= 0 && t >= 0 && (r = {
			kind: "rows",
			r0: e,
			c0: 0,
			r1: t,
			c1: Qu,
			ac0: !1,
			ar0: !!n[1],
			ac1: !1,
			ar1: !!n[3]
		});
	}
	if (!r || !n) return null;
	let i = t + n[0].length, a = e[i];
	return vd(a) || a === "(" || a === "!" ? null : {
		ref: od(r),
		end: i
	};
}
function Sd(e, t) {
	let n = e.slice(t, t + 7).toUpperCase();
	for (let [e, r] of ld) if (n.startsWith(e)) return [r, t + e.length];
	return null;
}
function Cd(e) {
	let t = e.toUpperCase();
	for (let e = !0; e;) {
		e = !1;
		for (let n of gd) t.startsWith(n) && (t = t.slice(n.length), e = !0);
	}
	return t;
}
function wd(e, t) {
	let n = 0;
	for (let r = t; r < e.length; r++) {
		let t = e[r];
		if (t === "'") r++;
		else if (t === "[") n++;
		else if (t === "]" && --n === 0) return r + 1;
	}
	return -1;
}
function Td(e) {
	let t = [], n = e.length, r = 0, i = (r, i, a, o) => {
		if (e[i] === "#") {
			let n = Sd(e, i);
			if (!n) throw new cd("bad error literal", i);
			return t.push({
				t: "err",
				v: n[0],
				sheet: a,
				s: r,
				e: n[1]
			}), n[1];
		}
		let s = xd(e, i);
		if (s) return s.ref.sheet = a, t.push({
			t: "ref",
			ref: s.ref,
			sheetText: o,
			s: r,
			e: s.end
		}), s.end;
		let c = i;
		for (; c < n && vd(e[c]);) c++;
		if (c === i) throw new cd("expected reference after !", i);
		return t.push({
			t: "name",
			v: e.slice(i, c),
			sheet: a,
			s: r,
			e: c
		}), c;
	};
	for (; r < n;) {
		let a = e[r], o = r;
		if (a === " " || a === "\n" || a === "\r" || a === "	" || a === "\xA0") {
			for (; r < n && /[\s\u00A0]/.test(e[r]);) r++;
			t.push({
				t: "ws",
				s: o,
				e: r
			});
			continue;
		}
		if (a === "\"") {
			let i = "";
			for (r++;;) {
				if (r >= n) throw new cd("unterminated string", o);
				if (e[r] === "\"") {
					if (e[r + 1] === "\"") {
						i += "\"", r += 2;
						continue;
					}
					r++;
					break;
				}
				i += e[r++];
			}
			t.push({
				t: "str",
				v: i,
				s: o,
				e: r
			});
			continue;
		}
		if (a === "#") {
			let n = Sd(e, r), i = t[t.length - 1];
			if (!n && i && (i.t === "ref" || i.t === "name" || i.t === "punc" && i.v === ")")) {
				t.push({
					t: "op",
					v: "#",
					s: o,
					e: ++r
				});
				continue;
			}
			if (!n) throw new cd("bad error literal", r);
			t.push({
				t: "err",
				v: n[0],
				s: o,
				e: n[1]
			}), r = n[1];
			continue;
		}
		if (a === "'") {
			let t = "", a = r + 1;
			for (;;) {
				if (a >= n) throw new cd("unterminated sheet name", o);
				if (e[a] === "'") {
					if (e[a + 1] === "'") {
						t += "'", a += 2;
						continue;
					}
					break;
				}
				t += e[a++];
			}
			if (e[a + 1] !== "!") throw new cd("expected '!' after sheet name", a + 1);
			r = i(o, a + 2, t, e.slice(r, a + 1));
			continue;
		}
		if (a === "[") {
			let n = /\[\d+\][\w.\u00A1-\uFFFF]+!/y;
			if (n.lastIndex = r, n.exec(e)) {
				let t = n.lastIndex - 1, a = e.slice(r, t);
				r = i(o, t + 1, a, a);
				continue;
			}
			let a = wd(e, r);
			if (a < 0) throw new cd("unexpected '['", r);
			t.push({
				t: "name",
				v: e.slice(r, a),
				s: o,
				e: a
			}), r = a;
			continue;
		}
		if ("(){},;".includes(a)) {
			t.push({
				t: "punc",
				v: a,
				s: o,
				e: ++r
			});
			continue;
		}
		let s = e.slice(r, r + 2);
		if (s === "<=" || s === ">=" || s === "<>") t.push({
			t: "op",
			v: s,
			s: o,
			e: r += 2
		});
		else if ("+-*/^&=<>%:@".includes(a)) t.push({
			t: "op",
			v: a,
			s: o,
			e: ++r
		});
		else if (a >= "0" && a <= "9" || a === "." && /\d/.test(e[r + 1] ?? "") || a === "$" && /\d/.test(e[r + 1] ?? "")) {
			let n = xd(e, r);
			if (n && n.ref.kind === "rows") {
				t.push({
					t: "ref",
					ref: n.ref,
					s: o,
					e: n.end
				}), r = n.end;
				continue;
			}
			let i = _d(hd, e, r);
			if (!i || a === "$") throw new cd("bad number", r);
			r += i[0].length, t.push({
				t: "num",
				v: Number(i[0]),
				s: o,
				e: r
			});
		} else if (vd(a)) {
			let a = r;
			for (; a < n && vd(e[a]);) a++;
			let s = e.slice(r, a);
			if (e[a] === "!") {
				r = i(o, a + 1, s, s);
				continue;
			}
			if (e[a] === ":") {
				let t = /:[\w.\u00A1-\uFFFF]+!/y;
				if (t.lastIndex = a, t.exec(e)) {
					let n = e.slice(r, t.lastIndex - 1);
					r = i(o, t.lastIndex, n, n);
					continue;
				}
			}
			if (e[a] === "(") {
				t.push({
					t: "func",
					v: Cd(s),
					s: o,
					e: a
				}), r = a;
				continue;
			}
			let c = xd(e, r);
			if (c) {
				t.push({
					t: "ref",
					ref: c.ref,
					s: o,
					e: c.end
				}), r = c.end;
				continue;
			}
			let l = s.toUpperCase();
			if (l === "TRUE" || l === "FALSE") {
				t.push({
					t: "bool",
					v: l === "TRUE",
					s: o,
					e: a
				}), r = a;
				continue;
			}
			if (e[a] === "[" && (a = wd(e, a), a < 0)) throw new cd("unterminated [", r);
			t.push({
				t: "name",
				v: e.slice(r, a),
				s: o,
				e: a
			}), r = a;
		} else throw new cd(`unexpected character '${a}'`, r);
	}
	return t;
}
function Ed(e) {
	let t;
	try {
		t = Td(e.trim()).filter((e) => e.t !== "ws");
	} catch {
		return null;
	}
	let n = t[0];
	if (!n || n.t !== "ref") return null;
	if (t.length === 1) return n.ref;
	let r = t[1], i = t[2];
	return t.length !== 3 || r.t !== "op" || r.v !== ":" || i.t !== "ref" || i.ref.sheet !== void 0 && (n.ref.sheet ?? "").toLowerCase() !== i.ref.sheet.toLowerCase() ? null : od({
		...n.ref,
		kind: "area",
		r0: Math.min(n.ref.r0, i.ref.r0),
		c0: Math.min(n.ref.c0, i.ref.c0),
		r1: Math.max(n.ref.r1, i.ref.r1),
		c1: Math.max(n.ref.c1, i.ref.c1)
	});
}
// src/core/xlsx/formula/parser.ts
var Dd = /* @__PURE__ */ new Set([
	"=",
	"<>",
	"<",
	">",
	"<=",
	">="
]), Od = /* @__PURE__ */ new Set([
	"OFFSET",
	"INDEX",
	"INDIRECT",
	"ANCHORARRAY",
	" "
]), kd = 256, Ad = 4096, jd = (e) => e.type === "ref" || e.type === "range" || e.type === "name" || e.type === "union" || e.type === "call" && Od.has(e.name), Md = class {
	toks;
	spaced;
	i = 0;
	constructor(e, t = []) {
		this.toks = e, this.spaced = t;
	}
	nest = 0;
	ops = 0;
	deeper() {
		++this.ops > Ad && this.fail("too many operators");
	}
	peek() {
		return this.toks[this.i];
	}
	isOp(...e) {
		let t = this.toks[this.i];
		return t && t.t === "op" && e.includes(t.v) ? t.v : void 0;
	}
	isPunc(e) {
		let t = this.toks[this.i];
		return !!t && t.t === "punc" && t.v === e;
	}
	fail(e) {
		let t = this.toks[this.i];
		throw new cd(e, t ? t.s : -1);
	}
	expectPunc(e) {
		this.isPunc(e) || this.fail(`expected '${e}'`), this.i++;
	}
	expr() {
		++this.nest > kd && this.fail("nested too deep");
		let e = this.concat();
		for (let t = this.cmpOp(); t; t = this.cmpOp()) this.i++, this.deeper(), e = {
			type: "binary",
			op: t,
			left: e,
			right: this.concat()
		};
		return this.nest--, e;
	}
	cmpOp() {
		let e = this.peek();
		return e && e.t === "op" && Dd.has(e.v) ? e.v : void 0;
	}
	concat() {
		let e = this.add();
		for (; this.isOp("&");) this.i++, this.deeper(), e = {
			type: "binary",
			op: "&",
			left: e,
			right: this.add()
		};
		return e;
	}
	add() {
		let e = this.mul();
		for (let t = this.isOp("+", "-"); t; t = this.isOp("+", "-")) this.i++, this.deeper(), e = {
			type: "binary",
			op: t,
			left: e,
			right: this.mul()
		};
		return e;
	}
	mul() {
		let e = this.pow();
		for (let t = this.isOp("*", "/"); t; t = this.isOp("*", "/")) this.i++, this.deeper(), e = {
			type: "binary",
			op: t,
			left: e,
			right: this.pow()
		};
		return e;
	}
	pow() {
		let e = this.postfix();
		for (; this.isOp("^");) this.i++, this.deeper(), e = {
			type: "binary",
			op: "^",
			left: e,
			right: this.postfix()
		};
		return e;
	}
	postfix() {
		let e = this.unary();
		for (; this.isOp("%");) this.i++, this.deeper(), e = {
			type: "percent",
			arg: e
		};
		return e;
	}
	unary() {
		let e = this.isOp("-", "+");
		return e ? (this.i++, this.deeper(), {
			type: "unary",
			op: e,
			arg: this.unary()
		}) : this.isOp("@") ? (this.i++, this.deeper(), {
			type: "call",
			name: "SINGLE",
			args: [this.unary()]
		}) : this.intersect();
	}
	intersect() {
		let e = this.range();
		for (;;) {
			let t = this.toks[this.i];
			if (!t || !this.spaced[this.i] || !jd(e) || !(t.t === "ref" || t.t === "name" || t.t === "func" || t.t === "punc" && t.v === "(")) return e;
			this.deeper(), e = {
				type: "call",
				name: " ",
				args: [e, this.range()]
			};
		}
	}
	range() {
		let e = this.spilled();
		for (; this.isOp(":");) this.i++, this.deeper(), e = {
			type: "range",
			left: e,
			right: this.spilled()
		};
		return e;
	}
	spilled() {
		let e = this.primary();
		for (; this.isOp("#");) this.i++, this.deeper(), e = {
			type: "call",
			name: "ANCHORARRAY",
			args: [e]
		};
		return e;
	}
	primary() {
		let e = this.peek();
		switch (e || this.fail("unexpected end of formula"), this.i++, e.t) {
			case "num": return {
				type: "num",
				value: e.v
			};
			case "str": return {
				type: "str",
				value: e.v
			};
			case "bool": return {
				type: "bool",
				value: e.v
			};
			case "err": return {
				type: "err",
				code: e.v
			};
			case "ref": return {
				type: "ref",
				ref: e.ref
			};
			case "name": return e.sheet === void 0 ? {
				type: "name",
				name: e.v
			} : {
				type: "name",
				name: e.v,
				sheet: e.sheet
			};
			case "func": return this.expectPunc("("), this.called({
				type: "call",
				name: e.v,
				args: this.args()
			});
			case "punc":
				if (e.v === "(") {
					let e = this.expr();
					if (!this.isPunc(",")) return this.expectPunc(")"), this.called(e);
					let t = [e];
					for (; this.isPunc(",");) this.i++, t.push(this.expr());
					return this.expectPunc(")"), {
						type: "union",
						items: t
					};
				}
				if (e.v === "{") return this.array();
		}
		return this.i--, this.fail("unexpected token");
	}
	called(e) {
		for (; this.isPunc("(");) this.i++, this.deeper(), e = {
			type: "invoke",
			fn: e,
			args: this.args()
		};
		return e;
	}
	args() {
		let e = [];
		if (this.isPunc(")")) return this.i++, e;
		for (;;) {
			if (e.push(this.isPunc(",") || this.isPunc(")") ? { type: "missing" } : this.expr()), this.isPunc(")")) return this.i++, e;
			this.expectPunc(",");
		}
	}
	array() {
		let e = [[]];
		for (;;) {
			e[e.length - 1].push(this.arrayItem());
			let t = this.peek();
			if (t && t.t === "punc" || this.fail("bad array constant"), this.i++, t.v === "}") break;
			t.v === ";" ? e.push([]) : t.v !== "," && this.fail("bad array constant");
		}
		return e.some((t) => t.length !== e[0].length) && this.fail("array rows differ in length"), {
			type: "array",
			rows: e
		};
	}
	arrayItem() {
		let e = this.isOp("-", "+");
		e && this.i++;
		let t = this.peek();
		return t || this.fail("bad array constant"), this.i++, t.t === "num" ? e === "-" ? -t.v : t.v : (e && this.fail("bad array constant"), t.t === "str" || t.t === "bool" ? t.v : t.t === "err" ? new qu(t.v) : (this.i--, this.fail("bad array constant")));
	}
};
function Nd(e) {
	let t = e.startsWith("=") ? e.slice(1) : e, n = [], r = [], i = !1;
	for (let e of Td(t)) e.t === "ws" ? i = !0 : (n.push(e), r.push(i), i = !1);
	if (!n.length) throw new cd("empty formula", 0);
	let a = new Md(n, r), o = a.expr();
	if (a.i < n.length) throw new cd("unexpected token", n[a.i].s);
	return o;
}
// src/core/xlsx/formula/transform.ts
function Pd(e, t) {
	let n = e.startsWith("=") ? "=" : "", r = e.slice(n.length), i;
	try {
		i = Td(r);
	} catch {
		return e;
	}
	let a = n, o = 0;
	for (let e of i) {
		let n = t(e);
		n !== void 0 && (a += r.slice(o, e.s) + n, o = e.e);
	}
	return a + r.slice(o);
}
var Fd = (e) => (e.ref.sheet === void 0 ? "" : `${e.sheetText ?? rd(e.ref.sheet)}!`) + "#REF!";
function Id(e, t, n) {
	let r = { ...e.ref };
	return r.kind !== "cols" && (r.ar0 || (r.r0 += t), r.ar1 || (r.r1 += t)), r.kind !== "rows" && (r.ac0 || (r.c0 += n), r.ac1 || (r.c1 += n)), sd(r, e.ref.r1 > 1048575 ? 268435455 : 1048575) ? ad(od(r), e.sheetText) : Fd(e);
}
function Ld(e, t, n) {
	return !t && !n ? e : Pd(e, (e) => e.t === "ref" ? Id(e, t, n) : void 0);
}
function Rd(e) {
	let t = e.startsWith("=") ? "=" : "", n = e.slice(t.length), r;
	try {
		r = Td(n).filter((e) => e.t === "ref");
	} catch {
		return () => e;
	}
	let i = [], a = 0;
	for (let e of r) i.push(n.slice(a, e.s)), a = e.e;
	let o = n.slice(a);
	return (n, a) => {
		if (!n && !a) return e;
		let s = t;
		for (let e = 0; e < r.length; e++) s += i[e] + Id(r[e], n, a);
		return s + o;
	};
}
function zd(e, t, n, r, i) {
	if (r > 0) return e >= n && (e += r), t >= n && (t += r), e > i ? null : [e, Math.min(t, i)];
	let a = -r, o = n + a;
	return t < n ? [e, t] : e >= o ? [e - a, t - a] : e >= n && t < o ? null : [e < n ? e : n, t >= o ? t - a : n - 1];
}
function Bd(e, t) {
	if (!t.delta) return e;
	let n = (e) => {
		if (t.sheet === void 0) return e === void 0 || t.formulaSheet !== void 0 && nd(e, t.formulaSheet);
		let n = e ?? t.formulaSheet;
		return n === void 0 || nd(n, t.sheet);
	};
	return Pd(e, (e) => {
		if (e.t !== "ref" || !n(e.ref.sheet)) return;
		let r = { ...e.ref };
		if (t.axis === "row") {
			if (r.kind === "cols") return;
			let n = zd(r.r0, r.r1, t.at, t.delta, r.r1 > 1048575 ? Zu : Xu);
			if (!n) return Fd(e);
			[r.r0, r.r1] = n;
		} else {
			if (r.kind === "rows") return;
			let n = zd(r.c0, r.c1, t.at, t.delta, Qu);
			if (!n) return Fd(e);
			[r.c0, r.c1] = n;
		}
		if (r.r0 !== e.ref.r0 || r.r1 !== e.ref.r1 || r.c0 !== e.ref.c0 || r.c1 !== e.ref.c1) return ad(r, e.sheetText);
	});
}
function Vd(e, t, n, r = n) {
	return Pd(e, (e) => {
		if (e.t !== "ref") return;
		let i = e.ref, a = i.sheet ?? r, o = nd(a, t.from) && (i.kind === "cell" || i.kind === "area") && i.r0 >= t.r0 && i.r1 <= t.r1 && i.c0 >= t.c0 && i.c1 <= t.c1, s = o ? t.to : a, c = nd(s, n);
		return !o && i.sheet === void 0 === c ? void 0 : ad({
			...o ? {
				...i,
				r0: i.r0 + t.dr,
				r1: i.r1 + t.dr,
				c0: i.c0 + t.dc,
				c1: i.c1 + t.dc
			} : { ...i },
			sheet: c ? void 0 : s
		}, !c && i.sheet !== void 0 && nd(i.sheet, s) ? e.sheetText : void 0);
	});
}
function Hd(e, t) {
	if (nd(e, t)) return !0;
	let n = e.indexOf(":");
	return n > 0 && (nd(e.slice(0, n), t) || nd(e.slice(n + 1), t));
}
function Ud(e, t) {
	return Pd(e, (e) => {
		if (e.t === "ref" && e.ref.sheet !== void 0 && Hd(e.ref.sheet, t) || (e.t === "err" || e.t === "name") && e.sheet !== void 0 && nd(e.sheet, t)) return "#REF!";
	});
}
function Wd(e, t, n) {
	let r = `${rd(n)}!`;
	return Pd(e, (e) => {
		if (e.t === "ref" && e.ref.sheet !== void 0 && nd(e.ref.sheet, t)) return ad({
			...e.ref,
			sheet: n
		});
		if (e.t === "ref" && e.ref.sheet !== void 0 && e.ref.sheet.includes(":") && Hd(e.ref.sheet, t)) {
			let r = e.ref.sheet.indexOf(":"), i = [e.ref.sheet.slice(0, r), e.ref.sheet.slice(r + 1)].map((e) => nd(e, t) ? n : e);
			return ad({
				...e.ref,
				sheet: i.join(":")
			});
		}
		if ((e.t === "err" || e.t === "name") && e.sheet !== void 0 && nd(e.sheet, t)) return r + e.v;
	});
}
var Gd = new Set("ACOT ACOTH AGGREGATE ARABIC ARRAYTOTEXT BASE BETA.DIST BETA.INV BINOM.DIST BINOM.DIST.RANGE BINOM.INV BITAND BITLSHIFT BITOR BITRSHIFT BITXOR BYCOL BYROW CEILING.MATH CEILING.PRECISE CHISQ.DIST CHISQ.DIST.RT CHISQ.INV CHISQ.INV.RT CHISQ.TEST CHOOSECOLS CHOOSEROWS COMBINA CONCAT CONFIDENCE.NORM CONFIDENCE.T COT COTH COVARIANCE.P COVARIANCE.S CSC CSCH DAYS DECIMAL DROP ERF.PRECISE ERFC.PRECISE EXPAND EXPON.DIST F.DIST F.DIST.RT F.INV F.INV.RT F.TEST FILTERXML FLOOR.MATH FLOOR.PRECISE FORECAST.ETS FORECAST.ETS.CONFINT FORECAST.ETS.SEASONALITY FORECAST.ETS.STAT FORECAST.LINEAR FORMULATEXT GAMMA GAMMA.DIST GAMMA.INV GAMMALN.PRECISE GAUSS HSTACK HYPGEOM.DIST IFNA IFS IMAGE IMCOSH IMCOT IMCSC IMCSCH IMSEC IMSECH IMSINH IMTAN ISFORMULA ISOMITTED ISOWEEKNUM LAMBDA LET LOGNORM.DIST LOGNORM.INV MAKEARRAY MAP MAXIFS MINIFS MODE.MULT MODE.SNGL MUNIT NEGBINOM.DIST NORM.DIST NORM.INV NORM.S.DIST NORM.S.INV NUMBERVALUE PDURATION PERCENTILE.EXC PERCENTILE.INC PERCENTRANK.EXC PERCENTRANK.INC PERMUTATIONA PHI POISSON.DIST QUARTILE.EXC QUARTILE.INC QUERYSTRING RANDARRAY RANK.AVG RANK.EQ REDUCE RRI SCAN SEC SECH SEQUENCE SHEET SHEETS SINGLE SKEW.P SORTBY STDEV.P STDEV.S SWITCH T.DIST T.DIST.2T T.DIST.RT T.INV T.INV.2T T.TEST TAKE TEXTAFTER TEXTBEFORE TEXTJOIN TEXTSPLIT TOCOL TOROW UNICHAR UNICODE UNIQUE VALUETOTEXT VAR.P VAR.S VSTACK WEBSERVICE WEIBULL.DIST WRAPCOLS WRAPROWS XLOOKUP XMATCH XOR Z.TEST ANCHORARRAY GROUPBY PIVOTBY PERCENTOF TRIMRANGE REGEXTEST REGEXEXTRACT REGEXREPLACE TRANSLATE DETECTLANGUAGE STOCKHISTORY".split(" ")), Kd = /* @__PURE__ */ new Set(["FILTER", "SORT"]);
function qd(e) {
	if (!e.includes("@") && !e.includes("#")) return e;
	let t = e.startsWith("=") ? "=" : "", n = e.slice(t.length), r;
	try {
		r = Td(n);
	} catch {
		return e;
	}
	let i = r.filter((e) => e.t !== "ws"), a = (e) => {
		let t = (e) => {
			let t = 0;
			for (; e < i.length; e++) {
				let n = i[e];
				if (n.t === "punc") {
					if (n.v === "(") t++;
					else if (n.v === ")" && --t === 0) return e + 1;
				}
			}
			return i.length;
		}, n = i[e];
		if (!n) return e;
		let r = e + 1;
		n.t === "op" && n.v === "@" ? r = a(e + 1) : (n.t === "func" || n.t === "punc" && n.v === "(") && (r = t(e));
		let o = i[r];
		return o && o.t === "op" && o.v === ":" ? a(r + 1) : r;
	}, o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Set();
	for (let t = 0; t < i.length; t++) {
		let n = i[t];
		if (n.t === "op" && n.v === "#") {
			let r = t - 1;
			if (i[r]?.t === "punc" && i[r].v === ")") {
				let e = 0;
				for (; r >= 0; r--) {
					let t = i[r];
					if (t.t === "punc") {
						if (t.v === ")") e++;
						else if (t.v === "(" && --e === 0) break;
					}
				}
				r > 0 && i[r - 1].t === "func" && r--;
			}
			if (r < 0) return e;
			c.set(i[r], (c.get(i[r]) ?? 0) + 1), l.add(n);
			continue;
		}
		if (n.t !== "op" || n.v !== "@") continue;
		let r = i[a(t + 1) - 1];
		if (!r || r === n) return e;
		o.add(n), s.set(r, (s.get(r) ?? 0) + 1);
	}
	if (!o.size && !l.size) return e;
	let u = t, d = 0;
	for (let e of i) u += n.slice(d, e.s), u += "_xlfn.ANCHORARRAY(".repeat(c.get(e) ?? 0), u += o.has(e) ? "_xlfn.SINGLE(" : l.has(e) ? ")" : n.slice(e.s, e.e), u += ")".repeat(s.get(e) ?? 0), d = e.e;
	return u + n.slice(d);
}
function Jd(e, t = /* @__PURE__ */ new Set()) {
	let n = (e) => {
		e?.type === "name" && e.sheet === void 0 && t.add(e.name.replace(/^\[|\]$/g, "").trim().toLowerCase());
	};
	switch (e.type) {
		case "call":
			if (e.name === "LET") for (let t = 0; t + 1 < e.args.length; t += 2) n(e.args[t]);
			else e.name === "LAMBDA" && e.args.slice(0, -1).forEach(n);
			e.args.forEach((e) => Jd(e, t));
			break;
		case "invoke":
			Jd(e.fn, t), e.args.forEach((e) => Jd(e, t));
			break;
		case "unary":
		case "percent":
			Jd(e.arg, t);
			break;
		case "binary":
		case "range":
			Jd(e.left, t), Jd(e.right, t);
			break;
		case "union": e.items.forEach((e) => Jd(e, t));
	}
	return t;
}
function Yd(e) {
	if (!/\b(?:LET|LAMBDA)\s*\(/i.test(e)) return e;
	let t;
	try {
		t = Jd(Nd(e));
	} catch {
		return e;
	}
	if (!t.size) return e;
	let n = +!!e.startsWith("=");
	return Pd(e, (r) => {
		let i = e.slice(r.s + n, r.e + n);
		if (r.t === "name" && r.sheet === void 0 && !/^\[?_xlpm\./i.test(i)) {
			let e = /^\[.*\]$/.test(i), n = e ? i.slice(1, -1).trim() : i;
			if (t.has(n.toLowerCase())) return e ? `[_xlpm.${n}]` : `_xlpm.${n}`;
		}
		if (r.t === "func" && !i.startsWith("_") && t.has(i.toLowerCase())) return `_xlpm.${i}`;
	});
}
function Xd(e, t) {
	if (!e.includes("[@") && !(t !== void 0 && e.includes("["))) return e;
	let n;
	if (/\bLAMBDA\s*\(/i.test(e)) try {
		n = Jd(Nd(e));
	} catch {
		return e;
	}
	return Pd(e, (e) => {
		if (e.t !== "name" || e.sheet !== void 0) return;
		let r = e.v.indexOf("[");
		if (r < 0 || !e.v.endsWith("]") || r === 0 && n?.has(e.v.slice(1, -1).trim().toLowerCase())) return;
		let i = r > 0 ? e.v.slice(0, r) : t;
		if (i === void 0) return;
		let a = e.v.slice(r + 1, -1).trim();
		if (!a.startsWith("@")) return r > 0 ? void 0 : `${i}[${a}]`;
		let o = a.slice(1).trim();
		return `${i}[${o === "" ? "#This Row" : `[#This Row],${o.startsWith("[") ? o : `[${o}]`}`}]`;
	});
}
function Zd(e, t) {
	return e = Yd(qd(Xd(e, t))), /[A-Za-z]\(/.test(e) ? Pd(e, (t) => {
		if (t.t !== "func") return;
		let n = e.slice(e.startsWith("=") ? t.s + 1 : t.s, e.startsWith("=") ? t.e + 1 : t.e);
		if (!n.startsWith("_")) {
			if (Gd.has(t.v)) return `_xlfn.${n}`;
			if (Kd.has(t.v)) return `_xlfn._xlws.${n}`;
		}
	}) : e;
}
function Qd(e) {
	if (!/(?:SINGLE|ANCHORARRAY)\(/i.test(e)) return e;
	let t = e.startsWith("=") ? e.slice(1) : e, n;
	try {
		n = Td(t).filter((e) => e.t !== "ws");
	} catch {
		return e;
	}
	let r = (e, t) => {
		let n = 0;
		for (let r = t + 1; r < e.length; r++) {
			let t = e[r];
			if (t.t === "punc") {
				if (t.v === "(") n++;
				else if (t.v === ")" && --n === 0) return r;
			}
		}
		return -1;
	}, i = /* @__PURE__ */ new Map();
	for (let e = 0; e < n.length; e++) {
		let t = n[e];
		if (t.t !== "func" || t.v !== "SINGLE" && t.v !== "ANCHORARRAY") continue;
		let a = r(n, e);
		if (a < 0) continue;
		let o = n.slice(e + 2, a), s = o.length === 1 && (o[0].t === "ref" || o[0].t === "name"), c = o.length > 2 && o[0].t === "func" && r(o, 0) === o.length - 1;
		(t.v === "ANCHORARRAY" ? !s : !s && !c) || (i.set(t.s, t.v === "SINGLE" ? "@" : ""), i.set(n[e + 1].s, ""), i.set(n[a].s, t.v === "SINGLE" ? "" : "#"));
	}
	return i.size ? Pd(e, (e) => i.get(e.s)) : e;
}
function $d(e) {
	return !e.includes("_xl") && !e.includes("_XL") ? e : Qd(ef(e));
}
function ef(e) {
	return Pd(e, (t) => {
		let n = e.slice(e.startsWith("=") ? t.s + 1 : t.s, e.startsWith("=") ? t.e + 1 : t.e);
		if (t.t === "name" && t.sheet === void 0 && /_xlpm\./i.test(n)) return n.replace(/^(\[?)_xlpm\./i, "$1");
		if (t.t !== "func") return;
		let r = n.replace(/^(?:_xlfn\.|_xlws\.|_xludf\.|_xlpm\.)+/i, "");
		return r === n ? void 0 : r;
	});
}
var tf = /* @__PURE__ */ new Set([
	"INDIRECT",
	"OFFSET",
	"NOW",
	"TODAY",
	"RAND",
	"RANDBETWEEN",
	"RANDARRAY",
	"ANCHORARRAY"
]);
function nf(e) {
	switch (e.type) {
		case "call": return tf.has(e.name) || e.args.some(nf);
		case "invoke": return nf(e.fn) || e.args.some(nf);
		case "unary":
		case "percent": return nf(e.arg);
		case "binary":
		case "range": return nf(e.left) || nf(e.right);
		case "union": return e.items.some(nf);
		default: return !1;
	}
}
function rf(e) {
	let t = e.sheet === void 0 ? {} : { sheet: e.sheet };
	return e.kind === "cell" ? {
		...t,
		r: e.r0,
		c: e.c0,
		absR: e.ar0,
		absC: e.ac0
	} : {
		...t,
		r0: e.r0,
		c0: e.c0,
		r1: e.r1,
		c1: e.c1
	};
}
function af(e) {
	let t = [], n = (e) => {
		switch (e.type) {
			case "ref":
				t.push(rf(e.ref));
				break;
			case "range":
				if (e.left.type === "ref" && e.right.type === "ref" && nd(e.left.ref.sheet, e.right.ref.sheet)) {
					let n = e.left.ref, r = e.right.ref;
					t.push(rf({
						...n,
						kind: "area",
						r0: Math.min(n.r0, r.r0),
						c0: Math.min(n.c0, r.c0),
						r1: Math.max(n.r1, r.r1),
						c1: Math.max(n.c1, r.c1)
					}));
				} else n(e.left), n(e.right);
				break;
			case "unary":
			case "percent":
				n(e.arg);
				break;
			case "binary":
				n(e.left), n(e.right);
				break;
			case "union":
				e.items.forEach(n);
				break;
			case "call":
				e.args.forEach(n);
				break;
			case "invoke": n(e.fn), e.args.forEach(n);
		}
	};
	return n(e), t;
}
function of(e) {
	let t = [], n = (e) => {
		switch (e.type) {
			case "name":
				t.push({
					name: e.name,
					sheet: e.sheet,
					call: !1
				});
				break;
			case "unary":
			case "percent":
				n(e.arg);
				break;
			case "binary":
			case "range":
				n(e.left), n(e.right);
				break;
			case "union":
				e.items.forEach(n);
				break;
			case "call":
				t.push({
					name: e.name,
					call: !0
				}), e.args.forEach(n);
				break;
			case "invoke": n(e.fn), e.args.forEach(n);
		}
	};
	return n(e), t;
}
// src/core/number-input.ts
var sf = "$€£¥₫₩₹₽₱฿", cf = [
	" ",
	"\xA0",
	" ",
	" "
], lf = ["'", "’"], uf = /[\u061c\u200e\u200f]/g, df = {
	decimal: ".",
	group: [","],
	primary: 3,
	secondary: 3,
	minus: ["-"],
	percent: ["%"],
	percentSpace: !1
};
function ff(e) {
	if (e) try {
		let t = Intl.getCanonicalLocales(e)[0];
		return t && Intl.NumberFormat.supportedLocalesOf([t]).length ? t : void 0;
	} catch {
		return;
	}
}
var pf = /* @__PURE__ */ new Map();
function mf(e) {
	let t = ff(e);
	if (!t) return df;
	let n = pf.get(t);
	return n || pf.set(t, n = hf(t)), n;
}
function hf(e) {
	let t = (e) => e?.replace(uf, "") ?? "", n = new Intl.NumberFormat(e).formatToParts(-1234567.5), r = (e) => t(n.find((t) => t.type === e)?.value), i = r("decimal") || ".", a = r("group"), o = n.filter((e) => e.type === "integer").map((e) => e.value), s = o.length > 1 ? o[o.length - 1].length : 3, c = o.length > 2 ? o[o.length - 2].length : s, l = a ? cf.includes(a) ? cf : lf.includes(a) ? lf : [a] : [], u = new Intl.NumberFormat(e, { style: "percent" }).formatToParts(.5), d = u.findIndex((e) => e.type === "percentSign"), f = t(u[d]?.value) || "%", p = u[d - 1], m = r("minusSign") || "-", h = [...t(new Intl.NumberFormat(e, { useGrouping: !1 }).format(9876543210))].reverse();
	return {
		locale: e,
		decimal: i,
		group: l.filter((e) => e !== i),
		primary: s,
		secondary: c,
		minus: m === "-" ? ["-"] : ["-", m],
		percent: f === "%" ? ["%"] : ["%", f],
		percentSpace: p?.type === "literal" && /^\s$/.test(t(p.value)),
		digits: h.length === 10 && h.join("") !== "0123456789" ? h : void 0
	};
}
var gf = (e) => e.replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&"), _f = /* @__PURE__ */ new WeakMap();
function vf(e) {
	let t = _f.get(e);
	if (t) return t;
	let n = gf(e.decimal), r = `(?:\\d+${n}?\\d*|${n}\\d+)`, i = `[${e.group.map(gf).join("")}]`, a = e.group.length ? `\\d{1,${e.secondary}}(?:${i}\\d{${e.secondary}})*${i}\\d{${e.primary}}|` : "";
	return t = {
		plain: RegExp(`^[-+]?${r}(?:e[-+]?\\d+)?$`, "i"),
		percent: RegExp(`^[-+]?${r}${e.percentSpace ? "\\s?" : ""}%$`),
		amount: RegExp(`^([-+]?)\\s*([${sf}]?)\\s*(${a}\\d+)(${n}\\d+)?\\s*([${sf}]?)$`)
	}, _f.set(e, t), t;
}
function yf(e, t) {
	if (!t.locale) return e;
	let n = e.replace(uf, "");
	for (let e of t.minus) e !== "-" && (n = n.split(e).join("-"));
	for (let e of t.percent) e !== "%" && (n = n.split(e).join("%"));
	let r = t.digits;
	if (r && r.some((e) => n.includes(e))) {
		if (/\d/.test(n)) return null;
		n = [...n].map((e) => {
			let t = r.indexOf(e);
			return t < 0 ? e : String(t);
		}).join("");
	}
	return n;
}
function bf(e, t) {
	let n = mf(t), r = yf(e.trim(), n);
	if (!r) return null;
	let i = vf(n), a = (e) => n.decimal === "." ? e : e.replace(n.decimal, "."), o = (e) => {
		let t = e.indexOf(n.decimal);
		return t < 0 ? 0 : e.length - t - 1;
	};
	if (i.plain.test(r)) {
		let e = Number(a(r));
		return Number.isFinite(e) ? {
			value: e,
			kind: "plain",
			canon: a(r),
			decimals: o(r.replace(/e.*$/i, "")),
			grouped: !1
		} : null;
	}
	if (i.percent.test(r)) {
		let e = r.slice(0, -1).trimEnd(), t = Number(a(e));
		return Number.isFinite(t) ? {
			value: t,
			kind: "percent",
			canon: a(e),
			decimals: o(e),
			grouped: !1
		} : null;
	}
	let s = i.amount.exec(r);
	if (!s || s[2] && s[5]) return null;
	let c = /\D/.test(s[3]);
	if (!s[2] && !s[5] && !c || new Set(s[3].replace(/\d/g, "")).size > 1) return null;
	let l = (s[1] === "-" ? "-" : "") + s[3].replace(/\D/g, "") + (s[4] ? "." + s[4].slice(1) : ""), u = Number(l);
	return Number.isFinite(u) ? {
		value: u,
		kind: "amount",
		canon: l,
		decimals: s[4] ? s[4].length - 1 : 0,
		grouped: c,
		...s[2] || s[5] ? {
			currency: s[2] || s[5],
			after: !!s[5]
		} : {}
	} : null;
}
function xf(e, t) {
	let n = bf(e, t);
	return n && n.kind !== "percent" && n.currency === void 0 ? n.value : null;
}
function Sf(e, t) {
	let n = mf(t);
	return n.decimal === "." ? String(e) : String(e).replace(".", n.decimal);
}
// src/collab/xlsx-ops.ts
var Cf = /* @__PURE__ */ new Set([
	"insertRows",
	"deleteRows",
	"insertCols",
	"deleteCols"
]), wf = (e) => e.t === "book" || e.t === "sheet" && Cf.has(e.op.op);
function Tf(e, t, n) {
	if (n >= 0) return e >= t ? e + n : e;
	let r = -n;
	return e < t ? e : e < t + r ? null : e - r;
}
function Ef(e, t, n) {
	return n >= 0 ? e >= t ? e + n : e : e < t ? e : e < t - n ? t : e + n;
}
function Df(e, t, n, r) {
	if (r >= 0) return [e >= n ? e + r : e, t >= n ? t + r : t];
	let i = -r;
	if (t < n) return [e, t];
	if (e >= n + i) return [e - i, t - i];
	let a = e < n ? e : n, o = t < n + i ? n - 1 : t - i;
	return o < a ? null : [a, o];
}
function Of(e, t, n, r) {
	let i = t === "row" ? Df(e.r0, e.r1, n, r) : Df(e.c0, e.c1, n, r);
	return i ? t === "row" ? {
		...e,
		r0: i[0],
		r1: i[1]
	} : {
		...e,
		c0: i[0],
		c1: i[1]
	} : null;
}
function kf(e, t, n, r) {
	let i = (e, i, a) => a === t ? Df(e, i, n, r) : [e, i];
	switch (e.op) {
		case "insertRows":
		case "insertCols": {
			if (e.op === "insertRows" != (t === "row")) return e;
			let i = Ef(e.at, n, r);
			return i === e.at ? e : {
				...e,
				at: i
			};
		}
		case "deleteRows":
		case "deleteCols": {
			if (e.op === "deleteRows" != (t === "row")) return e;
			let i = Df(e.at, e.at + e.n - 1, n, r);
			return i ? {
				...e,
				at: i[0],
				n: i[1] - i[0] + 1
			} : null;
		}
		case "merge":
		case "unmerge":
		case "clear":
		case "validate": {
			let i = Of(e.range, t, n, r);
			return i ? {
				...e,
				range: i
			} : null;
		}
		case "fill": {
			let i = Of(e.range, t, n, r);
			if (!i) return null;
			if (!e.src) return {
				...e,
				range: i
			};
			let a = Of(e.src, t, n, r);
			return a ? {
				...e,
				range: i,
				src: a
			} : null;
		}
		case "paste": {
			let i = t === "row" ? Tf(e.range.r0, n, r) : e.range.r0, a = t === "col" ? Tf(e.range.c0, n, r) : e.range.c0;
			return i === null || a === null ? null : i === e.range.r0 && a === e.range.c0 ? e : {
				...e,
				range: {
					r0: i,
					c0: a,
					r1: i + (e.range.r1 - e.range.r0),
					c1: a + (e.range.c1 - e.range.c0)
				}
			};
		}
		case "sort": {
			let i = Of(e.range, t, n, r);
			if (!i) return null;
			let a = t === "col" ? Tf(e.col, n, r) : e.col;
			if (a === null) return null;
			let o = e.order && i.r1 - i.r0 === e.range.r1 - e.range.r0 ? e.order : void 0;
			return {
				...e,
				range: i,
				col: a,
				order: o
			};
		}
		case "filter": {
			if (!e.range) return e;
			let i = Of(e.range, t, n, r);
			return !i || t === "row" && r < 0 && e.range.r0 >= n && e.range.r0 < n - r ? null : {
				...e,
				range: i
			};
		}
		case "filterBy": {
			let i = t === "col" ? Tf(e.col, n, r) : e.col;
			if (i === null) return null;
			let { hidden: a, ...o } = e;
			return t === "row" ? {
				...o,
				col: i
			} : {
				...e,
				col: i
			};
		}
		case "hideRows":
		case "hideCols": {
			let t = i(e.a, e.b, e.op === "hideRows" ? "row" : "col");
			return t ? {
				...e,
				a: t[0],
				b: t[1]
			} : null;
		}
		case "colWidth": {
			let t = i(e.c0, e.c1, "col");
			return t ? {
				...e,
				c0: t[0],
				c1: t[1]
			} : null;
		}
		case "rowHeight": {
			let t = i(e.r0, e.r1, "row");
			return t ? {
				...e,
				r0: t[0],
				r1: t[1]
			} : null;
		}
		default: return e;
	}
}
function Af(e, t) {
	if (e.t === "set") {
		let n = !1, r = e.cells.map((e) => {
			if (e.input.length < 2 || e.input[0] !== "=") return e;
			let r = t(e.input.slice(1));
			return "=" + r === e.input ? e : (n = !0, {
				...e,
				input: "=" + r
			});
		});
		return n ? {
			...e,
			cells: r
		} : e;
	}
	if (e.t === "sheet" && e.op.op === "paste") {
		let n = !1, r = e.op.cells.map((e) => e.map((e) => {
			if (!e || e[3] === void 0) return e;
			let r = t(e[3]);
			return r === e[3] ? e : (n = !0, [
				e[0],
				e[1],
				e[2],
				r
			]);
		}));
		return n ? {
			...e,
			op: {
				...e.op,
				cells: r
			}
		} : e;
	}
	if (e.t === "sheet" && e.op.op === "validate" && e.op.rule?.source !== void 0) {
		let n = t(e.op.rule.source.replace(/^\s*=/, ""));
		return n === e.op.rule.source ? e : {
			...e,
			op: {
				...e.op,
				rule: {
					...e.op.rule,
					source: n
				}
			}
		};
	}
	return e;
}
function jf(e, t) {
	let n;
	return (r, i, a = i) => {
		if (r < e.r0 || r > e.r1 || i < e.c0 || a > e.c1) return r;
		if (!n) {
			n = Array(t.length);
			for (let e = 0; e < t.length; e++) n[t[e]] = e;
		}
		return e.r0 + (n[r - e.r0] ?? r - e.r0);
	};
}
function Mf(e, t, n) {
	if (n.length !== t.r1 - t.r0 + 1) return e;
	let r = jf(t, n);
	if (e.t === "set") {
		let t = !1, n = e.cells.map((e) => {
			let n = r(e.r, e.c);
			if (n === e.r) return e;
			t = !0;
			let i = e.input.length > 1 && e.input[0] === "=" ? "=" + Ld(e.input.slice(1), n - e.r, 0) : e.input;
			return {
				...e,
				r: n,
				input: i
			};
		});
		return t ? {
			...e,
			cells: n
		} : e;
	}
	if (e.t === "fmt" && e.range.r0 === e.range.r1) {
		let t = r(e.range.r0, e.range.c0, e.range.c1);
		return t === e.range.r0 ? e : {
			...e,
			range: {
				...e.range,
				r0: t,
				r1: t
			}
		};
	}
	if (e.t === "replace" && e.at) {
		let t = r(e.at.r, e.at.c);
		return t === e.at.r ? e : {
			...e,
			at: {
				...e.at,
				r: t
			}
		};
	}
	return e;
}
var Nf = (e) => e.op === "filter" || e.op === "filterBy" || e.op === "sort";
function Pf(e, t) {
	if (e.t === "comment") return Ff(e, t);
	if (e.t === "revert" && wf(t)) return null;
	if (t.t === "sheet" && Nf(t.op) && e.t === "sheet" && e.sheet === t.sheet && e.op.op === "filterBy" && e.op.hidden) {
		let { hidden: t, ...n } = e.op;
		e = {
			...e,
			op: n
		};
	}
	if (t.t === "sheet" && t.op.op === "sort" && t.op.order && "sheet" in e && e.sheet === t.sheet) return Mf(e, t.op.range, t.op.order);
	if (t.t === "book") {
		if (t.op.op === "delete" && "sheet" in e && e.sheet === t.op.path) return null;
		if (t.op.op === "rename" && t.op.was !== void 0) {
			let { was: n, name: r } = t.op;
			return Af(e, (e) => Wd(e, n, r));
		}
		return e;
	}
	if (t.t !== "sheet" || !Cf.has(t.op.op) || !("sheet" in e)) return e;
	let n = t.op, r = n.op.endsWith("Rows") ? "row" : "col", i = n.op.startsWith("insert") ? n.n : -n.n;
	if (e.sheet !== t.sheet) {
		let a = t.name;
		return a === void 0 ? e : Af(e, (e) => Bd(e, {
			sheet: a,
			formulaSheet: "\0",
			axis: r,
			at: n.at,
			delta: i
		}));
	}
	switch (e = Af(e, (e) => Bd(e, t.name === void 0 ? {
		axis: r,
		at: n.at,
		delta: i
	} : {
		sheet: t.name,
		formulaSheet: t.name,
		axis: r,
		at: n.at,
		delta: i
	})), e.t) {
		case "set": {
			let t = [];
			for (let a of e.cells) {
				let e = Tf(r === "row" ? a.r : a.c, n.at, i);
				e !== null && t.push(r === "row" ? {
					...a,
					r: e
				} : {
					...a,
					c: e
				});
			}
			return t.length ? {
				...e,
				cells: t
			} : null;
		}
		case "fmt": {
			let t = Of(e.range, r, n.at, i);
			return t ? {
				...e,
				range: t
			} : null;
		}
		case "sheet": {
			let t = kf(e.op, r, n.at, i);
			return t === e.op ? e : t ? {
				...e,
				op: t
			} : null;
		}
		case "replace": {
			if (!e.at) return e;
			let t = Tf(r === "row" ? e.at.r : e.at.c, n.at, i);
			return t === null ? null : {
				...e,
				at: r === "row" ? {
					...e.at,
					r: t
				} : {
					...e.at,
					c: t
				}
			};
		}
	}
	return e;
}
function Ff(e, t) {
	let n = e.c?.at;
	if (!n || !("sheet" in n)) return e;
	if (t.t === "book") return t.op.op === "delete" && t.op.path === n.sheet ? null : e;
	if (t.t === "sheet" && t.op.op === "sort" && t.op.order && t.sheet === n.sheet) {
		let { range: r, order: i } = t.op;
		if (i.length !== r.r1 - r.r0 + 1) return e;
		let a = jf(r, i)(n.r, n.c);
		return a === n.r ? e : {
			...e,
			c: {
				...e.c,
				at: {
					...n,
					r: a
				}
			}
		};
	}
	if (t.t !== "sheet" || !Cf.has(t.op.op) || t.sheet !== n.sheet) return e;
	let r = t.op, i = r.op.endsWith("Rows"), a = Tf(i ? n.r : n.c, r.at, r.op.startsWith("insert") ? r.n : -r.n);
	return a === null ? null : a === (i ? n.r : n.c) ? e : {
		...e,
		c: {
			...e.c,
			at: i ? {
				...n,
				r: a
			} : {
				...n,
				c: a
			}
		}
	};
}
var If = {
	r0: 0,
	c0: 0,
	r1: 2 ** 53 - 1,
	c1: 2 ** 53 - 1
}, Lf = (e) => e.t === "set" && e.cells.some((e) => e.input.includes("\n")), Rf = (e) => {
	if (e.t !== "set") return !1;
	let t = e.locale ? mf(e.locale) : void 0, n = (e) => !!t && (t.percent.some((t) => e.includes(t)) || t.group.some((t) => e.includes(t)));
	return e.cells.some((e) => /^\s*[=+@-]|[$€£¥₫₩₹₽₱฿%]|^\s*\d{1,3}(,\d{3})+|^\s*\d{1,4}[-/]\d{1,2}[-/]\d{1,4}/.test(e.input) || n(e.input));
};
function zf(e) {
	switch (e.t) {
		case "set": {
			let t = Infinity, n = Infinity, r = -1, i = -1;
			for (let a of e.cells) t = Math.min(t, a.r), n = Math.min(n, a.c), r = Math.max(r, a.r), i = Math.max(i, a.c);
			return [{
				sheet: e.sheet,
				range: Lf(e) ? {
					...If,
					r0: t,
					r1: r
				} : {
					r0: t,
					c0: n,
					r1: r,
					c1: i
				}
			}];
		}
		case "fmt": return [{
			sheet: e.sheet,
			range: e.range
		}];
		case "replace": return [{
			sheet: e.sheet,
			range: e.at ? {
				r0: e.at.r,
				c0: e.at.c,
				r1: e.at.r,
				c1: e.at.c
			} : If
		}];
		case "sheet": {
			let t = e.op;
			if (t.op === "paste") {
				let n = t.cells.length, r = Math.max(0, ...t.cells.map((e) => e.length)), i = {
					r0: t.range.r0,
					c0: t.range.c0,
					r1: Math.max(t.range.r1, t.range.r0 + n - 1),
					c1: Math.max(t.range.c1, t.range.c0 + r - 1)
				}, a = [{
					sheet: e.sheet,
					range: i
				}];
				return t.moved && t.from && a.push({
					sheet: t.from.sheet,
					range: {
						r0: t.from.r0,
						c0: t.from.c0,
						r1: t.from.r0 + Math.max(n, 1) - 1,
						c1: t.from.c0 + Math.max(r, 1) - 1
					}
				}), a;
			}
			return t.op === "sort" ? [{
				sheet: e.sheet,
				range: {
					...t.range,
					c0: Math.min(t.range.c0, t.col),
					c1: Math.max(t.range.c1, t.col)
				}
			}] : "range" in t && t.range && t.op !== "filter" ? [{
				sheet: e.sheet,
				range: t.range
			}] : t.op === "hideRows" ? [{
				sheet: e.sheet,
				range: {
					...If,
					r0: t.a,
					r1: t.b
				}
			}] : t.op === "hideCols" ? [{
				sheet: e.sheet,
				range: {
					...If,
					c0: t.a,
					c1: t.b
				}
			}] : t.op === "colWidth" ? [{
				sheet: e.sheet,
				range: {
					...If,
					c0: t.c0,
					c1: t.c1
				}
			}] : t.op === "rowHeight" ? [{
				sheet: e.sheet,
				range: {
					...If,
					r0: t.r0,
					r1: t.r1
				}
			}] : [{
				sheet: e.sheet,
				range: If
			}];
		}
		default: return [];
	}
}
var Bf = (e) => e.t === "sheet" && e.op.op === "paste" && !!e.op.moved, Vf = (e) => e.t === "set" && e.cells.some((e) => e.input.length > 1 && e.input[0] === "=") || e.t === "replace" || e.t === "sheet" && (e.op.op === "paste" || e.op.op === "fill" || e.op.op === "sort"), Hf = (e, t) => {
	if (e.t !== "comment" || t.t !== "sheet" || t.op.op !== "sort") return !1;
	let n = e.c?.at, r = t.op.range;
	return !!n && "sheet" in n && n.sheet === t.sheet && n.r >= r.r0 && n.r <= r.r1 && n.c >= r.c0 && n.c <= r.c1;
}, Uf = (e, t) => e.r0 <= t.r1 && t.r0 <= e.r1 && e.c0 <= t.c1 && t.c0 <= e.c1, Wf = (e) => e.t === "sheet" && (e.op.op === "filterBy" && !e.op.hidden || e.op.op === "sort" && !e.op.order);
function Gf(e, t) {
	if (t.some((e) => wf(e) || e.t === "revert") || e.some(Wf) || t.some(Wf) || e.some((e) => e.t === "comment") && t.some((e) => e.t === "comment")) return !0;
	let n = (e) => e.t === "sheet" && e.op.op === "sort";
	if (e.some(n) && t.some((e) => e.t === "comment") || t.some(n) && e.some((e) => e.t === "comment") || e.some((e) => e.t === "revert" || wf(e))) return !0;
	let r = (e) => e.t === "fmt" && !e.patch.clear && (e.patch.xf === void 0 || e.patch.style !== void 0) || e.t === "sheet" && e.op.op === "paste" && !!e.op.styles || Lf(e) || Rf(e);
	if (e.some(r) && t.some(r)) return !0;
	let i = new Set(e.flatMap((e) => e.t === "sheet" && e.op.op === "validate" ? [e.sheet] : []));
	if (i.size && t.some((e) => e.t === "sheet" && e.op.op === "validate" && i.has(e.sheet)) || e.some(Bf) && t.some((e) => Bf(e) || Vf(e)) || t.some(Bf) && e.some((e) => Bf(e) || Vf(e)) || e.some((e) => t.some((t) => Hf(t, e)))) return !0;
	let a = t.flatMap(zf);
	return e.some((e) => zf(e).some((e) => a.some((t) => t.sheet === e.sheet && Uf(e.range, t.range))));
}
export { wu as $, ne as $n, pr as $t, nd as A, rt as An, Pi as At, hu as B, ce as Bn, Ci as Bt, cd as C, _t as Cn, t as Cr, Aa as Ct, td as D, ut as Dn, Ui as Dt, Td as E, ht as En, Ki as Et, qu as F, ve as Fn, Di as Ft, Iu as G, j as Gn, Qn as Gt, Lu as H, de as Hn, si as Ht, Qu as I, xe as In, ki as It, zu as J, te as Jn, ir as Jt, Vu as K, ae as Kn, $n as Kt, Xu as L, ye as Ln, pi as Lt, Gu as M, Ee as Mn, Li as Mt, Ku as N, Le as Nn, Ai as Nt, ed as O, ft as On, Wi as Ot, Ju as P, Re as Pn, Ti as Pt, Wu as Q, ie as Qn, nr as Qt, Yu as R, be as Rn, mi as Rt, Nd as S, gt as Sn, e as Sr, ja as St, Cd as T, mt as Tn, aa as Tt, Ou as U, oe as Un, Jn as Ut, bu as V, P as Vn, di as Vt, xu as W, k as Wn, fr as Wt, Au as X, _e as Xn, mr as Xt, Tu as Y, A as Yn, ar as Yt, Mu as Z, N as Zn, rr as Zt, Bd as _, bn as _n, h as _r, Xa as _t, Df as a, Tn as an, s as ar, pu as at, Rd as b, bt as bn, c as br, $i as bt, Sf as c, Vn as cn, i as cr, Xc as ct, Ud as d, Pn as dn, E as dr, no as dt, Xn as en, se as er, Su as et, nf as f, An as fn, S as fr, ro as ft, Wd as g, xn as gn, x as gr, V as gt, af as h, Kn as hn, O as hr, io as ht, Ef as i, Un as in, v as ir, mu as it, $u as j, it as jn, Fi as jt, rd as k, pt as kn, Ni as kt, xf as l, kn as ln, p as lr, Jc as lt, of as m, Nn as mn, D as mr, Ja as mt, Gf as n, Wn as nn, me as nr, au as nt, Pf as o, On as on, u as or, ru as ot, Vd as p, Mn as pn, C as pr, Qa as pt, ku as q, re as qn, er as qt, wf as r, In as rn, he as rr, tu as rt, ff as s, qn as sn, b as sr, cu as st, Cf as t, sr as tn, ue as tr, Zc as tt, bf as u, jn as un, T as ur, Yc as ut, $d as v, Ht as vn, w as vr, Ia as vt, Ed as w, vt as wn, ea as wt, Zd as x, lt as xn, m as xr, ra as xt, Ld as y, Tt as yn, ee as yr, Ra as yt, yu as z, le as zn, wi as zt };

