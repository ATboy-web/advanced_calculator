// ===== Safe mathematical expression parser (replaces eval / new Function) =====
const MathExpr = (function(){
  class ExprError extends Error {
    constructor(key, params){
      super(key);
      this.key = key;
      this.params = params || null;
    }
  }

  const FUNCS = ['sin','cos','tan','asin','acos','atan','ln','log','log10','lg','sqrt','abs','exp','floor','ceil','round','cbrt'];

  const SYMBOLS = { '×':'*', '÷':'/', '−':'-', '（':'(', '）':')', '％':'%', '／':'/' };

  function normalize(input){
    return String(input).replace(/[×÷−（）％／]/g, ch => SYMBOLS[ch]);
  }

  function tokenize(input){
    const s = normalize(input);
    const tokens = [];
    let i = 0;
    while(i < s.length){
      const ch = s[i];
      if(/\s/.test(ch) || ch === ',' || ch === '，'){ i++; continue; }
      if(/[0-9.]/.test(ch)){
        let j = i, dot = false;
        while(j < s.length && (/[0-9]/.test(s[j]) || s[j] === '.')){
          if(s[j] === '.'){
            if(dot) throw new ExprError('errParse');
            dot = true;
          }
          j++;
        }
        if(j < s.length && (s[j] === 'e' || s[j] === 'E')){
          let k = j + 1;
          if(k < s.length && (s[k] === '+' || s[k] === '-')) k++;
          if(k < s.length && /[0-9]/.test(s[k])){
            while(k < s.length && /[0-9]/.test(s[k])) k++;
            j = k;
          }
        }
        const text = s.slice(i, j);
        const value = Number(text);
        if(!isFinite(value)) throw new ExprError('errParse');
        tokens.push({t:'num', v:value});
        i = j;
        continue;
      }
      if(ch === 'π'){ tokens.push({t:'ident', name:'pi'}); i++; continue; }
      if(/[a-zA-Z]/.test(ch)){
        let j = i;
        while(j < s.length && /[a-zA-Z]/.test(s[j])) j++;
        tokens.push({t:'ident', name:s.slice(i, j).toLowerCase()});
        i = j;
        continue;
      }
      if('+-*/^%()!'.indexOf(ch) >= 0){ tokens.push({t:'op', v:ch}); i++; continue; }
      throw new ExprError('errInvalidChar', {char:ch});
    }
    return tokens;
  }

  function parse(tokens){
    let pos = 0;
    const peek = () => tokens[pos];
    const eat = () => tokens[pos++];
    const isOp = (tok, v) => !!tok && tok.t === 'op' && tok.v === v;
    const startsPrimary = (tok) => !!tok && (tok.t === 'num' || tok.t === 'ident' || (tok.t === 'op' && tok.v === '('));

    function parseExpr(){
      let node = parseTerm();
      while(peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')){
        const op = eat().v;
        node = {t:'bin', op:op, l:node, r:parseTerm()};
      }
      return node;
    }
    function parseTerm(){
      let node = parseUnary();
      while(peek()){
        const tok = peek();
        if(tok.t === 'op' && (tok.v === '*' || tok.v === '/' || tok.v === '%')){
          const op = eat().v;
          node = {t:'bin', op:op, l:node, r:parseUnary()};
        } else if(startsPrimary(tok)){
          node = {t:'bin', op:'*', l:node, r:parseUnary()};
        } else {
          break;
        }
      }
      return node;
    }
    function parseUnary(){
      const tok = peek();
      if(tok && tok.t === 'op' && (tok.v === '-' || tok.v === '+')){
        eat();
        return {t:'un', op:tok.v, e:parseUnary()};
      }
      return parsePower();
    }
    function parsePower(){
      const base = parsePostfix();
      if(isOp(peek(), '^')){
        eat();
        return {t:'bin', op:'^', l:base, r:parseUnary()};
      }
      return base;
    }
    function parsePostfix(){
      let node = parsePrimary();
      while(isOp(peek(), '!')){
        eat();
        node = {t:'fact', e:node};
      }
      return node;
    }
    function parsePrimary(){
      const tok = eat();
      if(!tok) throw new ExprError('errIncomplete');
      if(tok.t === 'num') return {t:'num', v:tok.v};
      if(tok.t === 'ident'){
        const name = tok.name;
        if(name === 'pi') return {t:'num', v:Math.PI};
        if(name === 'e') return {t:'num', v:Math.E};
        if(FUNCS.indexOf(name) >= 0){
          let arg;
          if(isOp(peek(), '(')){
            eat();
            arg = parseExpr();
            if(!isOp(peek(), ')')) throw new ExprError('errParse');
            eat();
          } else {
            arg = parsePower();
          }
          return {t:'call', name:name, arg:arg};
        }
        return {t:'var', name:name};
      }
      if(tok.t === 'op' && tok.v === '('){
        const node = parseExpr();
        if(!isOp(peek(), ')')) throw new ExprError('errParse');
        eat();
        return node;
      }
      throw new ExprError('errParse');
    }

    if(!tokens.length) throw new ExprError('errEmpty');
    const root = parseExpr();
    if(pos < tokens.length) throw new ExprError('errParse');
    return root;
  }

  function factorial(n){
    if(!Number.isInteger(n) || n < 0 || n > 170) throw new ExprError('errOutOfRange');
    let r = 1;
    for(let i = 2; i <= n; i++) r *= i;
    return r;
  }

  // Snap floating point noise: 0.9999999999999999 -> 1, 1.2246467991473532e-16 -> 0
  function snap(v){
    if(v === 0 || !isFinite(v)) return v;
    const r = Math.round(v);
    if(Math.abs(v - r) < 1e-12) return r;
    // keep 15 significant digits (double precision) while dropping representation noise
    return parseFloat(v.toPrecision(15));
  }

  function makeEvaluator(ast, opts){
    const deg = !!(opts && opts.deg);
    function applyFunc(name, x){
      let r;
      const rad = deg ? x * Math.PI / 180 : x;
      switch(name){
        case 'sin': r = snap(Math.sin(rad)); break;
        case 'cos': r = snap(Math.cos(rad)); break;
        case 'tan':
          if(Math.abs(Math.cos(rad)) < 1e-12) throw new ExprError('errDomain');
          r = snap(Math.tan(rad)); break;
        case 'asin':
          if(x < -1 || x > 1) throw new ExprError('errDomain');
          r = snap(Math.asin(x)); if(deg) r = snap(r * 180 / Math.PI); break;
        case 'acos':
          if(x < -1 || x > 1) throw new ExprError('errDomain');
          r = snap(Math.acos(x)); if(deg) r = snap(r * 180 / Math.PI); break;
        case 'atan':
          r = snap(Math.atan(x)); if(deg) r = snap(r * 180 / Math.PI); break;
        case 'ln':
          if(x <= 0) throw new ExprError('errDomain');
          r = Math.log(x); break;
        case 'log': case 'log10': case 'lg':
          if(x <= 0) throw new ExprError('errDomain');
          r = Math.log10(x); break;
        case 'sqrt':
          if(x < 0) throw new ExprError('errDomain');
          r = Math.sqrt(x); break;
        case 'abs': r = Math.abs(x); break;
        case 'exp': r = Math.exp(x); break;
        case 'floor': r = Math.floor(x); break;
        case 'ceil': r = Math.ceil(x); break;
        case 'round': r = Math.round(x); break;
        case 'cbrt': r = Math.cbrt(x); break;
        default: throw new ExprError('errParse');
      }
      if(!isFinite(r) || Number.isNaN(r)) throw new ExprError('errDomain');
      return r;
    }
    function ev(node, env){
      switch(node.t){
        case 'num': return node.v;
        case 'var': {
          const v = env[node.name];
          if(typeof v !== 'number' || !isFinite(v)) throw new ExprError('errParse');
          return v;
        }
        case 'un': {
          const v = ev(node.e, env);
          return node.op === '-' ? -v : v;
        }
        case 'bin': {
          const a = ev(node.l, env);
          const b = ev(node.r, env);
          switch(node.op){
            case '+': return a + b;
            case '-': return a - b;
            case '*': return a * b;
            case '/':
              if(b === 0) throw new ExprError('errDivZero');
              return a / b;
            case '%':
              if(b === 0) throw new ExprError('errDivZero');
              return a % b;
            case '^': {
              const r = Math.pow(a, b);
              if(!isFinite(r) || Number.isNaN(r)) throw new ExprError('errDomain');
              return r;
            }
          }
          throw new ExprError('errParse');
        }
        case 'fact': return factorial(ev(node.e, env));
        case 'call': return applyFunc(node.name, ev(node.arg, env));
        default: throw new ExprError('errParse');
      }
    }
    return function(env){
      const v = ev(ast, env || {});
      if(!isFinite(v) || Number.isNaN(v)) throw new ExprError('errDomain');
      return v;
    };
  }

  function compile(expr, opts){
    const tokens = tokenize(expr);
    const ast = parse(tokens);
    const baseVars = (opts && opts.vars) || {};
    const run = makeEvaluator(ast, opts);
    return {
      evaluate: function(vars){
        return run(Object.assign({}, baseVars, vars || {}));
      }
    };
  }

  function evaluate(expr, opts){
    return compile(expr, opts).evaluate();
  }

  return {evaluate, compile, tokenize, ExprError};
})();
