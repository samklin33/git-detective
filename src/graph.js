// git log --graph 的畫線邏輯，照 git 的 graph.c 改寫。
(function (root) {
  'use strict';
  class Graph {
    constructor() { Object.assign(this, { state: 'PAD', prev: 'PAD', columns: [], next: [], mapping: [], old: [], index: 0, prevIndex: 0, added: 0, prevAdded: 0, layout: 0, width: 0 }); }
    to(s) { this.prev = this.state; this.state = s; }
    update(commit, parents) {
      this.commit = commit; this.parents = parents; this.prevIndex = this.index;
      this.columns = this.next; this.next = []; this.mapping = []; this.width = 0;
      this.prevAdded = this.added; this.added = 0;
      let seen = false, inCols = true;
      for (let i = 0; i <= this.columns.length; i++) {
        let c;
        if (i === this.columns.length) { if (seen) break; inCols = false; c = commit; } else c = this.columns[i];
        if (c === commit) {
          seen = true; this.index = i; this.layout = -1;
          for (const p of parents) this.insert(p, i);
          if (!parents.length) this.width += 2;
        } else this.insert(c, -1);
      }
      for (let i = 0; i < this.mapping.length; i++) if (this.mapping[i] === undefined) this.mapping[i] = -1;
      while (this.mapping.length > 1 && this.mapping.at(-1) < 0) this.mapping.pop();
      this.to('COMMIT');
    }
    insert(c, idx) {
      let i = this.next.indexOf(c), at;
      if (i < 0) i = this.next.push(c) - 1;
      if (this.parents.length > 1 && idx > -1 && this.layout === -1) {
        const dist = idx - i, shift = dist > 1 ? 2 * dist - 3 : 1;
        this.layout = dist > 0 ? 0 : 1;
        this.added = this.parents.length + this.layout - 2;
        at = this.width + (this.layout - 1) * shift;
        this.width += 2 * this.layout;
      } else if (this.added > 0 && i === this.mapping[this.width - 2]) { at = this.width - 2; this.added = -1; }
      else { at = this.width; this.width += 2; }
      this.mapping[at] = i;
    }
    get settled() { return this.mapping.every((t, i) => t < 0 || t === i >> 1); }
    line() {
      let s = '';
      if (this.state === 'COMMIT') {
        let seen = false;
        for (let i = 0; i <= this.columns.length; i++) {
          if (i === this.columns.length && seen) break;
          const c = i === this.columns.length ? this.commit : this.columns[i];
          if (c === this.commit) { seen = true; s += '*'; const n = this.parents.length + this.layout - 3; if (this.parents.length > 2 && n > 0) s += '-'.repeat(2 * n - 1) + '.'; }
          else if (seen && this.added > 1) s += '\\';
          else if (seen && this.added === 1) s += this.prev === 'POST' && this.prevAdded > 0 && this.prevIndex < i ? '\\' : '|';
          else if (this.prev === 'COLLAPSE' && this.old[2 * i + 1] === i && this.mapping[2 * i] < i) s += '/';
          else s += '|';
          s += ' ';
        }
        this.to(this.parents.length > 1 ? 'POST' : this.settled ? 'PAD' : 'COLLAPSE');
      } else if (this.state === 'POST') {
        let seen = false, parentCol = false;
        for (let i = 0; i <= this.columns.length; i++) {
          if (i === this.columns.length && seen) break;
          const c = i === this.columns.length ? this.commit : this.columns[i];
          if (c === this.commit) {
            seen = true; let k = this.layout;
            this.parents.forEach((p, j) => { s += '/|\\'[k]; if (k === 2) { if (this.added > 0 || j < this.parents.length - 1) s += ' '; } else k++; });
            if (this.added === 0) s += ' ';
          } else if (seen) s += (this.added > 0 ? '\\' : '|') + ' ';
          else { s += '|'; if (this.layout !== 0 || i !== this.index - 1) s += parentCol ? '_' : ' '; }
          if (c === this.parents[0]) parentCol = true;
        }
        this.to(this.settled ? 'PAD' : 'COLLAPSE');
      } else {
        const old = this.mapping, m = old.map(() => -1); let edge = -1, target = -1, used = false;
        old.forEach((t, i) => {
          if (t < 0) return;
          const across = () => { target = t; for (let j = t * 2 + 3; j < i - 2; j += 2) m[j] = t; };
          if (t * 2 === i) m[i] = t;
          else if (m[i - 1] < 0) { m[i - 1] = t; if (edge === -1) { edge = i; across(); } }
          else if (m[i - 1] !== t) { m[i - 2] = t; if (edge === -1) { edge = i - 1; across(); } }
        });
        this.old = m.slice();
        if (m.at(-1) < 0) m.pop();
        for (let i = 0; i < m.length; i++) {
          const t = m[i];
          if (t < 0) s += ' ';
          else if (t * 2 === i) s += '|';
          else if (t === target && i !== edge - 1) { if (i !== t * 2 + 3) m[i] = -1; used = true; s += '_'; }
          else { if (used && i < edge) m[i] = -1; s += '/'; }
        }
        this.mapping = m;
        this.to(this.settled ? 'PAD' : 'COLLAPSE');
      }
      return s.padEnd(this.width);
    }
  }
  // list: 已依拓撲排序的 commit；label(c) 是 commit 那一行的文字
  root.gitGraph = (list, label) => {
    const g = new Graph(), all = new Set(list), out = [];
    for (const c of list) {
      while (g.state !== 'PAD') out.push(g.line());
      g.update(c, c.parents.filter(p => all.has(p)));
      out.push(g.line() + label(c));
    }
    while (g.state !== 'PAD') out.push(g.line());
    return out.map(l => l.trimEnd());
  };
  // --graph 的排序：一條線走完再換下一條
  root.gitTopo = (list) => {
    const all = new Set(list), need = new Map(list.map(c => [c, 1])), out = [];
    for (const c of list) for (const p of c.parents) if (all.has(p)) need.set(p, need.get(p) + 1);
    const stack = list.filter(c => need.get(c) === 1).reverse();
    while (stack.length) {
      const c = stack.pop(); out.push(c);
      for (const p of c.parents) if (all.has(p)) { need.set(p, need.get(p) - 1); if (need.get(p) === 1) stack.push(p); }
    }
    return out;
  };
})(typeof window === 'undefined' ? globalThis : window);
