// ===== Unit Converter =====
const converter = {
  cat: 'length',
  convData: {
    length: { length_m:1, length_km:1000, length_cm:0.01, length_mm:0.001, length_mi:1609.344, length_ft:0.3048, length_in:0.0254, length_nmi:1852, length_yd:0.9144 },
    weight: { weight_kg:1, weight_g:0.001, weight_t:1000, weight_lb:0.45359237, weight_oz:0.028349523125, weight_jin:0.5, weight_liang:0.05 },
    temperature: null,
    area: { area_m2:1, area_km2:1e6, area_ha:10000, area_acre:4046.8564224, area_ft2:0.09290304, area_in2:0.00064516 },
    volume: { volume_l:1, volume_ml:0.001, volume_m3:1000, volume_gal:3.785411784, volume_ft3:28.316846592, volume_cup:0.2365882365 },
    dataSize: { data_B:1, data_KiB:1024, data_MiB:1048576, data_GiB:1073741824, data_TiB:1099511627776, data_PiB:1125899906842624 },
    speed: { speed_ms:1, speed_kmh:1/3.6, speed_mph:0.44704, speed_knot:0.514444444444, speed_mach:340.3 },
    base: null
  },
  unitKeys: ['length','weight','temperature','area','volume','dataSize','speed','base'],
  setCat(c, btn){
    this.cat = c;
    document.querySelectorAll('#panel-converter .eq-type button').forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    this.renderUnits();
    const el = document.getElementById('convResult');
    if(el) el.style.display = 'none';
  },
  renderUnits(){
    const fromEl = document.getElementById('convFrom');
    const toEl = document.getElementById('convTo');
    if(!fromEl || !toEl) return;
    const units = this.getUnits();
    const make = (selectedIdx) => units.map((u, i) =>
      `<option value="${i}" ${i === selectedIdx ? 'selected' : ''}>${Util.esc(i18n.t(u))}</option>`
    ).join('');
    fromEl.innerHTML = make(0);
    toEl.innerHTML = make(units.length > 1 ? 1 : 0);
  },
  getUnits(){
    if(this.cat === 'temperature') return ['temp_C', 'temp_F', 'temp_K'];
    if(this.cat === 'base') return ['base10', 'base2', 'base8', 'base16'];
    return Object.keys(this.convData[this.cat] || {});
  },
  swap(){
    const fromEl = document.getElementById('convFrom');
    const toEl = document.getElementById('convTo');
    if(fromEl && toEl){
      const tmp = fromEl.value;
      fromEl.value = toEl.value;
      toEl.value = tmp;
      const res = document.getElementById('convResult');
      if(res && res.style.display === 'block') this.convert();
    }
  },
  convert(){
    const el = document.getElementById('convResult');
    if(!el) return;
    const t = (k, p) => i18n.t(k, p);
    const fromEl = document.getElementById('convFrom');
    const toEl = document.getElementById('convTo');
    const inputEl = document.getElementById('convValue');
    const raw = ((inputEl && inputEl.value) || '').trim();
    if(raw === '') return Util.showError(el, 'errEmpty');
    const fi = parseInt(fromEl ? fromEl.value : '0', 10) || 0;
    const ti = parseInt(toEl ? toEl.value : '0', 10) || 0;
    const units = this.getUnits();

    if(this.cat === 'temperature'){
      const v = Number(raw);
      if(!isFinite(v)) return Util.showError(el, 'errNumberFormat');
      let celsius;
      if(fi === 0) celsius = v;
      else if(fi === 1) celsius = (v - 32) * 5 / 9;
      else celsius = v - 273.15;
      if(celsius < -273.15) return Util.showError(el, 'errAbsoluteZero');
      let result;
      if(ti === 0) result = celsius;
      else if(ti === 1) result = celsius * 9 / 5 + 32;
      else result = celsius + 273.15;
      Util.showResult(el, `${Util.format(v, 12)} ${t(units[fi])} = ${Util.format(result, 12)} ${t(units[ti])}`);
      return;
    }

    if(this.cat === 'base'){
      const bases = [10, 2, 8, 16];
      const parsed = Util.parseBase(raw, bases[fi]);
      if(!parsed.ok) return Util.showError(el, parsed.key, parsed.params);
      const out = parsed.value.toString(bases[ti]).toUpperCase();
      Util.showResult(el, `${raw.toUpperCase()} (${t(units[fi])}) = ${out} (${t(units[ti])})`);
      return;
    }

    const v = Number(raw);
    if(!isFinite(v)) return Util.showError(el, 'errNumberFormat');
    const data = this.convData[this.cat];
    if(!data) return Util.showError(el, 'errInvalidInput');
    const key = units[fi], toKey = units[ti];
    const fromFactor = data[key], toFactor = data[toKey];
    if(fromFactor === undefined || toFactor === undefined) return Util.showError(el, 'errInvalidInput');
    const result = v * fromFactor / toFactor;
    Util.showResult(el, `${Util.format(v, 12)} ${t(key)} = ${Util.format(result, 12)} ${t(toKey)}`);
  }
};
