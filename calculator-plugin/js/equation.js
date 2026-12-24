// ===== Equation Solver =====
const equation = {
  type: 'linear',
  setType(t, btn){
    this.type = t;
    document.querySelectorAll('#panel-equation .eq-type button').forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    this.renderInputs();
  },
  renderInputs(){
    const el = document.getElementById('eqInputs');
    if(!el) return;
    const T = k => Util.esc(i18n.t(k));
    const html = {
      linear: `<div class="eq-input"><label>a</label><input id="eq_a" inputmode="decimal" placeholder="2"></div>
               <div class="eq-input"><label>b</label><input id="eq_b" inputmode="decimal" placeholder="3"></div>
               <div class="eq-desc">ax + b = 0</div>`,
      quadratic: `<div class="eq-input"><label>a</label><input id="eq_a" inputmode="decimal" placeholder="1"></div>
                  <div class="eq-input"><label>b</label><input id="eq_b" inputmode="decimal" placeholder="-5"></div>
                  <div class="eq-input"><label>c</label><input id="eq_c" inputmode="decimal" placeholder="6"></div>
                  <div class="eq-desc">ax² + bx + c = 0</div>`,
      system: `<div class="eq-row"><div class="eq-input"><label>a₁</label><input id="eq_a1" inputmode="decimal" placeholder="2"></div>
               <div class="eq-input"><label>b₁</label><input id="eq_b1" inputmode="decimal" placeholder="3"></div>
               <div class="eq-input"><label>c₁</label><input id="eq_c1" inputmode="decimal" placeholder="8"></div></div>
               <div class="eq-row"><div class="eq-input"><label>a₂</label><input id="eq_a2" inputmode="decimal" placeholder="1"></div>
               <div class="eq-input"><label>b₂</label><input id="eq_b2" inputmode="decimal" placeholder="-1"></div>
               <div class="eq-input"><label>c₂</label><input id="eq_c2" inputmode="decimal" placeholder="1"></div></div>
               <div class="eq-desc">a₁x + b₁y = c₁ ; a₂x + b₂y = c₂</div>`
    };
    el.innerHTML = html[this.type] || '';
  },
  solve(){
    const el = document.getElementById('eqResult');
    if(!el) return;
    const t = (k, p) => i18n.t(k, p);
    const F = v => Util.format(v, 12);

    if(this.type === 'linear'){
      const a = Util.num('eq_a'), b = Util.num('eq_b');
      if(!a.ok) return Util.showError(el, a.key, a.params);
      if(!b.ok) return Util.showError(el, b.key, b.params);
      if(a.value === 0){
        Util.showResult(el, b.value === 0 ? '0 = 0 → ' + t('resInfinite') : t('resNoSolution'));
        return;
      }
      const x = -b.value / a.value;
      Util.showResult(el, 'x = ' + F(x));
      return;
    }

    if(this.type === 'quadratic'){
      const a = Util.num('eq_a'), b = Util.num('eq_b'), c = Util.num('eq_c');
      if(!a.ok) return Util.showError(el, a.key, a.params);
      if(!b.ok) return Util.showError(el, b.key, b.params);
      if(!c.ok) return Util.showError(el, c.key, c.params);
      if(a.value === 0) return Util.showError(el, 'errA0');

      const A = a.value, B = b.value, C = c.value;
      const d = B * B - 4 * A * C;
      const lines = [t('resDelta') + ' = ' + F(d)];
      if(d < 0){
        const re = -B / (2 * A);
        const im = Math.sqrt(-d) / Math.abs(2 * A);
        const imText = F(im);
        lines.push(t('resComplex') + ':');
        if(Math.abs(re) < 1e-12){
          lines.push('x₁ = ' + imText + 'i');
          lines.push('x₂ = −' + imText + 'i');
        } else {
          lines.push('x₁ = ' + F(re) + ' + ' + imText + 'i');
          lines.push('x₂ = ' + F(re) + ' − ' + imText + 'i');
        }
      } else if(d === 0){
        lines.push('x₁ = x₂ = ' + F(-B / (2 * A)));
      } else {
        const sq = Math.sqrt(d);
        // Numerically stable roots
        const q = -0.5 * (B + (B >= 0 ? sq : -sq));
        const x1 = q / A;
        const x2 = (q === 0) ? 0 : C / q;
        lines.push('x₁ = ' + F(x1));
        lines.push('x₂ = ' + F(x2));
      }
      Util.showResult(el, lines.join('\n'));
      return;
    }

    if(this.type === 'system'){
      const a1 = Util.num('eq_a1'), b1 = Util.num('eq_b1'), c1 = Util.num('eq_c1');
      const a2 = Util.num('eq_a2'), b2 = Util.num('eq_b2'), c2 = Util.num('eq_c2');
      for(const r of [a1, b1, c1, a2, b2, c2]){
        if(!r.ok) return Util.showError(el, r.key, r.params);
      }
      const det = a1.value * b2.value - a2.value * b1.value;
      const detX = c1.value * b2.value - c2.value * b1.value;
      const detY = a1.value * c2.value - a2.value * c1.value;
      if(Math.abs(det) < 1e-12){
        if(Math.abs(detX) < 1e-12 && Math.abs(detY) < 1e-12){
          Util.showResult(el, t('resInfinite'));
        } else {
          Util.showResult(el, t('resSystemNoUnique'));
        }
        return;
      }
      Util.showResult(el, 'x = ' + F(detX / det) + '\ny = ' + F(detY / det));
    }
  }
};
