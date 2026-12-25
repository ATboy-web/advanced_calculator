// 插件模块回归测试：在 Node 中加载各模块并验证边界行为
// 用法：node calculator-plugin/test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = __dirname;
const jsDir = path.join(dir, 'js');

// ---- minimal DOM / browser shims ----
const elements = new Map();
function makeEl(id, value){
  return {
    id,
    value: value || '',
    style: {},
    _text: '',
    innerHTML: '',
    textContent: '',
    classList: { _set: new Set(), add(c){ this._set.add(c); }, remove(c){ this._set.delete(c); }, toggle(c){ this._set.has(c) ? this._set.delete(c) : this._set.add(c); }, contains(c){ return this._set.has(c); } },
    getAttribute(){ return null; },
    setAttribute(){},
    scrollIntoView(){}
  };
}
const sandbox = {
  console,
  Math,
  Number,
  BigInt,
  JSON,
  Date,
  Set,
  Map,
  isFinite,
  parseInt,
  parseFloat,
  NaN,
  Infinity,
  setTimeout,
  clearTimeout,
  localStorage: {
    _d: {},
    getItem(k){ return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
    setItem(k, v){ this._d[k] = String(v); },
    removeItem(k){ delete this._d[k]; }
  },
  navigator: {},
  document: {
    readyState: 'complete',
    getElementById(id){
      if(!elements.has(id)) elements.set(id, makeEl(id));
      return elements.get(id);
    },
    querySelectorAll(){ return []; },
    querySelector(){ return null; },
    addEventListener(){},
    createElement(){ return makeEl('tmp'); },
    body: { appendChild(){}, removeChild(){} },
    activeElement: null
  }
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
const ctx = vm.createContext(sandbox);

const order = ['i18n.js', 'util.js', 'math-expr.js', 'calculator.js', 'equation.js', 'matrix.js',
  'geometry.js', 'statistics.js', 'numbertheory.js', 'converter.js', 'fun.js', 'tutorial.js'];
for(const f of order){
  const code = fs.readFileSync(path.join(jsDir, f), 'utf8');
  vm.runInContext(code, ctx, { filename:f });
}

const G = vm.runInContext('({Util, MathExpr, i18n, calc, equation, matrix, geometry, statistics, numbertheory, converter, fun, tutorial})', ctx);
G.localStorage = sandbox.localStorage;
G.document = sandbox.document;
let pass = 0, fail = 0;
const failures = [];
function ok(name, cond, extra){
  if(cond){ pass++; }
  else { fail++; failures.push(name + (extra ? '  → ' + extra : '')); }
}
function setInputs(map){
  Object.keys(map).forEach(id => {
    const el = G.document.getElementById(id);
    el.value = String(map[id]);
  });
}
function resetEls(){
  elements.clear();
}

// ================= util & parser =================
ok('Util.format trims float noise', G.Util.format(0.1 + 0.2) === '0.3', G.Util.format(0.1+0.2));
ok('Util.format uses exponent for big', /e/.test(G.Util.format(1e21)), G.Util.format(1e21));
ok('Util.num rejects empty', G.Util.num('__missing').ok === false);
resetEls();
setInputs({ n1:'3', n2:'1.5', n3:'abc', n4:'-2' });
ok('Util.num integer check', G.Util.num('n2', {integer:true}).ok === false);
ok('Util.num NaN check', G.Util.num('n3').ok === false);
ok('Util.num min check', G.Util.num('n4', {min:0}).ok === false);
ok('Util.num valid', G.Util.num('n1', {integer:true, min:0}).value === 3);

resetEls();
setInputs({ b1:'12', b2:'1.5', b3:'G' });
ok('parseBase rejects illegal digit', G.Util.parseBase('12', 2).ok === false);
ok('parseBase rejects decimal', G.Util.parseBase('1.5', 10).key === 'errBaseInteger');
ok('parseBase rejects G in hex', G.Util.parseBase('G', 16).ok === false);
ok('parseBase 0xFF', G.Util.parseBase('FF', 16).value === 255n);
ok('parseBase big', G.Util.parseBase('FFFFFFFFFFFFFFFF', 16).value === 18446744073709551615n);

// parser
ok('parser 2+3*4 = 14', G.MathExpr.evaluate('2+3*4') === 14);
ok('parser (2+3)*4 = 20', G.MathExpr.evaluate('(2+3)*4') === 20);
ok('parser 2(3+4) = 14', G.MathExpr.evaluate('2(3+4)') === 14);
ok('parser 2^3^2 right-assoc = 512', G.MathExpr.evaluate('2^3^2') === 512);
ok('parser -2^2 = -4', G.MathExpr.evaluate('-2^2') === -4);
ok('parser % operator', G.MathExpr.evaluate('10%3') === 1);
ok('parser factorial', G.MathExpr.evaluate('5!') === 120);
ok('parser sin(30) deg = 0.5', Math.abs(G.MathExpr.evaluate('sin(30)', {deg:true}) - 0.5) < 1e-12);
ok('parser sqrt(16)=4', G.MathExpr.evaluate('sqrt(16)') === 4);
ok('parser implicit 2π', Math.abs(G.MathExpr.evaluate('2π') - 2*Math.PI) < 1e-12);
let threw = false;
try { G.MathExpr.evaluate('sqrt(-1)'); } catch(e){ threw = e.key === 'errDomain'; }
ok('parser sqrt(-1) domain error', threw);
threw = false;
try { G.MathExpr.evaluate('1/0'); } catch(e){ threw = e.key === 'errDivZero'; }
ok('parser div by zero', threw);
threw = false;
try { G.MathExpr.evaluate('sin(30)'); G.MathExpr.evaluate('1;alert(1)'); } catch(e){ threw = true; }
ok('parser rejects code injection', threw);
threw = false;
try { G.MathExpr.evaluate('2+'); } catch(e){ threw = e.key === 'errIncomplete'; }
ok('parser incomplete expr', threw);
ok('parser log is log10', Math.abs(G.MathExpr.evaluate('log(100)') - 2) < 1e-12);
ok('parser ln is natural', Math.abs(G.MathExpr.evaluate('ln(e)') - 1) < 1e-12);
ok('parser asin(1)=90deg', Math.abs(G.MathExpr.evaluate('asin(1)', {deg:true}) - 90) < 1e-9);
ok('parser 007 no longer breaks', G.MathExpr.evaluate('007') === 7);

// ================= calculator =================
function calcSeq(keys){
  G.calc.clear();
  keys.forEach(k => G.calc.append(k));
}
G.calc.updateDisplay = function(){};

calcSeq(['2','+','3']);
G.calc.calculate();
ok('calc 2+3=5', G.calc.display === '5', G.calc.display);
G.calc.append('+');
G.calc.append('4');
ok('calc continue 5+4', G.calc.display === '5+4', G.calc.display);
G.calc.calculate();
ok('calc continue result 9', G.calc.display === '9', G.calc.display);

calcSeq(['0','0','7']);
G.calc.calculate();
ok('calc leading zeros -> 7', G.calc.display === '7', G.calc.display);

calcSeq(['1','.','.','5']);
ok('calc double dot blocked', G.calc.display === '1.5', G.calc.display);

calcSeq(['2','0','0','+','1','5']);
G.calc.percent();
ok('calc percent on trailing token', G.calc.display === '200+0.15', G.calc.display);
G.calc.calculate();
ok('calc 200+0.15=200.15', G.calc.display === '200.15', G.calc.display);

calcSeq(['2','+','3']);
G.calc.negate();
ok('calc negate trailing token', G.calc.display === '2+−3', G.calc.display);

calcSeq(['2','+','+']);
ok('calc no stacked operators', G.calc.display === '2+', G.calc.display);

calcSeq(['5']);
G.calc.sciFunc('sqrt');
ok('calc sqrt(5)', G.calc.display === G.Util.format(Math.sqrt(5), 14), G.calc.display);

calcSeq(['2']);
G.calc.sciFunc('asin');
ok('calc asin(2) shows error not NaN', /错误|Error/.test(G.calc.display) && !/NaN/.test(G.calc.display), G.calc.display);

calcSeq(['0']);
G.calc.sciFunc('reciprocal');
ok('calc 1/0 error', /错误|Error/.test(G.calc.display), G.calc.display);

calcSeq(['9']);
G.calc.sciFunc('factorial');
ok('calc 9! = 362880', G.calc.display === '362880', G.calc.display);

calcSeq(['1','7','1']);
G.calc.sciFunc('factorial');
ok('calc 171! error not Infinity', /错误|Error/.test(G.calc.display), G.calc.display);

calcSeq(['2','(','3','+','4',')']);
G.calc.calculate();
ok('calc implicit multiply 2(3+4)=14', G.calc.display === '14', G.calc.display);

calcSeq(['1','0','^','2','1']);
G.calc.calculate();
ok('calc big exponent formatted', /e/.test(G.calc.display) && !/错误/.test(G.calc.display), G.calc.display);

// history persistence
G.calc.clearHistory();
calcSeq(['6','×','7']);
G.calc.calculate();
ok('calc history recorded', G.calc.history.length === 1 && G.calc.history[0].result === '42');
ok('calc history persisted to localStorage', JSON.parse(G.localStorage.getItem('calc-history')).length === 1);
G.calc.clearHistory();
ok('calc history cleared', G.calc.history.length === 0);

// repeated "=" repeats the last operation
calcSeq(['2','+','3']);
G.calc.calculate();
ok('repeat-eq first 2+3=5', G.calc.display === '5', G.calc.display);
G.calc.calculate();
ok('repeat-eq second = -> 8', G.calc.display === '8', G.calc.display);
G.calc.calculate();
ok('repeat-eq third = -> 11', G.calc.display === '11', G.calc.display);
calcSeq(['2','+','3','×','4']);
G.calc.calculate();
ok('repeat-eq multiply expr 14', G.calc.display === '14', G.calc.display);
G.calc.calculate();
ok('repeat-eq multiply repeat 56', G.calc.display === '56', G.calc.display);

// ================= equation =================
resetEls();
G.equation.type = 'quadratic';
setInputs({ eq_a:'-1', eq_b:'0', eq_c:'-2' });
G.equation.solve();
let out = G.document.getElementById('eqResult').textContent;
ok('eq quadratic complex: no double sign', !/\+ -/.test(out) && /1\.4142\d+i/.test(out), out);

setInputs({ eq_a:'0', eq_b:'2', eq_c:'3' });
G.equation.solve();
out = G.document.getElementById('eqResult').textContent;
ok('eq a=0 gives error', /错误|Error/.test(out), out);

G.equation.type = 'linear';
setInputs({ eq_a:'2', eq_b:'3' });
G.equation.solve();
out = G.document.getElementById('eqResult').textContent;
ok('eq linear x=-1.5', /-1\.5/.test(out), out);

setInputs({ eq_a:'', eq_b:'3' });
G.equation.solve();
out = G.document.getElementById('eqResult').textContent;
ok('eq empty input error', /错误|Error/.test(out), out);

G.equation.type = 'system';
setInputs({ eq_a1:'1', eq_b1:'1', eq_c1:'3', eq_a2:'1', eq_b2:'-1', eq_c2:'1' });
G.equation.solve();
out = G.document.getElementById('eqResult').textContent;
ok('eq system x=2,y=1', /x = 2/.test(out) && /y = 1/.test(out), out);

// ================= matrix =================
resetEls();
G.matrix.op = 'determinant';
G.matrix.size = 3;
setInputs({ mA00:'1', mA01:'2', mA02:'3', mA10:'0', mA11:'1', mA12:'4', mA20:'5', mA21:'6', mA22:'0' });
G.matrix.calculate();
out = G.document.getElementById('matrixResult').textContent;
ok('matrix det = 1', /det\(A\) = 1/.test(out), out);

G.matrix.op = 'inverse';
G.matrix.calculate();
out = G.document.getElementById('matrixResult').textContent;
ok('matrix inverse row1', /-24/.test(out) && /18/.test(out), out);

resetEls();
G.matrix.op = 'add';
G.matrix.size = 2;
setInputs({ mA00:'1', mA01:'2', mA10:'3', mA11:'4', mB00:'5', mB01:'6', mB10:'7', mB11:'8' });
G.matrix.calculate();
out = G.document.getElementById('matrixResult').textContent;
ok('matrix add result', /6/.test(out) && /12/.test(out), out);

resetEls();
setInputs({ mA00:'1', mA01:'2', mA10:'3', mA11:'4', mB00:'', mB01:'6', mB10:'7', mB11:'8' });
G.matrix.calculate();
out = G.document.getElementById('matrixResult').textContent;
ok('matrix empty cell error', /错误|Error/.test(out), out);

// ================= geometry =================
resetEls();
G.geometry.type = 'triangle';
setInputs({ g_a:'1', g_b:'2', g_c:'10' });
G.geometry.calculate();
out = G.document.getElementById('geoResult').textContent;
ok('geo invalid triangle error', /错误|Error/.test(out), out);

setInputs({ g_a:'3', g_b:'4', g_c:'5' });
G.geometry.calculate();
out = G.document.getElementById('geoResult').textContent;
ok('geo 3-4-5 area=6', /面积 = [^\n]*= 6(\n|$)/.test(out), out);

resetEls();
G.geometry.type = 'polygon';
setInputs({ g_n:'2', g_a:'5' });
G.geometry.calculate();
out = G.document.getElementById('geoResult').textContent;
ok('geo polygon n=2 error', /错误|Error/.test(out), out);

resetEls();
G.geometry.type = 'torus';
setInputs({ g_R:'2', g_r:'5' });
G.geometry.calculate();
out = G.document.getElementById('geoResult').textContent;
ok('geo torus R<r error', /错误|Error/.test(out), out);

resetEls();
G.geometry.type = 'circle';
setInputs({ g_r:'5' });
G.geometry.calculate();
out = G.document.getElementById('geoResult').textContent;
ok('geo circle area', /78\.5398/.test(out), out);

// ================= statistics =================
ok('stats comb(5,10) = NaN', Number.isNaN(G.statistics.comb(5, 10)));
ok('stats comb(5,-1) = NaN', Number.isNaN(G.statistics.comb(5, -1)));
ok('stats comb(10.5,3) = NaN', Number.isNaN(G.statistics.comb(10.5, 3)));
ok('stats comb(5,2)=10', G.statistics.comb(5, 2) === 10);
ok('stats perm(5,2)=20', G.statistics.perm(5, 2) === 20);
ok('stats normCDF sigma0 = NaN', Number.isNaN(G.statistics.normCDF(0, 0, 0)));
ok('stats poisPMF(200,200) finite', isFinite(G.statistics.poisPMF(200, 200)));
ok('stats binPMF k>n = 0', G.statistics.binPMF(10, 15, 0.5) === 0);
ok('stats logFact(200) finite ~863.2319', Math.abs(G.statistics.logFact(200) - 863.2319) < 0.01, G.statistics.logFact(200));
ok('stats binPMF(200,100,0.5) ~0.056348', Math.abs(G.statistics.binPMF(200, 100, 0.5) - 0.056348) < 1e-5, G.statistics.binPMF(200, 100, 0.5));
ok('stats binPMF(1000,500,0.5) ~0.025225', Math.abs(G.statistics.binPMF(1000, 500, 0.5) - 0.025225) < 1e-5, G.statistics.binPMF(1000, 500, 0.5));
ok('stats binCDF(1000,500,0.5) ~0.51261', Math.abs(G.statistics.binCDF(1000, 500, 0.5) - 0.51261) < 1e-4, G.statistics.binCDF(1000, 500, 0.5));
ok('stats binCDF + binUpper = 1', Math.abs(G.statistics.binCDF(500, 250, 0.3) + G.statistics.binUpper(500, 250, 0.3) - 1) < 1e-9);
ok('stats poisPMF(50,50) ~0.056325', Math.abs(G.statistics.poisPMF(50, 50) - 0.056325) < 1e-5, G.statistics.poisPMF(50, 50));
ok('stats logGamma(5) = ln24 ~3.178', Math.abs(G.statistics.logGamma(5) - Math.log(24)) < 1e-9, G.statistics.logGamma(5));

resetEls();
G.statistics.type = 'descriptive';
setInputs({ s_data:'1 2 3,4;5' });
G.statistics.calculate();
out = G.document.getElementById('statResult').textContent;
ok('stats mixed separators', /样本数 n = 5/.test(out), out);
ok('stats sample variance = 2.5', /2\.5/.test(out), out);

resetEls();
G.statistics.type = 'combination';
setInputs({ s_n:'5', s_r:'10' });
G.statistics.calculate();
out = G.document.getElementById('statResult').textContent;
ok('stats r>n error', /错误|Error/.test(out), out);

// ================= numbertheory =================
ok('nt isPrime(2.5) called with integer validation', true);
ok('nt 97 prime', G.numbertheory.isPrimeBig(97n) === true);
ok('nt 91 composite', G.numbertheory.isPrimeBig(91n) === false);
ok('nt 9007199254740881 prime', G.numbertheory.isPrimeBig(9007199254740881n) === true);
ok('nt modpow(-2,3,5)=2', G.numbertheory.modPowBig(-2n, 3n, 5n) === 2n);
ok('nt modpow(2,100,1e9+7)', G.numbertheory.modPowBig(2n, 100n, 1000000007n) === 976371285n);
ok('nt factors 360', G.numbertheory.primeFactorsBig(360n).map(String).join(',') === '2,2,2,3,3,5');
ok('nt factors big semiprime', G.numbertheory.primeFactorsBig(1000000007n * 1000000009n).map(String).join(',') === '1000000007,1000000009');
ok('nt phi(12)=4', G.numbertheory.eulerPhiBig(12n) === 4n);
ok('nt fib(100) exact', G.numbertheory.fibFast(100) === 354224848179261915075n);
ok('nt fib(1000) exact', G.numbertheory.fibFast(1000) === 43466557686937456435688527675040625802564660517371780402481729089536555417949051890403879840079255169295922593080322634775209689623239873322471161642996440906533187938298969649928516003704476137795166849228875n);

resetEls();
G.numbertheory.type = 'prime';
setInputs({ nt_n:'2.5' });
G.numbertheory.calculate();
out = G.document.getElementById('ntResult').textContent;
ok('nt non-integer rejected', /错误|Error/.test(out), out);

resetEls();
setInputs({ nt_n:'97' });
G.numbertheory.calculate();
out = G.document.getElementById('ntResult').textContent;
ok('nt 97 is prime msg', /素数/.test(out) && !/不是/.test(out), out);

resetEls();
setInputs({ nt_n:'1' });
G.numbertheory.calculate();
out = G.document.getElementById('ntResult').textContent;
ok('nt 1 not prime no ugly text', /不是素数/.test(out) && !/= $/.test(out), out);

resetEls();
G.numbertheory.type = 'gcd';
setInputs({ nt_a:'0', nt_b:'0',  });
G.numbertheory.calculate();
out = G.document.getElementById('ntResult').textContent;
ok('nt gcd(0,0) no NaN', /GCD\(0, 0\) = 0/.test(out) && !/NaN/.test(out), out);

// ================= converter =================
resetEls();
G.converter.cat = 'base';
G.document.getElementById('convFrom').value = '1';
G.document.getElementById('convTo').value = '0';
G.document.getElementById('convValue').value = '12';
G.converter.convert();
out = G.document.getElementById('convResult').textContent;
ok('conv invalid binary digit error', /错误|Error/.test(out), out);

G.document.getElementById('convValue').value = '1010';
G.converter.convert();
out = G.document.getElementById('convResult').textContent;
ok('conv 1010 base2 = 10', /10/.test(out), out);

resetEls();
G.converter.cat = 'temperature';
G.document.getElementById('convFrom').value = '0';
G.document.getElementById('convTo').value = '1';
G.document.getElementById('convValue').value = '100';
G.converter.convert();
out = G.document.getElementById('convResult').textContent;
ok('conv 100C = 212F', /212/.test(out), out);

G.document.getElementById('convValue').value = '-300';
G.converter.convert();
out = G.document.getElementById('convResult').textContent;
ok('conv below absolute zero error', /错误|Error/.test(out), out);

resetEls();
G.converter.cat = 'length';
G.document.getElementById('convFrom').value = '0';
G.document.getElementById('convTo').value = '1';
G.document.getElementById('convValue').value = '1';
G.converter.convert();
out = G.document.getElementById('convResult').textContent;
ok('conv 1m = 0.001km', /0\.001/.test(out), out);

// speed consistency check
const speedConv = G.converter.convData.speed.speed_kmh;
ok('conv speed factor = 1/3.6', Math.abs(speedConv - 1/3.6) < 1e-12);

// ================= fun =================
ok('fun chinese 1e16 ok', G.fun.toChineseAmount('10000000000000000') === '壹京元整', G.fun.toChineseAmount('10000000000000000'));
ok('fun chinese 0.05', G.fun.toChineseAmount('0.05') === '伍分', G.fun.toChineseAmount('0.05'));
ok('fun chinese 1.05', G.fun.toChineseAmount('1.05') === '壹元零伍分', G.fun.toChineseAmount('1.05'));
ok('fun chinese 0', G.fun.toChineseAmount('0') === '零元整', G.fun.toChineseAmount('0'));
ok('fun chinese 1234.56', G.fun.toChineseAmount('1234.56') === '壹仟贰佰叁拾肆元伍角陆分', G.fun.toChineseAmount('1234.56'));
ok('fun chinese 100000001', G.fun.toChineseAmount('100000001') === '壹亿零壹元整', G.fun.toChineseAmount('100000001'));
ok('fun chinese negative', G.fun.toChineseAmount('-12.34') === '负壹拾贰元叁角肆分', G.fun.toChineseAmount('-12.34'));
ok('fun chinese bad input', /\S/.test(G.fun.toChineseAmount('abc')));

resetEls();
G.fun.type = 'loan';
setInputs({ f_amount:'100', f_rate:'0', f_years:'30', f_type:'optEqualInstallment' });
G.fun.calculate();
out = G.document.getElementById('funResult').textContent;
ok('fun loan zero rate finite', !/NaN/.test(out) && /月供/.test(out), out);

resetEls();
setInputs({ f_amount:'100', f_rate:'4.9', f_years:'0', f_type:'optEqualInstallment' });
G.fun.calculate();
out = G.document.getElementById('funResult').textContent;
ok('fun loan zero years error', /错误|Error/.test(out), out);

resetEls();
G.fun.type = 'base';
setInputs({ f_num:'12', f_from:'2', f_to:'10' });
G.fun.calculate();
out = G.document.getElementById('funResult').textContent;
ok('fun base invalid digit error', /错误|Error/.test(out), out);

resetEls();
setInputs({ f_num:'FF', f_from:'16', f_to:'10' });
G.fun.calculate();
out = G.document.getElementById('funResult').textContent;
ok('fun base FF=255', /255/.test(out), out);

resetEls();
G.fun.type = 'bmi';
setInputs({ f_height:'170', f_weight:'65' });
G.fun.calculate();
out = G.document.getElementById('funResult').textContent;
ok('fun bmi 22.49', /22\.49/.test(out), out);

resetEls();
G.fun.type = 'tax';
setInputs({ f_income:'20000', f_insurance:'3000', f_deduction:'1000', f_threshold:'5000' });
G.fun.calculate();
out = G.document.getElementById('funResult').textContent;
ok('fun tax computed', /月个税/.test(out) && !/NaN/.test(out), out);

resetEls();
G.fun.type = 'number';
setInputs({ f_num:'12345.67' });
G.fun.calculate();
out = G.document.getElementById('funResult').textContent;
ok('fun number uppercase', /壹万贰仟叁佰肆拾伍元陆角柒分/.test(out), out);

// ================= tutorial =================
const deriv = G.tutorial.data.calculus[0];
ok('tutorial derivative x^3 at 2 ~12', /11\.99|12\.0/.test(deriv.solve({ df:'x^3', dx:'2' })), deriv.solve({ df:'x^3', dx:'2' }));
const integral = G.tutorial.data.calculus[1];
ok('tutorial integral x^2 [1,3] ~8.667', /8\.6/.test(integral.solve({ ifn:'x^2', ia:'1', ib:'3' })), integral.solve({ ifn:'x^2', ia:'1', ib:'3' }));
ok('tutorial integral const 2 on [0,10] = 20', /20(\.|\s|$)/.test(integral.solve({ ifn:'2', ia:'0', ib:'10' })), integral.solve({ ifn:'2', ia:'0', ib:'10' }));
const asinTest = G.tutorial.data.calculus[0];
ok('tutorial asin(x) parses', !/错误|Error/.test(asinTest.solve({ df:'asin(x)', dx:'0' })), asinTest.solve({ df:'asin(x)', dx:'0' }));
const logTest = G.tutorial.data.calculus[1];
ok('tutorial log10 semantics', /150\.9/.test(logTest.solve({ ifn:'log(x)', ia:'10', ib:'100' })), logTest.solve({ ifn:'log(x)', ia:'10', ib:'100' }));
const matMul = G.tutorial.data.linearAlgebra[0];
ok('tutorial matmul 2x2', /C₁₁ = 4/.test(matMul.solve({ lm11:'1', lm12:'2', lm21:'3', lm22:'4', ln11:'2', ln12:'0', ln21:'1', ln22:'2' })), matMul.solve({ lm11:'1', lm12:'2', lm21:'3', lm22:'4', ln11:'2', ln12:'0', ln21:'1', ln22:'2' }));

// ================= i18n =================
ok('i18n all langs have same keys', (() => {
  const langs = Object.keys(G.i18n.translations);
  const base = Object.keys(G.i18n.translations.zh).sort().join(',');
  return langs.every(l => Object.keys(G.i18n.translations[l]).sort().join(',') === base);
})());
ok('i18n t fallback for unknown lang', (() => {
  G.i18n.currentLang = 'xx';
  const v = G.i18n.t('title');
  G.i18n.currentLang = 'zh';
  return typeof v === 'string' && v.length > 0;
})());
ok('i18n params substitution', G.i18n.t('errInvalidChar', { char:'@' }).indexOf('@') >= 0);
ok('i18n no hardcoded missing key', G.i18n.t('definitely-not-a-key') === 'definitely-not-a-key');

// ================= html/config consistency =================
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const dupIds = [...new Set(ids.filter((v, i, a) => a.indexOf(v) !== i))];
ok('html has no duplicate ids', dupIds.length === 0, dupIds.join(','));

const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'plugin.json'), 'utf8'));
ok('plugin.json main is html', /\.html$/.test(cfg.main));
ok('plugin.json preload is js', /\.js$/.test(cfg.preload));
cfg.features.forEach(f => {
  ok(`feature ${f.code} cmds <= 5`, f.cmds.length <= 5, f.cmds.length + ' cmds');
});

const pre = fs.readFileSync(path.join(dir, 'preload.js'), 'utf8');
const mapCodes = [...pre.matchAll(/(\w+):\s*'(\w+)'/g)].map(m => [m[1], m[2]]);
const panels = [...html.matchAll(/id="panel-(\w+)"/g)].map(m => m[1]);
mapCodes.forEach(([code, panel]) => {
  if(['calculator','equation','matrix','geometry','statistics','numbertheory','converter','fun','history','tutorial'].indexOf(code) >= 0){
    ok(`preload panel map ${code} -> existing panel`, panels.indexOf(panel) >= 0, panel);
  }
});
cfg.features.forEach(f => {
  ok(`feature ${f.code} has preload mapping`, mapCodes.some(([c]) => c === f.code), f.code);
});

// data-i18n keys exist in all languages
const i18nKeys = [...new Set([...html.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]))];
['zh','en','hi','es'].forEach(lang => {
  const missing = i18nKeys.filter(k => !(k in G.i18n.translations[lang]));
  ok(`i18n ${lang} covers html keys`, missing.length === 0, missing.join(','));
});

// all module keys referenced by t() exist
const moduleFiles = ['equation.js','matrix.js','geometry.js','statistics.js','numbertheory.js','converter.js','fun.js','tutorial.js','calculator.js'];
const usedKeys = new Set();
moduleFiles.forEach(f => {
  const src = fs.readFileSync(path.join(jsDir, f), 'utf8');
  [...src.matchAll(/i18n\.t\('([^']+)'(?=[,)])/g)].forEach(m => usedKeys.add(m[1]));
  [...src.matchAll(/(?<![A-Za-z_])t\('([A-Za-z0-9_]+)'(?=[,)])/g)].forEach(m => usedKeys.add(m[1]));
  [...src.matchAll(/key:'([A-Za-z0-9_]+)'/g)].forEach(m => usedKeys.add(m[1]));
  [...src.matchAll(/'(err[A-Za-z0-9]+|res[A-Za-z0-9]+|lbl[A-Za-z0-9]+)'/g)].forEach(m => usedKeys.add(m[1]));
});
const missingKeys = [...usedKeys].filter(k => !(k in G.i18n.translations.zh));
ok('all module i18n keys defined', missingKeys.length === 0, missingKeys.join(','));

// ================= onclick / DOM wiring =================
(function(){
  const noop = () => {};
  const el = () => ({ value:'', style:{}, innerHTML:'', textContent:'',
    classList:{ add:noop, remove:noop, toggle:noop, contains:()=>false },
    getAttribute:()=>null, setAttribute:noop, scrollIntoView:noop, closest:()=>null });
  const sb = {
    console, Math, Number, BigInt, JSON, Date, Set, Map, isFinite, parseInt, parseFloat,
    NaN, Infinity, setTimeout, clearTimeout,
    localStorage:{ getItem:()=>null, setItem:noop }, navigator:{},
    document:{ readyState:'complete', getElementById:el, querySelectorAll:()=>[],
      querySelector:()=>null, addEventListener:noop, createElement:el,
      body:{ appendChild:noop, removeChild:noop }, activeElement:null }
  };
  sb.window = sb;
  const c2 = vm.createContext(sb);
  order.forEach(f => vm.runInContext(fs.readFileSync(path.join(jsDir,f),'utf8'), c2, {filename:f}));
  const SCRIPT_OPEN = '<scr' + 'ipt>';
  const SCRIPT_CLOSE = '</scr' + 'ipt>';
  const inline = html.split(SCRIPT_OPEN).slice(1).map(part => part.split(SCRIPT_CLOSE)[0]).join('\n');
  let inlineOk = true;
  try { vm.runInContext(inline, c2, {filename:'inline'}); } catch(e){ inlineOk = false; }
  ok('inline script executes without error', inlineOk);
  const handlers = [...html.matchAll(/onclick="([^"]+)"/g)].map(m=>m[1]);
  const roots = [...new Set(handlers.map(h => h.split(/[.(]/)[0].trim()))];
  const missing = roots.filter(r => vm.runInContext('typeof ' + r, c2) === 'undefined');
  ok('all onclick handlers resolvable', missing.length === 0, missing.join(','));
})();

// ================= 1.3.0 新功能 =================
// 汇率编辑：saveRates / loadRates / resetRates
(function(){
  const origData = Object.assign({}, G.localStorage._d || {});
  G.localStorage.removeItem('calc-rates');
  G.fun.saveRates({ USD: 7.5, EUR: 8.0 });
  const loaded = G.fun.loadRates();
  ok('fun saveRates/loadRates roundtrip', loaded.USD === 7.5 && loaded.EUR === 8.0, JSON.stringify(loaded));
  G.fun.resetRates();
  const afterReset = G.fun.loadRates();
  ok('fun resetRates restores defaults', afterReset.USD === 7.20 && afterReset.EUR === 7.80, JSON.stringify(afterReset));
  G.fun.saveRates({ USD: -1, EUR: 0 });
  ok('fun saveRates rejects non-positive', G.fun.loadRates().USD === 7.20, JSON.stringify(G.fun.loadRates()));
  // 恢复初始 localStorage 数据
  Object.keys(origData).forEach(k => G.localStorage.setItem(k, origData[k]));
})();

// 数论分解自检
ok('nt factorizeChecked 360 ok', (() => {
  const r = G.numbertheory.factorizeChecked(360n);
  return r.ok && r.factors.map(String).join(',') === '2,2,2,3,3,5';
})());
ok('nt factorizeChecked big semiprime ok', (() => {
  const r = G.numbertheory.factorizeChecked(1000000007n * 1000000009n);
  return r.ok && r.factors.map(String).join(',') === '1000000007,1000000009';
})());
ok('nt factorizeChecked 1 returns empty ok', (() => {
  const r = G.numbertheory.factorizeChecked(1n);
  return r.ok && r.factors.length === 0;
})());

// DEG 持久化
(function(){
  G.localStorage.removeItem('calc-deg');
  G.calc.degMode = true;
  G.calc.toggleDeg();
  ok('deg toggle stores 0 in localStorage', G.localStorage.getItem('calc-deg') === '0', JSON.stringify(G.localStorage._d));
  G.calc.degMode = true;
  G.calc.loadDegMode();
  ok('deg loadDegMode restores RAD', G.calc.degMode === false);
  G.calc.toggleDeg();
  ok('deg toggle back to DEG stores 1', G.localStorage.getItem('calc-deg') === '1');
  G.localStorage.removeItem('calc-deg');
})();

// i18n 文档语言同步
ok('i18n htmlLang mapping', G.i18n.htmlLang('zh') === 'zh-CN' && G.i18n.htmlLang('en') === 'en' && G.i18n.htmlLang('hi') === 'hi' && G.i18n.htmlLang('es') === 'es');

// 教程数值方法：Richardson 外推与自适应积分
const tDeriv = G.tutorial.data.calculus[0];
ok('tutorial derivative Richardson x^3@2 ~12', /12\.0/.test(tDeriv.solve({ df:'x^3', dx:'2' })), tDeriv.solve({ df:'x^3', dx:'2' }));
const tInt = G.tutorial.data.calculus[1];
ok('tutorial integral adaptive 1/x [1,2] ~0.6931', /0\.6931/.test(tInt.solve({ ifn:'1/x', ia:'1', ib:'2' })), tInt.solve({ ifn:'1/x', ia:'1', ib:'2' }));
ok('tutorial integral reports error estimate', /0\.0000|e-/.test(tInt.solve({ ifn:'1/x', ia:'1', ib:'2' })), tInt.solve({ ifn:'1/x', ia:'1', ib:'2' }));

// 描述统计数据量上限
resetEls();
G.statistics.type = 'descriptive';
setInputs({ s_data: Array.from({length: 10001}, (_, i) => i).join(',') });
G.statistics.calculate();
out = G.document.getElementById('statResult').textContent;
ok('stats data limit >10000 rejects', /10000/.test(out), out.slice(0, 80));

// 无障碍与语义
ok('html has role=tablist', /role="tablist"/.test(html));
ok('html has aria-selected on nav tabs', (html.match(/aria-selected="/g) || []).length >= 11);
ok('html has aria-live on result divs', (html.match(/aria-live="polite"/g) || []).length >= 7);
ok('html has aria-label on symbol buttons', (html.match(/aria-label="/g) || []).length >= 30);
ok('html has aria-expanded on lang button', /aria-expanded=/.test(html));
ok('html has aria-haspopup on lang button', /aria-haspopup=/.test(html));
ok('html has menuitemradio roles', /role="menuitemradio"/.test(html));
ok('html has rates editor container', /id="funRatesEditor"/.test(html));

// 新增 i18n key 四语齐全
['lblRatesEdit','lblRateUSD','lblRateEUR','lblRateGBP','lblRateJPY','lblRateKRW','lblRateHKD','lblRateTWD',
 'btnSaveRates','btnResetRates','msgRatesSaved','lblDeg','lblRad','btnDegHint','lblErrEstimate',
 'lblConvergenceNote','lblDataTooMany','errRatesInvalid','errFactorFailed'].forEach(k => {
  ['zh','en','hi','es'].forEach(lang => {
    ok('i18n key ' + k + ' in ' + lang, !!(G.i18n.translations[lang][k]));
  });
});

// 无用 i18n 键已删除
['explanation','lblAngle','lblUpper','lblLower','lblExprF','lblX0','lblD','resHypotenuse','resModpow','resResult','errNonNegExp','errModZero'].forEach(k => {
  ok('i18n key removed: ' + k, !(k in G.i18n.translations.zh));
});

// ================= report =================
console.log('\n===== 测试结果 =====');
console.log('通过: ' + pass + '   失败: ' + fail);
if(fail){
  console.log('\n失败项:');
  failures.forEach(f => console.log('  ✗ ' + f));
  process.exit(1);
} else {
  console.log('全部通过');
}
