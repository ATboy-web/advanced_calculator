// ===== Number Theory =====
const numbertheory = {
  type: 'prime',
  setType(t, btn){
    this.type = t;
    Util.activate('#panel-numbertheory', btn);

    this.renderInputs();
  },
  fields(){
    return {
      prime: [{id:'nt_n', key:'lblN', opts:{min:0}}],
      primeFactor: [{id:'nt_n', key:'lblN', opts:{min:1}}],
      gcd: [{id:'nt_a', key:'lblN', opts:{min:0}}, {id:'nt_b', key:'lblK', opts:{min:0}}],
      modpow: [{id:'nt_base', key:'lblBase'}, {id:'nt_exp', key:'lblExponent', opts:{min:0}}, {id:'nt_mod', key:'lblModulus', opts:{min:1}}],
      euler: [{id:'nt_n', key:'lblN', opts:{min:1}}],
      fibonacci: [{id:'nt_n', key:'lblN', opts:{min:0, max:100000}}]
    };
  },
  renderInputs(){
    const list = (this.fields()[this.type] || []).map(f => ({
      id: f.id, key: f.key, type: 'text', inputmode: 'numeric', placeholder: '0'
    }));
    Util.renderFields(document.getElementById('ntInputs'), list);
  },
  // Deterministic Miller-Rabin for 64-bit range
  isPrimeBig(n){
    if(n < 2n) return false;
    const small = [2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n];
    for(const p of small){
      if(n === p) return true;
      if(n % p === 0n) return false;
    }
    let d = n - 1n, s = 0;
    while(d % 2n === 0n){ d /= 2n; s++; }
    const bases = [2n, 325n, 9375n, 28178n, 450775n, 9780504n, 1795265022n];
    for(const a of bases){
      if(a % n === 0n) continue;
      let x = this.modPowBig(a % n, d, n);
      if(x === 1n || x === n - 1n) continue;
      let composite = true;
      for(let r = 1; r < s; r++){
        x = (x * x) % n;
        if(x === n - 1n){ composite = false; break; }
      }
      if(composite) return false;
    }
    return true;
  },
  modPowBig(base, exp, mod){
    let result = 1n;
    let b = ((base % mod) + mod) % mod;
    let e = exp;
    while(e > 0n){
      if(e & 1n) result = (result * b) % mod;
      b = (b * b) % mod;
      e >>= 1n;
    }
    return result;
  },
  // Pollard's rho + trial division for factorization of 64-bit integers
  primeFactorsBig(n){
    const factors = [];
    if(n < 2n) return factors;
    const smallPrimes = [2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n,41n,43n,47n,53n,59n,61n,67n,71n,73n,79n,83n,89n,97n];
    let x = n;
    for(const p of smallPrimes){
      while(x % p === 0n){ factors.push(p); x /= p; }
    }
    const stack = [];
    if(x > 1n) stack.push(x);
    const absDiff = (a, b) => (a > b ? a - b : b - a);
    const gcdBig = (a, b) => { while(b){ const t = a % b; a = b; b = t; } return a; };
    while(stack.length){
      const m = stack.pop();
      if(m === 1n) continue;
      if(this.isPrimeBig(m)){ factors.push(m); continue; }
      // Pollard rho
      let f = null;
      for(let c = 1n; c < 100n && !f; c++){
        let a = 2n, b = 2n, d = 1n, guard = 0;
        const g = (v) => (v * v + c) % m;
        while(d === 1n && guard < 200000){
          a = g(a); b = g(g(b));
          d = gcdBig(absDiff(a, b), m);
          guard++;
        }
        if(d > 1n && d < m) f = d;
      }
      if(!f){
        // Fallback trial division
        for(let d = 101n; d * d <= m; d += 2n){
          if(m % d === 0n){ f = d; break; }
        }
      }
      if(!f){ factors.push(m); continue; }
      stack.push(f, m / f);
    }
    factors.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return factors;
  },

  // 分解结果自检：乘积必须等于 n，且每个因子都必须是素数
  // 返回 {ok:true, factors} 或 {ok:false, reason:'product'|'composite', factors}
  factorizeChecked(n){
    const factors = this.primeFactorsBig(n);
    const product = factors.reduce((a, b) => a * b, 1n);
    if(product !== n) return { ok:false, reason:'product', factors };
    for(const f of factors){
      if(f > 1n && !this.isPrimeBig(f)) return { ok:false, reason:'composite', factors };
    }
    return { ok:true, factors };
  },
  eulerPhiBig(n){
    if(n < 1n) return 0n;
    const factors = [...new Set(this.primeFactorsBig(n).map(String))].map(BigInt);
    let result = n;
    for(const p of factors) result = result / p * (p - 1n);
    return result;
  },

  fibFast(n){
    // Fast doubling: returns F(n)
    const rec = (k) => {
      if(k === 0) return [0n, 1n];
      const [a, b] = rec(Math.floor(k / 2));
      const c = a * (2n * b - a);
      const d = a * a + b * b;
      return (k % 2 === 0) ? [c, d] : [d, c + d];
    };
    return rec(n)[0];
  },
  calculate(){
    const el = document.getElementById('ntResult');
    if(!el) return;
    const t = (k, p) => i18n.t(k, p);

    if(this.type === 'prime'){
      const r = Util.num('nt_n', {integer:true, min:0, max:9007199254740991});
      if(!r.ok) return Util.showError(el, r.key, r.params);
      const n = BigInt(r.value);
      const prime = this.isPrimeBig(n);
      if(prime){
        Util.showResult(el, `${r.value} ${t('resIsPrime')}`);
      } else {
        const checked = this.factorizeChecked(n);
        if(!checked.ok){
          // 分解自检失败：宁可报错，也不显示错误分解
          return Util.showError(el, 'errFactorFailed');
        }
        const fs = checked.factors;
        const text = fs.length > 1
          ? `\n${t('resFactorization')}: ${fs.map(String).join(' × ')}`
          : (n > 1n ? '' : '');
        Util.showResult(el, `${r.value} ${t('resNotPrime')}${text}`);
      }
      return;
    }

    if(this.type === 'primeFactor'){
      const r = Util.num('nt_n', {integer:true, min:2, max:9007199254740991});
      if(!r.ok) return Util.showError(el, r.key, r.params);
      const checked = this.factorizeChecked(BigInt(r.value));
      if(!checked.ok) return Util.showError(el, 'errFactorFailed');
      const fs = checked.factors.map(String);
      const counts = new Map();
      fs.forEach(f => counts.set(f, (counts.get(f) || 0) + 1));
      const text = [...counts.entries()].map(([p, c]) => c > 1 ? `${p}^${c}` : p).join(' × ');
      Util.showResult(el, `${r.value} = ${text}`);
      return;
    }

    if(this.type === 'gcd'){
      const ra = Util.num('nt_a', {integer:true, min:0, max:9007199254740991});
      if(!ra.ok) return Util.showError(el, ra.key, ra.params);
      const rb = Util.num('nt_b', {integer:true, min:0, max:9007199254740991});
      if(!rb.ok) return Util.showError(el, rb.key, rb.params);
      let a = BigInt(ra.value), b = BigInt(rb.value);
      const A = a, B = b;
      while(b){ const tmp = a % b; a = b; b = tmp; }
      const g = a;
      const l = (A === 0n || B === 0n) ? 0n : (A / g) * B;
      Util.showResult(el, `${t('resGcd')}(${ra.value}, ${rb.value}) = ${g}\n${t('resLcm')}(${ra.value}, ${rb.value}) = ${l}`);
      return;
    }

    if(this.type === 'modpow'){
      const rb = Util.num('nt_base', {integer:true, max:9007199254740991});
      if(!rb.ok) return Util.showError(el, rb.key, rb.params);
      const re = Util.num('nt_exp', {integer:true, min:0, max:9007199254740991});
      if(!re.ok) return Util.showError(el, re.key, re.params);
      const rm = Util.num('nt_mod', {integer:true, min:1, max:9007199254740991});
      if(!rm.ok) return Util.showError(el, rm.key, rm.params);
      const res = this.modPowBig(BigInt(rb.value), BigInt(re.value), BigInt(rm.value));
      Util.showResult(el, `${rb.value}^${re.value} mod ${rm.value} = ${res}`);
      return;
    }

    if(this.type === 'euler'){
      const r = Util.num('nt_n', {integer:true, min:1, max:9007199254740991});
      if(!r.ok) return Util.showError(el, r.key, r.params);
      const phi = this.eulerPhiBig(BigInt(r.value));
      Util.showResult(el, `${t('resPhi')}(${r.value}) = ${phi}`);
      return;
    }

    if(this.type === 'fibonacci'){
      const r = Util.num('nt_n', {integer:true, min:0, max:100000});
      if(!r.ok) return Util.showError(el, r.key, r.params);
      const n = r.value;
      const value = this.fibFast(n);
      const showCount = Math.min(n + 1, 15);
      const seq = [];
      for(let i = 0; i < showCount; i++) seq.push(String(this.fibFast(i)));
      Util.showResult(el, `${t('resFib')}(${n}) = ${value}\n${t('resFirstTerms')}: ${seq.join(', ')}`);
      return;
    }
  }
};
