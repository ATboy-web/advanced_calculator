// ===== Calculator Engine =====
const calc = {
  display: '',
  newNumber: true,
  justEvaluated: false,
  lastExpr: '',
  degMode: true,
  history: [],
  lastError: null,
  maxHistory: 100,

  // ---- persistence ----
  loadHistory(){
    try {
      if(typeof utools !== 'undefined' && utools.db){
        const doc = utools.db.get('calc-history');
        if(doc && Array.isArray(doc.data)) this.history = doc.data.slice(-this.maxHistory);
      }
    } catch(e){}
    if(!this.history.length){
      try {
        const raw = localStorage.getItem('calc-history');
        if(raw){
          const arr = JSON.parse(raw);
          if(Array.isArray(arr)) this.history = arr.slice(-this.maxHistory);
        }
      } catch(e){}
    }
    return this.history;
  },
  saveHistory(){
    const data = this.history.slice(-this.maxHistory);
    this.history = data;
    try {
      if(typeof utools !== 'undefined' && utools.db){
        const doc = utools.db.get('calc-history');
        const revision = doc ? doc._rev : undefined;
        const payload = { _id:'calc-history', data:data };
        if(revision) payload._rev = revision;
        utools.db.put(payload);
      }
    } catch(e){}
    try { localStorage.setItem('calc-history', JSON.stringify(data)); } catch(e){}
  },
  addHistory(expr, result){
    this.history.push({ expr:expr, result:result, ts:Date.now() });
    if(this.history.length > this.maxHistory) this.history = this.history.slice(-this.maxHistory);
    this.saveHistory();
  },
  clearHistory(){ this.history = []; this.saveHistory(); },
  removeHistory(idx){
    if(idx >= 0 && idx < this.history.length){
      this.history.splice(idx, 1);
      this.saveHistory();
    }
  },

  // ---- display ----
  updateDisplay(){
    const text = this.display || '0';
    document.querySelectorAll('.calc-display').forEach(el => { el.value = text; });
  },

  // ---- input ----
  lastChar(){ return this.display.slice(-1); },
  isOperator(ch){ return ch === '+' || ch === '−' || ch === '×' || ch === '÷'; },
  endsWithOperator(){ return this.isOperator(this.lastChar()); },

  append(v){
    // reset error state on any input
    if(this.lastError){ this.display = ''; this.newNumber = true; this.lastError = null; }

    const isDigit = /[0-9]/.test(v);
    const isDot = v === '.';
    const isOp = this.isOperator(v);

    if(isOp){
      if(!this.display){
        // allow leading minus only
        if(v === '−'){ this.display = '−'; this.newNumber = false; }
        this.updateDisplay();
        return;
      }
      if(this.endsWithOperator()){
        // replace trailing operator (do not stack operators)
        if(v === '−'){
          // convert previous operator into "operator minus" only if previous isn't '−' or '('
          if(this.lastChar() !== '−' && this.lastChar() !== '('){
            this.display += v;
            this.newNumber = false;
          }
        } else {
          this.display = this.display.slice(0, -1) + v;
        }
        this.updateDisplay();
        return;
      }
      if(this.lastChar() === '(' ){
        if(v === '−'){ this.display += v; this.newNumber = false; }
        this.updateDisplay();
        return;
      }
      this.display += v;
      this.newNumber = false;
      this.justEvaluated = false;
      this.updateDisplay();
      return;
    }

    if(v === '^'){
      if(this.display && /[0-9.πe)]$/.test(this.lastChar())){
        this.display += '^';
        this.newNumber = false;
        this.justEvaluated = false;
      }
      this.updateDisplay();
      return;
    }

    if(v === '('){
      if(!this.newNumber && /[0-9.eπ)]$/.test(this.lastChar())){
        this.display += '×(';
      } else {
        this.display = (this.newNumber && this.justEvaluated ? '' : this.display) + '(';
      }
      this.newNumber = false;
      this.justEvaluated = false;
      this.updateDisplay();
      return;
    }

    if(v === ')'){
      const opens = (this.display.match(/\(/g) || []).length;
      const closes = (this.display.match(/\)/g) || []).length;
      if(opens > closes && !this.endsWithOperator() && this.lastChar() !== '('){
        this.display += ')';
      }
      this.newNumber = false;
      this.updateDisplay();
      return;
    }

    if(v === 'π' || v === 'e'){
      if(this.newNumber && this.justEvaluated){ this.display = ''; }
      if(this.display && /[0-9.πe)]$/.test(this.lastChar()) && !this.endsWithOperator()){
        this.display += '×' + v;
      } else {
        this.display += v;
      }
      this.newNumber = false;
      this.justEvaluated = false;
      this.updateDisplay();
      return;
    }

    if(isDot){
      if(this.newNumber){
        this.display = '0.';
        this.newNumber = false;
        this.justEvaluated = false;
      } else {
        // prevent two dots inside the same number
        const seg = this.display.split(/[^0-9.]/).pop();
        if(seg.indexOf('.') < 0){
          this.display += (seg === '' ? '0.' : '.');
        }
      }
      this.updateDisplay();
      return;
    }

    if(isDigit){
      if(this.newNumber){
        // keep a unary minus / operator when continuing, replace the number token instead
        if(this.justEvaluated && !this.endsWithOperator()){
          this.display = v;
        } else if(this.endsWithOperator() || this.lastChar() === '('){
          this.display += v;
        } else {
          this.display = v;
        }
        this.newNumber = false;
        this.justEvaluated = false;
        this.updateDisplay();
        return;
      }
      if(this.lastChar() === ')' || this.lastChar() === 'π' || this.lastChar() === 'e'){
        this.display += '×' + v;
      } else {
        // normalize leading zeros such as "007" -> "7", keep "0." intact
        const seg = this.display.split(/[^0-9.]/).pop();
        if(seg === '0'){
          this.display = this.display.slice(0, -1) + v;
        } else {
          this.display += v;
        }
      }
      this.updateDisplay();
      return;
    }
  },

  clear(){
    this.display = '';
    this.newNumber = true;
    this.justEvaluated = false;
    this.lastExpr = '';
    this.lastError = null;
    this.updateDisplay();
  },

  backspace(){
    if(this.lastError){ this.clear(); return; }
    if(!this.display) return;
    this.display = this.display.slice(0, -1);
    if(!this.display) this.newNumber = true;
    this.justEvaluated = false;
    this.updateDisplay();
  },

  negate(){
    if(this.lastError || !this.display) return;
    const parts = this.display.match(/(.*?)([0-9.]+|π|e)$/);
    if(!parts){ return; }
    const prefix = parts[1] || '';
    const token = parts[2];
    if(prefix.endsWith('−') && (prefix.length === 1 || /[+−×÷(]$/.test(prefix.slice(0, -1)))){
      this.display = prefix.slice(0, -1) + token;
    } else {
      this.display = prefix + '−' + token;
    }
    this.updateDisplay();
  },

  percent(){
    if(this.lastError || !this.display) return;
    // Only convert the trailing numeric token
    const parts = this.display.match(/(.*?)([0-9.]+)$/);
    if(!parts){
      // if display is a lone constant/symbol, percent is undefined
      return;
    }
    const prefix = parts[1] || '';
    const num = parseFloat(parts[2]);
    if(!isFinite(num)) return;
    const converted = Util.format(num / 100, 14);
    this.display = prefix + converted;
    this.updateDisplay();
  },

  // ---- evaluation ----
  evaluateSafe(){
    if(this.lastError) throw new MathExpr.ExprError('errInvalidInput');
    if(!this.display) throw new MathExpr.ExprError('errEmpty');
    const opens = (this.display.match(/\(/g) || []).length;
    const closes = (this.display.match(/\)/g) || []).length;
    if(opens !== closes || this.endsWithOperator() || this.lastChar() === '(') throw new MathExpr.ExprError('errIncomplete');
    return MathExpr.evaluate(this.display, { deg:this.degMode });
  },

  calculate(){
    try {
      // 重复按 = ：用上次的结果重复上次运算（如 2+3= → 5，再 = → 8）
      if(this.justEvaluated && this.lastExpr){
        try {
          const repeated = MathExpr.evaluate(this.display + this.lastExpr, { deg:this.degMode });
          const formattedRepeat = Util.format(repeated, 14);
          this.addHistory(this.display + this.lastExpr, formattedRepeat);
          this.display = formattedRepeat;
          this.justEvaluated = true;
          this.lastError = null;
          this.updateDisplay();
          if(typeof renderHistory === 'function') renderHistory();
          return;
        } catch(e){ /* 重复运算失败则继续按常规计算 */ }
      }
      const result = this.evaluateSafe();
      const expr = this.display;
      const formatted = Util.format(result, 14);
      this.addHistory(expr, formatted);
      this.lastExpr = this.extractLastOperation(expr);
      this.display = formatted;
      this.newNumber = true;
      this.justEvaluated = true;
      this.lastError = null;
      this.updateDisplay();
      if(typeof renderHistory === 'function') renderHistory();
    } catch(e){
      const key = e && e.key ? e.key : 'errParse';
      this.display = i18n.t('err') + ': ' + i18n.t(key, e && e.params ? e.params : null);
      this.newNumber = true;
      this.justEvaluated = false;
      this.lastError = key;
      this.updateDisplay();
    }
  },

  // 从表达式末尾提取「运算符 + 操作数」，供重复按 = 使用
  extractLastOperation(expr){
    const m = String(expr).match(/([+−×÷^])(\(?[0-9.]+\)?|π|e)$/);
    if(!m) return '';
    let op = m[1], rhs = m[2];
    if(op === '^' && rhs.indexOf('^') >= 0) return '';
    return op + rhs;
  },

  // ---- scientific helpers ----
  // Hoisted map: fn name -> MathExpr function name (null = postfix/power style)
  SCI_FUNCS: {
    sin:'sin', cos:'cos', tan:'tan',
    asin:'asin', acos:'acos', atan:'atan',
    ln:'ln', log:'log', sqrt:'sqrt', abs:'abs',
    exp:'exp', ceil:'ceil', floor:'floor'
  },

  sciFunc(fn){
    if(this.lastError){ this.clear(); return; }
    if(!this.display.trim()) return;

    if(fn === 'pow'){
      if(/[0-9.πe)]$/.test(this.lastChar())){
        this.display += '^';
        this.newNumber = false;
        this.justEvaluated = false;
        this.updateDisplay();
      }
      return;
    }

    const map = this.SCI_FUNCS;

    try {
      // postfix / power style operations apply to the trailing atomic term or whole expression
      const expr = this.display;
      if(expr === '' || expr === '−') return;

      let fullExpr;
      if(map[fn]){
        // Wrap the whole current expression when it is a completed expression, else the trailing number
        const m = expr.match(/(.*?)([0-9.]+)$/);
        const prefix = m ? m[1] : '';
        const trailing = m && prefix.length > 0 && /[+−×÷]/.test(prefix);
        if(trailing){
          fullExpr = prefix + map[fn] + '(' + m[2] + ')';
        } else {
          fullExpr = map[fn] + '(' + expr + ')';
        }
      } else if(fn === 'square'){
        fullExpr = '(' + expr + ')^2';
      } else if(fn === 'cube'){
        fullExpr = '(' + expr + ')^3';
      } else if(fn === 'reciprocal'){
        fullExpr = '1/(' + expr + ')';
      } else if(fn === 'factorial'){
        fullExpr = '(' + expr + ')!';
      } else if(fn === '10x'){
        fullExpr = '10^(' + expr + ')';
      } else if(fn === '2x'){
        fullExpr = '2^(' + expr + ')';
      } else if(fn === 'ex'){
        fullExpr = 'exp(' + expr + ')';
      } else {
        return;
      }

      const result = MathExpr.evaluate(fullExpr, { deg:this.degMode });
      const formatted = Util.format(result, 14);
      this.addHistory(expr + ' → ' + fn, formatted);
      this.display = formatted;
      this.newNumber = true;
      this.justEvaluated = true;
      this.lastError = null;
      this.updateDisplay();
      if(typeof renderHistory === 'function') renderHistory();
    } catch(e){
      const key = e && e.key ? e.key : 'errParse';
      this.display = i18n.t('err') + ': ' + i18n.t(key, e && e.params ? e.params : null);
      this.newNumber = true;
      this.justEvaluated = false;
      this.lastError = key;
      this.updateDisplay();
    }
  },

  loadDegMode(){
    try {
      const v = localStorage.getItem('calc-deg');
      if(v === '0') this.degMode = false;
      else if(v === '1') this.degMode = true;
    } catch(e){}
    return this.degMode;
  },

  toggleDeg(){
    this.degMode = !this.degMode;
    try { localStorage.setItem('calc-deg', this.degMode ? '1' : '0'); } catch(e){}
    const label = this.degMode ? 'DEG' : 'RAD';
    document.querySelectorAll('.deg-toggle').forEach(b => { b.textContent = label; });
    this.updateDisplay();
  },

  setDisplayFromHistory(idx){
    const h = this.history[idx];
    if(!h) return;
    this.clear();
    this.display = String(h.result);
    this.newNumber = true;
    this.justEvaluated = true;
    this.lastExpr = this.extractLastOperation(h.expr || '');
    this.updateDisplay();
  }
};
