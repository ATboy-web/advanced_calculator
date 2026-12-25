// ===== Math Tutorial System =====
const tutorial = {
  type: 'algebra',
  idx: 0,
  cats: ['algebra','calculus','geometry','probability','linearAlgebra','trigonometry'],
  data: {
    algebra: [
      {
        title:{zh:'韦达定理',en:"Vieta's Formulas",hi:'विएटा सूत्र',es:'Fórmulas de Vieta'},
        formula:'x₁ + x₂ = -b/a\nx₁ · x₂ = c/a',
        explanation:{zh:'一元二次方程 ax²+bx+c=0 的两根之和为 -b/a，之积为 c/a。',en:'For ax²+bx+c=0, the sum of roots is -b/a and the product is c/a.',hi:'ax²+bx+c=0 के मूलों का योग -b/a और गुणनफल c/a है।',es:'Para ax²+bx+c=0, la suma de raíces es -b/a y el producto c/a.'},
        example:{zh:'x²-5x+6=0 → 和=5，积=6',en:'x²-5x+6=0 → sum=5, product=6',hi:'x²-5x+6=0 → योग=5, गुणनफल=6',es:'x²-5x+6=0 → suma=5, producto=6'},
        practice:{zh:'已知 2x²-8x+6=0，求两根之和与积',en:'Given 2x²-8x+6=0, find sum and product',hi:'2x²-8x+6=0 के लिए योग और गुणनफल',es:'Dado 2x²-8x+6=0, halle suma y producto'},
        inputs:[{id:'ta',label:{zh:'a',en:'a',hi:'a',es:'a'},ph:'2'},{id:'tb',label:{zh:'b',en:'b',hi:'b',es:'b'},ph:'-8'},{id:'tc',label:{zh:'c',en:'c',hi:'c',es:'c'},ph:'6'}],
        solve(v){
          const a = +v.ta, b = +v.tb, c = +v.tc;
          if(!isFinite(a) || !isFinite(b) || !isFinite(c)) return i18n.t('errInvalidInput');
          if(a === 0) return i18n.t('errA0');
          return `x₁+x₂ = ${Util.format(-b/a)}\nx₁·x₂ = ${Util.format(c/a)}`;
        }
      },
      {
        title:{zh:'因式分解',en:'Factoring Quadratics',hi:'गुणनखंडन',es:'Factorización'},
        formula:'ax² + bx + c = a(x - x₁)(x - x₂)',
        explanation:{zh:'二次多项式可分解为两个一次因式的乘积，判别式 Δ=b²-4ac 决定根的性质。',en:'A quadratic factors into linear terms; Δ=b²-4ac decides the nature of roots.',hi:'द्विघात बहुपद रैखिक गुणनखंडों में विघटित होता है; Δ=b²-4ac मूलों की प्रकृति तय करता है।',es:'Un polinomio cuadrático se factoriza en factores lineales; Δ=b²-4ac decide las raíces.'},
        example:{zh:'x²-5x+6=(x-2)(x-3)',en:'x²-5x+6=(x-2)(x-3)',hi:'x²-5x+6=(x-2)(x-3)',es:'x²-5x+6=(x-2)(x-3)'},
        practice:{zh:'因式分解 x²+3x-10',en:'Factor x²+3x-10',hi:'x²+3x-10 का गुणनखंडन',es:'Factorice x²+3x-10'},
        inputs:[{id:'fa',label:{zh:'a',en:'a',hi:'a',es:'a'},ph:'1'},{id:'fb',label:{zh:'b',en:'b',hi:'b',es:'b'},ph:'3'},{id:'fc',label:{zh:'c',en:'c',hi:'c',es:'c'},ph:'-10'}],
        solve(v){
          const a = +v.fa, b = +v.fb, c = +v.fc;
          if(!isFinite(a) || !isFinite(b) || !isFinite(c)) return i18n.t('errInvalidInput');
          if(a === 0) return i18n.t('errA0');
          const d = b * b - 4 * a * c;
          if(d < 0) return 'Δ < 0 → ' + i18n.t('resNoRealRoots');
          const sq = Math.sqrt(d);
          const x1 = (-b + sq) / (2 * a), x2 = (-b - sq) / (2 * a);
          const sign = x => x >= 0 ? '-' : '+';
          return `Δ = ${Util.format(d)}\nx₁ = ${Util.format(x1)}, x₂ = ${Util.format(x2)}\n= ${Util.format(a)}(x ${sign(x1)} ${Util.format(Math.abs(x1))})(x ${sign(x2)} ${Util.format(Math.abs(x2))})`;
        }
      },
      {
        title:{zh:'立方和与立方差',en:'Sum & Difference of Cubes',hi:'घन योग और अंतर',es:'Suma y diferencia de cubos'},
        formula:'a³+b³=(a+b)(a²-ab+b²)\na³-b³=(a-b)(a²+ab+b²)',
        explanation:{zh:'立方和与立方差公式用于快速分解三次二项式。',en:'Cubes identities factor cubic binomials quickly.',hi:'घन सर्वसमिकाएँ त्रिघात द्विपद को शीघ्र विघटित करती हैं।',es:'Las identidades cúbicas factorizan binomios cúbicos rápidamente.'},
        example:{zh:'x³+8=(x+2)(x²-2x+4)',en:'x³+8=(x+2)(x²-2x+4)',hi:'x³+8=(x+2)(x²-2x+4)',es:'x³+8=(x+2)(x²-2x+4)'},
        practice:{zh:'分解 x³+27',en:'Factor x³+27',hi:'x³+27 का गुणनखंडन',es:'Factorice x³+27'},
        inputs:[{id:'ca',label:{zh:'x₀ (x³+x₀)',en:'x₀ (x³+x₀)',hi:'x₀ (x³+x₀)',es:'x₀ (x³+x₀)'},ph:'27'}],
        solve(v){
          const n = +v.ca;
          if(!isFinite(n)) return i18n.t('errInvalidInput');
          const r = Math.sign(n) * Math.cbrt(Math.abs(n));
          if(Math.abs(r * r * r - n) > 1e-9 * Math.max(1, Math.abs(n))) return i18n.t('errInvalidInput') + ' (' + i18n.t('lblNotPerfectCube') + ')';
          const a = Math.round(r);
          const b = -a;
          return `x³ ${a >= 0 ? '+' : '-'} ${Math.abs(a)}³ = (x ${a >= 0 ? '+' : '-'} ${Math.abs(a)})(x² ${a >= 0 ? '-' : '+'} ${Math.abs(a)}x + ${a * a})`;
        }
      }
    ],
    calculus: [
      {
        title:{zh:'导数的定义',en:'Definition of Derivative',hi:'अवकलज की परिभाषा',es:'Definición de derivada'},
        formula:"f'(x) = lim[h→0] (f(x+h) - f(x)) / h",
        explanation:{zh:'导数表示函数在某点的瞬时变化率，几何上等于切线斜率。',en:'The derivative is the instantaneous rate of change, geometrically the tangent slope.',hi:'अवकलज तात्कालिक परिवर्तन दर है, ज्यामितीय रूप से स्पर्शरेखा की प्रवणता।',es:'La derivada es la tasa de cambio instantánea, geométricamente la pendiente tangente.'},
        example:{zh:"f(x)=x² 时 f'(3)=6",en:"For f(x)=x², f'(3)=6",hi:"f(x)=x² के लिए f'(3)=6",es:"Para f(x)=x², f'(3)=6"},
        practice:{zh:'求 f(x)=x³ 在 x=2 处的导数',en:"Find f'(2) for f(x)=x³",hi:"f(x)=x³ के लिए f'(2)",es:"Halle f'(2) para f(x)=x³"},
        inputs:[{id:'df',label:{zh:'f(x)',en:'f(x)',hi:'f(x)',es:'f(x)'},ph:'x^3'},{id:'dx',label:{zh:'x₀',en:'x₀',hi:'x₀',es:'x₀'},ph:'2'}],
        solve(v){
          const x0 = +v.dx;
          if(!isFinite(x0)) return i18n.t('errInvalidInput');
          try {
            const f = MathExpr.compile(v.df || 'x^2', { vars:{ x:0 } });
            // 中心差分 + Richardson 外推：O(h²) → O(h⁴)，对振荡/大 |x| 更稳
            const central = (h) => (f.evaluate({x:x0+h}) - f.evaluate({x:x0-h})) / (2*h);
            const h1 = Math.max(1e-5, Math.abs(x0) * 1e-5);
            const d1 = central(h1);
            const d2 = central(h1 / 2);
            const rich = (4 * d2 - d1) / 3;
            const fx = f.evaluate({x:x0});
            return `f(${x0}) = ${Util.format(fx)}\nf'(${x0}) ≈ ${Util.format(rich)}\n${i18n.t('lblErrEstimate')} ≈ ${Util.format(Math.abs(rich - d2))}`;
          } catch(e){
            return i18n.t('err') + ': ' + i18n.t(e.key || 'errParse', e.params || null);
          }
        }
      },
      {
        title:{zh:'定积分（数值）',en:'Definite Integral (numeric)',hi:'निश्चित समाकलन',es:'Integral definida'},
        formula:'∫[a,b] f(x) dx ≈ h/3 · [f(a) + 4f(a+h) + 2f(a+2h) + … + f(b)]',
        explanation:{zh:'使用辛普森法则数值近似定积分，n 取偶数等分。',en:'Simpson rule with an even number of subintervals approximates the integral.',hi:'सिम्पसन नियम से समाकलन का संख्यात्मक सन्निकटन।',es:'La regla de Simpson aproxima la integral con subintervalos pares.'},
        example:{zh:'∫[0,2]x² dx = 8/3 ≈ 2.6667',en:'∫[0,2]x² dx = 8/3 ≈ 2.6667',hi:'∫[0,2]x² dx = 8/3 ≈ 2.6667',es:'∫[0,2]x² dx = 8/3 ≈ 2.6667'},
        practice:{zh:'计算 ∫[1,3](2x+1) dx',en:'Evaluate ∫[1,3](2x+1) dx',hi:'∫[1,3](2x+1) dx का मान',es:'Evalúe ∫[1,3](2x+1) dx'},
        inputs:[{id:'ifn',label:{zh:'f(x)',en:'f(x)',hi:'f(x)',es:'f(x)'},ph:'x^2'},{id:'ia',label:{zh:'下限 a',en:'lower a',hi:'निचली a',es:'límite a'},ph:'1'},{id:'ib',label:{zh:'上限 b',en:'upper b',hi:'ऊपरी b',es:'límite b'},ph:'3'}],
        solve(v){
          const a = +v.ia, b = +v.ib;
          if(!isFinite(a) || !isFinite(b)) return i18n.t('errInvalidInput');
          if(a === b) return '∫ = 0';
          try {
            const f = MathExpr.compile(v.ifn || 'x^2', { vars:{ x:0 } });
            // 自适应 Simpson：递归细分直到相邻两次估计误差 < tol，并给出误差估计
            const simpson = (x0, x1, f0, f1, fm) => (x1 - x0) / 6 * (f0 + 4 * fm + f1);
            const adaptive = (x0, x1, f0, f1, fm, whole, tol, depth) => {
              const mid = (x0 + x1) / 2, lmid = (x0 + mid) / 2, rmid = (mid + x1) / 2;
              const flm = f.evaluate({x:lmid}), frm = f.evaluate({x:rmid});
              const left = simpson(x0, mid, f0, fm, flm);
              const right = simpson(mid, x1, fm, f1, frm);
              const delta = left + right - whole;
              if(depth <= 0 || Math.abs(delta) <= 15 * tol){
                return { value: left + right + delta / 15, err: Math.abs(delta) / 15 };
              }
              const L = adaptive(x0, mid, f0, fm, flm, left, tol / 2, depth - 1);
              const R = adaptive(mid, x1, fm, f1, frm, right, tol / 2, depth - 1);
              return { value: L.value + R.value, err: L.err + R.err };
            };
            const f0 = f.evaluate({x:a}), f1 = f.evaluate({x:b}), fm = f.evaluate({x:(a+b)/2});
            const whole = simpson(a, b, f0, f1, fm);
            const res = adaptive(a, b, f0, f1, fm, whole, 1e-9, 14);
            return `∫[${Util.format(a)}, ${Util.format(b)}] f(x) dx ≈ ${Util.format(res.value)}\n${i18n.t('lblErrEstimate')} ≈ ${Util.format(res.err)}\n${i18n.t('lblConvergenceNote')}`;
          } catch(e){
            return i18n.t('err') + ': ' + i18n.t(e.key || 'errParse', e.params || null);
          }
        }
      },
      {
        title:{zh:'泰勒展开（eˣ）',en:'Taylor Series for eˣ',hi:'eˣ का टेलर श्रेणी',es:'Serie de Taylor para eˣ'},
        formula:'eˣ = Σ xⁿ/n! = 1 + x + x²/2! + x³/3! + …',
        explanation:{zh:'指数函数在 x=0 处的泰勒级数对所有实数收敛，取前 N 项即可近似。',en:'The Taylor series of eˣ at x=0 converges for all real x; truncating at N gives an approximation.',hi:'x=0 पर eˣ की टेलर श्रेणी सभी वास्तविक x के लिए अभिसरित होती है।',es:'La serie de Taylor de eˣ en x=0 converge para todo x real.'},
        example:{zh:'e¹ ≈ 1+1+0.5+0.1667 ≈ 2.7183',en:'e¹ ≈ 1+1+0.5+0.1667 ≈ 2.7183',hi:'e¹ ≈ 1+1+0.5+0.1667 ≈ 2.7183',es:'e¹ ≈ 1+1+0.5+0.1667 ≈ 2.7183'},
        practice:{zh:'用前 10 项近似 e²',en:'Approximate e² with 10 terms',hi:'10 पदों से e² का सन्निकटन',es:'Aproxime e² con 10 términos'},
        inputs:[{id:'tx',label:{zh:'x',en:'x',hi:'x',es:'x'},ph:'2'},{id:'tn',label:{zh:'项数 N',en:'terms N',hi:'पद N',es:'términos N'},ph:'10'}],
        solve(v){
          const x = +v.tx, N = Math.floor(+v.tn);
          if(!isFinite(x) || !isFinite(N) || N < 1 || N > 170) return i18n.t('errOutOfRange');
          let term = 1, sum = 1;
          for(let k = 1; k < N; k++){
            term *= x / k;
            sum += term;
          }
          return `S₍${N}₎(${Util.format(x)}) = ${Util.format(sum)}\neˣ = ${Util.format(Math.exp(x))}\n${i18n.t('resError')} = ${Util.format(Math.abs(sum - Math.exp(x)))}`;
        }
      }
    ],
    geometry: [
      {
        title:{zh:'勾股定理',en:'Pythagorean Theorem',hi:'पाइथागोरस प्रमेय',es:'Teorema de Pitágoras'},
        formula:'a² + b² = c²',
        explanation:{zh:'直角三角形两条直角边的平方和等于斜边平方。',en:'In a right triangle, the sum of the squares of the legs equals the square of the hypotenuse.',hi:'समकोण त्रिभुज में दो भुजाओं के वर्गों का योग कर्ण के वर्ग के बराबर होता है।',es:'En un triángulo rectángulo, la suma de los cuadrados de los catetos es el cuadrado de la hipotenusa.'},
        example:{zh:'a=3, b=4 → c=5',en:'a=3, b=4 → c=5',hi:'a=3, b=4 → c=5',es:'a=3, b=4 → c=5'},
        practice:{zh:'求 a=5, b=12 的斜边',en:'Find c for a=5, b=12',hi:'a=5, b=12 के लिए c',es:'Halle c para a=5, b=12'},
        inputs:[{id:'pa',label:{zh:'直角边 a',en:'leg a',hi:'भुजा a',es:'cateto a'},ph:'5'},{id:'pb',label:{zh:'直角边 b',en:'leg b',hi:'भुजा b',es:'cateto b'},ph:'12'}],
        solve(v){
          const a = +v.pa, b = +v.pb;
          if(!isFinite(a) || !isFinite(b) || a <= 0 || b <= 0) return i18n.t('errOutOfRange');
          return `c = √(${a}²+${b}²) = ${Util.format(Math.sqrt(a*a+b*b))}\n${i18n.t('resArea')} = ½ab = ${Util.format(a*b/2)}`;
        }
      },
      {
        title:{zh:'圆的面积与周长',en:'Circle: Area & Circumference',hi:'वृत्त: क्षेत्रफल और परिधि',es:'Círculo: área y circunferencia'},
        formula:'S = πr²\nC = 2πr',
        explanation:{zh:'圆面积等于 π 乘以半径平方，周长等于 2π 乘半径。',en:'Area is πr² and circumference is 2πr.',hi:'क्षेत्रफल πr² और परिधि 2πr है।',es:'El área es πr² y la circunferencia 2πr.'},
        example:{zh:'r=5 → 面积≈78.54，周长≈31.42',en:'r=5 → area≈78.54, circumference≈31.42',hi:'r=5 → क्षेत्रफल≈78.54, परिधि≈31.42',es:'r=5 → área≈78.54, circunferencia≈31.42'},
        practice:{zh:'求 r=7 的面积与周长',en:'Find area and circumference for r=7',hi:'r=7 के लिए क्षेत्रफल और परिधि',es:'Halle área y circunferencia para r=7'},
        inputs:[{id:'cr',label:{zh:'半径 r',en:'radius r',hi:'त्रिज्या r',es:'radio r'},ph:'5'}],
        solve(v){
          const r = +v.cr;
          if(!isFinite(r) || r <= 0) return i18n.t('errOutOfRange');
          return `S = π·${r}² = ${Util.format(Math.PI*r*r)}\nC = 2π·${r} = ${Util.format(2*Math.PI*r)}`;
        }
      },
      {
        title:{zh:'扇形与弧长',en:'Sector & Arc Length',hi:'त्रिज्यखंड और चाप लंबाई',es:'Sector y longitud de arco'},
        formula:'弧长 L = rθ (θ 为弧度)\n扇形面积 S = ½r²θ',
        explanation:{zh:'圆心角 θ 用弧度表示时，弧长与扇形面积公式最简洁。',en:'With central angle θ in radians, arc length and sector area are simplest.',hi:'केंद्रीय कोण θ रेडियन में होने पर सूत्र सरल हो जाते हैं।',es:'Con el ángulo central θ en radianes, las fórmulas son más simples.'},
        example:{zh:'r=3, θ=60°=π/3 → L≈3.1416, S≈4.7124',en:'r=3, θ=60°=π/3 → L≈3.1416, S≈4.7124',hi:'r=3, θ=60°=π/3 → L≈3.1416, S≈4.7124',es:'r=3, θ=60°=π/3 → L≈3.1416, S≈4.7124'},
        practice:{zh:'求 r=4, θ=90° 的弧长与扇形面积',en:'Find arc length and sector area for r=4, θ=90°',hi:'r=4, θ=90° के लिए चाप लंबाई और क्षेत्रफल',es:'Halle arco y área para r=4, θ=90°'},
        inputs:[{id:'sr',label:{zh:'半径 r',en:'radius r',hi:'त्रिज्या r',es:'radio r'},ph:'4'},{id:'sth',label:{zh:'圆心角 θ (°)',en:'central angle θ (°)',hi:'केंद्रीय कोण θ (°)',es:'ángulo central θ (°)'},ph:'90'}],
        solve(v){
          const r = +v.sr, deg = +v.sth;
          if(!isFinite(r) || !isFinite(deg) || r <= 0 || deg <= 0 || deg > 360) return i18n.t('errOutOfRange');
          const th = deg * Math.PI / 180;
          return `θ = ${Util.format(th)} rad\nL = rθ = ${Util.format(r*th)}\nS = ½r²θ = ${Util.format(0.5*r*r*th)}`;
        }
      }
    ],
    probability: [
      {
        title:{zh:'古典概型',en:'Classical Probability',hi:'शास्त्रीय प्रायिकता',es:'Probabilidad clásica'},
        formula:'P(A) = m / n',
        explanation:{zh:'当所有基本事件等可能时，事件概率等于有利结果数除以总结果数。',en:'When all outcomes are equally likely, P(A) = favorable / total.',hi:'सभी परिणाम समसंभावी हों तो P(A) = अनुकूल / कुल।',es:'Cuando todos los resultados son equiprobables, P(A) = favorables / total.'},
        example:{zh:'掷骰子出现偶数：P=3/6=50%',en:'Even on a die: P=3/6=50%',hi:'पासे पर सम: P=3/6=50%',es:'Par en un dado: P=3/6=50%'},
        practice:{zh:'5 红 3 蓝，任取一球为红球的概率',en:'5 red, 3 blue: P(red)?',hi:'5 लाल, 3 नीली: P(लाल)?',es:'5 rojas, 3 azules: ¿P(roja)?'},
        inputs:[{id:'pm',label:{zh:'有利数 m',en:'favorable m',hi:'अनुकूल m',es:'favorables m'},ph:'5'},{id:'pn',label:{zh:'总数 n',en:'total n',hi:'कुल n',es:'total n'},ph:'8'}],
        solve(v){
          const m = +v.pm, n = +v.pn;
          if(!isFinite(m) || !isFinite(n) || n <= 0 || m < 0 || m > n) return i18n.t('errOutOfRange') + ' (0 ≤ m ≤ n)';
          return `P = ${m}/${n} = ${Util.format(m/n)} = ${Util.format(m/n*100)}%`;
        }
      },
      {
        title:{zh:'二项分布',en:'Binomial Distribution',hi:'द्विपद वितरण',es:'Distribución binomial'},
        formula:'P(X=k) = C(n,k) pᵏ (1-p)ⁿ⁻ᵏ\nE(X)=np, Var(X)=np(1-p)',
        explanation:{zh:'n 次独立重复试验中成功 k 次的概率由二项分布给出。',en:'Probability of exactly k successes in n independent trials.',hi:'n स्वतंत्र परीक्षणों में k सफलताओं की प्रायिकता।',es:'Probabilidad de k éxitos en n ensayos independientes.'},
        example:{zh:'n=10, p=0.5, k=5 → P≈0.2461',en:'n=10, p=0.5, k=5 → P≈0.2461',hi:'n=10, p=0.5, k=5 → P≈0.2461',es:'n=10, p=0.5, k=5 → P≈0.2461'},
        practice:{zh:'n=8, p=0.3, k=2',en:'n=8, p=0.3, k=2',hi:'n=8, p=0.3, k=2',es:'n=8, p=0.3, k=2'},
        inputs:[{id:'bn',label:{zh:'试验次数 n',en:'trials n',hi:'परीक्षण n',es:'ensayos n'},ph:'8'},{id:'bp',label:{zh:'单次概率 p',en:'probability p',hi:'प्रायिकता p',es:'probabilidad p'},ph:'0.3'},{id:'bk',label:{zh:'成功次数 k',en:'successes k',hi:'सफलता k',es:'éxitos k'},ph:'2'}],
        solve(v){
          const n = Math.floor(+v.bn), p = +v.bp, k = Math.floor(+v.bk);
          if(!isFinite(n) || !isFinite(p) || !isFinite(k) || n < 0 || n > 100000 || p < 0 || p > 1 || k < 0 || k > n) return i18n.t('errOutOfRange');
          const pmf = statistics.binPMF(n, k, p);
          let cdf = 0;
          for(let i = 0; i <= k; i++) cdf += statistics.binPMF(n, i, p);
          return `P(X=${k}) = ${Util.format(pmf)}\nP(X≤${k}) = ${Util.format(cdf)}\nE(X) = ${Util.format(n*p)}\nVar(X) = ${Util.format(n*p*(1-p))}`;
        }
      }
    ],
    linearAlgebra: [
      {
        title:{zh:'矩阵乘法',en:'Matrix Multiplication',hi:'मैट्रिक्स गुणन',es:'Multiplicación de matrices'},
        formula:'C[i][j] = Σₖ A[i][k] · B[k][j]',
        explanation:{zh:'仅当 A 的列数等于 B 的行数时可乘；结果第 i 行第 j 列是 A 第 i 行与 B 第 j 列的点积。',en:'A (m×p) times B (p×n) requires equal inner dimension; entry (i,j) is a row-column dot product.',hi:'A (m×p) और B (p×n) का गुणन तभी संभव है जब आंतरिक आयाम समान हो।',es:'A (m×p) por B (p×n) requiere dimensión interna igual; la entrada (i,j) es un producto punto.'},
        example:{zh:'[[1,2],[3,4]]·[[1,0],[0,1]] = [[1,2],[3,4]]',en:'[[1,2],[3,4]]·[[1,0],[0,1]] = [[1,2],[3,4]]',hi:'[[1,2],[3,4]]·[[1,0],[0,1]] = [[1,2],[3,4]]',es:'[[1,2],[3,4]]·[[1,0],[0,1]] = [[1,2],[3,4]]'},
        practice:{zh:'计算 [[1,2],[3,4]] × [[2,0],[1,2]] 的 (1,1) 元素',en:'Compute entry (1,1) of [[1,2],[3,4]] × [[2,0],[1,2]]',hi:'[[1,2],[3,4]] × [[2,0],[1,2]] का (1,1) अवयव',es:'Calcule la entrada (1,1) de [[1,2],[3,4]] × [[2,0],[1,2]]'},
        inputs:[
          {id:'lm11',label:{zh:'A₁₁',en:'A₁₁',hi:'A₁₁',es:'A₁₁'},ph:'1'},
          {id:'lm12',label:{zh:'A₁₂',en:'A₁₂',hi:'A₁₂',es:'A₁₂'},ph:'2'},
          {id:'lm21',label:{zh:'A₂₁',en:'A₂₁',hi:'A₂₁',es:'A₂₁'},ph:'3'},
          {id:'lm22',label:{zh:'A₂₂',en:'A₂₂',hi:'A₂₂',es:'A₂₂'},ph:'4'},
          {id:'ln11',label:{zh:'B₁₁',en:'B₁₁',hi:'B₁₁',es:'B₁₁'},ph:'2'},
          {id:'ln12',label:{zh:'B₁₂',en:'B₁₂',hi:'B₁₂',es:'B₁₂'},ph:'0'},
          {id:'ln21',label:{zh:'B₂₁',en:'B₂₁',hi:'B₂₁',es:'B₂₁'},ph:'1'},
          {id:'ln22',label:{zh:'B₂₂',en:'B₂₂',hi:'B₂₂',es:'B₂₂'},ph:'2'}
        ],
        solve(v){
          const num = k => +v[k];
          const vals = ['lm11','lm12','lm21','lm22','ln11','ln12','ln21','ln22'].map(num);
          if(vals.some(x => !isFinite(x))) return i18n.t('errInvalidInput');
          const [a,b,c,d,e,f,g,h] = vals;
          const c11 = a*e + b*g, c12 = a*f + b*h, c21 = c*e + d*g, c22 = c*f + d*h;
          return `C₁₁ = ${Util.format(c11)}  C₁₂ = ${Util.format(c12)}\nC₂₁ = ${Util.format(c21)}  C₂₂ = ${Util.format(c22)}`;
        }
      },
      {
        title:{zh:'逆矩阵（2×2）',en:'Inverse of a 2×2 Matrix',hi:'2×2 आव्यूह का व्युत्क्रम',es:'Inversa de una matriz 2×2'},
        formula:'A⁻¹ = (1/det A) · [[d, -b], [-c, a]]',
        explanation:{zh:'当且仅当行列式 det A = ad-bc ≠ 0 时矩阵可逆，逆矩阵等于伴随矩阵除以行列式。',en:'A is invertible iff det A = ad-bc ≠ 0; the inverse is the adjugate divided by det.',hi:'आव्यूह व्युत्क्रमणीय है यदि det A = ad-bc ≠ 0; व्युत्क्रम = सहखंडज / det।',es:'A es invertible sii det A = ad-bc ≠ 0; la inversa es la adjunta dividida por det.'},
        example:{zh:'A=[[2,1],[1,1]]，det=1，A⁻¹=[[1,-1],[-1,2]]',en:'A=[[2,1],[1,1]], det=1, A⁻¹=[[1,-1],[-1,2]]',hi:'A=[[2,1],[1,1]], det=1, A⁻¹=[[1,-1],[-1,2]]',es:'A=[[2,1],[1,1]], det=1, A⁻¹=[[1,-1],[-1,2]]'},
        practice:{zh:'求 A=[[2,1],[1,1]] 的逆矩阵',en:'Find the inverse of A=[[2,1],[1,1]]',hi:'A=[[2,1],[1,1]] का व्युत्क्रम',es:'Halle la inversa de A=[[2,1],[1,1]]'},
        inputs:[
          {id:'ia11',label:{zh:'a',en:'a',hi:'a',es:'a'},ph:'2'},
          {id:'ia12',label:{zh:'b',en:'b',hi:'b',es:'b'},ph:'1'},
          {id:'ia21',label:{zh:'c',en:'c',hi:'c',es:'c'},ph:'1'},
          {id:'ia22',label:{zh:'d',en:'d',hi:'d',es:'d'},ph:'1'}
        ],
        solve(v){
          const a = +v.ia11, b = +v.ia12, c = +v.ia21, d = +v.ia22;
          if([a,b,c,d].some(x => !isFinite(x))) return i18n.t('errInvalidInput');
          const det = a*d - b*c;
          if(Math.abs(det) < 1e-12) return 'det = 0 → ' + i18n.t('resSingular');
          return `det = ${Util.format(det)}\nA⁻¹ = [[${Util.format(d/det)}, ${Util.format(-b/det)}], [${Util.format(-c/det)}, ${Util.format(a/det)}]]`;
        }
      }
    ],
    trigonometry: [
      {
        title:{zh:'同角三角函数关系',en:'Fundamental Trig Identities',hi:'त्रिकोणमितीय मूल सर्वसमिकाएँ',es:'Identidades trigonométricas fundamentales'},
        formula:'sin²θ + cos²θ = 1\ntanθ = sinθ / cosθ',
        explanation:{zh:'由单位圆可得平方关系 sin²+cos²=1 与正切定义。',en:'From the unit circle we get sin²+cos²=1 and the definition of tan.',hi:'इकाई वृत्त से sin²+cos²=1 और tan की परिभाषा मिलती है।',es:'Del círculo unitario: sin²+cos²=1 y la definición de tan.'},
        example:{zh:'θ=30° → sin=0.5, cos≈0.8660, tan≈0.5774',en:'θ=30° → sin=0.5, cos≈0.8660, tan≈0.5774',hi:'θ=30° → sin=0.5, cos≈0.8660, tan≈0.5774',es:'θ=30° → sin=0.5, cos≈0.8660, tan≈0.5774'},
        practice:{zh:'输入 45°，验证 sin²+cos²=1',en:'Enter 45° and check sin²+cos²=1',hi:'45° दर्ज करें और sin²+cos²=1 देखें',es:'Ingrese 45° y verifique sin²+cos²=1'},
        inputs:[{id:'tri',label:{zh:'角度 θ (°)',en:'angle θ (°)',hi:'कोण θ (°)',es:'ángulo θ (°)'},ph:'45'}],
        solve(v){
          const d = +v.tri;
          if(!isFinite(d)) return i18n.t('errInvalidInput');
          const r = d * Math.PI / 180;
          return `sin${d}° = ${Util.format(Math.sin(r))}\ncos${d}° = ${Util.format(Math.cos(r))}\ntan${d}° = ${Util.format(Math.tan(r))}\nsin²+cos² = ${Util.format(Math.sin(r)**2 + Math.cos(r)**2)}`;
        }
      },
      {
        title:{zh:'正弦定理与余弦定理',en:'Law of Sines & Cosines',hi:'ज्या और कोज्या नियम',es:'Ley de senos y cosenos'},
        formula:'a/sinA = b/sinB = c/sinC = 2R\na² = b² + c² - 2bc·cosA',
        explanation:{zh:'正弦定理联系边与对角，余弦定理是勾股定理的推广。',en:'The sine law links sides with opposite angles; the cosine law generalizes Pythagoras.',hi:'ज्या नियम भुजाओं और सम्मुख कोणों को जोड़ता है; कोज्या नियम पाइथागोरस का सामान्यीकरण है।',es:'La ley de senos relaciona lados y ángulos opuestos; la de cosenos generaliza Pitágoras.'},
        example:{zh:'b=5, c=7, A=60° → a≈6.244',en:'b=5, c=7, A=60° → a≈6.244',hi:'b=5, c=7, A=60° → a≈6.244',es:'b=5, c=7, A=60° → a≈6.244'},
        practice:{zh:'已知 b=5, c=7, A=60°，求 a',en:'Given b=5, c=7, A=60°, find a',hi:'b=5, c=7, A=60° दिए, a ज्ञात करें',es:'Dados b=5, c=7, A=60°, halle a'},
        inputs:[
          {id:'lb',label:{zh:'边 b',en:'side b',hi:'भुजा b',es:'lado b'},ph:'5'},
          {id:'lc',label:{zh:'边 c',en:'side c',hi:'भुजा c',es:'lado c'},ph:'7'},
          {id:'la',label:{zh:'角 A (°)',en:'angle A (°)',hi:'कोण A (°)',es:'ángulo A (°)'},ph:'60'}
        ],
        solve(v){
          const b = +v.lb, c = +v.lc, A = +v.la;
          if(!isFinite(b) || !isFinite(c) || !isFinite(A) || b <= 0 || c <= 0 || A <= 0 || A >= 180) return i18n.t('errOutOfRange');
          const rad = A * Math.PI / 180;
          const a = Math.sqrt(b*b + c*c - 2*b*c*Math.cos(rad));
          const sinB = b * Math.sin(rad) / a;
          const B = Math.asin(Math.min(1, sinB)) * 180 / Math.PI;
          const C = 180 - A - B;
          return `a = ${Util.format(a)}\nB ≈ ${Util.format(B)}°\nC ≈ ${Util.format(C)}°\n${i18n.t('resArea')} = ${Util.format(0.5*b*c*Math.sin(rad))}`;
        }
      }
    ]
  },
  setType(t){
    if(!this.data[t]) return;
    this.type = t;
    this.idx = 0;
    Util.activate('#panel-tutorial', document.querySelector(`#panel-tutorial [data-tut="${t}"]`));
    this.render();
  },
  render(){
    const el = document.getElementById('tutorialContent');
    if(!el) return;
    const lessons = this.data[this.type] || [];
    if(!lessons.length){
      el.innerHTML = `<div class="history-empty">${Util.esc(i18n.t('noContent'))}</div>`;
      return;
    }
    if(this.idx >= lessons.length) this.idx = 0;
    const L = lessons[this.idx];
    const lang = i18n.currentLang;
    const pick = obj => (obj && (obj[lang] || obj.zh)) || '';
    const t = (k, p) => i18n.t(k, p);

    let html = `<div class="tutorial-card">
      <div class="tutorial-nav">${lessons.map((_, i) =>
        `<button type="button" class="${i === this.idx ? 'active' : ''}" onclick="tutorial.goto(${i})">${i + 1}</button>`
      ).join('')}
      <span class="tutorial-count">${this.idx + 1}/${lessons.length}</span></div>
      <h3 class="tutorial-title">${Util.esc(pick(L.title))}</h3>
      <div class="formula-box"><div class="formula-title">${Util.esc(t('formula'))}</div><pre>${Util.esc(L.formula)}</pre></div>
      <div class="process-box"><div class="step">${Util.esc(pick(L.explanation))}</div></div>
      <div class="formula-box"><div class="formula-title">${Util.esc(t('example'))}</div><pre>${Util.esc(pick(L.example))}</pre></div>
      <div class="calculus-step">${Util.esc(t('practice'))}: ${Util.esc(pick(L.practice))}</div>`;

    if(L.inputs && L.inputs.length){
      html += '<div class="tutorial-inputs">';
      L.inputs.forEach(inp => {
        html += `<div class="eq-input"><label for="${inp.id}">${Util.esc(pick(inp.label))}</label>
          <input id="${inp.id}" inputmode="decimal" placeholder="${Util.esc(inp.ph || '')}"></div>`;
      });
      html += `<button type="button" class="action-btn" onclick="tutorial.solvePractice()">${Util.esc(t('solve'))}</button></div>`;
    }
    html += '<div class="eq-result" id="tutorialResult" style="display:none"></div></div>';
    el.innerHTML = html;
  },
  goto(i){
    this.idx = i;
    this.render();
  },
  solvePractice(){
    const lessons = this.data[this.type] || [];
    const L = lessons[this.idx];
    const el = document.getElementById('tutorialResult');
    if(!L || !L.solve || !el) return;
    const v = {};
    (L.inputs || []).forEach(inp => {
      const node = document.getElementById(inp.id);
      v[inp.id] = node ? node.value : '';
    });
    let text;
    try { text = L.solve(v); }
    catch(e){ text = i18n.t('err') + ': ' + (e && e.message ? e.message : ''); }
    el.textContent = text;
    el.style.display = 'block';
  }
};
