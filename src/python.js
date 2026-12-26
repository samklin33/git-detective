// 迷你 Python：跑得動關卡裡的小程式，也容得下玩家自己的改法。看不懂的寫法會直接說，不會亂猜。
(function (root) {
  'use strict';
  const { GitError } = root.Git;
  const no = (what, line) => new GitError(`【沙盒】這裡的 Python 看不懂第 ${line} 行的寫法：${what}`, 1);

  class Err extends Error { constructor(type, msg) { super(msg); this.type = type; this.frames = []; } }
  class Exit extends Error { constructor(code) { super('exit'); this.code = code; } }
  class Float { constructor(n) { this.n = n; } }
  class Tuple extends Array {}
  class Dict { constructor(pairs = []) { this.m = new Map(); for (const [k, v] of pairs) this.set(k, v); } set(k, v) { this.m.set(key(k), [k, v]); } get(k) { return this.m.get(key(k)); } has(k) { return this.m.has(key(k)); } get keys() { return [...this.m.values()].map(x => x[0]); } }
  class PySet { constructor(list = []) { this.m = new Map(); for (const k of list) this.m.set(key(k), k); } }
  const tuple = list => { const t = new Tuple(); for (const x of list) t.push(x); return t; };

  const kind = v => (v === null ? 'NoneType' : typeof v === 'boolean' ? 'bool' : typeof v === 'number' ? 'int' : v instanceof Float ? 'float' : typeof v === 'string' ? 'str' : v instanceof Tuple ? 'tuple' : Array.isArray(v) ? 'list' : v instanceof Dict ? 'dict' : v instanceof PySet ? 'set' : v.def ? 'function' : 'module');
  const num = v => (v instanceof Float ? v.n : typeof v === 'boolean' ? +v : typeof v === 'number' ? v : null);
  const fstr = n => (n === Infinity ? 'inf' : n === -Infinity ? '-inf' : Number.isNaN(n) ? 'nan' : Number.isInteger(n) && Math.abs(n) < 1e16 ? n.toFixed(1) : String(n).replace(/e([+-])(\d)$/, 'e$10$2'));
  const quote = s => { const q = s.includes("'") && !s.includes('"') ? '"' : "'"; return q + s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(/\r/g, '\\r').replaceAll(q, `\\${q}`) + q; };
  const repr = v => (v === null ? 'None' : v === true ? 'True' : v === false ? 'False' : typeof v === 'number' ? String(v) : v instanceof Float ? fstr(v.n) : typeof v === 'string' ? quote(v)
    : v instanceof Tuple ? `(${Array.from(v, repr).join(', ')}${v.length === 1 ? ',' : ''})` : Array.isArray(v) ? `[${v.map(repr).join(', ')}]` : v instanceof Dict ? `{${[...v.m.values()].map(([k, x]) => `${repr(k)}: ${repr(x)}`).join(', ')}}` : v instanceof PySet ? (v.m.size ? `{${[...v.m.values()].map(repr).join(', ')}}` : 'set()') : `<${kind(v)}>`);
  const str = v => (typeof v === 'string' ? v : repr(v));
  function key(v) {
    if (Array.isArray(v) && !(v instanceof Tuple) || v instanceof Dict || v instanceof PySet) throw new Err('TypeError', `unhashable type: '${kind(v)}'`);
    return num(v) !== null ? `n${num(v)}` : v instanceof Tuple ? `(${Array.from(v, key).join()})` : `${kind(v)}${repr(v)}`;
  }
  const truth = v => (num(v) !== null ? num(v) !== 0 : v === null ? false : typeof v === 'string' || Array.isArray(v) ? v.length > 0 : v instanceof Dict || v instanceof PySet ? v.m.size > 0 : true);
  const same = (a, b) => (num(a) !== null && num(b) !== null ? num(a) === num(b) : kind(a) !== kind(b) ? false : Array.isArray(a) ? a.length === b.length && a.every((x, i) => same(x, b[i]))
    : a instanceof Dict ? a.m.size === b.m.size && [...a.m].every(([k, [, v]]) => b.m.has(k) && same(v, b.m.get(k)[1])) : a instanceof PySet ? a.m.size === b.m.size && [...a.m.keys()].every(k => b.m.has(k)) : a === b);
  function cmp(a, b, op) {
    if (num(a) !== null && num(b) !== null) return num(a) - num(b);
    if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
    if (Array.isArray(a) && kind(a) === kind(b)) { for (let i = 0; i < Math.min(a.length, b.length); i++) if (!same(a[i], b[i])) return cmp(a[i], b[i], op); return a.length - b.length; }
    throw new Err('TypeError', `'${op}' not supported between instances of '${kind(a)}' and '${kind(b)}'`);
  }
  const iter = v => { if (typeof v === 'string') return [...v]; if (Array.isArray(v)) return v; if (v instanceof Dict) return v.keys; if (v instanceof PySet) return [...v.m.values()]; throw new Err('TypeError', `'${kind(v)}' object is not iterable`); };
  const back = (n, f) => (f ? new Float(n) : n);
  function arith(op, a, b) {
    const x = num(a), y = num(b), f = a instanceof Float || b instanceof Float;
    if (x !== null && y !== null) switch (op) {
      case '+': return back(x + y, f); case '-': return back(x - y, f); case '*': return back(x * y, f); case '**': return back(x ** y, f || y < 0);
      case '/': if (!y) throw new Err('ZeroDivisionError', 'division by zero'); return new Float(x / y);
      case '//': if (!y) throw new Err('ZeroDivisionError', f ? 'float floor division by zero' : 'integer division or modulo by zero'); return back(Math.floor(x / y), f);
      case '%': if (!y) throw new Err('ZeroDivisionError', f ? 'float modulo' : 'integer modulo by zero'); return back(((x % y) + y) % y, f);
    }
    if (op === '+' && typeof a === 'string' && typeof b === 'string') return a + b;
    if (op === '+' && Array.isArray(a) && kind(a) === kind(b)) return a instanceof Tuple ? tuple([...a, ...b]) : [...a, ...b];
    if (op === '*' && typeof a === 'string' && typeof b === 'number') return a.repeat(Math.max(0, b));
    if (op === '*' && kind(a) === 'list' && typeof b === 'number') return Array.from({ length: Math.max(0, b) }, () => a).flat(1);
    if (op === '+' && typeof a === 'string') throw new Err('TypeError', `can only concatenate str (not "${kind(b)}") to str`);
    throw new Err('TypeError', `unsupported operand type(s) for ${op}: '${kind(a)}' and '${kind(b)}'`);
  }
  // 四捨六入五成雙，和 Python 的 round 與格式化一致
  const fixed = (n, d) => { const s = n.toFixed(d), p = 10 ** d, t = n * p; return Math.abs(t % 1) === .5 && Number.isInteger(t * 2) ? ((Math.floor(t) % 2 ? Math.ceil(t) : Math.floor(t)) / p).toFixed(d) : s; };
  function format(v, spec, line) {
    if (!spec) return str(v);
    const m = /^(?:(.)?([<>^]))?([+ ]?)(0?)(\d*)(,?)(?:\.(\d+))?([dfs%]?)$/.exec(spec);
    if (!m) throw no(`格式 :${spec}`, line);
    let [, fill, align, sign, zero, width, comma, prec, type] = m, s;
    const n = num(v);
    if (n === null || typeof v === 'string') { if (/[df%]/.test(type) || comma) throw new Err('ValueError', `Unknown format code '${type || ','}' for object of type '${kind(v)}'`); s = str(v); if (prec) s = s.slice(0, +prec); }
    else {
      s = type === '%' ? `${fixed(Math.abs(n) * 100, prec === undefined ? 6 : +prec)}%` : type === 'f' ? fixed(Math.abs(n), prec === undefined ? 6 : +prec) : prec !== undefined ? String(Number(Math.abs(n).toPrecision(+prec))) : v instanceof Float ? fstr(Math.abs(n)) : String(Math.abs(n));
      if (comma) s = s.replace(/^\d+/, d => d.replace(/\B(?=(\d{3})+$)/g, ','));
      s = (n < 0 ? '-' : sign === '+' ? '+' : sign === ' ' ? ' ' : '') + s; align ||= '>';
    }
    if (zero && !fill) fill = '0';
    const gap = Math.max(0, +width - s.length), l = align === '>' ? gap : align === '^' ? gap >> 1 : 0;
    return (fill || ' ').repeat(l) + s + (fill || ' ').repeat(gap - l);
  }

  // ---------- 切字 ----------
  function tokens(src) {
    const out = [], stack = [0]; let i = 0, line = 1, deep = 0, fresh = true;
    const push = (t, v) => out.push({ t, v, line });
    while (i < src.length) {
      if (fresh && !deep) {
        const m = /^[ \t]*/.exec(src.slice(i))[0], rest = src[i + m.length];
        if (rest === '\n' || rest === '#' || rest === undefined) { const e = src.indexOf('\n', i); if (e < 0) break; i = e + 1; line++; continue; }
        i += m.length; fresh = false;
        const w = m.replace(/\t/g, '        ').length;
        if (w > stack.at(-1)) { stack.push(w); push('indent'); }
        while (w < stack.at(-1)) { stack.pop(); push('dedent'); if (w > stack.at(-1)) throw Object.assign(new Err('IndentationError', 'unindent does not match any outer indentation level'), { at: line }); }
      }
      const s = src.slice(i); let m;
      if (s[0] === '\n') { if (!deep) { push('nl'); fresh = true; } line++; i++; continue; }
      if ((m = /^([ \t\r]+|#.*|\\\n)/.exec(s))) { if (m[0].endsWith('\n')) line++; i += m[0].length; continue; }
      if ((m = /^([rf]?)("""[^]*?"""|'''[^]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/i.exec(s))) {
        const q = /^("""|''')/.test(m[2]) ? 3 : 1, raw = m[2].slice(q, -q);
        push(m[1].toLowerCase() === 'f' ? 'fstr' : 'str', m[1].toLowerCase() === 'r' ? raw : m[1] ? raw : unescape_(raw)); line += (m[0].match(/\n/g) || []).length; i += m[0].length; continue;
      }
      if ((m = /^(\d[\d_]*\.\d*(?:e[+-]?\d+)?|\.\d+|\d+e[+-]?\d+|\d[\d_]*)/i.exec(s))) { const n = m[0].replace(/_/g, ''); push('num', /[.e]/i.test(n) ? new Float(Number(n)) : Number(n)); i += m[0].length; continue; }
      if ((m = /^[A-Za-z_]\w*/.exec(s))) { push('id', m[0]); i += m[0].length; continue; }
      if ((m = /^(\*\*=|\/\/=|\*\*|\/\/|==|!=|<=|>=|->|[-+*\/%]=|[-+*\/%=<>()[\]{},:.])/.exec(s))) { if ('([{'.includes(m[0])) deep++; if (')]}'.includes(m[0])) deep--; push('op', m[0]); i += m[0].length; continue; }
      throw Object.assign(new Err('SyntaxError', /^["']/.test(s) ? 'unterminated string literal' : 'invalid syntax'), { at: line });
    }
    if (!fresh) push('nl');
    while (stack.pop() > 0) push('dedent');
    push('end');
    return out;
  }
  const unescape_ = s => s.replace(/\\(\n|.)/g, (_, c) => ({ n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', '\n': '', 0: '\0' }[c] ?? `\\${c}`));

  // ---------- 讀懂：每個節點就是一個函式 ----------
  const WORDS = new Set('and or not in is if elif else for while def return import from as pass break continue lambda class try except finally raise with assert global nonlocal yield del None True False'.split(' '));
  function parse(src, first = 1) {
    const T = tokens(src); let p = 0;
    if (first > 1) T.forEach(t => { t.line += first - 1; });
    const at = () => T[p], is = v => (T[p].t === 'op' || T[p].t === 'id') && T[p].v === v;
    const bad = () => Object.assign(new Err('SyntaxError', 'invalid syntax'), { at: at().line });
    const eat = v => { if (!is(v)) throw bad(); return T[p++]; }, opt = v => is(v) && !!T[p++];
    const name = () => { const t = T[p]; if (t.t !== 'id' || WORDS.has(t.v)) throw bad(); p++; return t.v; };

    const expr = () => {
      if (is('lambda')) throw no('lambda', at().line);
      const a = or();
      if (!is('if')) return a;
      p++; const c = or(); eat('else'); const b = expr();
      return e => (truth(c(e)) ? a(e) : b(e));
    };
    const or = () => { let a = and(); while (opt('or')) { const x = a, y = and(); a = e => { const v = x(e); return truth(v) ? v : y(e); }; } return a; };
    const and = () => { let a = not(); while (opt('and')) { const x = a, y = not(); a = e => { const v = x(e); return truth(v) ? y(e) : v; }; } return a; };
    const not = () => { if (opt('not')) { const a = not(); return e => !truth(a(e)); } return compare(); };
    const has = (a, b) => (typeof b === 'string' ? b.includes(a) : b instanceof Dict ? b.has(a) : b instanceof PySet ? b.m.has(key(a)) : iter(b).some(x => same(x, a)));
    const test = (op, a, b) => ({ '==': () => same(a, b), '!=': () => !same(a, b), in: () => has(a, b), 'not in': () => !has(a, b), is: () => a === b || a !== null && b !== null && typeof a !== 'object' && same(a, b), 'is not': () => !(a === b), '<': () => cmp(a, b, op) < 0, '>': () => cmp(a, b, op) > 0, '<=': () => cmp(a, b, op) <= 0, '>=': () => cmp(a, b, op) >= 0 }[op]());
    function compare() {
      const a = sum(), list = [];
      for (;;) {
        let op = null;
        if (at().t === 'op' && ['==', '!=', '<', '>', '<=', '>='].includes(at().v)) op = T[p++].v;
        else if (opt('in')) op = 'in'; else if (is('not') && T[p + 1].v === 'in') { p += 2; op = 'not in'; } else if (opt('is')) op = opt('not') ? 'is not' : 'is';
        if (!op) break;
        list.push([op, sum()]);
      }
      if (!list.length) return a;
      return e => { let x = a(e); for (const [op, b] of list) { const y = b(e); if (!test(op, x, y)) return false; x = y; } return true; };
    }
    const chain = (next, ops) => () => { let a = next(); while (at().t === 'op' && ops.includes(at().v)) { const op = T[p++].v, x = a, y = next(); a = e => arith(op, x(e), y(e)); } return a; };
    const unary = () => {
      if (opt('-')) { const a = unary(); return e => { const v = a(e); if (num(v) === null) throw new Err('TypeError', `bad operand type for unary -: '${kind(v)}'`); return back(-num(v), v instanceof Float); }; }
      if (opt('+')) return unary();
      const a = post(atom()); if (!opt('**')) return a; const b = unary(); return e => arith('**', a(e), b(e));
    };
    const product = chain(unary, ['*', '/', '//', '%']), sum = chain(product, ['+', '-']);
    const targets = () => { const list = [target()]; while (opt(',')) { if (is('in')) break; list.push(target()); } return list.length > 1 ? spread(list) : list[0]; };
    const target = () => { if (opt('(')) { const t = targets(); eat(')'); return t; } const n = name(); return (e, v) => { e.vars[n] = v; }; };
    const spread = list => (e, v) => {
      const all = iter(v);
      if (all.length > list.length) throw new Err('ValueError', `too many values to unpack (expected ${list.length})`);
      if (all.length < list.length) throw new Err('ValueError', `not enough values to unpack (expected ${list.length}, got ${all.length})`);
      list.forEach((t, i) => t(e, all[i]));
    };
    // [x for x in xs if …]
    const comp = make => {
      const loops = [];
      while (opt('for')) { const t = targets(); eat('in'); const src = or(), ifs = []; while (opt('if')) ifs.push(or()); loops.push([t, src, ifs]); }
      return e => {
        const inner = { ...e, vars: Object.create(e.vars) }, out = [];
        const go = i => { if (i === loops.length) { out.push(make(inner)); return; } const [t, s, ifs] = loops[i]; for (const v of [...iter(s(inner))]) { e.tick(); t(inner, v); if (ifs.every(c => truth(c(inner)))) go(i + 1); } };
        go(0); return out;
      };
    };
    const until = (close, one) => { const list = []; while (!is(close)) { list.push(one()); if (!opt(',')) break; } eat(close); return list; };
    function fstring(raw, line) {
      const parts = []; let i = 0, text = '';
      while (i < raw.length) {
        if (raw.startsWith('{{', i) || raw.startsWith('}}', i)) { text += raw[i]; i += 2; continue; }
        if (raw[i] !== '{') { text += raw[i] === '\\' ? raw[i] + raw[++i] : raw[i]; i++; continue; }
        let d = 0, j = i + 1, q = null, colon = -1;
        for (; j < raw.length; j++) { const c = raw[j]; if (q) { if (c === q) q = null; continue; } if (c === '"' || c === "'") q = c; else if ('([{'.includes(c)) d++; else if (c === '}' && !d) break; else if (')]}'.includes(c)) d--; else if (c === ':' && !d && colon < 0) { colon = j; d = 0; const e = raw.indexOf('}', j); if (raw.slice(j, e).includes('{')) throw no('格式裡再放變數', line); j = e; break; } }
        if (text) parts.push(text); text = '';
        const body = raw.slice(i + 1, colon < 0 ? j : colon), spec = colon < 0 ? '' : raw.slice(colon + 1, j);
        if (/![rsa]$|=$/.test(body)) throw no(`{${body}}`, line);
        const f = parse(body.trim(), line).expression; parts.push(e => format(f(e), spec, line)); i = j + 1;
      }
      if (text) parts.push(text);
      const list = parts.map(x => (typeof x === 'string' ? unescape_(x) : x));
      return e => list.map(x => (typeof x === 'string' ? x : x(e))).join('');
    }
    function atom() {
      const t = T[p], line = t.line;
      if (t.t === 'num') { p++; return () => t.v; }
      if (t.t === 'str' || t.t === 'fstr') { const list = []; while (['str', 'fstr'].includes(at().t)) { const s = T[p++]; list.push(s.t === 'str' ? () => s.v : fstring(s.v, line)); } return e => list.map(f => f(e)).join(''); }
      if (opt('(')) {
        if (opt(')')) return () => tuple([]);
        const a = expr();
        if (is('for')) { const c = comp(a); eat(')'); return c; }
        if (!is(',')) { eat(')'); return a; }
        p++; const rest = until(')', expr), all = [a, ...rest]; return e => tuple(all.map(f => f(e)));
      }
      if (opt('[')) { if (opt(']')) return () => []; const a = expr(); if (is('for')) { const c = comp(a); eat(']'); return c; } if (!opt(',')) { eat(']'); return e => [a(e)]; } const all = [a, ...until(']', expr)]; return e => all.map(f => f(e)); }
      if (opt('{')) {
        if (opt('}')) return () => new Dict();
        const a = expr();
        if (!opt(':')) { if (is('for')) { const c = comp(a); eat('}'); return e => new PySet(c(e)); } const all = [a, ...(opt(',') ? until('}', expr) : (eat('}'), []))]; return e => new PySet(all.map(f => f(e))); }
        const b = expr();
        if (is('for')) { const c = comp(e => [a(e), b(e)]); eat('}'); return e => new Dict(c(e)); }
        const all = [[a, b], ...(opt(',') ? until('}', () => { const k = expr(); eat(':'); return [k, expr()]; }) : (eat('}'), []))];
        return e => new Dict(all.map(([k, v]) => [k(e), v(e)]));
      }
      if (t.t === 'id') {
        p++;
        if (t.v === 'None') return () => null; if (t.v === 'True') return () => true; if (t.v === 'False') return () => false;
        if (WORDS.has(t.v)) { p--; throw bad(); }
        return e => { if (t.v in e.vars) return e.vars[t.v]; if (Object.hasOwn(BUILTIN, t.v)) return { def: BUILTIN[t.v], name: t.v }; throw new Err('NameError', `name '${t.v}' is not defined`); };
      }
      throw bad();
    }
    function post(a) {
      for (;;) {
        const x = a, line = at().line;
        if (opt('(')) {
          const args = [], kw = [];
          while (!is(')')) {
            if (is('*') || is('**')) throw no('* 參數', line);
            if (at().t === 'id' && T[p + 1].t === 'op' && T[p + 1].v === '=') { const n = name(); p++; kw.push([n, expr()]); }
            else { const v = expr(); if (is('for')) { args.push(comp(v)); break; } args.push(v); }
            if (!opt(',')) break;
          }
          eat(')');
          a = e => { const f = x(e), A = args.map(v => v(e)), K = Object.fromEntries(kw.map(([n, v]) => [n, v(e)])); if (!f?.def) throw new Err('TypeError', `'${kind(f)}' object is not callable`); return f.def(A, K, e) ?? null; };
        } else if (opt('[')) {
          let lo = null, hi = null, cutting = false;
          if (!is(':')) lo = expr();
          if (opt(':')) { cutting = true; if (!is(']')) { if (is(':')) throw no('間隔切片', line); hi = expr(); } }
          if (is(':')) throw no('間隔切片', line);
          if (is(',')) { const all = [lo]; while (opt(',')) if (!is(']')) all.push(expr()); lo = e => tuple(all.map(f => f(e))); }
          eat(']');
          a = cutting ? e => { const v = x(e), s = v.slice?.(lo ? lo(e) : 0, hi ? hi(e) ?? undefined : undefined); if (s === undefined) throw new Err('TypeError', `'${kind(v)}' object is not subscriptable`); return s; } : e => item(x(e), lo(e));
          if (!cutting) a.store = (e, v) => { const box = x(e), k = lo(e); if (box instanceof Dict) box.set(k, v); else if (kind(box) === 'list') { const i = k < 0 ? k + box.length : k; if (!(i in box)) throw new Err('IndexError', 'list assignment index out of range'); box[i] = v; } else throw new Err('TypeError', `'${kind(box)}' object does not support item assignment`); };
        } else if (opt('.')) {
          const n = name();
          a = e => {
            const o = x(e);
            if (o?.module) { if (n in o.vars) return o.vars[n]; throw new Err('AttributeError', `module '${o.module}' has no attribute '${n}'`); }
            const m = METHODS[kind(o)]?.[n];
            if (!m) throw new Err('AttributeError', `'${kind(o)}' object has no attribute '${n}'`);
            return { def: (A, K, env) => m(o, A, K, env) };
          };
        } else return a;
      }
    }
    const item = (v, k) => {
      if (v instanceof Dict) { const hit = v.get(k); if (!hit) throw new Err('KeyError', repr(k)); return hit[1]; }
      if (typeof v !== 'string' && !Array.isArray(v)) throw new Err('TypeError', `'${kind(v)}' object is not subscriptable`);
      if (typeof num(k) !== 'number' || k instanceof Float) throw new Err('TypeError', `${kind(v) === 'str' ? 'string' : kind(v)} indices must be integers or slices, not ${kind(k)}`);
      const i = num(k) < 0 ? num(k) + v.length : num(k);
      if (i < 0 || i >= v.length) throw new Err('IndexError', `${kind(v) === 'str' ? 'string' : kind(v)} index out of range`);
      return v[i];
    };
    const list = () => { const a = expr(); if (!is(',')) return a; const all = [a]; while (opt(',')) { if (at().t === 'nl' || is('=')) break; all.push(expr()); } return e => tuple(all.map(f => f(e))); };

    // 敘述。回傳值：undefined 繼續，其他是 { ret } / 'break' / 'continue'
    const block = () => {
      eat(':');
      if (at().t !== 'nl') return [simple()];
      p++; if (at().t !== 'indent') throw Object.assign(new Err('IndentationError', 'expected an indented block'), { at: at().line });
      p++; const all = []; while (at().t !== 'dedent') all.push(statement()); p++;
      return all;
    };
    const mark = (line, f) => e => { e.tick(); try { return f(e); } catch (x) { if (x instanceof Err && x.frame !== e.frame) { x.frame = e.frame; x.frames.unshift({ file: e.file, line, name: e.name, src: e.src[line - 1] }); } throw x; } };
    const every = body => e => { for (const s of body) { const r = s(e); if (r !== undefined) return r; } };
    function statement() {
      const t = at(), line = t.line;
      if (t.t === 'indent') throw Object.assign(new Err('IndentationError', 'unexpected indent'), { at: line });
      if (opt('def')) {
        const n = name(), args = []; eat('(');
        while (!is(')')) { const a = name(); if (opt(':')) expr(); args.push([a, opt('=') ? expr() : null]); if (!opt(',')) break; }
        eat(')'); if (opt('->')) expr();
        const body = every(block());
        return mark(line, e => {
          const usual = args.map(([, d]) => d && d(e));
          e.vars[n] = { name: n, def: (A, K, from) => {
            const names = args.map(a => a[0]), vars = Object.create(e.globals), odd = Object.keys(K).find(k => !names.includes(k));
            if (odd) throw new Err('TypeError', `${n}() got an unexpected keyword argument '${odd}'`);
            if (A.length > names.length) throw new Err('TypeError', `${n}() takes ${names.length} positional argument${names.length === 1 ? '' : 's'} but ${A.length} ${A.length === 1 ? 'was' : 'were'} given`);
            const missing = names.filter((a, i) => i >= A.length && !(a in K) && !args[i][1]);
            if (missing.length) throw new Err('TypeError', `${n}() missing ${missing.length} required positional argument${missing.length === 1 ? '' : 's'}: ${missing.map(quote).join(missing.length > 2 ? ', ' : ' and ')}`);
            names.forEach((a, i) => { vars[a] = i < A.length ? A[i] : a in K ? K[a] : usual[i]; });
            if (from.deep > 200) throw new Err('RecursionError', 'maximum recursion depth exceeded');
            const r = body({ ...e, vars, name: n, frame: {}, deep: from.deep + 1 });
            return r?.ret ?? null;
          } };
        });
      }
      if (opt('if')) {
        const arms = [[expr(), every(block())]]; let other = null;
        while (opt('elif')) arms.push([expr(), every(block())]);
        if (opt('else')) other = every(block());
        return mark(line, e => { for (const [c, b] of arms) if (truth(c(e))) return b(e); return other?.(e); });
      }
      const loop = (e, body) => { const r = body(e); return r === 'break' || r?.ret !== undefined ? r : undefined; };
      if (opt('for')) { const to = targets(); eat('in'); const src = list(), body = every(block()); return mark(line, e => { for (const v of [...iter(src(e))]) { e.tick(); to(e, v); const r = loop(e, body); if (r) return r === 'break' ? undefined : r; } }); }
      if (opt('while')) { const c = expr(), body = every(block()); return mark(line, e => { while (truth(c(e))) { e.tick(); const r = loop(e, body); if (r) return r === 'break' ? undefined : r; } }); }
      if (opt('with')) { const src = expr(); eat('as'); const n = name(), body = every(block()); return mark(line, e => { e.vars[n] = src(e); return body(e); }); }
      if (['class', 'try', 'global', 'nonlocal', 'del', 'yield'].some(is)) throw no(t.v, line);
      return simple();
    }
    function simple() {
      const line = at().line, end = f => { if (at().t !== 'nl') throw bad(); p++; return mark(line, f); };
      if (opt('pass')) return end(() => undefined);
      if (opt('break')) return end(() => 'break');
      if (opt('continue')) return end(() => 'continue');
      if (opt('return')) { if (at().t === 'nl') return end(() => ({ ret: null })); const v = list(); return end(e => ({ ret: v(e) })); }
      if (opt('import')) { const n = name(); return end(e => { e.vars[n] = e.load(n); }); }
      if (opt('from')) {
        const n = name(); eat('import'); const paren = opt('('), names = [];
        do { const a = name(); names.push([a, opt('as') ? name() : a]); } while (opt(',')); if (paren) eat(')');
        return end(e => { const m = e.load(n); for (const [a, b] of names) { if (!(a in m.vars)) throw new Err('ImportError', `cannot import name '${a}' from '${n}' (${e.dir}/${n}.py)`); e.vars[b] = m.vars[a]; } });
      }
      if (opt('assert')) { const c = expr(), m = opt(',') ? expr() : null; return end(e => { if (!truth(c(e))) throw new Err('AssertionError', m ? str(m(e)) : ''); }); }
      if (opt('raise')) { const n = name(); eat('('); const m = is(')') ? null : expr(); eat(')'); return end(e => { throw new Err(n, m ? str(m(e)) : ''); }); }
      // 指派的左邊：名字、a[b]，或用逗號分開的幾個
      const from = p, a = list(), after = p;
      const left = () => { p = from; const all = []; do { if (is('=')) break; const s = p; if (at().t === 'id' && !WORDS.has(at().v) && T[p + 1].t === 'op' && /^(,|=|[-+*/%]=|\/\/=|\*\*=)$/.test(T[p + 1].v) || is('(')) all.push(target()); else { const x = post(atom()); if (!x.store) { p = s; throw Object.assign(new Err('SyntaxError', "cannot assign to expression here. Maybe you meant '==' instead of '='?"), { at: line }); } all.push(x.store); } } while (opt(',')); p = after; return all.length > 1 ? spread(all) : all[0]; };
      if (is('=')) { const to = [left()]; let v; while (opt('=')) { v = list(); if (is('=')) throw no('連續指派', line); } return end(e => to[0](e, v(e))); }
      const op = at().t === 'op' && /^(\+|-|\*|\/|%|\/\/|\*\*)=$/.exec(at().v);
      if (op) { const to = left(); p = after + 1; const v = list(); return end(e => to(e, arith(op[1], a(e), v(e)))); }
      return end(e => { a(e); });
    }
    if (first > 1 || !src.includes('\n')) { const s = p; try { const f = list(); if (at().t === 'nl' && T[p + 1].t === 'end') return { expression: f, run: () => {} }; } catch (e) { if (!(e instanceof Err)) throw e; } p = s; }
    const all = []; while (at().t !== 'end') all.push(statement());
    return { run: every(all) };
  }

  const one = (A, K, f) => { const all = A.length === 1 ? [...iter(A[0])] : A; if (!all.length) { if ('default' in K) return K.default; throw new Err('ValueError', `${f}() iterable argument is empty`); } return all.reduce((a, b) => (f === 'min' ? cmp(b, a, '<') < 0 : cmp(b, a, '>') > 0) ? b : a); };
  const sorted = (list, K) => { if ('key' in K) list = list.map(v => [K.key.def([v], {}, { deep: 0 }), v]); else list = list.map(v => [v, v]); list.sort((a, b) => cmp(a[0], b[0], '<') * (K.reverse && truth(K.reverse) ? -1 : 1)); return list.map(x => x[1]); };
  const BUILTIN = {
    print(A, K, e) { e.print(A.map(str).join('sep' in K ? K.sep : ' ')); },
    len: ([v]) => { if (typeof v !== 'string' && !Array.isArray(v) && !(v instanceof Dict) && !(v instanceof PySet)) throw new Err('TypeError', `object of type '${kind(v)}' has no len()`); return v.m ? v.m.size : v.length; },
    sum: ([v, s = 0]) => iter(v).reduce((a, b) => arith('+', a, b), s), min: (A, K) => one(A, K, 'min'), max: (A, K) => one(A, K, 'max'),
    range(A) { const [a, b, s] = A.length === 1 ? [0, A[0], 1] : [A[0], A[1], A[2] ?? 1], out = []; for (let i = a; s > 0 ? i < b : i > b; i += s) { if (out.length > 1e5) break; out.push(i); } return out; },
    sorted: ([v], K) => sorted([...iter(v)], K), abs: ([v]) => back(Math.abs(num(v)), v instanceof Float), any: ([v]) => iter(v).some(truth), all: ([v]) => iter(v).every(truth),
    int([v = 0]) { if (typeof v === 'string') { if (!/^\s*[+-]?\d+\s*$/.test(v)) throw new Err('ValueError', `invalid literal for int() with base 10: ${quote(v)}`); return Number(v); } if (num(v) === null) throw new Err('TypeError', `int() argument must be a string, a bytes-like object or a real number, not '${kind(v)}'`); return Math.trunc(num(v)); },
    float([v = 0]) { if (typeof v === 'string') { const s = v.trim().toLowerCase(); const n = /^[+-]?inf(inity)?$/.test(s) ? (s[0] === '-' ? -Infinity : Infinity) : Number(s || 'x'); if (Number.isNaN(n)) throw new Err('ValueError', `could not convert string to float: ${quote(v)}`); return new Float(n); } return new Float(num(v)); },
    str: ([v = '']) => str(v), bool: ([v = false]) => truth(v), repr: ([v]) => repr(v), list: ([v = []]) => [...iter(v)], tuple: ([v = []]) => tuple(iter(v)), set: ([v = []]) => new PySet(iter(v)),
    dict: ([v]) => (v === undefined ? new Dict() : v instanceof Dict ? new Dict(v.m.values()) : new Dict(iter(v).map(iter))),
    round([v, d]) { const n = num(v), s = Number(fixed(Math.abs(n), d ?? 0)) * Math.sign(n); return d === undefined || d === null ? s : back(s, v instanceof Float); },
    enumerate: ([v, s = 0], K) => iter(v).map((x, i) => tuple([i + (K.start ?? s), x])), zip: A => { const L = A.map(v => [...iter(v)]); return L.length ? Array.from({ length: Math.min(...L.map(l => l.length)) }, (_, i) => tuple(L.map(l => l[i]))) : []; },
    reversed: ([v]) => [...iter(v)].reverse(), open([f, mode = 'r'], K, e) { if (mode !== 'r') throw new GitError('【沙盒】這裡的 Python 不能寫檔案。', 1); const t = e.read(f); if (t === null) throw new Err('FileNotFoundError', `[Errno 2] No such file or directory: ${quote(f)}`); return t.match(/[^\n]*\n|[^\n]+$/g) || []; },
    exit([v = 0]) { throw new Exit(v); },
  };
  const strip = (s, c, a, b) => { const set = c === undefined ? null : [...c], ok = x => (set ? set.includes(x) : /\s/.test(x)); let i = 0, j = s.length; if (a) while (i < j && ok(s[i])) i++; if (b) while (j > i && ok(s[j - 1])) j--; return s.slice(i, j); };
  const METHODS = {
    str: {
      strip: (s, [c]) => strip(s, c, 1, 1), lstrip: (s, [c]) => strip(s, c, 1, 0), rstrip: (s, [c]) => strip(s, c, 0, 1), lower: s => s.toLowerCase(), upper: s => s.toUpperCase(), casefold: s => s.toLowerCase(), title: s => s.replace(/[A-Za-z]+/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase()), capitalize: s => s.slice(0, 1).toUpperCase() + s.slice(1).toLowerCase(),
      split(s, [c, n = -1]) { if (c === undefined || c === null) return s.trim() ? s.trim().split(/\s+/) : []; const all = s.split(c); return n >= 0 && all.length > n + 1 ? [...all.slice(0, n), all.slice(n).join(c)] : all; }, splitlines: s => (s ? s.replace(/\n$/, '').split('\n') : []),
      join: (s, [l]) => iter(l).map((x, i) => { if (typeof x !== 'string') throw new Err('TypeError', `sequence item ${i}: expected str instance, ${kind(x)} found`); return x; }).join(s),
      startswith: (s, [x]) => (Array.isArray(x) ? x : [x]).some(y => s.startsWith(y)), endswith: (s, [x]) => (Array.isArray(x) ? x : [x]).some(y => s.endsWith(y)), replace: (s, [a, b]) => s.replaceAll(a, b), count: (s, [x]) => s.split(x).length - 1, find: (s, [x]) => s.indexOf(x), isdigit: s => /^\d+$/.test(s), isalpha: s => /^[A-Za-z]+$/.test(s), isspace: s => /^\s+$/.test(s),
      ljust: (s, [n]) => s.padEnd(n), rjust: (s, [n]) => s.padStart(n), zfill: (s, [n]) => s.padStart(n, '0'),
    },
    list: {
      append(l, [v]) { l.push(v); }, extend(l, [v]) { l.push(...iter(v)); }, insert(l, [i, v]) { l.splice(i, 0, v); }, pop(l, [i = -1]) { if (!l.length) throw new Err('IndexError', 'pop from empty list'); return l.splice(i, 1)[0]; }, count: (l, [v]) => l.filter(x => same(x, v)).length, sort(l, _, K) { l.splice(0, l.length, ...sorted([...l], K)); }, reverse(l) { l.reverse(); }, copy: l => [...l],
      index(l, [v]) { const i = l.findIndex(x => same(x, v)); if (i < 0) throw new Err('ValueError', `${repr(v)} is not in list`); return i; }, remove(l, [v]) { const i = l.findIndex(x => same(x, v)); if (i < 0) throw new Err('ValueError', 'list.remove(x): x not in list'); l.splice(i, 1); },
      read: l => l.join(''), readlines: l => [...l], close() {},
    },
    tuple: { count: (l, [v]) => l.filter(x => same(x, v)).length, index: (l, [v]) => l.findIndex(x => same(x, v)) },
    dict: { get: (d, [k, v = null]) => d.get(k)?.[1] ?? v, keys: d => d.keys, values: d => [...d.m.values()].map(x => x[1]), items: d => [...d.m.values()].map(tuple), setdefault(d, [k, v = null]) { if (!d.has(k)) d.set(k, v); return d.get(k)[1]; }, pop(d, [k, v]) { const h = d.get(k); if (!h) { if (v === undefined) throw new Err('KeyError', repr(k)); return v; } d.m.delete(key(k)); return h[1]; }, update(d, [o]) { for (const [k, v] of o.m.values()) d.set(k, v); }, copy: d => new Dict(d.m.values()) },
    set: { add(s, [v]) { s.m.set(key(v), v); }, discard(s, [v]) { s.m.delete(key(v)); } },
  };

  // files：{ 檔名: 內容 }；read：讀資料檔（預設只看 files）
  function python(files, file, argv = [], { dir = '', read = f => files[f] ?? null, path = file } = {}) {
    const out = [], loaded = new Map(); let left = 300000;
    const tick = () => { if (--left < 0) throw new GitError('【沙盒】這支程式跑太久了，可能有停不下來的迴圈。', 1); };
    const sys = { module: 'sys', vars: { argv: [path, ...argv], exit: { def: ([v = 0]) => { throw new Exit(v); } }, path: ['.'] } };
    const start = (f, name) => {
      const src = files[f], vars = { __name__: name }, full = `${dir}/${f}`; let prog;
      try { prog = parse(src); } catch (e) { if (e instanceof Err && !e.frames.length) e.frames.push({ file: full, line: e.at || 1, syntax: true, src: src.split('\n')[(e.at || 1) - 1] }); throw e; }
      const env = { vars, globals: vars, frame: {}, deep: 0, tick, file: full, name: '<module>', src: src.split('\n'), dir, read, load, print: t => out.push(...t.split('\n')) };
      const m = { module: f.replace(/\.py$/, ''), vars }; loaded.set(m.module, m);
      prog.run(env); return m;
    };
    const load = n => {
      if (n === 'sys') return sys;
      if (loaded.has(n)) return loaded.get(n);
      if (typeof files[`${n}.py`] === 'string') return start(`${n}.py`, n);
      if (['os', 're', 'json', 'csv', 'math', 'random', 'datetime', 'collections', 'pathlib', 'itertools', 'unittest'].includes(n)) throw new GitError(`【沙盒】這裡的 Python 沒有 ${n} 這個模組。`, 1);
      throw new Err('ModuleNotFoundError', `No module named '${n}'`);
    };
    try { start(file, '__main__'); return { out, code: 0 }; } catch (e) {
      if (e instanceof Exit) { if (typeof e.code === 'string') return { out: [...out, e.code], code: 1 }; return { out, code: e.code === null ? 0 : num(e.code) & 255 }; }
      if (e instanceof GitError) { e.message = [...out, e.message].join('\n'); throw e; }
      if (!(e instanceof Err)) throw e;
      const syntax = e.frames.at(-1)?.syntax && e.frames.length === 1;
      return { out: [...out, ...(syntax ? [] : ['Traceback (most recent call last):']), ...e.frames.flatMap(f => [`  File "${f.file}", line ${f.line}${f.syntax ? '' : `, in ${f.name}`}`, `    ${(f.src || '').trim()}`]), `${e.type}${e.message ? `: ${e.message}` : ''}`], code: 1 };
    }
  }
  root.Python = { python };
})(typeof window === 'undefined' ? globalThis : window);
