// ===== Fun / Applied Tools =====
const fun = {
  type: 'loan',
  defaultRates: { CNY:1, USD:7.20, EUR:7.80, GBP:9.10, JPY:0.0480, KRW:0.00530, HKD:0.920, TWD:0.220 },
  setType(t, btn){
    this.type = t;
    Util.activate('#panel-fun', btn);
    this.renderInputs();
  },
  fields(){
    return {
      loan: [
        {id:'f_amount', key:'lblLoanAmount', opts:{positive:true}},
        {id:'f_rate', key:'lblLoanRate', opts:{min:0, max:100}},
        {id:'f_years', key:'lblLoanYears', opts:{positive:true, integer:true, max:50}},
        {id:'f_type', key:'lblRepayType', select:[['optEqualInstallment','optEqualInstallment'],['optEqualPrincipal','optEqualPrincipal']]}
      ],
      interest: [
        {id:'f_principal', key:'lblPrincipal', opts:{positive:true}},
        {id:'f_annualRate', key:'lblAnnualRate', opts:{min:-100, max:1000}},
        {id:'f_investYears', key:'lblInvestYears', opts:{min:0, max:200}},
        {id:'f_compound', key:'lblCompound', select:[['optYear','optYear'],['optQuarter','optQuarter'],['optMonth','optMonth'],['optDay','optDay']]}
      ],
      currency: [
        {id:'f_amount', key:'lblAmount', opts:{}},
        {id:'f_from', key:'lblFromCur', select:[['CNY','CNY'],['USD','USD'],['EUR','EUR'],['GBP','GBP'],['JPY','JPY'],['KRW','KRW'],['HKD','HKD'],['TWD','TWD']]},
        {id:'f_to', key:'lblToCur', select:[['CNY','CNY'],['USD','USD'],['EUR','EUR'],['GBP','GBP'],['JPY','JPY'],['KRW','KRW'],['HKD','HKD'],['TWD','TWD']]}
      ],
      number: [{id:'f_num', key:'lblNumber', text:true}],
      base: [
        {id:'f_num', key:'lblNumber', text:true},
        {id:'f_from', key:'lblFromBase', select:[['10','base10'],['2','base2'],['8','base8'],['16','base16']]},
        {id:'f_to', key:'lblToBase', select:[['10','base10'],['2','base2'],['8','base8'],['16','base16']]}
      ],
      speed: [
        {id:'f_val', key:'lblValue', opts:{}},
        {id:'f_from', key:'lblFromUnit', select:[['m/s','m/s'],['km/h','km/h'],['mph','mph'],['knot','knot'],['Mach','Mach']]},
        {id:'f_to', key:'lblToUnit', select:[['m/s','m/s'],['km/h','km/h'],['mph','mph'],['knot','knot'],['Mach','Mach']]}
      ],
      bmi: [
        {id:'f_height', key:'lblHeightCm', opts:{positive:true, max:300}},
        {id:'f_weight', key:'lblWeightKg', opts:{positive:true, max:1000}}
      ],
      tax: [
        {id:'f_income', key:'lblIncome', opts:{min:0}},
        {id:'f_insurance', key:'lblInsurance', opts:{min:0}},
        {id:'f_deduction', key:'lblDeduction', opts:{min:0}},
        {id:'f_threshold', key:'lblThreshold', opts:{min:0}}
      ]
    };
  },
  renderInputs(){
    const host = document.getElementById('funInputs');
    const fields = (this.fields()[this.type] || []).map(f => {
      if(f.select) return { id:f.id, key:f.key, select:f.select };
      const isText = f.text || f.id === 'f_num';
      return {
        id: f.id,
        key: f.key,
        type: 'text',
        inputmode: isText ? undefined : 'decimal',
        placeholder: '0'
      };
    });
    Util.renderFields(host, fields);
    if(this.type === 'currency'){
      if(host){
        const hint = document.createElement('div');
        hint.className = 'hint';
        hint.textContent = i18n.t('resRatesNote');
        host.appendChild(hint);
      }
      this.renderRatesEditor();
    } else {
      const ed = document.getElementById('funRatesEditor');
      if(ed) ed.innerHTML = '';
    }
  },
  readSelect(id){
    const el = document.getElementById(id);
    return el ? el.value : '';
  },
  calculate(){
    const el = document.getElementById('funResult');
    if(!el) return;
    const t = (k, p) => i18n.t(k, p);
    const F = v => Util.format(v, 10);
    const get = (id) => {
      const f = this.fields()[this.type].find(x => x.id === id);
      return Util.num(id, (f && f.opts) || {});
    };

    switch(this.type){
      case 'loan': {
        const amount = get('f_amount'), rate = get('f_rate'), years = get('f_years');
        for(const r of [amount, rate, years]) if(!r.ok) return Util.showError(el, r.key, r.params);
        const P = amount.value * 10000;
        const annual = rate.value / 100;
        const n = years.value * 12;
        const mr = annual / 12;
        const method = this.readSelect('f_type');

        let lines = [];
        if(annual === 0){
          const M = P / n;
          lines = [
            `${t('resMonthPay')} = ${F(M)}`,
            `${t('resTotalPay')} = ${F(P)}`,
            `${t('resTotalInterest')} = 0`
          ];
        } else if(method === 'optEqualPrincipal' || method === '等额本金'){
          const principalPart = P / n;
          let totalInterest = 0;
          for(let i = 0; i < n; i++) totalInterest += (P - principalPart * i) * mr;
          lines = [
            `${t('resFirstMonth')} = ${F(principalPart + P * mr)}`,
            `${t('resLastMonth')} = ${F(principalPart + principalPart * mr)}`,
            `${t('resTotalPay')} = ${F(P + totalInterest)}`,
            `${t('resTotalInterest')} = ${F(totalInterest)}`
          ];
        } else {
          const M = P * mr * Math.pow(1 + mr, n) / (Math.pow(1 + mr, n) - 1);
          lines = [
            `${t('resMonthPay')} = ${F(M)}`,
            `${t('resTotalPay')} = ${F(M * n)}`,
            `${t('resTotalInterest')} = ${F(M * n - P)}`
          ];
        }
        Util.showResult(el, lines.join('\n'));
        return;
      }
      case 'interest': {
        const p = get('f_principal'), rate = get('f_annualRate'), yrs = get('f_investYears');
        for(const r of [p, rate, yrs]) if(!r.ok) return Util.showError(el, r.key, r.params);
        const freqMap = { optYear:1, optQuarter:4, optMonth:12, optDay:365 };
        const n = freqMap[this.readSelect('f_compound')] || 1;
        const annual = rate.value / 100;
        const A = p.value * Math.pow(1 + annual / n, n * yrs.value);
        const effective = Math.pow(1 + annual / n, n) - 1;
        Util.showResult(el, [
          `${t('resFinalValue')} = ${F(A)}`,
          `${t('resProfit')} = ${F(A - p.value)}`,
          `${t('resActualAnnual')} = ${F(effective * 100)}%`
        ].join('\n'));
        return;
      }
      case 'currency': {
        const amount = get('f_amount');
        if(!amount.ok) return Util.showError(el, amount.key, amount.params);
        const from = this.readSelect('f_from'), to = this.readSelect('f_to');
        const stored = this.loadRates();
        const rf = stored[from], rt = stored[to];
        if(!rf || !rt) return Util.showError(el, 'errInvalidInput');
        const result = amount.value * rf / rt;
        Util.showResult(el, `${F(amount.value)} ${from} = ${F(result)} ${to}\n${t('resRatesNote')}`);
        return;
      }
      case 'number': {
        const inputEl = document.getElementById('f_num');
        const raw = ((inputEl && inputEl.value) || '').trim().replace(/[\s,_]/g, '');
        if(raw === '') return Util.showError(el, 'errEmpty');
        if(!/^[+-]?\d*(\.\d{0,2})?$/.test(raw)) return Util.showError(el, 'errNumberFormat');
        const value = Number(raw);
        if(Number.isNaN(value)) return Util.showError(el, 'errNumberFormat');
        if(!isFinite(value)) return Util.showError(el, 'errTooLarge');
        if(Math.abs(value) >= 1e20) return Util.showError(el, 'errTooLarge');
        Util.showResult(el, `${t('resUpper')}: ${this.toChineseAmount(raw)}`);
        return;
      }
      case 'base': {
        const inputEl = document.getElementById('f_num');
        const raw = ((inputEl && inputEl.value) || '').trim();
        const from = parseInt(this.readSelect('f_from'), 10);
        const to = parseInt(this.readSelect('f_to'), 10);
        const parsed = Util.parseBase(raw, from);
        if(!parsed.ok) return Util.showError(el, parsed.key, parsed.params);
        Util.showResult(el, `${raw.toUpperCase()} (${t('base' + from)}) = ${parsed.value.toString(to).toUpperCase()} (${t('base' + to)})`);
        return;
      }
      case 'speed': {
        const v = get('f_val');
        if(!v.ok) return Util.showError(el, v.key, v.params);
        const factors = { 'm/s':1, 'km/h':1/3.6, 'mph':0.44704, 'knot':0.514444444444, 'Mach':340.3 };
        const from = this.readSelect('f_from'), to = this.readSelect('f_to');
        if(!(from in factors) || !(to in factors)) return Util.showError(el, 'errInvalidInput');
        const result = v.value * factors[from] / factors[to];
        Util.showResult(el, `${F(v.value)} ${from} = ${F(result)} ${to}`);
        return;
      }
      case 'bmi': {
        const h = get('f_height'), w = get('f_weight');
        for(const r of [h, w]) if(!r.ok) return Util.showError(el, r.key, r.params);
        const m = h.value / 100;
        const bmi = w.value / (m * m);
        if(!isFinite(bmi)) return Util.showError(el, 'errOutOfRange');
        const who = bmi < 18.5 ? 'resBmiUnder' : bmi < 25 ? 'resBmiNormal' : bmi < 30 ? 'resBmiOver' : 'resBmiObese';
        const cn = bmi < 18.5 ? 'resBmiUnder' : bmi < 24 ? 'resBmiNormal' : bmi < 28 ? 'resBmiOver' : 'resBmiObese';
        Util.showResult(el, [
          `${t('resBmi')} = ${F(bmi)}`,
          `${t('resCategory')} (WHO) = ${t(who)}`,
          `${t('resCategory')} (CN) = ${t(cn)}`
        ].join('\n'));
        return;
      }
      case 'tax': {
        const income = get('f_income'), insurance = get('f_insurance');
        const deduction = get('f_deduction'), threshold = get('f_threshold');
        for(const r of [income, insurance, deduction, threshold]) if(!r.ok) return Util.showError(el, r.key, r.params);
        const taxable = Math.max(0, income.value - insurance.value - threshold.value - deduction.value);
        const brackets = [
          [3000, 0.03, 0], [12000, 0.10, 210], [25000, 0.20, 1410], [35000, 0.25, 2660],
          [55000, 0.30, 4410], [80000, 0.35, 7160], [Infinity, 0.45, 15160]
        ];
        let tax = 0;
        for(const [limit, rate, quick] of brackets){
          if(taxable <= limit){ tax = taxable * rate - quick; break; }
        }
        tax = Math.max(0, tax);
        Util.showResult(el, [
          `${t('resTaxable')} = ${F(taxable)}`,
          `${t('resMonthlyTax')} = ${F(tax)}`,
          `${t('resYearlyTax')} = ${F(tax * 12)}`,
          `${t('resNetIncome')} = ${F(income.value - insurance.value - tax)}`
        ].join('\n'));
        return;
      }
    }
  },

  loadRates(){
    try {
      const raw = localStorage.getItem('calc-rates');
      if(raw){
        const obj = JSON.parse(raw);
        const out = Object.assign({}, this.defaultRates);
        Object.keys(this.defaultRates).forEach(k => {
          const v = Number(obj[k]);
          if(isFinite(v) && v > 0) out[k] = v;
        });
        return out;
      }
    } catch(e){}
    return Object.assign({}, this.defaultRates);
  },

  saveRates(rates){
    const clean = {};
    Object.keys(this.defaultRates).forEach(k => {
      const v = Number(rates[k]);
      if(isFinite(v) && v > 0) clean[k] = v;
    });
    if(!Object.keys(clean).length) return false;
    try { localStorage.setItem('calc-rates', JSON.stringify(clean)); return true; }
    catch(e){ return false; }
  },

  resetRates(){
    try { localStorage.removeItem('calc-rates'); return true; }
    catch(e){ return false; }
  },

  // 汇率面板：列出所有非基准货币的可编辑汇率（1 外币 = ? CNY）
  ratesMeta: {
    USD: 'lblRateUSD', EUR: 'lblRateEUR', GBP: 'lblRateGBP',
    JPY: 'lblRateJPY', KRW: 'lblRateKRW', HKD: 'lblRateHKD', TWD: 'lblRateTWD'
  },

  renderRatesEditor(){
    const host = document.getElementById('funRatesEditor');
    if(!host) return;
    const rates = this.loadRates();
    const curKeys = ['USD','EUR','GBP','JPY','KRW','HKD','TWD'];
    let html = `<div class="eq-type eq-type-sub"><span class="hint-inline">${Util.esc(i18n.t('lblRatesEdit'))}</span></div><div class="rates-grid">`;
    curKeys.forEach(k => {
      html += `<div class="eq-input rate-input"><label for="rate_${k}">${Util.esc(i18n.t(this.ratesMeta[k]))}</label>
        <input id="rate_${k}" inputmode="decimal" placeholder="${this.defaultRates[k]}" value="${Util.format(rates[k], 8)}"></div>`;
    });
    html += `</div>
      <div class="rate-actions">
        <button type="button" class="action-btn secondary" onclick="fun.applyRates()">${Util.esc(i18n.t('btnSaveRates'))}</button>
        <button type="button" class="action-btn danger" onclick="fun.resetRatesAndRender()">${Util.esc(i18n.t('btnResetRates'))}</button>
      </div>`;
    host.innerHTML = html;
  },

  applyRates(){
    const el = document.getElementById('funResult');
    const rates = {};
    for(const k of ['USD','EUR','GBP','JPY','KRW','HKD','TWD']){
      const node = document.getElementById('rate_' + k);
      if(!node) return Util.showError(el, 'errInvalidInput');
      const v = Number(node.value.trim());
      if(!isFinite(v) || v <= 0) return Util.showError(el, 'errRatesInvalid');
      rates[k] = v;
    }
    if(!this.saveRates(rates)) return Util.showError(el, 'errInvalidInput');
    Util.showResult(el, i18n.t('msgRatesSaved') + '\n' + i18n.t('lblRatesEdit'));
  },

  resetRatesAndRender(){
    this.resetRates();
    this.renderRatesEditor();
    const el = document.getElementById('funResult');
    if(el) el.style.display = 'none';
  },

  // RMB uppercase amount; supports BigInt integer part up to ~1e20
  toChineseAmount(input){
    const digits = ['零','壹','贰','叁','肆','伍','陆','柒','捌','玖'];
    const sectionUnits = ['', '拾', '佰', '仟'];
    const groupUnits = ['', '万', '亿', '万亿', '京'];

    let raw = String(input).trim().replace(/[\s,_]/g, '');
    let negative = false;
    if(raw[0] === '-'){ negative = true; raw = raw.slice(1); }
    else if(raw[0] === '+'){ raw = raw.slice(1); }
    if(raw === '' || !/^\d*(\.\d*)?$/.test(raw)) return i18n.t('errInvalidInput');

    let [intPart, decPart] = raw.split('.');
    intPart = intPart || '0';
    decPart = (decPart || '').padEnd(2, '0').slice(0, 2);
    if(intPart.length > 20) return i18n.t('errTooLarge');

    const sectionToChinese = (section) => {
      const s = String(section).padStart(4, '0');
      let out = '';
      let zero = false;
      for(let i = 0; i < 4; i++){
        const d = Number(s[i]);
        const pos = 3 - i;
        if(d === 0){
          zero = true;
        } else {
          if(zero && out) out += '零';
          zero = false;
          out += digits[d] + sectionUnits[pos];
        }
      }
      return out;
    };

    let intStr = String(intPart).replace(/^0+(?=\d)/, '');
    if(intStr === '0') intStr = '';
    let groups = [];
    let s = intStr;
    while(s.length > 0){
      groups.unshift(s.slice(-4));
      s = s.slice(0, -4);
    }

    let intText = '';
    if(groups.length){
      if(groups.length > groupUnits.length) return i18n.t('errTooLarge');
      for(let i = 0; i < groups.length; i++){
        const g = Number(groups[i]);
        const unitIdx = groups.length - 1 - i;
        if(g === 0) continue;
        const part = sectionToChinese(g);
        if(intText && g < 1000) intText += '零';
        intText += part + groupUnits[unitIdx];
      }
    }

    const jiao = Number(decPart[0]);
    const fen = Number(decPart[1]);

    let decText = '';
    if(jiao > 0) decText += digits[jiao] + '角';
    if(fen > 0){
      if(jiao === 0 && intText) decText += '零';
      decText += digits[fen] + '分';
    }

    let out = '';
    if(intText) out += intText + '元';
    if(!intText && !decText) out = '零元';
    if(intText && !decText) out += '整';
    if(!intText && decText) out = decText;
    else if(intText && decText) out += decText;
    if(!intText && !decText) out = '零元整';

    return (negative ? '负' : '') + out;
  }
};
