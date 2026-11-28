/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const re = globalThis, Se = re.ShadowRoot && (re.ShadyCSS === void 0 || re.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Te = Symbol(), Be = /* @__PURE__ */ new WeakMap();
let nt = class {
  constructor(e, i, s) {
    if (this._$cssResult$ = !0, s !== Te) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = i;
  }
  get styleSheet() {
    let e = this.o;
    const i = this.t;
    if (Se && e === void 0) {
      const s = i !== void 0 && i.length === 1;
      s && (e = Be.get(i)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && Be.set(i, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const xt = (t) => new nt(typeof t == "string" ? t : t + "", void 0, Te), q = (t, ...e) => {
  const i = t.length === 1 ? t[0] : e.reduce((s, r, n) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + t[n + 1], t[0]);
  return new nt(i, t, Te);
}, wt = (t, e) => {
  if (Se) t.adoptedStyleSheets = e.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of e) {
    const s = document.createElement("style"), r = re.litNonce;
    r !== void 0 && s.setAttribute("nonce", r), s.textContent = i.cssText, t.appendChild(s);
  }
}, Fe = Se ? (t) => t : (t) => t instanceof CSSStyleSheet ? ((e) => {
  let i = "";
  for (const s of e.cssRules) i += s.cssText;
  return xt(i);
})(t) : t;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: At, defineProperty: Pt, getOwnPropertyDescriptor: Et, getOwnPropertyNames: kt, getOwnPropertySymbols: Ct, getPrototypeOf: St } = Object, T = globalThis, qe = T.trustedTypes, Tt = qe ? qe.emptyScript : "", ge = T.reactiveElementPolyfillSupport, K = (t, e) => t, oe = { toAttribute(t, e) {
  switch (e) {
    case Boolean:
      t = t ? Tt : null;
      break;
    case Object:
    case Array:
      t = t == null ? t : JSON.stringify(t);
  }
  return t;
}, fromAttribute(t, e) {
  let i = t;
  switch (e) {
    case Boolean:
      i = t !== null;
      break;
    case Number:
      i = t === null ? null : Number(t);
      break;
    case Object:
    case Array:
      try {
        i = JSON.parse(t);
      } catch {
        i = null;
      }
  }
  return i;
} }, Me = (t, e) => !At(t, e), We = { attribute: !0, type: String, converter: oe, reflect: !1, useDefault: !1, hasChanged: Me };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), T.litPropertyMetadata ?? (T.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let L = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, i = We) {
    if (i.state && (i.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((i = Object.create(i)).wrapped = !0), this.elementProperties.set(e, i), !i.noAccessor) {
      const s = Symbol(), r = this.getPropertyDescriptor(e, s, i);
      r !== void 0 && Pt(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, i, s) {
    const { get: r, set: n } = Et(this.prototype, e) ?? { get() {
      return this[i];
    }, set(o) {
      this[i] = o;
    } };
    return { get: r, set(o) {
      const l = r == null ? void 0 : r.call(this);
      n == null || n.call(this, o), this.requestUpdate(e, l, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? We;
  }
  static _$Ei() {
    if (this.hasOwnProperty(K("elementProperties"))) return;
    const e = St(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(K("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(K("properties"))) {
      const i = this.properties, s = [...kt(i), ...Ct(i)];
      for (const r of s) this.createProperty(r, i[r]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const i = litPropertyMetadata.get(e);
      if (i !== void 0) for (const [s, r] of i) this.elementProperties.set(s, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [i, s] of this.elementProperties) {
      const r = this._$Eu(i, s);
      r !== void 0 && this._$Eh.set(r, i);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const i = [];
    if (Array.isArray(e)) {
      const s = new Set(e.flat(1 / 0).reverse());
      for (const r of s) i.unshift(Fe(r));
    } else e !== void 0 && i.push(Fe(e));
    return i;
  }
  static _$Eu(e, i) {
    const s = i.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((i) => this.enableUpdating = i), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((i) => i(this));
  }
  addController(e) {
    var i;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((i = e.hostConnected) == null || i.call(e));
  }
  removeController(e) {
    var i;
    (i = this._$EO) == null || i.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), i = this.constructor.elementProperties;
    for (const s of i.keys()) this.hasOwnProperty(s) && (e.set(s, this[s]), delete this[s]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return wt(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((i) => {
      var s;
      return (s = i.hostConnected) == null ? void 0 : s.call(i);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((i) => {
      var s;
      return (s = i.hostDisconnected) == null ? void 0 : s.call(i);
    });
  }
  attributeChangedCallback(e, i, s) {
    this._$AK(e, s);
  }
  _$ET(e, i) {
    var n;
    const s = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, s);
    if (r !== void 0 && s.reflect === !0) {
      const o = (((n = s.converter) == null ? void 0 : n.toAttribute) !== void 0 ? s.converter : oe).toAttribute(i, s.type);
      this._$Em = e, o == null ? this.removeAttribute(r) : this.setAttribute(r, o), this._$Em = null;
    }
  }
  _$AK(e, i) {
    var n, o;
    const s = this.constructor, r = s._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const l = s.getPropertyOptions(r), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((n = l.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? l.converter : oe;
      this._$Em = r;
      const c = a.fromAttribute(i, l.type);
      this[r] = c ?? ((o = this._$Ej) == null ? void 0 : o.get(r)) ?? c, this._$Em = null;
    }
  }
  requestUpdate(e, i, s, r = !1, n) {
    var o;
    if (e !== void 0) {
      const l = this.constructor;
      if (r === !1 && (n = this[e]), s ?? (s = l.getPropertyOptions(e)), !((s.hasChanged ?? Me)(n, i) || s.useDefault && s.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(l._$Eu(e, s)))) return;
      this.C(e, i, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, i, { useDefault: s, reflect: r, wrapped: n }, o) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, o ?? i ?? this[e]), n !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (i = void 0), this._$AL.set(e, i)), r === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (i) {
      Promise.reject(i);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var s;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [n, o] of this._$Ep) this[n] = o;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [n, o] of r) {
        const { wrapped: l } = o, a = this[n];
        l !== !0 || this._$AL.has(n) || a === void 0 || this.C(n, void 0, o, a);
      }
    }
    let e = !1;
    const i = this._$AL;
    try {
      e = this.shouldUpdate(i), e ? (this.willUpdate(i), (s = this._$EO) == null || s.forEach((r) => {
        var n;
        return (n = r.hostUpdate) == null ? void 0 : n.call(r);
      }), this.update(i)) : this._$EM();
    } catch (r) {
      throw e = !1, this._$EM(), r;
    }
    e && this._$AE(i);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var i;
    (i = this._$EO) == null || i.forEach((s) => {
      var r;
      return (r = s.hostUpdated) == null ? void 0 : r.call(s);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((i) => this._$ET(i, this[i]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
L.elementStyles = [], L.shadowRootOptions = { mode: "open" }, L[K("elementProperties")] = /* @__PURE__ */ new Map(), L[K("finalized")] = /* @__PURE__ */ new Map(), ge == null || ge({ ReactiveElement: L }), (T.reactiveElementVersions ?? (T.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Z = globalThis, Ve = (t) => t, ae = Z.trustedTypes, Ye = ae ? ae.createPolicy("lit-html", { createHTML: (t) => t }) : void 0, ot = "$lit$", S = `lit$${Math.random().toFixed(9).slice(2)}$`, at = "?" + S, Mt = `<${at}>`, U = document, ee = () => U.createComment(""), te = (t) => t === null || typeof t != "object" && typeof t != "function", Oe = Array.isArray, Ot = (t) => Oe(t) || typeof (t == null ? void 0 : t[Symbol.iterator]) == "function", fe = `[ 	
\f\r]`, Y = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Xe = /-->/g, Ke = />/g, z = RegExp(`>|${fe}(?:([^\\s"'>=/]+)(${fe}*=${fe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ze = /'/g, Je = /"/g, lt = /^(?:script|style|textarea|title)$/i, Dt = (t) => (e, ...i) => ({ _$litType$: t, strings: e, values: i }), d = Dt(1), G = Symbol.for("lit-noChange"), p = Symbol.for("lit-nothing"), Qe = /* @__PURE__ */ new WeakMap(), N = U.createTreeWalker(U, 129);
function ct(t, e) {
  if (!Oe(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ye !== void 0 ? Ye.createHTML(e) : e;
}
const Rt = (t, e) => {
  const i = t.length - 1, s = [];
  let r, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = Y;
  for (let l = 0; l < i; l++) {
    const a = t[l];
    let c, u, h = -1, g = 0;
    for (; g < a.length && (o.lastIndex = g, u = o.exec(a), u !== null); ) g = o.lastIndex, o === Y ? u[1] === "!--" ? o = Xe : u[1] !== void 0 ? o = Ke : u[2] !== void 0 ? (lt.test(u[2]) && (r = RegExp("</" + u[2], "g")), o = z) : u[3] !== void 0 && (o = z) : o === z ? u[0] === ">" ? (o = r ?? Y, h = -1) : u[1] === void 0 ? h = -2 : (h = o.lastIndex - u[2].length, c = u[1], o = u[3] === void 0 ? z : u[3] === '"' ? Je : Ze) : o === Je || o === Ze ? o = z : o === Xe || o === Ke ? o = Y : (o = z, r = void 0);
    const x = o === z && t[l + 1].startsWith("/>") ? " " : "";
    n += o === Y ? a + Mt : h >= 0 ? (s.push(c), a.slice(0, h) + ot + a.slice(h) + S + x) : a + S + (h === -2 ? l : x);
  }
  return [ct(t, n + (t[i] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class ie {
  constructor({ strings: e, _$litType$: i }, s) {
    let r;
    this.parts = [];
    let n = 0, o = 0;
    const l = e.length - 1, a = this.parts, [c, u] = Rt(e, i);
    if (this.el = ie.createElement(c, s), N.currentNode = this.el.content, i === 2 || i === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (r = N.nextNode()) !== null && a.length < l; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const h of r.getAttributeNames()) if (h.endsWith(ot)) {
          const g = u[o++], x = r.getAttribute(h).split(S), C = /([.?@])?(.*)/.exec(g);
          a.push({ type: 1, index: n, name: C[2], strings: x, ctor: C[1] === "." ? Nt : C[1] === "?" ? It : C[1] === "@" ? Ut : pe }), r.removeAttribute(h);
        } else h.startsWith(S) && (a.push({ type: 6, index: n }), r.removeAttribute(h));
        if (lt.test(r.tagName)) {
          const h = r.textContent.split(S), g = h.length - 1;
          if (g > 0) {
            r.textContent = ae ? ae.emptyScript : "";
            for (let x = 0; x < g; x++) r.append(h[x], ee()), N.nextNode(), a.push({ type: 2, index: ++n });
            r.append(h[g], ee());
          }
        }
      } else if (r.nodeType === 8) if (r.data === at) a.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = r.data.indexOf(S, h + 1)) !== -1; ) a.push({ type: 7, index: n }), h += S.length - 1;
      }
      n++;
    }
  }
  static createElement(e, i) {
    const s = U.createElement("template");
    return s.innerHTML = e, s;
  }
}
function B(t, e, i = t, s) {
  var o, l;
  if (e === G) return e;
  let r = s !== void 0 ? (o = i._$Co) == null ? void 0 : o[s] : i._$Cl;
  const n = te(e) ? void 0 : e._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== n && ((l = r == null ? void 0 : r._$AO) == null || l.call(r, !1), n === void 0 ? r = void 0 : (r = new n(t), r._$AT(t, i, s)), s !== void 0 ? (i._$Co ?? (i._$Co = []))[s] = r : i._$Cl = r), r !== void 0 && (e = B(t, r._$AS(t, e.values), r, s)), e;
}
class zt {
  constructor(e, i) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = i;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: i }, parts: s } = this._$AD, r = ((e == null ? void 0 : e.creationScope) ?? U).importNode(i, !0);
    N.currentNode = r;
    let n = N.nextNode(), o = 0, l = 0, a = s[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let c;
        a.type === 2 ? c = new se(n, n.nextSibling, this, e) : a.type === 1 ? c = new a.ctor(n, a.name, a.strings, this, e) : a.type === 6 && (c = new Lt(n, this, e)), this._$AV.push(c), a = s[++l];
      }
      o !== (a == null ? void 0 : a.index) && (n = N.nextNode(), o++);
    }
    return N.currentNode = U, r;
  }
  p(e) {
    let i = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, i), i += s.strings.length - 2) : s._$AI(e[i])), i++;
  }
}
class se {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, i, s, r) {
    this.type = 2, this._$AH = p, this._$AN = void 0, this._$AA = e, this._$AB = i, this._$AM = s, this.options = r, this._$Cv = (r == null ? void 0 : r.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const i = this._$AM;
    return i !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = i.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, i = this) {
    e = B(this, e, i), te(e) ? e === p || e == null || e === "" ? (this._$AH !== p && this._$AR(), this._$AH = p) : e !== this._$AH && e !== G && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ot(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== p && te(this._$AH) ? this._$AA.nextSibling.data = e : this.T(U.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: i, _$litType$: s } = e, r = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = ie.createElement(ct(s.h, s.h[0]), this.options)), s);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === r) this._$AH.p(i);
    else {
      const o = new zt(r, this), l = o.u(this.options);
      o.p(i), this.T(l), this._$AH = o;
    }
  }
  _$AC(e) {
    let i = Qe.get(e.strings);
    return i === void 0 && Qe.set(e.strings, i = new ie(e)), i;
  }
  k(e) {
    Oe(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let s, r = 0;
    for (const n of e) r === i.length ? i.push(s = new se(this.O(ee()), this.O(ee()), this, this.options)) : s = i[r], s._$AI(n), r++;
    r < i.length && (this._$AR(s && s._$AB.nextSibling, r), i.length = r);
  }
  _$AR(e = this._$AA.nextSibling, i) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, i); e !== this._$AB; ) {
      const r = Ve(e).nextSibling;
      Ve(e).remove(), e = r;
    }
  }
  setConnected(e) {
    var i;
    this._$AM === void 0 && (this._$Cv = e, (i = this._$AP) == null || i.call(this, e));
  }
}
class pe {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, i, s, r, n) {
    this.type = 1, this._$AH = p, this._$AN = void 0, this.element = e, this.name = i, this._$AM = r, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = p;
  }
  _$AI(e, i = this, s, r) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = B(this, e, i, 0), o = !te(e) || e !== this._$AH && e !== G, o && (this._$AH = e);
    else {
      const l = e;
      let a, c;
      for (e = n[0], a = 0; a < n.length - 1; a++) c = B(this, l[s + a], i, a), c === G && (c = this._$AH[a]), o || (o = !te(c) || c !== this._$AH[a]), c === p ? e = p : e !== p && (e += (c ?? "") + n[a + 1]), this._$AH[a] = c;
    }
    o && !r && this.j(e);
  }
  j(e) {
    e === p ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Nt extends pe {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === p ? void 0 : e;
  }
}
class It extends pe {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== p);
  }
}
class Ut extends pe {
  constructor(e, i, s, r, n) {
    super(e, i, s, r, n), this.type = 5;
  }
  _$AI(e, i = this) {
    if ((e = B(this, e, i, 0) ?? p) === G) return;
    const s = this._$AH, r = e === p && s !== p || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, n = e !== p && (s === p || r);
    r && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var i;
    typeof this._$AH == "function" ? this._$AH.call(((i = this.options) == null ? void 0 : i.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Lt {
  constructor(e, i, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = i, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    B(this, e);
  }
}
const ve = Z.litHtmlPolyfillSupport;
ve == null || ve(ie, se), (Z.litHtmlVersions ?? (Z.litHtmlVersions = [])).push("3.3.3");
const Ht = (t, e, i) => {
  const s = (i == null ? void 0 : i.renderBefore) ?? e;
  let r = s._$litPart$;
  if (r === void 0) {
    const n = (i == null ? void 0 : i.renderBefore) ?? null;
    s._$litPart$ = r = new se(e.insertBefore(ee(), n), n, void 0, i ?? {});
  }
  return r._$AI(t), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const I = globalThis;
let P = class extends L {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var i;
    const e = super.createRenderRoot();
    return (i = this.renderOptions).renderBefore ?? (i.renderBefore = e.firstChild), e;
  }
  update(e) {
    const i = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ht(i, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this._$Do) == null || e.setConnected(!0);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._$Do) == null || e.setConnected(!1);
  }
  render() {
    return G;
  }
};
var rt;
P._$litElement$ = !0, P.finalized = !0, (rt = I.litElementHydrateSupport) == null || rt.call(I, { LitElement: P });
const $e = I.litElementPolyfillSupport;
$e == null || $e({ LitElement: P });
(I.litElementVersions ?? (I.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const W = (t) => (e, i) => {
  i !== void 0 ? i.addInitializer(() => {
    customElements.define(t, e);
  }) : customElements.define(t, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const jt = { attribute: !0, type: String, converter: oe, reflect: !1, hasChanged: Me }, Gt = (t = jt, e, i) => {
  const { kind: s, metadata: r } = i;
  let n = globalThis.litPropertyMetadata.get(r);
  if (n === void 0 && globalThis.litPropertyMetadata.set(r, n = /* @__PURE__ */ new Map()), s === "setter" && ((t = Object.create(t)).wrapped = !0), n.set(i.name, t), s === "accessor") {
    const { name: o } = i;
    return { set(l) {
      const a = e.get.call(this);
      e.set.call(this, l), this.requestUpdate(o, a, t, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(o, void 0, t, l), l;
    } };
  }
  if (s === "setter") {
    const { name: o } = i;
    return function(l) {
      const a = this[o];
      e.call(this, l), this.requestUpdate(o, a, t, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function f(t) {
  return (e, i) => typeof i == "object" ? Gt(t, e, i) : ((s, r, n) => {
    const o = r.hasOwnProperty(n);
    return r.constructor.createProperty(n, s), o ? Object.getOwnPropertyDescriptor(r, n) : void 0;
  })(t, e, i);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function _(t) {
  return f({ ...t, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Bt = (t) => t.strings === void 0;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ft = { CHILD: 2 }, qt = (t) => (...e) => ({ _$litDirective$: t, values: e });
class Wt {
  constructor(e) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e, i, s) {
    this._$Ct = e, this._$AM = i, this._$Ci = s;
  }
  _$AS(e, i) {
    return this.update(e, i);
  }
  update(e, i) {
    return this.render(...i);
  }
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const J = (t, e) => {
  var s;
  const i = t._$AN;
  if (i === void 0) return !1;
  for (const r of i) (s = r._$AO) == null || s.call(r, e, !1), J(r, e);
  return !0;
}, le = (t) => {
  let e, i;
  do {
    if ((e = t._$AM) === void 0) break;
    i = e._$AN, i.delete(t), t = e;
  } while ((i == null ? void 0 : i.size) === 0);
}, dt = (t) => {
  for (let e; e = t._$AM; t = e) {
    let i = e._$AN;
    if (i === void 0) e._$AN = i = /* @__PURE__ */ new Set();
    else if (i.has(t)) break;
    i.add(t), Xt(e);
  }
};
function Vt(t) {
  this._$AN !== void 0 ? (le(this), this._$AM = t, dt(this)) : this._$AM = t;
}
function Yt(t, e = !1, i = 0) {
  const s = this._$AH, r = this._$AN;
  if (r !== void 0 && r.size !== 0) if (e) if (Array.isArray(s)) for (let n = i; n < s.length; n++) J(s[n], !1), le(s[n]);
  else s != null && (J(s, !1), le(s));
  else J(this, t);
}
const Xt = (t) => {
  t.type == Ft.CHILD && (t._$AP ?? (t._$AP = Yt), t._$AQ ?? (t._$AQ = Vt));
};
class Kt extends Wt {
  constructor() {
    super(...arguments), this._$AN = void 0;
  }
  _$AT(e, i, s) {
    super._$AT(e, i, s), dt(this), this.isConnected = e._$AU;
  }
  _$AO(e, i = !0) {
    var s, r;
    e !== this.isConnected && (this.isConnected = e, e ? (s = this.reconnected) == null || s.call(this) : (r = this.disconnected) == null || r.call(this)), i && (J(this, e), le(this));
  }
  setValue(e) {
    if (Bt(this._$Ct)) this._$Ct._$AI(e, this);
    else {
      const i = [...this._$Ct._$AH];
      i[this._$Ci] = e, this._$Ct._$AI(i, this, 0);
    }
  }
  disconnected() {
  }
  reconnected() {
  }
}
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Zt = () => new Jt();
class Jt {
}
const ye = /* @__PURE__ */ new WeakMap(), Qt = qt(class extends Kt {
  render(t) {
    return p;
  }
  update(t, [e]) {
    var s;
    const i = e !== this.G;
    return i && this.rt(void 0), (i || this.lt !== this.ct) && (this.G = e, this.ht = (s = t.options) == null ? void 0 : s.host, this.rt(this.ct = t.element)), p;
  }
  rt(t) {
    if (this.G !== void 0) if (this.isConnected || (t = void 0), typeof this.G == "function") {
      const e = this.ht ?? globalThis;
      let i = ye.get(e);
      i === void 0 && (i = /* @__PURE__ */ new WeakMap(), ye.set(e, i)), i.get(this.G) !== void 0 && this.G.call(this.ht, void 0), i.set(this.G, t), t !== void 0 && this.G.call(this.ht, t);
    } else this.G.value = t;
  }
  get lt() {
    var t, e;
    return typeof this.G == "function" ? (t = ye.get(this.ht ?? globalThis)) == null ? void 0 : t.get(this.G) : (e = this.G) == null ? void 0 : e.value;
  }
  disconnected() {
    this.lt === this.ct && this.rt(void 0);
  }
  reconnected() {
    this.rt(this.ct);
  }
});
function w(t, e) {
  return t.connection.sendMessagePromise(e);
}
const ei = (t) => w(t, { type: "dash480/panels/list" }), ht = (t, e) => w(t, {
  type: "dash480/pages/list",
  panel_entry_id: e
}), ti = (t, e, i, s, r) => w(t, {
  type: "dash480/pages/create",
  panel_entry_id: e,
  title: i,
  columns: s,
  rows: r
}), ii = (t, e, i) => w(t, { type: "dash480/pages/update", page_id: e, ...i }), si = (t, e) => w(t, { type: "dash480/pages/delete", page_id: e }), ri = (t, e) => w(t, {
  type: "dash480/pages/publish",
  panel_entry_id: e
}), ni = (t, e) => w(t, {
  type: "dash480/preview/render",
  page_draft: e
}), oi = 1e4, be = /* @__PURE__ */ new Map(), Ae = (t, e) => {
  const i = be.get(e);
  if (i && Date.now() - i.at < oi) return i.result;
  const s = w(t, {
    type: "dash480/registry/compatible_entities",
    tile_type: e
  });
  return be.set(e, { at: Date.now(), result: s }), s.catch(() => be.delete(e)), s;
};
let X = null;
const ai = (t) => (X || (X = w(t, { type: "dash480/registry/icons" }), X.catch(() => X = null)), X), li = (t) => w(t, { type: "dash480/registry/areas" }), ci = (t, e, i, s, r) => w(t, {
  type: "dash480/pages/generate_from_area",
  panel_entry_id: e,
  area_id: i,
  mode: s,
  ...r ? { target_page_id: r } : {}
}), Q = 24, ce = 24, de = 20, he = 80, pt = 430, De = 480, me = 24;
function ut(t, e) {
  return {
    colW: (De - 2 * Q - (t - 1) * ce) / t,
    rowH: (pt - he - (e - 1) * de) / e
  };
}
function di(t, e, i, s) {
  return Pe(t, e, i, s, 1, 1);
}
function Pe(t, e, i, s, r, n) {
  const { colW: o, rowH: l } = ut(t, e);
  return {
    x: Q + s * (o + ce),
    y: he + i * (l + de),
    w: o * n + ce * (n - 1),
    h: l * r + de * (r - 1)
  };
}
function et(t, e, i, s) {
  if (s < he - 10 || s > pt + 10 || i < Q - 10 || i > De - Q + 10) return null;
  const { colW: n, rowH: o } = ut(t, e), l = Math.max(0, Math.min(t - 1, Math.floor((i - Q) / (n + ce))));
  return { row: Math.max(0, Math.min(e - 1, Math.floor((s - he) / (o + de)))), col: l };
}
function H(t, e) {
  const i = /* @__PURE__ */ new Set();
  for (const s of t) {
    if (s.id === e) continue;
    const r = s.rs ?? 1, n = s.cs ?? 1;
    for (let o = s.row; o < s.row + r; o++)
      for (let l = s.col; l < s.col + n; l++)
        i.add(`${o},${l}`);
  }
  return i;
}
function j(t, e, i, s, r, n, o) {
  if (t < 0 || e < 0 || t + i > r || e + s > n) return !1;
  for (let l = t; l < t + i; l++)
    for (let a = e; a < e + s; a++)
      if (o.has(`${l},${a}`)) return !1;
  return !0;
}
const Ee = De, hi = ["litter", "poop", "waste"];
function ke(t) {
  const e = t.filter((i) => !!i).join(" ").toLowerCase();
  return hi.some((i) => e.includes(i));
}
function _t(t, e) {
  return t.gauge_style === "poop" ? "poop" : t.gauge_style === "arc" ? "arc" : ke([t.id, t.entity_id, e]) ? "poop" : "arc";
}
var pi = Object.defineProperty, ui = Object.getOwnPropertyDescriptor, V = (t, e, i, s) => {
  for (var r = s > 1 ? void 0 : s ? ui(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (r = (s ? o(e, i, r) : o(r)) || r);
  return s && r && pi(e, i, r), r;
};
const ne = { green: "#43A047", yellow: "#FFA600", red: "#DB4437" }, tt = "#FFFFFF", it = "#111827", Ce = 270, _i = 225;
function gt(t, e, i) {
  if (!t || !(i > e)) return [];
  const s = [];
  for (const n of ["green", "yellow", "red"]) {
    const o = t[n];
    typeof o == "number" && Number.isFinite(o) && s.push({ key: n, level: o });
  }
  s.sort((n, o) => n.level - o.level);
  const r = [];
  for (let n = 0; n < s.length; n++) {
    const o = Math.min(i, Math.max(e, s[n].level)), l = n + 1 < s.length ? Math.min(i, Math.max(e, s[n + 1].level)) : i;
    l > o && r.push({ color: ne[s[n].key], start: o, end: l });
  }
  return r;
}
function gi(t, e, i) {
  const s = i - e, r = [];
  let n = 0;
  for (const o of t) {
    const l = (o.start - e) / s * Ce, a = (o.end - e) / s * Ce;
    l > n + 0.05 && r.push(`transparent ${n}deg ${l}deg`), r.push(`${o.color} ${l}deg ${a}deg`), n = a;
  }
  return n < 360 && r.push(`transparent ${n}deg 360deg`), `conic-gradient(from ${_i}deg, ${r.join(", ")})`;
}
const ft = "#A56B3A", fi = "#6B7280", xe = "#2A1A10", vi = "#111827";
function $i(t, e, i) {
  if (t == null || t === "" || t === "unknown" || t === "unavailable") return null;
  const s = Number(t);
  if (Number.isNaN(s)) return null;
  const r = i - e;
  if (!(r > 0)) return 0;
  const n = Math.min(1, Math.max(0, (s - e) / r));
  return Math.round(n * 100);
}
function yi(t, e, i, s, r) {
  const n = gt(i, s, r);
  if (!n.length)
    return e >= 75 ? ne.red : e >= 50 ? ne.yellow : ne.green;
  for (const o of n)
    if (t >= o.start && (t < o.end || t === r && o.end === r)) return o.color;
  return null;
}
function st(t) {
  return d`
    <svg viewBox="0 0 100 100" class="poop-svg">
      <ellipse cx="50" cy="80" rx="44" ry="18" fill=${t} />
      <ellipse cx="50" cy="62" rx="36" ry="16" fill=${t} />
      <ellipse cx="49" cy="46" rx="25" ry="14" fill=${t} />
      <ellipse cx="57" cy="32" rx="21" ry="14" fill=${t} />
      <ellipse cx="63" cy="19" rx="13" ry="11" fill=${t} />
      <ellipse cx="64" cy="9" rx="8" ry="7" fill=${t} />
      <ellipse cx="36" cy="41" rx="6" ry="5" fill=${t === ft ? "#D59B6A" : "#A7AFBA"} />
      <ellipse cx="40" cy="47" rx="4" ry="7" fill=${xe} />
      <ellipse cx="58" cy="47" rx="4" ry="7" fill=${xe} />
      <ellipse cx="39" cy="45" rx="1.2" ry="2" fill="#ffffff" />
      <ellipse cx="57" cy="45" rx="1.2" ry="2" fill="#ffffff" />
      <path d="M42 56 Q49 66 60 56" fill="none" stroke=${xe} stroke-width="2.5" stroke-linecap="round" />
    </svg>
  `;
}
function bi(t, e, i) {
  const s = i - e;
  return (135 + (s > 0 ? Math.min(1, Math.max(0, (t - e) / s)) : 0) * Ce) % 360 - 270;
}
const mi = 5;
let M = class extends P {
  constructor() {
    super(...arguments), this.previewTiles = [], this.selection = { kind: "none" }, this._drag = null, this._now = /* @__PURE__ */ new Date(), this._clockTimer = null;
  }
  _emit(t, e) {
    this.dispatchEvent(new CustomEvent(t, { detail: e, bubbles: !0, composed: !0 }));
  }
  _onTilePointerDown(t, e, i) {
    if (t.button !== 0) return;
    t.stopPropagation();
    const s = this.page.tiles.find((l) => l.id === e.id);
    if (!s) return;
    const r = this.shadowRoot.querySelector(".device").getBoundingClientRect(), n = t.clientX - r.left, o = t.clientY - r.top;
    this._drag = {
      tileId: e.id,
      mode: i,
      grabDx: n - e.x,
      grabDy: o - e.y,
      startX: n,
      startY: o,
      active: !1,
      ghost: null,
      canvasLeft: r.left,
      canvasTop: r.top,
      tile: s,
      occupied: H(this.page.tiles, s.id)
    }, t.currentTarget.setPointerCapture(t.pointerId);
  }
  _onPointerMove(t) {
    const e = this._drag;
    if (!e) return;
    const i = { x: t.clientX - e.canvasLeft, y: t.clientY - e.canvasTop };
    if (!e.active) {
      if (Math.hypot(i.x - e.startX, i.y - e.startY) < mi) return;
      e.active = !0;
    }
    const { tile: s, occupied: r } = e, { rows: n, columns: o } = this.page;
    let l = null;
    if (e.mode === "move") {
      const a = et(o, n, i.x - e.grabDx, i.y - e.grabDy);
      if (a) {
        const c = s.rs ?? 1, u = s.cs ?? 1;
        l = {
          ...a,
          rs: c,
          cs: u,
          rect: Pe(o, n, a.row, a.col, c, u),
          valid: j(a.row, a.col, c, u, n, o, r)
        };
      }
    } else {
      const a = et(o, n, i.x, i.y);
      if (a) {
        const c = Math.max(1, a.row - s.row + 1), u = Math.max(1, a.col - s.col + 1);
        l = {
          row: s.row,
          col: s.col,
          rs: c,
          cs: u,
          rect: Pe(o, n, s.row, s.col, c, u),
          valid: j(s.row, s.col, c, u, n, o, r)
        };
      }
    }
    this._drag = { ...e, ghost: l };
  }
  _onPointerUp() {
    const t = this._drag;
    if (!t) return;
    if (this._drag = null, !t.active) {
      this._emit("tile-selected", { tileId: t.tileId });
      return;
    }
    const e = t.ghost;
    if (!e || !e.valid) return;
    const i = t.tile;
    t.mode === "move" ? (e.row !== i.row || e.col !== i.col) && this._emit("tile-moved", { tileId: i.id, row: e.row, col: e.col }) : (e.rs !== (i.rs ?? 1) || e.cs !== (i.cs ?? 1)) && this._emit("tile-resized", { tileId: i.id, rs: e.rs, cs: e.cs });
  }
  _onPointerCancel() {
    this._drag = null;
  }
  render() {
    var o, l;
    if (!this.page) return p;
    const t = this.page, e = H(t.tiles), i = [];
    for (let a = 0; a < t.rows; a++)
      for (let c = 0; c < t.columns; c++)
        e.has(`${a},${c}`) || i.push({ row: a, col: c, rect: di(t.columns, t.rows, a, c) });
    const s = this.selection.kind === "tile" ? this.selection.tileId : null, r = (o = this._drag) != null && o.active ? this._drag.tileId : null, n = (l = this._drag) != null && l.active ? this._drag.ghost : null;
    return d`
      <div
        class="device"
        style="width:${Ee}px;height:${Ee}px;"
        @click=${() => this._emit("selection-cleared")}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerCancel}
      >
        ${i.map(
      (a) => d`
            <div
              class="cell ${this.selection.kind === "cell" && this.selection.row === a.row && this.selection.col === a.col ? "selected" : ""}"
              style="left:${a.rect.x}px;top:${a.rect.y}px;width:${a.rect.w}px;height:${a.rect.h}px;"
              @click=${(c) => {
        c.stopPropagation(), this._emit("cell-selected", { row: a.row, col: a.col });
      }}
            >
              <span class="plus">+</span>
            </div>
          `
    )}
        ${this.previewTiles.map((a) => this._renderTile(a, a.id === s, a.id === r))}
        ${n ? d`
              <div
                class="ghost ${n.valid ? "valid" : "invalid"}"
                style="left:${n.rect.x}px;top:${n.rect.y}px;width:${n.rect.w}px;height:${n.rect.h}px;"
              ></div>
            ` : p}
      </div>
    `;
  }
  _renderTile(t, e, i) {
    var Ne, Ie, Ue, Le, He, je, Ge;
    const s = this.page.tiles.find(($) => $.id === t.id);
    if (!s) return p;
    const r = s.type === "gauge", n = s.type === "weather", o = (Ne = s.entity_id) == null ? void 0 : Ne.startsWith("camera."), l = ((Ie = s.entity_id) == null ? void 0 : Ie.toLowerCase().includes("battery")) || ((Ue = t.friendly_name) == null ? void 0 : Ue.toLowerCase().includes("battery")), a = s.type === "clock";
    let c = 0, u = [], h = 0, g = 100, x = -135;
    if (r) {
      h = s.min ?? 0, g = s.max ?? 100, g <= h && (g = h + 1);
      const $ = Number(t.state), R = !Number.isNaN($);
      R && g > h && (c = Math.max(0, Math.min(100, ($ - h) / (g - h) * 100))), u = gt(s.severity, h, g), x = bi(R ? $ : h, h, g);
    }
    const C = r && _t(s, t.friendly_name) === "poop", D = C ? $i(t.state, h, g) : null, _e = C && D != null ? yi(
      Math.min(g, Math.max(h, Number(t.state))),
      D,
      s.severity,
      h,
      g
    ) : null, vt = typeof ((Le = t.attributes) == null ? void 0 : Le.unit_of_measurement) == "string" ? t.attributes.unit_of_measurement : "", $t = t.state == null || t.state === "" || t.state === "unknown" || t.state === "unavailable" ? "--" : `${t.state}${vt}`, Re = (He = t.attributes) == null ? void 0 : He.temperature, yt = ((je = t.attributes) == null ? void 0 : je.temperature_unit) ?? "", ze = !s.entity_id;
    return d`
      <div
        class="tile ${e ? "selected" : ""} ${i ? "dragging" : ""} ${ze ? "missing" : ""} ${_e ? "poop" : ""}"
        style="left:${t.x}px;top:${t.y}px;width:${t.w}px;height:${t.h}px;${_e ? `background:${_e};color:${vi};` : ""}"
        @pointerdown=${($) => this._onTilePointerDown($, t, "move")}
        @click=${($) => $.stopPropagation()}
      >
        ${ze ? d`<div class="tile-missing-label">No entity —<br />select one</div>` : d`
              <div class="tile-label">${t.friendly_name}</div>
              ${r ? C ? d`
                      <div class="poop-pct ${t.h >= 150 ? "large" : ""}">${D == null ? "--" : `${D}%`}</div>
                      <div class="poop-shape">
                        ${st(fi)}
                        ${D != null && D > 0 ? d`<div class="poop-fill" style="clip-path: inset(${100 - D}% 0 0 0)">${st(ft)}</div>` : p}
                      </div>
                    ` : u.length ? d`
                      <div class="gauge-wrap">
                        <div class="gauge-face" style="background: ${gi(u, h, g)}"></div>
                        <div class="gauge-needle" style="transform: rotate(${x}deg); background: ${it}">
                          <div class="gauge-needle-core" style="background: ${tt}"></div>
                        </div>
                        <div class="gauge-hub" style="background: ${tt}; box-shadow: 0 0 0 2px ${it}"></div>
                        <div class="gauge-value">${$t}</div>
                      </div>
                    ` : d`
                      <div class="gauge-ring" style="background: conic-gradient(#38bdf8 ${c * 3.6}deg, #334155 0deg);">
                        <div class="gauge-ring-inner">${t.state ?? "--"}</div>
                      </div>
                    ` : n ? d`
                      <div class="weather-condition">${t.state ?? "--"}</div>
                      <div class="tile-state">${Re !== void 0 ? `${Re}${yt}` : "--"}</div>
                    ` : o && ((Ge = t.attributes) != null && Ge.entity_picture) ? d`
                        <img
                          src="${t.attributes.entity_picture}"
                          style="width: 100%; height: calc(100% - 30px); object-fit: contain; margin-top: 4px;"
                          draggable="false"
                        />
                      ` : l ? (() => {
      const $ = parseInt(t.state ?? "", 10) || 50, R = Math.max(0, Math.min(100, $)), bt = Math.round(R / 100 * 24), mt = R < 15 ? "#EF4444" : R < 50 ? "#F59E0B" : "#10B981";
      return d`
                            <div class="battery-preview-container">
                              <div class="battery-text">${R}%</div>
                              <div class="battery-outline">
                                <div class="battery-bar" style="width: ${bt}px; background-color: ${mt};"></div>
                                <div class="battery-cap"></div>
                              </div>
                            </div>
                          `;
    })() : a ? d`
                            <div class="clock-time" style="font-size: 24px; font-weight: bold; text-align: center; margin-top: 8px;">
                              ${this._now.getHours().toString().padStart(2, "0")}:${this._now.getMinutes().toString().padStart(2, "0")}
                            </div>
                          ` : d`<div class="tile-state">${t.state ?? "--"}</div>`}
            `}
        ${e ? d`
              <div
                class="resize-handle"
                title="Drag to resize"
                @pointerdown=${($) => this._onTilePointerDown($, t, "resize")}
              ></div>
            ` : p}
      </div>
    `;
  }
  connectedCallback() {
    super.connectedCallback(), this._clockTimer = setInterval(() => {
      this._now = /* @__PURE__ */ new Date(), this.requestUpdate();
    }, 1e3);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._clockTimer && clearInterval(this._clockTimer);
  }
};
M.styles = q`
    :host {
      display: block;
    }
    .device {
      position: relative;
      background: #0b1220;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid #333;
    }
    .cell {
      position: absolute;
      border: 1px dashed rgba(255, 255, 255, 0.15);
      cursor: pointer;
      border-radius: 8px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .cell .plus {
      opacity: 0;
      font-size: 20px;
      color: rgba(255, 255, 255, 0.5);
    }
    .cell:hover {
      background: rgba(255, 255, 255, 0.08);
    }
    .cell:hover .plus {
      opacity: 1;
    }
    .cell.selected {
      border-color: var(--primary-color, #38bdf8);
      border-style: solid;
    }
    .tile {
      position: absolute;
      background: #1e293b;
      border-radius: 10px;
      color: #e5e7eb;
      padding: 6px;
      box-sizing: border-box;
      cursor: grab;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }
    .tile.selected {
      outline: 2px solid var(--primary-color, #38bdf8);
    }
    .tile.dragging {
      opacity: 0.4;
    }
    .tile.missing {
      border: 1px dashed rgba(255, 255, 255, 0.3);
      background: rgba(30, 41, 59, 0.5);
    }
    .tile-missing-label {
      font-size: 11px;
      opacity: 0.6;
      text-align: center;
      margin-top: 12px;
      line-height: 1.4;
    }
    .tile-label {
      font-size: 11px;
      opacity: 0.7;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tile-state {
      font-size: 14px;
      margin-top: 4px;
    }
    .battery-preview-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      height: calc(100% - 18px);
    }
    .battery-text {
      font-size: 44px;
      font-weight: 700;
      line-height: 0.9;
      letter-spacing: -1px;
      color: #e2e8f0;
      text-align: center;
      max-width: 100%;
    }
    .battery-outline {
      position: relative;
      width: 28px;
      height: 14px;
      border: 2px solid #e2e8f0;
      border-radius: 3px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
    }
    .battery-bar {
      height: 10px;
      border-radius: 1px;
    }
    .battery-cap {
      position: absolute;
      right: -5px;
      top: 3px;
      width: 3px;
      height: 6px;
      background-color: #e2e8f0;
      border-radius: 1px;
    }
    .weather-condition {
      font-size: 20px;
      margin-top: 12px;
      text-align: center;
    }
    .gauge-ring {
      width: 60%;
      max-width: 80px;
      aspect-ratio: 1;
      margin: 8px auto 0;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .gauge-ring-inner {
      width: 68%;
      aspect-ratio: 1;
      border-radius: 50%;
      background: #1e293b;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      text-align: center;
    }
    .gauge-wrap {
      position: relative;
      width: 74%;
      max-width: 96px;
      aspect-ratio: 1;
      margin: 4px auto 0;
    }
    .gauge-face {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      -webkit-mask: radial-gradient(circle, transparent 52%, #000 53%);
      mask: radial-gradient(circle, transparent 52%, #000 53%);
    }
    .gauge-needle {
      position: absolute;
      left: 50%;
      bottom: 50%;
      width: 12px;
      height: 50%;
      margin-left: -6px;
      border-radius: 6px;
      transform-origin: center bottom;
      z-index: 1;
    }
    .gauge-needle-core {
      position: absolute;
      left: 2px;
      right: 2px;
      top: 2px;
      bottom: 0;
      border-radius: 4px;
    }
    .gauge-hub {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 8px;
      height: 8px;
      margin-left: -4px;
      margin-top: -4px;
      border-radius: 50%;
      z-index: 2;
    }
    .tile.poop .tile-label {
      opacity: 1;
    }
    .poop-pct {
      text-align: center;
      font-weight: 700;
      font-size: 22px;
      line-height: 1;
      letter-spacing: -0.5px;
      color: inherit;
    }
    .poop-pct.large {
      font-size: 44px;
      letter-spacing: -1px;
      line-height: 0.9;
    }
    .poop-shape {
      position: relative;
      width: 46%;
      max-width: 72px;
      margin: 2px auto 0;
      aspect-ratio: 1;
    }
    .poop-svg {
      display: block;
      width: 100%;
      height: 100%;
    }
    .poop-fill {
      position: absolute;
      inset: 0;
    }
    .gauge-value {
      position: absolute;
      left: 0;
      right: 0;
      top: 60%;
      text-align: center;
      font-size: 11px;
      line-height: 1.2;
      z-index: 3;
    }
    .resize-handle {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 14px;
      height: 14px;
      cursor: nwse-resize;
      border-right: 3px solid var(--primary-color, #38bdf8);
      border-bottom: 3px solid var(--primary-color, #38bdf8);
      border-bottom-right-radius: 8px;
    }
    .ghost {
      position: absolute;
      border-radius: 10px;
      pointer-events: none;
      box-sizing: border-box;
    }
    .ghost.valid {
      border: 2px solid #4ade80;
      background: rgba(74, 222, 128, 0.12);
    }
    .ghost.invalid {
      border: 2px solid #f87171;
      background: rgba(248, 113, 113, 0.12);
    }
  `;
V([
  f({ attribute: !1 })
], M.prototype, "page", 2);
V([
  f({ attribute: !1 })
], M.prototype, "previewTiles", 2);
V([
  f({ attribute: !1 })
], M.prototype, "selection", 2);
V([
  _()
], M.prototype, "_drag", 2);
V([
  _()
], M.prototype, "_now", 2);
M = V([
  W("dash480-preview-canvas")
], M);
var xi = Object.defineProperty, wi = Object.getOwnPropertyDescriptor, O = (t, e, i, s) => {
  for (var r = s > 1 ? void 0 : s ? wi(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (r = (s ? o(e, i, r) : o(r)) || r);
  return s && r && xi(e, i, r), r;
};
let E = class extends P {
  constructor() {
    super(...arguments), this.tileType = "entity", this._entities = [], this._open = !1, this._search = "", this._loadedType = null;
  }
  willUpdate(t) {
    if (this.hass && this.tileType !== this._loadedType) {
      const e = this.tileType;
      this._loadedType = e, Ae(this.hass, e).then((i) => {
        this._loadedType === e && (this._entities = i.entities);
      });
    }
  }
  _filtered() {
    const t = this._search.trim().toLowerCase();
    return t ? this._entities.filter(
      (e) => e.friendly_name.toLowerCase().includes(t) || e.entity_id.toLowerCase().includes(t)
    ) : this._entities;
  }
  _pick(t) {
    this._open = !1, this._search = "", this.dispatchEvent(new CustomEvent("entity-selected", { detail: { entity: t }, bubbles: !0, composed: !0 }));
  }
  _toggle() {
    this._open = !this._open, this._open && this.updateComplete.then(() => {
      var t, e;
      (e = (t = this.shadowRoot) == null ? void 0 : t.querySelector(".search")) == null || e.focus();
    });
  }
  render() {
    const t = this.value ? this._entities.find((i) => i.entity_id === this.value) : void 0, e = (t == null ? void 0 : t.friendly_name) ?? this.value ?? "Choose an entity…";
    return d`
      <button class="current ${this.value ? "" : "placeholder"}" @click=${this._toggle}>
        <span class="name">${e}</span>
        ${this.value ? d`<span class="id">${this.value}</span>` : p}
        <span class="chevron">${this._open ? "▴" : "▾"}</span>
      </button>
      ${this.warning ? d`<div class="warning">⚠ ${this.warning}</div>` : p}
      ${this._open ? d`
            <div class="dropdown">
              <input
                class="search"
                placeholder="Search entities…"
                .value=${this._search}
                @input=${(i) => this._search = i.target.value}
              />
              <div class="list">
                ${this._filtered().length === 0 ? d`<div class="empty">No matching entities</div>` : this._filtered().map(
      (i) => d`
                        <button
                          class="row ${i.entity_id === this.value ? "selected" : ""}"
                          @click=${() => this._pick(i)}
                        >
                          <span class="name">${i.friendly_name}</span>
                          <span class="id">${i.entity_id}</span>
                        </button>
                      `
    )}
              </div>
            </div>
          ` : p}
    `;
  }
};
E.styles = q`
    :host {
      display: block;
      position: relative;
    }
    .current {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
      padding: 8px 10px;
      border: 1px solid #555;
      border-radius: 6px;
      background: transparent;
      color: inherit;
      cursor: pointer;
      text-align: left;
      position: relative;
    }
    .current:hover {
      border-color: #888;
    }
    .current.placeholder .name {
      opacity: 0.6;
    }
    .chevron {
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      opacity: 0.6;
      font-size: 11px;
    }
    .name {
      font-size: 14px;
    }
    .id {
      font-size: 11px;
      opacity: 0.6;
    }
    .warning {
      margin-top: 4px;
      font-size: 12px;
      color: #fbbf24;
    }
    .dropdown {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      z-index: 10;
      background: var(--card-background-color, #1e1e1e);
      border: 1px solid #555;
      border-radius: 6px;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
    }
    .search {
      padding: 8px;
      font-size: 14px;
      border-radius: 4px;
      border: 1px solid #666;
      background: transparent;
      color: inherit;
    }
    .list {
      overflow-y: auto;
      max-height: 240px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .row {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      padding: 6px 8px;
      border: none;
      background: transparent;
      color: inherit;
      cursor: pointer;
      border-radius: 4px;
      text-align: left;
    }
    .row:hover {
      background: rgba(255, 255, 255, 0.1);
    }
    .row.selected {
      background: rgba(56, 189, 248, 0.15);
    }
    .empty {
      padding: 12px;
      text-align: center;
      opacity: 0.6;
      font-size: 13px;
    }
  `;
O([
  f({ attribute: !1 })
], E.prototype, "hass", 2);
O([
  f()
], E.prototype, "tileType", 2);
O([
  f()
], E.prototype, "value", 2);
O([
  f()
], E.prototype, "warning", 2);
O([
  _()
], E.prototype, "_entities", 2);
O([
  _()
], E.prototype, "_open", 2);
O([
  _()
], E.prototype, "_search", 2);
E = O([
  W("dash480-entity-select")
], E);
var Ai = Object.defineProperty, Pi = Object.getOwnPropertyDescriptor, k = (t, e, i, s) => {
  for (var r = s > 1 ? void 0 : s ? Pi(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (r = (s ? o(e, i, r) : o(r)) || r);
  return s && r && Ai(e, i, r), r;
};
function we(t) {
  switch (t.unit_of_measurement) {
    case "%":
      return { min: 0, max: 100 };
    case "°C":
      return { min: 0, max: 40 };
    case "°F":
      return { min: 32, max: 100 };
    case "W":
      return { min: 0, max: 1e3 };
    case "kW":
      return { min: 0, max: 10 };
  }
  switch (t.device_class) {
    case "battery":
    case "humidity":
      return { min: 0, max: 100 };
    case "temperature":
      return { min: 0, max: 40 };
  }
  return { min: 0, max: 100 };
}
const Ei = (t) => t.replace(/\s*\([0-9A-F]+\)\s*$/i, "");
let b = class extends P {
  constructor() {
    super(...arguments), this.selection = { kind: "none" }, this._addType = "entity", this._icons = [], this._compatible = null, this._shrinkError = "", this._rangeError = "", this._addError = "", this._compatSeq = 0;
  }
  connectedCallback() {
    super.connectedCallback(), ai(this.hass).then((t) => this._icons = t.icons);
  }
  willUpdate(t) {
    if (t.has("selection")) {
      this._shrinkError = "", this._rangeError = "", this._addError = "";
      const e = this._selectedTile();
      e && (this._compatible = null, this._loadCompatible(e.type));
    }
  }
  _loadCompatible(t) {
    const e = ++this._compatSeq;
    Ae(this.hass, t).then((i) => {
      e === this._compatSeq && (this._compatible = i.entities);
    });
  }
  _selectedTile() {
    if (this.selection.kind !== "tile") return;
    const t = this.selection.tileId;
    return this.page.tiles.find((e) => e.id === t);
  }
  _emit(t, e) {
    this.dispatchEvent(new CustomEvent(t, { detail: e, bubbles: !0, composed: !0 }));
  }
  // ---------- Mode A: page settings ----------
  _changeGrid(t, e) {
    const i = e.target, s = Number(i.value), r = t === "rows" ? s : this.page.rows, n = t === "columns" ? s : this.page.columns, o = this.page.tiles.filter(
      (l) => l.row + (l.rs ?? 1) > r || l.col + (l.cs ?? 1) > n
    );
    if (o.length) {
      const l = o.map((a) => a.entity_id ?? a.id).join(", ");
      this._shrinkError = `${o.length} tile${o.length > 1 ? "s" : ""} won't fit in a ${r}×${n} grid — move or remove first: ${l}`, i.value = String(this.page[t]);
      return;
    }
    this._shrinkError = "", this._emit("page-changed", { [t]: s });
  }
  _renderPageSettings() {
    const t = this.page;
    return d`
      <h3>Page settings</h3>
      <label class="field">
        <span>Title</span>
        <input
          .value=${t.title}
          @change=${(e) => this._emit("page-changed", { title: e.target.value })}
        />
      </label>
      <div class="row2">
        <label class="field">
          <span>Rows</span>
          <select @change=${(e) => this._changeGrid("rows", e)}>
            ${[1, 2, 3, 4, 5, 6].map((e) => d`<option value=${e} ?selected=${e === t.rows}>${e}</option>`)}
          </select>
        </label>
        <label class="field">
          <span>Columns</span>
          <select @change=${(e) => this._changeGrid("columns", e)}>
            ${[1, 2, 3, 4, 5, 6].map((e) => d`<option value=${e} ?selected=${e === t.columns}>${e}</option>`)}
          </select>
        </label>
      </div>
      ${this._shrinkError ? d`<div class="error">${this._shrinkError}</div>` : p}
      <div class="meta">${t.tiles.length} / ${me} tiles</div>
      <div class="hint">Click a tile to edit it, or an empty cell to add one. Drag tiles to move them.</div>
    `;
  }
  // ---------- Mode B: add tile ----------
  _addClockTile() {
    if (this.selection.kind !== "cell") return;
    const { row: t, col: e } = this.selection;
    if (!j(t, e, 1, 1, this.page.rows, this.page.columns, H(this.page.tiles))) {
      this._addError = "That cell is now occupied — pick another cell.";
      return;
    }
    this._addError = "";
    const i = {
      id: `t${Date.now()}_${Math.floor(Math.random() * 1e3)}`,
      type: "clock",
      row: t,
      col: e,
      rs: 1,
      cs: 1
    };
    this._emit("tile-added", { tile: i });
  }
  _onAddEntityPicked(t) {
    if (this.selection.kind !== "cell") return;
    const { row: e, col: i } = this.selection;
    if (!j(e, i, 1, 1, this.page.rows, this.page.columns, H(this.page.tiles))) {
      this._addError = "That cell is now occupied — pick another cell.";
      return;
    }
    this._addError = "";
    const s = t.detail.entity, r = {
      id: `t${Date.now()}_${Math.floor(Math.random() * 1e3)}`,
      type: this._addType,
      entity_id: s.entity_id,
      row: e,
      col: i,
      rs: 1,
      cs: 1,
      ...this._addType === "gauge" ? {
        ...we(s),
        gauge_style: ke([s.entity_id, s.friendly_name]) ? "poop" : "arc"
      } : {}
    };
    this._emit("tile-added", { tile: r });
  }
  _renderAddForm() {
    if (this.page.tiles.length >= me)
      return d`
        <h3>Add tile</h3>
        <div class="error">Page is full (${me} tiles max). Remove a tile first.</div>
      `;
    const t = this.selection;
    return d`
      <h3>Add tile</h3>
      <div class="meta">Row ${t.row + 1}, column ${t.col + 1}</div>
      ${this._renderTypeButtons(this._addType, (e) => this._addType = e)}
      ${this._addType !== "clock" ? d`
        <label class="field">
          <span>Entity</span>
          <dash480-entity-select
            .hass=${this.hass}
            .tileType=${this._addType}
            @entity-selected=${this._onAddEntityPicked}
          >
          </dash480-entity-select>
        </label>
        ${this._addError ? d`<div class="error">${this._addError}</div>` : p}
      ` : d`<button class="submit" @click=${this._addClockTile}>Add clock</button>`}
      <div class="hint">${this._addType === "clock" ? "The clock tile has no settings." : "The tile is added as soon as you pick an entity — you can adjust everything afterwards."}</div>
    `;
  }
  _renderTypeButtons(t, e) {
    return d`
      <div class="segmented">
        ${[
      { value: "entity", label: "Entity" },
      { value: "gauge", label: "Gauge" },
      { value: "weather", label: "Weather" },
      { value: "clock", label: "Clock" }
    ].map(
      (s) => d`
            <button class=${s.value === t ? "active" : ""} @click=${() => e(s.value)}>
              ${s.label}
            </button>
          `
    )}
      </div>
    `;
  }
  // ---------- Mode C: edit tile ----------
  _changeTileType(t, e) {
    var r, n, o, l;
    if (e === t.type) return;
    const i = { ...t, type: e };
    if (delete i.min, delete i.max, delete i.icon, delete i.severity, delete i.gauge_style, e === "gauge") {
      const a = (l = (o = (n = (r = this.hass) == null ? void 0 : r.states) == null ? void 0 : n[t.entity_id ?? ""]) == null ? void 0 : o.attributes) == null ? void 0 : l.friendly_name;
      i.gauge_style = ke([t.id, t.entity_id, typeof a == "string" ? a : void 0]) ? "poop" : "arc";
    }
    this._emit("tile-changed", { tile: i });
    const s = ++this._compatSeq;
    Ae(this.hass, e).then((a) => {
      if (s !== this._compatSeq) return;
      this._compatible = a.entities;
      const c = this.page.tiles.find((h) => h.id === t.id);
      if (!c || c.type !== e) return;
      const u = c.entity_id ? a.entities.find((h) => h.entity_id === c.entity_id) : void 0;
      if (c.entity_id && !u) {
        const h = { ...c };
        delete h.entity_id, this._emit("tile-changed", { tile: h });
      } else u && e === "gauge" && c.min === void 0 && c.max === void 0 && this._emit("tile-changed", { tile: { ...c, ...we(u) } });
    });
  }
  _onEditEntityPicked(t, e) {
    const i = e.detail.entity, s = { ...t, entity_id: i.entity_id };
    t.type === "gauge" && t.min === void 0 && t.max === void 0 && Object.assign(s, we(i)), this._emit("tile-changed", { tile: s });
  }
  _changeRange(t, e, i) {
    const s = i.target, r = Number(s.value), n = () => s.value = String(t[e] ?? (e === "min" ? 0 : 100));
    if (!Number.isFinite(r)) {
      n();
      return;
    }
    const o = e === "min" ? r : t.min ?? 0, l = e === "max" ? r : t.max ?? 100;
    if (l <= o) {
      this._rangeError = "Max must be greater than min", n();
      return;
    }
    this._rangeError = "", this._emit("tile-changed", { tile: { ...t, min: o, max: l } });
  }
  _changeGaugeStyle(t, e) {
    e !== t.gauge_style && this._emit("tile-changed", { tile: { ...t, gauge_style: e } });
  }
  _changeSeverity(t, e, i) {
    var l;
    const s = i.target, r = s.value.trim(), n = { ...t.severity ?? {} };
    if (r === "")
      delete n[e];
    else {
      const a = Number(r);
      if (!Number.isFinite(a)) {
        const c = (l = t.severity) == null ? void 0 : l[e];
        s.value = c === void 0 ? "" : String(c);
        return;
      }
      n[e] = a;
    }
    const o = { ...t };
    n.green === void 0 && n.yellow === void 0 && n.red === void 0 ? delete o.severity : o.severity = n, this._emit("tile-changed", { tile: o });
  }
  _changeSpan(t, e, i) {
    const s = (t.rs ?? 1) + (e === "rs" ? i : 0), r = (t.cs ?? 1) + (e === "cs" ? i : 0);
    if (s < 1 || r < 1) return;
    const n = H(this.page.tiles, t.id);
    j(t.row, t.col, s, r, this.page.rows, this.page.columns, n) && this._emit("tile-changed", { tile: { ...t, rs: s, cs: r } });
  }
  _spanStepper(t, e, i, s) {
    const r = t[e] ?? 1, n = j(
      t.row,
      t.col,
      e === "rs" ? r + 1 : t.rs ?? 1,
      e === "cs" ? r + 1 : t.cs ?? 1,
      this.page.rows,
      this.page.columns,
      s
    );
    return d`
      <label class="field">
        <span>${i}</span>
        <div class="stepper">
          <button ?disabled=${r <= 1} @click=${() => this._changeSpan(t, e, -1)}>−</button>
          <span class="stepper-value">${r}</span>
          <button
            ?disabled=${!n}
            title=${n ? "" : "No room to grow — blocked by the grid edge or another tile"}
            @click=${() => this._changeSpan(t, e, 1)}
          >
            +
          </button>
        </div>
      </label>
    `;
  }
  _renderTileEditor(t) {
    var n, o, l, a;
    const e = H(this.page.tiles, t.id), i = t.entity_id ? (a = (l = (o = (n = this.hass) == null ? void 0 : n.states) == null ? void 0 : o[t.entity_id]) == null ? void 0 : l.attributes) == null ? void 0 : a.friendly_name : void 0, s = _t(t, typeof i == "string" ? i : void 0), r = !t.entity_id || this._compatible === null ? !0 : this._compatible.some((c) => c.entity_id === t.entity_id);
    return d`
      <h3>Tile</h3>
      <label class="field">
        <span>Type</span>
        ${this._renderTypeButtons(t.type, (c) => this._changeTileType(t, c))}
      </label>
      ${t.type !== "clock" ? d`
        <label class="field">
          <span>Entity</span>
          <dash480-entity-select
            .hass=${this.hass}
            .tileType=${t.type}
            .value=${t.entity_id}
            .warning=${r ? void 0 : t.type === "gauge" ? "This entity isn't currently numeric — the gauge may not render." : "This entity isn't compatible with this tile type."}
            @entity-selected=${(c) => this._onEditEntityPicked(t, c)}
          >
          </dash480-entity-select>
        </label>
        ${t.entity_id ? p : d`<div class="error">No entity selected — this tile won't show on the device.</div>`}
        ` : p}      ${t.type === "gauge" ? d`
            <label class="field">
              <span>Gauge style</span>
              <select
                @change=${(c) => this._changeGaugeStyle(t, c.target.value)}
              >
                <option value="arc" ?selected=${s === "arc"}>Standard</option>
                <option value="poop" ?selected=${s === "poop"}>Poop</option>
              </select>
            </label>
            <div class="row2">
              <label class="field">
                <span>Min</span>
                <input
                  type="number"
                  .value=${String(t.min ?? 0)}
                  @change=${(c) => this._changeRange(t, "min", c)}
                />
              </label>
              <label class="field">
                <span>Max</span>
                <input
                  type="number"
                  .value=${String(t.max ?? 100)}
                  @change=${(c) => this._changeRange(t, "max", c)}
                />
              </label>
            </div>
            ${this._rangeError ? d`<div class="error">${this._rangeError}</div>` : p}
            <div class="severity">
              <span class="severity-title">Severity bands</span>
              ${["green", "yellow", "red"].map(
      (c) => {
        var u;
        return d`
                  <label class="field">
                    <span><i class="swatch ${c}"></i>${c[0].toUpperCase()}${c.slice(1)} from</span>
                    <input
                      type="number"
                      step="any"
                      .value=${((u = t.severity) == null ? void 0 : u[c]) === void 0 ? "" : String(t.severity[c])}
                      @change=${(h) => this._changeSeverity(t, c, h)}
                    />
                  </label>
                `;
      }
    )}
              <div class="hint">
                ${s === "poop" ? d`These colors tint the tile behind the pile. Each color runs from its value up to the
                    next. Leave all three blank for red from 75 and yellow from 50, and green below that.` : d`Each color runs from its value up to the next, around the gauge. Leave a field blank to
                    skip it. Low-to-high (waste drawer) and high-to-low (salt level) both work. Clear all three
                    for a single-color arc.`}
              </div>
            </div>
          ` : p}
      ${t.type === "entity" ? d`
            <label class="field">
              <span>Icon</span>
              <select
                @change=${(c) => {
      const u = c.target.value, h = { ...t };
      u ? h.icon = u : delete h.icon, this._emit("tile-changed", { tile: h });
    }}
              >
                <option value="" ?selected=${!t.icon}>Automatic</option>
                ${this._icons.map(
      (c) => d`
                    <option value=${c.code} ?selected=${t.icon === c.code}>${Ei(c.label)}</option>
                  `
    )}
              </select>
            </label>
          ` : p}
      <div class="row2">
        ${this._spanStepper(t, "rs", "Height (rows)", e)}
        ${this._spanStepper(t, "cs", "Width (columns)", e)}
      </div>
      <div class="meta">Row ${t.row + 1}, column ${t.col + 1} — drag the tile to move it.</div>
      <button class="remove" @click=${() => this._emit("tile-removed", { tileId: t.id })}>Remove tile</button>
    `;
  }
  render() {
    if (!this.page) return p;
    let t;
    if (this.selection.kind === "tile") {
      const e = this._selectedTile();
      t = e ? this._renderTileEditor(e) : this._renderPageSettings();
    } else this.selection.kind === "cell" ? t = this._renderAddForm() : t = this._renderPageSettings();
    return d`<div class="panel">${t}</div>`;
  }
};
b.styles = q`
    :host {
      display: block;
    }
    .panel {
      background: var(--card-background-color, #1e1e1e);
      border-radius: 8px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-height: 200px;
    }
    h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
    }
    .field > span {
      font-size: 12px;
      opacity: 0.7;
    }
    input,
    select {
      padding: 8px 10px;
      font-size: 14px;
      border-radius: 6px;
      border: 1px solid #555;
      background: transparent;
      color: inherit;
    }
    select option {
      background: var(--card-background-color, #1e1e1e);
    }
    .row2 {
      display: flex;
      gap: 12px;
    }
    .segmented {
      display: flex;
      border: 1px solid #555;
      border-radius: 6px;
      overflow: hidden;
    }
    .segmented button {
      flex: 1;
      padding: 8px 0;
      border: none;
      background: transparent;
      color: inherit;
      cursor: pointer;
      font-size: 13px;
    }
    .segmented button + button {
      border-left: 1px solid #555;
    }
    .segmented button.active {
      background: var(--primary-color, #38bdf8);
      color: #0b1220;
      font-weight: 600;
    }
    .stepper {
      display: flex;
      align-items: center;
      gap: 4px;
      border: 1px solid #555;
      border-radius: 6px;
      overflow: hidden;
    }
    .stepper button {
      width: 34px;
      padding: 8px 0;
      border: none;
      background: transparent;
      color: inherit;
      cursor: pointer;
      font-size: 16px;
    }
    .stepper button:disabled {
      opacity: 0.3;
      cursor: default;
    }
    .stepper-value {
      flex: 1;
      text-align: center;
      font-size: 14px;
    }
    .meta {
      font-size: 12px;
      opacity: 0.6;
    }
    .hint {
      font-size: 12px;
      opacity: 0.6;
      line-height: 1.4;
    }
    .error {
      font-size: 12px;
      color: #f87171;
      line-height: 1.4;
    }
    .severity {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .severity-title {
      font-size: 12px;
      opacity: 0.7;
    }
    .swatch {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-right: 6px;
    }
    .swatch.green {
      background: #43a047;
    }
    .swatch.yellow {
      background: #ffa600;
    }
    .swatch.red {
      background: #db4437;
    }
    .remove {
      margin-top: 4px;
      padding: 10px;
      border-radius: 6px;
      border: 1px solid #7f1d1d;
      background: transparent;
      color: #f87171;
      cursor: pointer;
      font-size: 13px;
    }
    .remove:hover {
      background: rgba(248, 113, 113, 0.1);
    }
  `;
k([
  f({ attribute: !1 })
], b.prototype, "hass", 2);
k([
  f({ attribute: !1 })
], b.prototype, "page", 2);
k([
  f({ attribute: !1 })
], b.prototype, "selection", 2);
k([
  _()
], b.prototype, "_addType", 2);
k([
  _()
], b.prototype, "_icons", 2);
k([
  _()
], b.prototype, "_compatible", 2);
k([
  _()
], b.prototype, "_shrinkError", 2);
k([
  _()
], b.prototype, "_rangeError", 2);
k([
  _()
], b.prototype, "_addError", 2);
b = k([
  W("dash480-inspector")
], b);
var ki = Object.defineProperty, Ci = Object.getOwnPropertyDescriptor, A = (t, e, i, s) => {
  for (var r = s > 1 ? void 0 : s ? Ci(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (r = (s ? o(e, i, r) : o(r)) || r);
  return s && r && ki(e, i, r), r;
};
class Si {
  constructor(e, i) {
    this._save = e, this._onStatus = i, this._pending = null, this._inFlight = null, this._retried = !1;
  }
  schedule(e) {
    this._pending = e, this._retried = !1, clearTimeout(this._timer), this._timer = window.setTimeout(() => this._run(), 800);
  }
  // Save any pending draft now. Returns true when everything is persisted;
  // false when the save failed — callers must NOT act on the store (publish,
  // area-append) in that case, since it doesn't reflect the draft.
  async flush() {
    for (clearTimeout(this._timer); this._inFlight; ) await this._inFlight;
    return this._pending && await this._run(), this._pending === null;
  }
  // Drop any pending draft — for when the draft is about to be replaced
  // wholesale (area-append reload), so a scheduled retry can't resurrect
  // the superseded page and overwrite the reloaded one.
  discard() {
    clearTimeout(this._timer), this._pending = null;
  }
  async _run() {
    if (this._inFlight || !this._pending) return;
    const e = this._pending;
    this._pending = null, this._onStatus("saving");
    const i = Promise.resolve().then(() => this._save(e));
    this._inFlight = i.then(
      () => {
      },
      () => {
      }
    );
    let s = !1;
    try {
      await i, s = !0;
    } catch {
      this._pending === null && (this._pending = e);
    }
    if (this._inFlight = null, s) {
      if (this._pending) return this._run();
      this._onStatus("saved");
      return;
    }
    this._retried ? this._onStatus("error") : (this._retried = !0, this._timer = window.setTimeout(() => this._run(), 2e3));
  }
}
let y = class extends P {
  constructor() {
    super(...arguments), this._selection = { kind: "none" }, this._previewTiles = [], this._saveState = "idle", this._publishDirty = !1, this._publishing = !1, this._status = "", this._saver = new Si(
      (t) => ii(this.hass, t.id, {
        title: t.title,
        columns: t.columns,
        rows: t.rows,
        tiles: t.tiles
      }),
      (t) => {
        this._saveState = t, t === "saved" && setTimeout(() => {
          this._saveState === "saved" && (this._saveState = "idle");
        }, 2e3);
      }
    ), this._previewSeq = 0;
  }
  connectedCallback() {
    super.connectedCallback(), this._draft = { ...this.initialPage, tiles: [...this.initialPage.tiles] }, this._refreshPreview();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._saver.flush();
  }
  async _refreshPreview() {
    const t = ++this._previewSeq, { tiles: e } = await ni(this.hass, this._draft);
    t === this._previewSeq && (this._previewTiles = e);
  }
  _applyDraft(t, e = !0) {
    this._draft = t, this._publishDirty = !0, e && this._refreshPreview(), this._saver.schedule(t);
  }
  // ---------- events from canvas ----------
  _onCellSelected(t) {
    this._selection = { kind: "cell", ...t.detail };
  }
  _onTileSelected(t) {
    this._selection = { kind: "tile", tileId: t.detail.tileId };
  }
  _onSelectionCleared() {
    this._selection = { kind: "none" };
  }
  _onTileMoved(t) {
    const { tileId: e, row: i, col: s } = t.detail;
    this._applyDraft({
      ...this._draft,
      tiles: this._draft.tiles.map((r) => r.id === e ? { ...r, row: i, col: s } : r)
    });
  }
  _onTileResized(t) {
    const { tileId: e, rs: i, cs: s } = t.detail;
    this._applyDraft({
      ...this._draft,
      tiles: this._draft.tiles.map((r) => r.id === e ? { ...r, rs: i, cs: s } : r)
    });
  }
  // ---------- events from inspector ----------
  _onTileAdded(t) {
    const e = t.detail.tile;
    this._applyDraft({ ...this._draft, tiles: [...this._draft.tiles, e] }), this._selection = { kind: "tile", tileId: e.id };
  }
  _onTileChanged(t) {
    const e = t.detail.tile;
    this._applyDraft({
      ...this._draft,
      tiles: this._draft.tiles.map((i) => i.id === e.id ? e : i)
    });
  }
  _onTileRemoved(t) {
    this._applyDraft({
      ...this._draft,
      tiles: this._draft.tiles.filter((e) => e.id !== t.detail.tileId)
    }), this._selection = { kind: "none" };
  }
  _onPageChanged(t) {
    const e = t.detail.rows !== void 0 || t.detail.columns !== void 0;
    this._applyDraft({ ...this._draft, ...t.detail }, e);
  }
  // ---------- toolbar ----------
  async _back() {
    !await this._saver.flush() && !window.confirm("Your latest changes couldn't be saved. Leave anyway and lose them?") || this.dispatchEvent(new CustomEvent("editor-closed"));
  }
  _flash(t, e = 3e3) {
    this._status = t, setTimeout(() => {
      this._status === t && (this._status = "");
    }, e);
  }
  async _publish() {
    this._publishing = !0;
    try {
      if (!await this._saver.flush()) {
        this._flash("Not published — saving failed. Retry the save first.");
        return;
      }
      const e = this._previewSeq;
      await ri(this.hass, this.panelId), e === this._previewSeq && (this._publishDirty = !1), this._flash("Published", 2e3);
    } catch {
      this._flash("Publish failed — check that the panel is loaded.");
    } finally {
      this._publishing = !1;
    }
  }
  // Called by dash480-panel before an area-append: the backend appends to
  // the *saved* page, so pending edits must land first. Returns false when
  // they couldn't be saved — the append must be aborted.
  async prepareForAreaAppend() {
    return this._saver.flush();
  }
  async reloadAfterAreaAppend() {
    this._saver.discard();
    const { pages: t } = await ht(this.hass, this.panelId), e = t.find((i) => i.id === this._draft.id);
    e && (this._draft = e, this._publishDirty = !0, this._selection = { kind: "none" }, await this._refreshPreview());
  }
  _saveLabel() {
    switch (this._saveState) {
      case "saving":
        return "Saving…";
      case "saved":
        return "Saved";
      case "error":
        return "Save failed";
      default:
        return "";
    }
  }
  render() {
    return this._draft ? d`
      <div class="toolbar">
        <button class="back" @click=${this._back}>‹ Back</button>
        <span class="page-title">${this._draft.title}</span>
        <span class="save-state ${this._saveState}">${this._saveLabel()}</span>
        ${this._saveState === "error" ? d`<button @click=${() => this._saver.flush()}>Retry</button>` : p}
        <button @click=${() => this.dispatchEvent(new CustomEvent("area-append-requested"))}>
          + Add Area Entities
        </button>
        <button class="publish ${this._publishDirty ? "dirty" : ""}" ?disabled=${this._publishing} @click=${this._publish}>
          ${this._publishing ? "Publishing…" : this._publishDirty ? "● Publish to device" : "Publish to device"}
        </button>
        <span class="status">${this._status}</span>
      </div>
      <div class="body">
        <dash480-preview-canvas
          style="flex: 0 0 ${Ee}px;"
          .page=${this._draft}
          .previewTiles=${this._previewTiles}
          .selection=${this._selection}
          @cell-selected=${this._onCellSelected}
          @tile-selected=${this._onTileSelected}
          @selection-cleared=${this._onSelectionCleared}
          @tile-moved=${this._onTileMoved}
          @tile-resized=${this._onTileResized}
        ></dash480-preview-canvas>
        <dash480-inspector
          class="inspector"
          .hass=${this.hass}
          .page=${this._draft}
          .selection=${this._selection}
          @tile-added=${this._onTileAdded}
          @tile-changed=${this._onTileChanged}
          @tile-removed=${this._onTileRemoved}
          @page-changed=${this._onPageChanged}
        ></dash480-inspector>
      </div>
    ` : p;
  }
};
y.styles = q`
    :host {
      display: block;
    }
    .toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }
    .toolbar button {
      padding: 8px 14px;
      border-radius: 6px;
      border: 1px solid #555;
      background: transparent;
      color: inherit;
      cursor: pointer;
      font-size: 13px;
    }
    .toolbar button:hover {
      border-color: #888;
    }
    .page-title {
      font-weight: bold;
      font-size: 16px;
    }
    .save-state {
      font-size: 12px;
      opacity: 0.6;
      min-width: 60px;
    }
    .save-state.error {
      color: #f87171;
      opacity: 1;
    }
    .publish.dirty {
      border-color: var(--primary-color, #38bdf8);
      color: var(--primary-color, #38bdf8);
      font-weight: 600;
    }
    .publish:disabled {
      opacity: 0.6;
      cursor: default;
    }
    .status {
      font-size: 12px;
      opacity: 0.7;
    }
    .body {
      display: flex;
      gap: 16px;
      align-items: flex-start;
      flex-wrap: wrap;
    }
    .inspector {
      flex: 1;
      min-width: 280px;
      max-width: 400px;
    }
  `;
A([
  f({ attribute: !1 })
], y.prototype, "hass", 2);
A([
  f({ attribute: !1 })
], y.prototype, "panelId", 2);
A([
  f({ attribute: !1 })
], y.prototype, "initialPage", 2);
A([
  _()
], y.prototype, "_draft", 2);
A([
  _()
], y.prototype, "_selection", 2);
A([
  _()
], y.prototype, "_previewTiles", 2);
A([
  _()
], y.prototype, "_saveState", 2);
A([
  _()
], y.prototype, "_publishDirty", 2);
A([
  _()
], y.prototype, "_publishing", 2);
A([
  _()
], y.prototype, "_status", 2);
y = A([
  W("dash480-page-editor")
], y);
var Ti = Object.defineProperty, Mi = Object.getOwnPropertyDescriptor, ue = (t, e, i, s) => {
  for (var r = s > 1 ? void 0 : s ? Mi(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (r = (s ? o(e, i, r) : o(r)) || r);
  return s && r && Ti(e, i, r), r;
};
let F = class extends P {
  constructor() {
    super(...arguments), this._areas = [], this._search = "";
  }
  connectedCallback() {
    super.connectedCallback(), li(this.hass).then((t) => {
      this._areas = t.areas;
    });
  }
  _filtered() {
    const t = this._search.trim().toLowerCase();
    return t ? this._areas.filter((e) => e.name.toLowerCase().includes(t)) : this._areas;
  }
  _pick(t) {
    this.dispatchEvent(new CustomEvent("area-picked", { detail: { area_id: t } }));
  }
  _cancel() {
    this.dispatchEvent(new CustomEvent("picker-closed"));
  }
  render() {
    const t = this._filtered();
    return d`
      <div class="backdrop" @click=${this._cancel}>
        <div class="dialog" @click=${(e) => e.stopPropagation()}>
          <input
            class="search"
            placeholder="Search areas…"
            .value=${this._search}
            @input=${(e) => this._search = e.target.value}
          />
          <div class="list">
            ${t.length === 0 ? d`<div class="empty">No matching areas</div>` : t.map(
      (e) => d`
                    <button class="row" @click=${() => this._pick(e.area_id)}>
                      <span class="name">${e.name}</span>
                      <span class="counts">${e.entity_count} entities · ${e.device_count} devices</span>
                    </button>
                  `
    )}
          </div>
          <button class="cancel" @click=${this._cancel}>Cancel</button>
        </div>
      </div>
    `;
  }
};
F.styles = q`
    .backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    .dialog {
      background: var(--card-background-color, #1e1e1e);
      color: var(--primary-text-color, #fff);
      border-radius: 8px;
      padding: 16px;
      width: min(420px, 90vw);
      max-height: 80vh;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .search {
      padding: 8px;
      font-size: 14px;
      border-radius: 4px;
      border: 1px solid #666;
      background: transparent;
      color: inherit;
    }
    .list {
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .row {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      padding: 8px;
      border: none;
      background: transparent;
      color: inherit;
      cursor: pointer;
      border-radius: 4px;
      text-align: left;
    }
    .row:hover {
      background: rgba(255, 255, 255, 0.1);
    }
    .name {
      font-size: 14px;
    }
    .counts {
      font-size: 11px;
      opacity: 0.6;
    }
    .empty {
      padding: 16px;
      text-align: center;
      opacity: 0.6;
    }
    .cancel {
      align-self: flex-end;
      padding: 6px 12px;
      border: none;
      background: transparent;
      color: inherit;
      cursor: pointer;
    }
  `;
ue([
  f({ attribute: !1 })
], F.prototype, "hass", 2);
ue([
  _()
], F.prototype, "_areas", 2);
ue([
  _()
], F.prototype, "_search", 2);
F = ue([
  W("dash480-area-picker")
], F);
var Oi = Object.defineProperty, Di = Object.getOwnPropertyDescriptor, m = (t, e, i, s) => {
  for (var r = s > 1 ? void 0 : s ? Di(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (r = (s ? o(e, i, r) : o(r)) || r);
  return s && r && Oi(e, i, r), r;
};
let v = class extends P {
  constructor() {
    super(...arguments), this.narrow = !1, this._view = "list", this._panels = [], this._panelId = null, this._pages = [], this._reservedOrders = [], this._editingPage = null, this._newPageTitle = "", this._areaPickerMode = null, this._status = "", this._editorRef = Zt();
  }
  connectedCallback() {
    super.connectedCallback(), this._loadPanels();
  }
  async _loadPanels() {
    const { panels: t } = await ei(this.hass);
    this._panels = t, t.length && !this._panelId && (this._panelId = t[0].entry_id, await this._loadPages());
  }
  async _loadPages() {
    if (!this._panelId) return;
    const { pages: t, reserved_legacy_orders: e } = await ht(this.hass, this._panelId);
    this._pages = t, this._reservedOrders = e;
  }
  async _onPanelChange(t) {
    this._panelId = t.target.value, await this._loadPages();
  }
  async _createPage() {
    if (!this._panelId || !this._newPageTitle.trim()) return;
    const { page: t } = await ti(this.hass, this._panelId, this._newPageTitle.trim(), 3, 2);
    this._newPageTitle = "", await this._loadPages(), this._openEditor(t);
  }
  _openEditor(t) {
    this._editingPage = t, this._view = "editor";
  }
  _onEditorClosed() {
    this._view = "list", this._editingPage = null, this._loadPages();
  }
  async _deletePage(t) {
    window.confirm(`Delete page "${t.title}"? This can't be undone.`) && (await si(this.hass, t.id), await this._loadPages());
  }
  _openAreaPicker(t) {
    this._areaPickerMode = t;
  }
  async _onAreaPicked(t) {
    var o;
    const e = this._areaPickerMode;
    if (this._areaPickerMode = null, !e || !this._panelId) return;
    const i = this._editorRef.value, s = e === "append" ? (o = this._editingPage) == null ? void 0 : o.id : void 0;
    if (e === "append") {
      if (!s || !i) return;
      if (!await i.prepareForAreaAppend()) {
        this._status = "Couldn't save your pending edits — area append cancelled.", setTimeout(() => this._status = "", 4e3);
        return;
      }
    }
    const r = await ci(this.hass, this._panelId, t.detail.area_id, e, s), n = r.skipped_entity_ids.length + r.skipped_incompatible_count;
    this._status = `Placed ${r.placed_count} entities${n ? `, ${n} skipped` : ""}`, setTimeout(() => this._status = "", 4e3), e === "append" && i ? await i.reloadAfterAreaAppend() : await this._loadPages();
  }
  render() {
    return this.hass ? d`
      <div class="wrap">
        ${this._view === "list" ? this._renderList() : this._renderEditor()}
      </div>
      ${this._areaPickerMode ? d`
            <dash480-area-picker
              .hass=${this.hass}
              @area-picked=${this._onAreaPicked}
              @picker-closed=${() => this._areaPickerMode = null}
            ></dash480-area-picker>
          ` : p}
    ` : p;
  }
  _renderList() {
    return d`
      <h1>Dash480</h1>
      ${this._panels.length > 1 ? d`
            <select @change=${this._onPanelChange}>
              ${this._panels.map(
      (t) => d`<option value=${t.entry_id} ?selected=${t.entry_id === this._panelId}>
                    ${t.title}
                  </option>`
    )}
            </select>
          ` : p}
      ${this._panels.length === 0 ? d`<p>No Dash480 panels configured yet. Add one from Settings &gt; Devices &amp; Services.</p>` : d`
            <div class="pages">
              ${this._reservedOrders.map(
      (t) => d`<div class="page-card reserved">Page ${t} — legacy (edit via Configure)</div>`
    )}
              ${this._pages.map(
      (t) => d`
                  <div class="page-card">
                    <div class="title" @click=${() => this._openEditor(t)}>
                      Page ${t.page_order}: ${t.title} (${t.tiles.length} tiles)
                    </div>
                    <button @click=${() => this._deletePage(t)}>Delete</button>
                  </div>
                `
    )}
            </div>
            <div class="new-page">
              <input
                placeholder="New page title"
                .value=${this._newPageTitle}
                @input=${(t) => this._newPageTitle = t.target.value}
                @keydown=${(t) => t.key === "Enter" && this._createPage()}
              />
              <button @click=${this._createPage}>+ New Page</button>
              <button @click=${() => this._openAreaPicker("new_page")}>+ Generate Page from Area</button>
            </div>
            <span class="status">${this._status}</span>
          `}
    `;
  }
  _renderEditor() {
    return d`
      <dash480-page-editor
        ${Qt(this._editorRef)}
        .hass=${this.hass}
        .panelId=${this._panelId}
        .initialPage=${this._editingPage}
        @editor-closed=${this._onEditorClosed}
        @area-append-requested=${() => this._openAreaPicker("append")}
      ></dash480-page-editor>
      <span class="status">${this._status}</span>
    `;
  }
};
v.styles = q`
    :host {
      display: block;
      padding: 16px;
      color: var(--primary-text-color, #fff);
      font-family: var(--paper-font-body1_-_font-family, sans-serif);
    }
    .pages {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin: 16px 0;
    }
    .page-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px;
      border-radius: 8px;
      background: var(--card-background-color, #1e1e1e);
    }
    .page-card.reserved {
      opacity: 0.5;
    }
    .title {
      cursor: pointer;
      flex: 1;
    }
    .new-page {
      display: flex;
      gap: 8px;
    }
    .new-page input {
      padding: 8px 10px;
      font-size: 14px;
      border-radius: 6px;
      border: 1px solid #555;
      background: transparent;
      color: inherit;
    }
    button {
      padding: 8px 14px;
      border-radius: 6px;
      border: 1px solid #555;
      background: transparent;
      color: inherit;
      cursor: pointer;
      font-size: 13px;
    }
    button:hover {
      border-color: #888;
    }
    .status {
      opacity: 0.7;
      font-size: 12px;
    }
  `;
m([
  f({ attribute: !1 })
], v.prototype, "hass", 2);
m([
  f({ type: Boolean })
], v.prototype, "narrow", 2);
m([
  _()
], v.prototype, "_view", 2);
m([
  _()
], v.prototype, "_panels", 2);
m([
  _()
], v.prototype, "_panelId", 2);
m([
  _()
], v.prototype, "_pages", 2);
m([
  _()
], v.prototype, "_reservedOrders", 2);
m([
  _()
], v.prototype, "_editingPage", 2);
m([
  _()
], v.prototype, "_newPageTitle", 2);
m([
  _()
], v.prototype, "_areaPickerMode", 2);
m([
  _()
], v.prototype, "_status", 2);
v = m([
  W("dash480-panel")
], v);
export {
  v as Dash480Panel
};
