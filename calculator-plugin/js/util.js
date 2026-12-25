// ===== Shared helpers: escaping, formatting, input validation, field rendering =====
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
    if(opts.nonzero && v === 0) return {ok:false, key:'errDivZero'};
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
  // Render a list of field descriptors into a container, with proper <label for>.
  // Descriptor: {key, id, placeholder, inputmode, type, wide, select:[[value,labelKey],...]}
  renderFields(container, fields){
    if(!container) return;
    const list = fields || [];
    container.innerHTML = list.map(f => {
      const id = f.id;
      const label = `<label for="${id}">${Util.esc(i18n.t(f.key))}</label>`;
      const wide = f.wide ? ' wide' : '';
      if(f.select){
        const opts = f.select.map(([val, labelKey], i) =>
          `<option value="${Util.esc(val)}" ${i === 0 ? 'selected' : ''}>${Util.esc(i18n.t(labelKey))}</option>`
        ).join('');
        return `<div class="eq-input${wide}">${label}<select id="${id}">${opts}</select></div>`;
      }
      const type = f.type ? `type="${f.type}"` : '';
      const mode = f.inputmode ? `inputmode="${f.inputmode}"` : '';
      const ph = f.placeholder !== undefined ? `placeholder="${Util.esc(f.placeholder)}"` : '';
      return `<div class="eq-input${wide}">${label}<input id="${id}" ${type} ${mode} ${ph}></div>`;
    }).join('');
  },
  // Toggle the active button within a scope's .eq-type group
  activate(scopeSelector, btn){
    document.querySelectorAll(`${scopeSelector} .eq-type button`).forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
  },
  showResult(el, text){
    if(!el) return;
    el.textContent = text;
    el.style.display = 'block';
    el.title = i18n.t('btnCopy');
    el.classList.add('copyable');
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', text.slice(0, 120) + ' — ' + i18n.t('btnCopy'));
  },
  showError(el, key, params){
    if(!el) return;
    const text = i18n.t('err') + ': ' + i18n.t(key || 'errParse', params);
    el.textContent = text;
    el.style.display = 'block';
    el.title = i18n.t('btnCopy');
    el.classList.add('copyable');
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', text.slice(0, 120) + ' — ' + i18n.t('btnCopy'));
  }
};
