<p align="center">
  <img src="assets/figures/06-knowledge-dag-overview.svg" alt="Complex Analysis and Nuclear Mathematical Physics Dependency DAG" width="100%" />
</p>

# `mathematical-physics-map` — Complex Analysis & Mathematical Methods of Nuclear Physics

[Atlas ↗](https://zephyr-zzf27.github.io/mathematical-physics-map/) · [简体中文](README.zh-CN.md) · [Homepage ↗](https://zephyr-zzf27.github.io/)

## Primary Sources

- 梁昆淼，《数学物理方法》（第四版），高等教育出版社
- L. V. Ahlfors, *Complex Analysis* (3rd Ed.), McGraw-Hill
- G. B. Arfken, H. J. Weber & F. E. Harris, *Mathematical Methods for Physicists* (7th Ed.)

## Scope & Structure

| Module | Contents | Downstream Role |
| :--- | :--- | :--- |
| `complex-analysis-map/` | 28 concepts, 5 cross-chapter threads, review log (8-chapter engineering complex analysis & integral transforms) | Analyticity, residues, Fourier/Laplace inversion |
| `math-physics-methods/` | 10 nuclear PDE bridges: Helmholtz $B_g^2$, Sturm-Liouville, Bessel $J_0/K_0$, Legendre $P_\ell$, $Y_\ell^m$, Diffusion Green's function, Reactor $G_0(s)$, Fermi age, Bateman $e^{\mathbf{A}t}$, Möbius gap conduction | Mathematical foundation invoked across downstream neutronics, transport, thermal-hydraulics, and shielding solvers |
| `tests/test_math.py` | 11 numerical theorem verifications via NumPy/SciPy (Cauchy integral, residue integral, unitary DFT, $x_{01}=2.404826$, $F_r=2.3161$, 7-root Inhour, Bateman `expm`, Möbius concentric limit) | Quantitative verification |
| `docs/` | Offline KaTeX interactive DAG (44 nodes, 249 edges), complex domain coloring, draggable Laplace $s$-plane | Static GitHub Pages reader |

## Build & Verify

```bash
python scripts/generate_figures.py
python -m unittest discover -s tests -v
node build.mjs
```

MIT License · Copyright (c) 2026 Zefeng Zhang (`Zephyr-zzf27`)
