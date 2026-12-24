// ===== Matrix Operations =====
const matrix = {
  op: 'add',
  size: 2,
  setOp(o, btn){
    this.op = o;
    this.size = (o === 'determinant' || o === 'inverse') ? 3 : 2;
    document.querySelectorAll('#panel-matrix .eq-type button').forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    this.renderInputs();
  },
  renderInputs(){
    const el = document.getElementById('matrixInputs');
    if(!el) return;
    const s = this.size;
    const labelA = Util.esc(i18n.t('lblMatrixA'));
    const labelB = Util.esc(i18n.t('lblMatrixB'));
    let html = '<div class="matrix-grid">';
    if(this.op === 'add' || this.op === 'subtract' || this.op === 'multiply'){
      [['A', labelA], ['B', labelB]].forEach(([key, label]) => {
        html += `<div class="matrix-block"><div class="matrix-label">${label}</div><div class="matrix-matrix">`;
        for(let i = 0; i < s; i++){
          html += '<div class="matrix-row">';
          for(let j = 0; j < s; j++) html += `<input id="m${key}${i}${j}" class="matrix-cell" inputmode="decimal" placeholder="0">`;
          html += '</div>';
        }
        html += '</div></div>';
      });
    } else {
      html += `<div class="matrix-block"><div class="matrix-label">${labelA}</div><div class="matrix-matrix">`;
      for(let i = 0; i < s; i++){
        html += '<div class="matrix-row">';
        for(let j = 0; j < s; j++) html += `<input id="mA${i}${j}" class="matrix-cell" inputmode="decimal" placeholder="0">`;
        html += '</div>';
      }
      html += '</div></div>';
    }
    html += '</div>';
    el.innerHTML = html;
  },
  readMatrix(prefix, n){
    const m = [];
    for(let i = 0; i < n; i++){
      m[i] = [];
      for(let j = 0; j < n; j++){
        const r = Util.num(`${prefix}${i}${j}`, {});
        if(!r.ok) return {ok:false, key:r.key, params:r.params};
        m[i][j] = r.value;
      }
    }
    return {ok:true, value:m};
  },
  formatMatrix(m){
    const widths = [];
    for(let j = 0; j < m[0].length; j++){
      let w = 1;
      for(let i = 0; i < m.length; i++) w = Math.max(w, Util.format(m[i][j], 8).length);
      widths[j] = w;
    }
    return m.map(row => row.map((v, j) => Util.format(v, 8).padStart(widths[j])).join('   ')).join('\n');
  },
  determinant3(a){
    return a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1])
         - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0])
         + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
  },
  calculate(){
    const el = document.getElementById('matrixResult');
    if(!el) return;
    const t = (k, p) => i18n.t(k, p);
    const s = this.size;

    if(this.op === 'determinant' || this.op === 'inverse'){
      const A = this.readMatrix('mA', 3);
      if(!A.ok) return Util.showError(el, A.key, A.params);
      const det = this.determinant3(A.value);
      if(this.op === 'determinant'){
        Util.showResult(el, `${t('resDet')} = ${Util.format(det, 12)}`);
        return;
      }
      if(Math.abs(det) < 1e-12) return Util.showResult(el, t('resSingular'));
      const a = A.value;
      const adj = [
        [(a[1][1]*a[2][2]-a[1][2]*a[2][1]), -(a[0][1]*a[2][2]-a[0][2]*a[2][1]), (a[0][1]*a[1][2]-a[0][2]*a[1][1])],
        [-(a[1][0]*a[2][2]-a[1][2]*a[2][0]), (a[0][0]*a[2][2]-a[0][2]*a[2][0]), -(a[0][0]*a[1][2]-a[0][2]*a[1][0])],
        [(a[1][0]*a[2][1]-a[1][1]*a[2][0]), -(a[0][0]*a[2][1]-a[0][1]*a[2][0]), (a[0][0]*a[1][1]-a[0][1]*a[1][0])]
      ];
      const inv = adj.map(row => row.map(v => v / det));
      Util.showResult(el, t('resInverse') + ' =\n' + this.formatMatrix(inv));
      return;
    }

    const A = this.readMatrix('mA', s);
    if(!A.ok) return Util.showError(el, A.key, A.params);
    const B = this.readMatrix('mB', s);
    if(!B.ok) return Util.showError(el, B.key, B.params);

    const c = [];
    for(let i = 0; i < s; i++){
      c[i] = [];
      for(let j = 0; j < s; j++){
        if(this.op === 'add') c[i][j] = A.value[i][j] + B.value[i][j];
        else if(this.op === 'subtract') c[i][j] = A.value[i][j] - B.value[i][j];
        else {
          let sum = 0;
          for(let k = 0; k < s; k++) sum += A.value[i][k] * B.value[k][j];
          c[i][j] = sum;
        }
      }
    }
    Util.showResult(el, this.formatMatrix(c));
  }
};
