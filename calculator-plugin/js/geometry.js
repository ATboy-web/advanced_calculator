// ===== Geometry Calculations =====
const geometry = {
  type: 'circle',
  setType(t, btn){
    this.type = t;
    document.querySelectorAll('#panel-geometry .eq-type button').forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    this.renderInputs();
  },
  fields(){
    return {
      circle: [{id:'g_r', key:'lblRadius'}],
      triangle: [{id:'g_a', key:'lblSideA'}, {id:'g_b', key:'lblSideB'}, {id:'g_c', key:'lblSideC'}],
      triangleSAS: [{id:'g_a', key:'lblSideA'}, {id:'g_b', key:'lblSideB'}, {id:'g_C', key:'lblAngleC'}],
      rectangle: [{id:'g_l', key:'lblLength'}, {id:'g_w', key:'lblWidth'}],
      ellipse: [{id:'g_a', key:'lblSemiMajor'}, {id:'g_b', key:'lblSemiMinor'}],
      trapezoid: [{id:'g_a', key:'lblTopBase'}, {id:'g_b', key:'lblBottomBase'}, {id:'g_h', key:'lblHeight'}, {id:'g_c', key:'lblLeg'}],
      polygon: [{id:'g_n', key:'lblSides'}, {id:'g_a', key:'lblEdge'}],
      sphere: [{id:'g_r', key:'lblRadius'}],
      cylinder: [{id:'g_r', key:'lblRadius'}, {id:'g_h', key:'lblHeight'}],
      cone: [{id:'g_r', key:'lblRadius'}, {id:'g_h', key:'lblHeight'}],
      torus: [{id:'g_R', key:'lblRadiusBig'}, {id:'g_r', key:'lblRadiusSmall'}],
      sector: [{id:'g_r', key:'lblRadius'}, {id:'g_theta', key:'lblCentralAngle'}]
    };
  },
  renderInputs(){
    const el = document.getElementById('geoInputs');
    if(!el) return;
    const list = this.fields()[this.type] || [];
    el.innerHTML = list.map(f =>
      `<div class="eq-input"><label>${Util.esc(i18n.t(f.key))}</label><input id="${f.id}" inputmode="decimal" placeholder="0"></div>`
    ).join('');
  },
  calculate(){
    const el = document.getElementById('geoResult');
    if(!el) return;
    const t = (k, p) => i18n.t(k, p);
    const F = v => Util.format(v, 10);
    const get = (id, opts) => Util.num(id, Object.assign({positive:true}, opts || {}));
    const req = ids => {
      const out = [];
      for(const id of ids){
        const r = get(id);
        if(!r.ok){ Util.showError(el, r.key, r.params); return null; }
        out.push(r.value);
      }
      return out;
    };
    const line = (label, expr, value) => `${t(label)} = ${expr !== null ? expr + ' = ' : ''}${F(value)}`;

    switch(this.type){
      case 'circle': {
        const v = req(['g_r']); if(!v) return;
        const r = v[0];
        Util.showResult(el, [
          line('resArea', 'πr²', Math.PI * r * r),
          line('resCircumference', '2πr', 2 * Math.PI * r)
        ].join('\n'));
        return;
      }
      case 'triangle': {
        const v = req(['g_a', 'g_b', 'g_c']); if(!v) return;
        const [a, b, c] = v;
        if(a + b <= c || a + c <= b || b + c <= a){
          return Util.showError(el, 'errTriangle');
        }
        const s = (a + b + c) / 2;
        const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
        Util.showResult(el, [
          line('resArea', '√(s(s-a)(s-b)(s-c))', area),
          line('resPerimeter', 'a+b+c', a + b + c),
          line('resSemiPerimeter', 's', s)
        ].join('\n'));
        return;
      }
      case 'triangleSAS': {
        const v = req(['g_a', 'g_b', 'g_C']); if(!v) return;
        const [a, b, C] = v;
        if(C >= 180) return Util.showError(el, 'errOutOfRange');
        const rad = C * Math.PI / 180;
        const area = 0.5 * a * b * Math.sin(rad);
        const c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad));
        Util.showResult(el, [
          line('resArea', '½ab·sinC', area),
          line('lblSideC', null, c),
          line('resPerimeter', 'a+b+c', a + b + c)
        ].join('\n'));
        return;
      }
      case 'rectangle': {
        const v = req(['g_l', 'g_w']); if(!v) return;
        const [l, w] = v;
        Util.showResult(el, [
          line('resArea', 'l×w', l * w),
          line('resPerimeter', '2(l+w)', 2 * (l + w)),
          line('resDiagonal', '√(l²+w²)', Math.sqrt(l * l + w * w))
        ].join('\n'));
        return;
      }
      case 'ellipse': {
        const v = req(['g_a', 'g_b']); if(!v) return;
        const [a, b] = v;
        const h = Math.pow((a - b) / (a + b), 2);
        const circ = Math.PI * (a + b) * (1 + 3 * h / (10 + Math.sqrt(4 - 3 * h)));
        const c = Math.sqrt(Math.abs(a * a - b * b));
        Util.showResult(el, [
          line('resArea', 'πab', Math.PI * a * b),
          line('resCircumference', null, circ),
          line('resFocalDist', null, c),
          line('resEccentricity', null, c / Math.max(a, b))
        ].join('\n'));
        return;
      }
      case 'trapezoid': {
        const v = req(['g_a', 'g_b', 'g_h', 'g_c']); if(!v) return;
        const [a, b, h, c] = v;
        Util.showResult(el, [
          line('resArea', '(a+b)h/2', (a + b) * h / 2),
          line('resPerimeter', 'a+b+2c', a + b + 2 * c),
          line('resMedianLine', null, (a + b) / 2)
        ].join('\n'));
        return;
      }
      case 'polygon': {
        const nR = Util.num('g_n', {integer:true, min:3, max:1000});
        if(!nR.ok) return Util.showError(el, 'errPolygon');
        const aR = get('g_a');
        if(!aR.ok) return Util.showError(el, aR.key, aR.params);
        const n = nR.value, a = aR.value;
        const area = n * a * a / (4 * Math.tan(Math.PI / n));
        Util.showResult(el, [
          line('resArea', null, area),
          line('resPerimeter', 'n·a', n * a),
          line('resInteriorAngle', null, (n - 2) * 180 / n) + '°',
          line('resCircumRadius', null, a / (2 * Math.sin(Math.PI / n))),
          line('resInRadius', null, a / (2 * Math.tan(Math.PI / n)))
        ].join('\n'));
        return;
      }
      case 'sphere': {
        const v = req(['g_r']); if(!v) return;
        const r = v[0];
        Util.showResult(el, [
          line('resVolume', '4/3·πr³', 4 / 3 * Math.PI * Math.pow(r, 3)),
          line('resSurface', '4πr²', 4 * Math.PI * r * r)
        ].join('\n'));
        return;
      }
      case 'cylinder': {
        const v = req(['g_r', 'g_h']); if(!v) return;
        const [r, h] = v;
        Util.showResult(el, [
          line('resVolume', 'πr²h', Math.PI * r * r * h),
          line('resLateral', '2πrh', 2 * Math.PI * r * h),
          line('resSurface', '2πr(r+h)', 2 * Math.PI * r * (r + h))
        ].join('\n'));
        return;
      }
      case 'cone': {
        const v = req(['g_r', 'g_h']); if(!v) return;
        const [r, h] = v;
        const l = Math.sqrt(r * r + h * h);
        Util.showResult(el, [
          line('resVolume', '1/3·πr²h', Math.PI * r * r * h / 3),
          line('resSlantHeight', null, l),
          line('resLateral', 'πrl', Math.PI * r * l),
          line('resSurface', 'πr(r+l)', Math.PI * r * (r + l))
        ].join('\n'));
        return;
      }
      case 'torus': {
        const v = req(['g_R', 'g_r']); if(!v) return;
        const [R, r] = v;
        if(R <= r) return Util.showError(el, 'errTorus');
        Util.showResult(el, [
          line('resVolume', '2π²Rr²', 2 * Math.PI * Math.PI * R * r * r),
          line('resSurface', '4π²Rr', 4 * Math.PI * Math.PI * R * r)
        ].join('\n'));
        return;
      }
      case 'sector': {
        const v = req(['g_r', 'g_theta']); if(!v) return;
        const [r, theta] = v;
        if(theta > 360) return Util.showError(el, 'errOutOfRange');
        const rad = theta * Math.PI / 180;
        Util.showResult(el, [
          line('resArcLength', 'rθ', r * rad),
          line('resSectorArea', '½r²θ', 0.5 * r * r * rad),
          line('resArea', 'πr²', Math.PI * r * r)
        ].join('\n'));
        return;
      }
    }
  }
};
