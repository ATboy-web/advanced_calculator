// uTools 预加载脚本 - 高级计算器插件
const FEATURE_PANEL = {
  calculator: 'basic',
  equation: 'equation',
  matrix: 'matrix',
  geometry: 'geometry',
  statistics: 'statistics',
  numbertheory: 'numbertheory',
  converter: 'converter',
  fun: 'fun',
  history: 'history',
  tutorial: 'tutorial'
};

function enterPanel(code, payload){
  const panel = FEATURE_PANEL[code] || 'basic';
  if(typeof switchPanel === 'function') switchPanel(panel);

  // payload 为 uTools 传入的选中文本 / 剪贴板内容，可直接作为表达式使用
  const text = payload && typeof payload === 'object'
    ? (payload.text || payload.content || '')
    : (typeof payload === 'string' ? payload : '');
  const expr = String(text || '').trim();
  if(!expr) return;
  if(panel !== 'basic' && panel !== 'scientific') return;
  if(expr.length > 200) return;
  if(typeof calc === 'undefined' || typeof MathExpr === 'undefined') return;

  // 先校验表达式是否合法，合法才写入显示屏，避免污染用户输入
  try {
    MathExpr.evaluate(expr, { deg: (typeof calc !== 'undefined' && calc.degMode) ? calc.degMode : true });
    calc.clear();
    calc.display = expr;
    calc.newNumber = false;
    calc.justEvaluated = false;
    calc.updateDisplay();
  } catch(e){ /* 非法表达式直接忽略 */ }
}

if(typeof utools !== 'undefined'){
  utools.onPluginEnter(({ code, type, payload }) => {
    // 页面可能尚未加载完成，先尝试立即切换，再在加载完成后兜底
    enterPanel(code, payload);
    const ready = document.readyState === 'complete' || document.readyState === 'interactive';
    if(!ready){
      document.addEventListener('DOMContentLoaded', () => setTimeout(() => enterPanel(code, payload), 0), { once:true });
    } else {
      setTimeout(() => enterPanel(code, payload), 0);
    }
  });

  utools.onPluginOut(() => {
    // 退出时确保历史已落盘
    if(typeof calc !== 'undefined' && typeof calc.saveHistory === 'function') calc.saveHistory();
  });
}
