// ===== Statistics & Probability =====
const statistics = {
  type: 'combination',
  setType(t, btn){
    this.type = t;
    document.querySelectorAll('#panel-statistics .eq-type button').forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    this.renderInputs();
  },
  fields(){
    return {
      combination: [{id:'s_n', key:'lblN', opts:{integer:true, min:0, max:2000}}, {id:'s_r', key:'lblR', opts:{integer:true, min:0, max:2000}}],
      permutation: [{id:'s_n', key:'lblN', opts:{integer:true, min:0, max:2000}}, {id:'s_r', key:'lblR', opts:{integer:true, min:0, max:2000}}],
      descriptive: [{id:'s_data', key:'lblData', wide:true, text:true}],
      binomial: [{id:'s_n', key:'lblN', opts:{integer:true, min:0}}, {id:'s_p', key:'lblProb', opts:{min:0, max:1}}, {id:'s_k', key:'lblK', opts:{integer:true, min:0}}],
      normal: [{id:'s_mu', key:'lblMu'}, {id:'s_sigma', key:'lblSigma', opts:{positive:true}}, {id:'s_x', key:'lblX'}],
      poisson: [{id:'s_lambda', key:'lblLambda', opts:{positive:true}}, {id:'s_k', key:'lblK', opts:{integer:true, min:0}}]
    };
  },
  renderInputs(){
    const el = document.getElementById('statInputs');
    if(!el) return;
    const list = this.fields()[this.type] || [];
    el.innerHTML = list.map(f =>
      `<div class="eq-input${f.wide ? ' wide' : ''}"><label>${Util.esc(i18n.t(f.key))}</label>
        <input id="${f.id}" ${f.text ? 'type="text"' : 'inputmode="decimal"'} placeholder="0"></div>`
    ).join('');
  },

  // log-gamma based helpers keep large inputs finite
  logFact(n){
    if(n < 0) return NaN;
    if(n <= 1) return 0;
    if(n < 1000) return Math.log(this._factNum(n));
    // Stirling
    return n * Math.log(n) - n + 0.5 * Math.log(2 * Math.PI * n) + 1 / (12 * n) - 1 / (360 * Math.pow(n, 3));
  },
  _factNum(n){
    let r = 1;
    for(let i = 2; i <= n; i++) r *= i;
    return r;
  },
  fact(n){
    if(n < 0 || !Number.isInteger(n)) return NaN;
    if(n > 170) return Infinity;
    return this._factNum(n);
  },
  logComb(n, r){
    if(r < 0 || r > n) return NaN;
    if(r === 0 || r === n) return 0;
    return this.logFact(n) - this.logFact(r) - this.logFact(n - r);
  },
  comb(n, r){
    if(!Number.isInteger(n) || !Number.isInteger(r)) return NaN;
    if(n < 0 || r < 0 || r > n) return NaN;
    if(r > n / 2) r = n - r;
    let v = 1;
    for(let i = 0; i < r; i++) v = v * (n - i) / (i + 1);
    return Math.round(v);
  },
  perm(n, r){
    if(!Number.isInteger(n) || !Number.isInteger(r)) return NaN;
    if(n < 0 || r < 0 || r > n) return NaN;
    let v = 1;
    for(let i = 0; i < r; i++) v *= (n - i);
    return v;
  },
  erf(x){
    const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741, a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
    const sign = x < 0 ? -1 : 1;
    const ax = Math.abs(x);
    const t = 1 / (1 + p * ax);
    return sign * (1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-ax * ax));
  },
  normCDF(x, mu, sigma){
    if(!(sigma > 0)) return NaN;
    return 0.5 * (1 + this.erf((x - mu) / (sigma * Math.SQRT2)));
  },
  binPMF(n, k, p){
    if(k < 0 || k > n) return 0;
    if(p === 0) return k === 0 ? 1 : 0;
    if(p === 1) return k === n ? 1 : 0;
    const lc = this.logComb(n, k);
    return Math.exp(lc + k * Math.log(p) + (n - k) * Math.log(1 - p));
  },
  poisPMF(lam, k){
    if(k < 0) return 0;
    return Math.exp(-lam + k * Math.log(lam) - this.logFact(k));
  },

  parseData(raw){
    const parts = String(raw || '').split(/[,，;；\s]+/).filter(s => s !== '');
    const out = [];
    for(const p of parts){
      const v = Number(p);
      if(!isFinite(v)) return {ok:false, key:'errInvalidInput', params:{}};
      out.push(v);
    }
    if(!out.length) return {ok:false, key:'errEmpty'};
    return {ok:true, value:out};
  },

  calculate(){
    const el = document.getElementById('statResult');
    if(!el) return;
    const t = (k, p) => i18n.t(k, p);
    const F = v => Util.format(v, 10);

    if(this.type === 'descriptive'){
      const raw = (document.getElementById('s_data') || {}).value || '';
      const parsed = this.parseData(raw);
      if(!parsed.ok) return Util.showError(el, parsed.key);
      if(parsed.value.length === 1) return Util.showError(el, 'errInvalidInput');

      const data = parsed.value.slice().sort((a, b) => a - b);
      const n = data.length;
      const sum = data.reduce((a, b) => a + b, 0);
      const mean = sum / n;
      const median = n % 2 ? data[(n - 1) / 2] : (data[n / 2 - 1] + data[n / 2]) / 2;
      const sq = data.reduce((s, v) => s + (v - mean) * (v - mean), 0);
      const varSample = n > 1 ? sq / (n - 1) : NaN;
      Util.showResult(el, [
        `${t('resCount')} = ${n}`,
        `${t('resSum')} = ${F(sum)}`,
        `${t('resMean')} = ${F(mean)}`,
        `${t('resMedian')} = ${F(median)}`,
        `${t('resMin')} = ${F(data[0])}`,
        `${t('resMax')} = ${F(data[n - 1])}`,
        `${t('resRange')} = ${F(data[n - 1] - data[0])}`,
        `${t('resVariance')} = ${F(varSample)}`,
        `${t('resStdDev')} = ${F(Math.sqrt(varSample))}`
      ].join('\n'));
      return;
    }

    const g = (id) => Util.num(id, this.fields()[this.type].find(f => f.id === id).opts || {});

    if(this.type === 'combination' || this.type === 'permutation'){
      const nR = g('s_n'), rR = g('s_r');
      if(!nR.ok) return Util.showError(el, nR.key, nR.params);
      if(!rR.ok) return Util.showError(el, rR.key, rR.params);
      if(rR.value > nR.value) return Util.showError(el, 'errOutOfRange');
      if(this.type === 'combination'){
        const c = this.comb(nR.value, rR.value);
        const p = this.perm(nR.value, rR.value);
        if(!isFinite(c) || !isFinite(p)) return Util.showError(el, 'errTooLarge');
        Util.showResult(el, `C(${nR.value}, ${rR.value}) = ${F(c)}\nP(${nR.value}, ${rR.value}) = ${F(p)}`);
      } else {
        const p = this.perm(nR.value, rR.value);
        if(!isFinite(p)) return Util.showError(el, 'errTooLarge');
        Util.showResult(el, `P(${nR.value}, ${rR.value}) = ${F(p)}`);
      }
      return;
    }

    if(this.type === 'binomial'){
      const nR = g('s_n'), pR = g('s_p'), kR = g('s_k');
      for(const r of [nR, pR, kR]) if(!r.ok) return Util.showError(el, r.key, r.params);
      const n = nR.value, p = pR.value, k = kR.value;
      if(k > n) return Util.showError(el, 'errOutOfRange');
      if(n > 100000) return Util.showError(el, 'errTooLarge');
      const pmf = this.binPMF(n, k, p);
      let cdf = 0;
      for(let i = 0; i <= k; i++) cdf += this.binPMF(n, i, p);
      Util.showResult(el, [
        `${t('resProbEQ')} = ${F(pmf)}`,
        `${t('resProbLE')} = ${F(cdf)}`,
        `${t('resProbGT')} = ${F(1 - cdf)}`,
        `${t('resExpect')} = ${F(n * p)}`,
        `${t('resVarDist')} = ${F(n * p * (1 - p))}`
      ].join('\n'));
      return;
    }

    if(this.type === 'normal'){
      const muR = g('s_mu'), sigR = g('s_sigma'), xR = g('s_x');
      for(const r of [muR, sigR, xR]) if(!r.ok) return Util.showError(el, r.key, r.params);
      const mu = muR.value, sigma = sigR.value, x = xR.value;
      const cdf = this.normCDF(x, mu, sigma);
      const z = (x - mu) / sigma;
      Util.showResult(el, [
        `${t('resZ')} = ${F(z)}`,
        `${t('resProbLE')} = ${F(cdf)}`,
        `${t('resProbGT')} = ${F(1 - cdf)}`
      ].join('\n'));
      return;
    }

    if(this.type === 'poisson'){
      const lR = g('s_lambda'), kR = g('s_k');
      for(const r of [lR, kR]) if(!r.ok) return Util.showError(el, r.key, r.params);
      const lam = lR.value, k = kR.value;
      const pmf = this.poisPMF(lam, k);
      let cdf = 0;
      for(let i = 0; i <= k; i++) cdf += this.poisPMF(lam, i);
      Util.showResult(el, [
        `${t('resProbEQ')} = ${F(pmf)}`,
        `${t('resProbLE')} = ${F(cdf)}`,
        `${t('resProbGT')} = ${F(1 - cdf)}`,
        `${t('resExpect')} = ${F(lam)}`,
        `${t('resVarDist')} = ${F(lam)}`
      ].join('\n'));
    }
  }
};
