// ===== Equation Solver =====
const equation = {
  type: 'linear',
  setType(t, btn){
    this.type = t;
    Util.activate('#panel-equation', btn);
    this.renderInputs();
  },
  fields(){
    return {
      linear: [{id:'eq_a', key:null, label:'a', placeholder:'2'}, {id:'eq_b', key:null, label:'b', placeholder:'3'}],
      quadratic: [{id:'eq_a', key:null, label:'a', placeholder:'1'}, {id:'eq_b', key:null, label:'b', placeholder:'-5'}, {id:'eq_c', key:null, label:'c', placeholder:'6'}],
      system: [
        {id:'eq_a1', key:null, label:'a₁', placeholder:'2', rowStart:true},
        {id:'eq_b1', key:null, label:'b₁', placeholder:'3'},
        {id:'eq_c1', key:null, label:'c₁', placeholder:'8'},
        {id:'eq_a2', key:null, label:'a₂', placeholder:'1', rowStart:true},
        {id:'eq_b2', key:null, label:'b₂', placeholder:'-1'},
        {id:'eq_c2', key:null, label:'c₂', placeholder:'1'}
      ]
    };
  },
  descText(){
    return {
      linear: 'ax + b = 0',
      quadratic: 'ax² + bx + c = 0',
      system: 'a₁x + b₁y = c₁ ; a₂x + b₂y = c₂'
    }[this.type] || '';
  },
  renderInputs(){
    const el = document.getElementById('eqInputs');
    if(!el) return;
    const list = this.fields()[this.type] || [];
    let html = '';
    if(this.type === 'system'){
      // 每三个输入一行
      for(let i = 0; i < list.length; i += 3){
        html += '<div class="eq-row">';
        list.slice(i, i + 3).forEach(f => {
          html += `<div class="eq-input"><label for="${f.id}">${Util.esc(f.label)}</label>
            <input id="${f.id}" inputmode="decimal" placeholder="${Util.esc(f.placeholder)}"></div>`;
        });
        html += '</div>';
      }
    } else {
      html = list.map(f =>
        `<div class="eq-input"><label for="${f.id}">${Util.esc(f.label)}</label>
          <input id="${f.id}" inputmode="decimal" placeholder="${Util.esc(f.placeholder)}"></div>`
      ).join('');
    }
    html += `<div class="eq-desc">${Util.esc(this.descText())}</div>`;
    el.innerHTML = html;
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
