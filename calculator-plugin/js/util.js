// ===== Shared helpers: escaping, formatting, input validation =====
const Util = {
  esc(s){
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  },
  // Human friendly number formatting: trims float noise, switches to exponent for extremes
  format(x, sig){
    if(typeof x === 'bigint') return x.toString();
    if(typeof x !== 'number' || Number.isNaN(x)) return 'NaN';
    if(!isFinite(x)) return x > 0 ? '∞' : '-∞';
    if(x === 0) return '0';
    sig = sig || 12;
    const abs = Math.abs(x);
    if(abs >= 1e15 || abs < 1e-9){
      let s = x.toExponential(8);
      s = s.replace(/\.?0+e/, 'e').replace('e+', 'e');
      return s;
    }
    const rounded = parseFloat(x.toPrecision(sig));
    let s = String(rounded);
    if(s.indexOf('e') >= 0){
      s = s.replace(/\.?0+e/, 'e').replace('e+', 'e');
    }
    return s;
  },
  round(v, d){
    const f = Math.pow(10, d === undefined ? 6 : d);
    return Math.round((v + Number.EPSILON) * f) / f;
  },
  // Read a numeric field, returns {ok:true,value} or {ok:false,key,params}
  num(id, opts){
    opts = opts || {};
    const el = document.getElementById(id);
    const raw = ((el && el.value) || '').trim();
    if(raw === '') return {ok:false, key:'errEmpty'};
    const v = Number(raw);
    if(!isFinite(v)) return {ok:false, key:'errInvalidInput'};
    if(opts.integer && !Number.isInteger(v)) return {ok:false, key:'errNonInteger'};
    if(opts.min !== undefined && v < opts.min) return {ok:false, key:'errOutOfRange'};
    if(opts.max !== undefined && v > opts.max) return {ok:false, key:'errOutOfRange'};
    if(opts.positive && !(v > 0)) return {ok:false, key:'errOutOfRange'};
    return {ok:true, value:v};
  },
  // Read an integer field as BigInt (up to unsigned 64-bit magnitude)
  bigint(id, opts){
    opts = opts || {};
    const el = document.getElementById(id);
    let raw = ((el && el.value) || '').trim().replace(/[\s,_]/g, '');
    if(raw === '') return {ok:false, key:'errEmpty'};
    if(!/^[+-]?\d+$/.test(raw)) return {ok:false, key:'errNonInteger'};
    let v;
    try { v = BigInt(raw); } catch(e){ return {ok:false, key:'errTooLarge'}; }
    const abs = v < 0n ? -v : v;
    if(abs > (1n << 64n) - 1n) return {ok:false, key:'errTooLarge'};
    if(opts.min !== undefined && v < BigInt(opts.min)) return {ok:false, key:'errOutOfRange'};
    if(opts.max !== undefined && v > BigInt(opts.max)) return {ok:false, key:'errOutOfRange'};
    return {ok:true, value:v};
  },
  // Parse an integer string in base 2..16 into BigInt, with strict digit validation
  parseBase(raw, base){
    let s = String(raw === undefined || raw === null ? '' : raw).trim().toUpperCase();
    if(s === '') return {ok:false, key:'errEmpty'};
    let neg = false;
    if(s[0] === '-'){ neg = true; s = s.slice(1); }
    else if(s[0] === '+'){ s = s.slice(1); }
    if(s === '') return {ok:false, key:'errEmpty'};
    if(s.indexOf('.') >= 0) return {ok:false, key:'errBaseInteger'};
    const digits = '0123456789ABCDEF'.slice(0, base);
    let v = 0n;
    for(const ch of s){
      const d = digits.indexOf(ch);
      if(d < 0) return {ok:false, key:'errBaseDigits', params:{char:ch}};
      v = v * BigInt(base) + BigInt(d);
    }
    return {ok:true, value: neg ? -v : v};
  },
  showResult(el, text){
    if(!el) return;
    el.textContent = text;
    el.style.display = 'block';
  },
  showError(el, key, params){
    if(!el) return;
    el.textContent = i18n.t('err') + ': ' + i18n.t(key || 'errParse', params);
    el.style.display = 'block';
  }
};
