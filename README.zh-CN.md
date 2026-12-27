<p align="center">
  <img src="assets/figures/06-knowledge-dag-overview.svg" alt="复变函数与核工程数理方法依赖图谱" width="100%" />
</p>

# `mathematical-physics-map` — 复变函数与核工程数理方法

[在线图谱 ↗](https://zephyr-zzf27.github.io/mathematical-physics-map/) · [English](README.md) · [个人主页 ↗](https://zephyr-zzf27.github.io/)

## 主要参考书目

- 梁昆淼，《数学物理方法》（第四版），高等教育出版社
- L. V. Ahlfors, *Complex Analysis* (3rd Ed.)
- G. B. Arfken, H. J. Weber & F. E. Harris, *Mathematical Methods for Physicists* (7th Ed.)

## 内容结构

- **`complex-analysis-map/`**：完整保留原有的 28 个复变概念节点、5 篇跨章主线笔记与错题复习入口，以双向链接构建逻辑 DAG。
- **`math-physics-methods/`**：10 篇核工程数理方程桥接笔记（亥姆霍兹临界曲率、斯特姆-刘维尔本征模、柱形堆芯贝塞尔通量 $J_0/K_0$、勒让德多项式与球谐输运展开、扩散格林函数、零功率反应堆传递函数 $G_0(s)$、费米年龄高斯慢化核、矩阵指数贝特曼衰变链、莫比乌斯共形导热边值）。
- **`tests/test_math.py` & `scripts/generate_figures.py`**：11 项 SciPy 数值定理验证测试与 6 幅白底学术矢量图。
- **`docs/`**：离线 KaTeX 依赖图谱（44 节点、249 条依赖边）、复变域着色与可拖拽拉普拉斯 $s$-平面。

## 本地验证与构建

```bash
python scripts/generate_figures.py
python -m unittest discover -s tests -v
node build.mjs
```
