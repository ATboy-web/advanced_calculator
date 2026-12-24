@echo off
chcp 65001 >nul
echo.
echo   高级计算器 uTools 插件
echo   =====================
echo.
echo   安装步骤：
echo   1. 安装 uTools        https://u.tools
echo   2. 打开 uTools
echo   3. 进入 应用市场 - 开发者工具
echo   4. 点击「加载插件」，选择当前文件夹
echo.
echo   使用：
echo   呼出 uTools (默认 Alt+Space)
echo   输入 计算器 / 方程 / 矩阵 / 几何 / 统计 / 数论 / 转换 / 教程
echo.
echo   自检：
if exist "%~dp0test.js" (
  where node >nul 2>nul
  if errorlevel 1 (
    echo   [跳过] 未检测到 Node.js，无法运行回归测试
  ) else (
    echo   运行回归测试...
    node "%~dp0test.js"
  )
) else (
  echo   [跳过] 未找到 test.js
)
echo.
pause
