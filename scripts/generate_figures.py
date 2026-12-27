"""Generate crisp archival white-paper scientific SVG figures for Zephyr-zzf27/mathematical-physics-map."""
import base64
import io
import math
import os
import numpy as np
from scipy import special
from PIL import Image

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "assets", "figures")
os.makedirs(OUT_DIR, exist_ok=True)


def svg_wrap(w, h, title, body):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{title}">
  <rect width="{w}" height="{h}" rx="8" fill="#FFFFFF" stroke="#E2DFD7" stroke-width="1.2"/>
  {body}
</svg>
'''


def polyline_pts(xs, ys, x0, y0, pw, ph, xmin, xmax, ymin, ymax):
    pts = []
    for x, y in zip(xs, ys):
        if not (math.isfinite(x) and math.isfinite(y)):
            continue
        sx = x0 + (x - xmin) / (xmax - xmin) * pw
        sy = y0 + ph - (y - ymin) / (ymax - ymin) * ph
        sy = max(y0, min(y0 + ph, sy))
        pts.append(f"{sx:.2f},{sy:.2f}")
    return " ".join(pts)


def gen_01_domain_coloring():
    W, H = 880, 440
    nx, ny = 420, 310
    re = np.linspace(-3.0, 3.2, nx)
    im = np.linspace(2.4, -2.4, ny)
    X, Y = np.meshgrid(re, im)
    Z = X + 1j * Y
    F = ((Z**2 - 1.0) * (Z - (2.0 + 1.0j)) ** 2) / (Z**2 + (2.0 + 2.0j) + 1e-12)

    arg = np.angle(F)
    mag = np.abs(F)
    hue = (arg + np.pi) / (2.0 * np.pi)
    logm = np.log2(mag + 1e-12)
    frac = logm - np.floor(logm)
    val = 0.78 + 0.20 * (1.0 - np.abs(2.0 * frac - 1.0) ** 3)
    phase_lines = np.abs(np.sin(6.0 * arg)) ** 0.14
    val = np.clip(val * (0.85 + 0.15 * phase_lines), 0.18, 1.0)
    sat = np.clip(0.68 - 0.14 * np.exp(-mag * 1.4), 0.28, 0.72)

    h6 = hue * 6.0
    hi = np.floor(h6).astype(int) % 6
    f = h6 - np.floor(h6)
    p = val * (1.0 - sat)
    q = val * (1.0 - f * sat)
    t = val * (1.0 - (1.0 - f) * sat)
    r = np.choose(hi, [val, q, p, p, t, val])
    g = np.choose(hi, [t, val, val, q, p, p])
    b = np.choose(hi, [p, p, t, val, val, q])
    rgb = np.stack([r, g, b], axis=-1)
    img = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8), mode="RGB")
    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=True)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")

    x0, y0, pw, ph = 56, 68, 520, 320
    def to_px(zr, zi):
        return x0 + (zr + 3.0) / 6.2 * pw, y0 + (2.4 - zi) / 4.8 * ph

    zeros = [(-1, 0, "z = -1"), (1, 0, "z = +1"), (2, 1, "z = 2+i (m=2)")]
    p_root = np.sqrt(-2.0 - 2.0j)
    poles = [(p_root.real, p_root.imag), (-p_root.real, -p_root.imag)]

    markers = []
    for zr, zi, lbl in zeros:
        px, py = to_px(zr, zi)
        markers.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="4.8" fill="#FFFFFF" stroke="#16181D" stroke-width="2"/>')
        markers.append(f'<text x="{px+8:.1f}" y="{py-6:.1f}" fill="#16181D" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5" font-weight="600">{lbl}</text>')
    for pr, pi in poles:
        px, py = to_px(pr, pi)
        markers.append(f'<path d="M{px-5:.1f},{py-5:.1f} L{px+5:.1f},{py+5:.1f} M{px+5:.1f},{py-5:.1f} L{px-5:.1f},{py+5:.1f}" stroke="#16181D" stroke-width="2.4"/>')

    body = f'''
  <text x="56" y="34" fill="#16181D" font-family="Georgia,serif" font-size="17" font-weight="700">Figure 1 · Complex Domain Coloring &amp; Argument Principle</text>
  <text x="56" y="54" fill="#52525B" font-family="JetBrains Mono,Consolas,monospace" font-size="11">f(z) = (z² - 1)(z - 2 - i)² / (z² + 2 + 2i)   |   Hue = arg f(z), Contours = log₂|f(z)|</text>
  <image href="data:image/png;base64,{b64}" x="{x0}" y="{y0}" width="{pw}" height="{ph}" preserveAspectRatio="none"/>
  <rect x="{x0}" y="{y0}" width="{pw}" height="{ph}" fill="none" stroke="#374151" stroke-width="1.2"/>
  {''.join(markers)}
  <text x="{x0 + pw/2:.1f}" y="{y0+ph+22}" text-anchor="middle" fill="#4B5563" font-family="JetBrains Mono,Consolas,monospace" font-size="11">Re(z) ∈ [-3.0, +3.2]</text>
  <text x="20" y="{y0 + ph/2:.1f}" text-anchor="middle" transform="rotate(-90 20 {y0 + ph/2:.1f})" fill="#4B5563" font-family="JetBrains Mono,Consolas,monospace" font-size="11">Im(z) ∈ [-2.4, +2.4]</text>

  <rect x="602" y="68" width="248" height="320" rx="6" fill="#FAF9F6" stroke="#E2DFD7" stroke-width="1"/>
  <text x="618" y="96" fill="#123B5D" font-family="JetBrains Mono,Consolas,monospace" font-size="11" font-weight="700">TOPOLOGICAL INVARIANT</text>
  <text x="618" y="122" fill="#16181D" font-family="Inter,sans-serif" font-size="12">○ Simple zeros: z = ±1 (+1 CCW)</text>
  <text x="618" y="144" fill="#16181D" font-family="Inter,sans-serif" font-size="12">○ Double zero: z = 2 + i (+2 CCW)</text>
  <text x="618" y="166" fill="#9A3412" font-family="Inter,sans-serif" font-size="12">× Simple poles: z² = -2 - 2i (-1 CW)</text>
  <line x1="618" y1="186" x2="832" y2="186" stroke="#E2DFD7"/>
  <text x="618" y="212" fill="#123B5D" font-family="JetBrains Mono,Consolas,monospace" font-size="11.5">(1/2π) Δ_C arg f(z) = N - P</text>
  <text x="618" y="236" fill="#4B5563" font-family="Inter,sans-serif" font-size="11.5">N = 4 zeros, P = 2 poles</text>
  <text x="618" y="258" fill="#16181D" font-family="JetBrains Mono,Consolas,monospace" font-size="12.5" font-weight="700">Winding number = +2</text>
  <text x="618" y="346" fill="#71717A" font-family="JetBrains Mono,Consolas,monospace" font-size="10">Ref: Ahlfors, Ch. 4; Complex Ch. 5</text>
  <text x="618" y="366" fill="#71717A" font-family="JetBrains Mono,Consolas,monospace" font-size="10">Zephyr-zzf27 / mathematical-physics-map</text>
'''
    with open(os.path.join(OUT_DIR, "01-complex-domain-coloring.svg"), "w", encoding="utf-8") as f:
        f.write(svg_wrap(W, H, "Complex Domain Coloring Portrait", body))


def gen_02_bromwich_contour():
    W, H = 880, 400
    cx, cy = 445, 218
    r = 138
    body = f'''
  <text x="44" y="34" fill="#16181D" font-family="Georgia,serif" font-size="17" font-weight="700">Figure 2 · Bromwich Inversion Contour &amp; Reactor Inhour Poles</text>
  <text x="44" y="54" fill="#52525B" font-family="JetBrains Mono,Consolas,monospace" font-size="11">f(t) = (1/2πi) ∫_(σ-i∞)^(σ+i∞) F(s)e^(st) ds = Σ Res[F(s)e^(st), s_k]   (t &gt; 0)</text>

  <rect x="96" y="74" width="{cx-96}" height="288" fill="#123B5D" fill-opacity="0.04"/>
  <rect x="{cx}" y="74" width="235" height="288" fill="#9A3412" fill-opacity="0.04"/>
  <line x1="96" y1="{cy}" x2="680" y2="{cy}" stroke="#374151" stroke-width="1.2"/>
  <line x1="{cx}" y1="74" x2="{cx}" y2="362" stroke="#374151" stroke-width="1.2"/>
  <text x="688" y="{cy+4}" fill="#374151" font-family="JetBrains Mono,Consolas,monospace" font-size="11">Re(s)</text>
  <text x="{cx+8}" y="86" fill="#374151" font-family="JetBrains Mono,Consolas,monospace" font-size="11">Im(s)</text>
  <text x="110" y="94" fill="#123B5D" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5">Stable LHP: Re(s) &lt; 0</text>
  <text x="530" y="94" fill="#9A3412" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5">Unstable RHP: Re(s) &gt; 0</text>

  <line x1="{cx+48}" y1="{cy-r}" x2="{cx+48}" y2="{cy+r}" stroke="#123B5D" stroke-width="2.4"/>
  <path d="M {cx+48},{cy-r} A {r},{r} 0 1,0 {cx+48},{cy+r}" fill="#123B5D" fill-opacity="0.06" stroke="#123B5D" stroke-width="1.8" stroke-dasharray="6 4"/>
  <polygon points="{cx+48},{cy-45} {cx+43},{cy-34} {cx+53},{cy-34}" fill="#123B5D"/>
  <text x="{cx+58}" y="{cy-72}" fill="#123B5D" font-family="JetBrains Mono,Consolas,monospace" font-size="11" font-weight="600">Re(s) = σ</text>
  <text x="{cx-r-24}" y="{cy-95}" fill="#4B5563" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5">Jordan Arc C_R (R→∞)</text>

  <g stroke="#9A3412" stroke-width="2.2">
    <path d="M{cx+18-4},{cy-4} L{cx+18+4},{cy+4} M{cx+18+4},{cy-4} L{cx+18-4},{cy+4}"/>
    <path d="M{cx-22-4},{cy-4} L{cx-22+4},{cy+4} M{cx-22+4},{cy-4} L{cx-22-4},{cy+4}"/>
    <path d="M{cx-54-4},{cy-4} L{cx-54+4},{cy+4} M{cx-54+4},{cy-4} L{cx-54-4},{cy+4}"/>
    <path d="M{cx-90-4},{cy-4} L{cx-90+4},{cy+4} M{cx-90+4},{cy-4} L{cx-90-4},{cy+4}"/>
    <path d="M{cx-132-4},{cy-4} L{cx-132+4},{cy+4} M{cx-132+4},{cy-4} L{cx-132-4},{cy+4}"/>
    <path d="M{cx-182-4},{cy-4} L{cx-182+4},{cy+4} M{cx-182+4},{cy-4} L{cx-182-4},{cy+4}"/>
  </g>
  <text x="{cx+10}" y="{cy+22}" fill="#9A3412" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5" font-weight="700">s₀ &gt; 0</text>
  <text x="{cx-155}" y="{cy+22}" fill="#9A3412" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5">s₁..s₆ &lt; 0 (6 delayed neutron poles)</text>

  <rect x="716" y="74" width="140" height="288" rx="6" fill="#FAF9F6" stroke="#E2DFD7"/>
  <text x="728" y="102" fill="#123B5D" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5" font-weight="700">INHOUR ROOTS</text>
  <text x="728" y="128" fill="#16181D" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5">n(t)=Σ A_k e^(s_k t)</text>
  <text x="728" y="156" fill="#4B5563" font-family="Inter,sans-serif" font-size="11">s₀ sets asymptotic</text>
  <text x="728" y="172" fill="#4B5563" font-family="Inter,sans-serif" font-size="11">period T = 1/s₀.</text>
  <text x="728" y="202" fill="#4B5563" font-family="Inter,sans-serif" font-size="11">s₁..s₆ govern the</text>
  <text x="728" y="218" fill="#4B5563" font-family="Inter,sans-serif" font-size="11">prompt jump.</text>
  <text x="728" y="340" fill="#71717A" font-family="JetBrains Mono,Consolas,monospace" font-size="9.5">Keepin (1965)</text>
'''
    with open(os.path.join(OUT_DIR, "02-cauchy-contour-and-residues.svg"), "w", encoding="utf-8") as f:
        f.write(svg_wrap(W, H, "Bromwich Contour and Inhour Poles", body))


def gen_03_bessel_core():
    W, H = 880, 400
    x = np.linspace(0, 10, 300)
    j0, j1, j2 = special.j0(x), special.j1(x), special.jv(2, x)

    lx0, ly0, lpw, lph = 54, 74, 375, 272
    p_j0 = polyline_pts(x, j0, lx0, ly0, lpw, lph, 0, 10, -0.5, 1.05)
    p_j1 = polyline_pts(x, j1, lx0, ly0, lpw, lph, 0, 10, -0.5, 1.05)
    p_j2 = polyline_pts(x, j2, lx0, ly0, lpw, lph, 0, 10, -0.5, 1.05)
    y_zero = ly0 + lph - (0.5 / 1.55) * lph
    x_root1 = lx0 + 2.4048255577 / 10.0 * lpw

    r_core = np.linspace(0, 1.0, 160)
    phi_bare = special.j0(2.4048255577 * r_core)
    r_ref_in = np.linspace(0, 0.85, 140)
    phi_ref_in = special.j0(1.82 * r_ref_in)
    r_ref_out = np.linspace(0.85, 1.25, 100)
    k0_scale = special.j0(1.82 * 0.85) / special.k0(3.5 * 0.85)
    phi_ref_out = k0_scale * special.k0(3.5 * r_ref_out)

    rx0, ry0, rpw, rph = 472, 74, 375, 272
    p_bare = polyline_pts(r_core, phi_bare, rx0, ry0, rpw, rph, 0, 1.25, 0, 1.05)
    p_rin = polyline_pts(r_ref_in, phi_ref_in, rx0, ry0, rpw, rph, 0, 1.25, 0, 1.05)
    p_rout = polyline_pts(r_ref_out, phi_ref_out, rx0, ry0, rpw, rph, 0, 1.25, 0, 1.05)
    x_core_edge = rx0 + 0.85 / 1.25 * rpw

    body = f'''
  <text x="54" y="34" fill="#16181D" font-family="Georgia,serif" font-size="17" font-weight="700">Figure 3 · Bessel Eigenfunctions &amp; Cylindrical Reactor Radial Flux</text>
  <text x="54" y="54" fill="#52525B" font-family="JetBrains Mono,Consolas,monospace" font-size="11">J₀(x₀₁) = 0 at x₀₁ = 2.404826   |   Bare Cylinder Radial Peaking F_r = x₀₁ / (2 J₁(x₀₁)) = 2.3161</text>

  <rect x="{lx0}" y="{ly0}" width="{lpw}" height="{lph}" fill="#FAF9F6" stroke="#CBD5E1"/>
  <line x1="{lx0}" y1="{y_zero:.1f}" x2="{lx0+lpw}" y2="{y_zero:.1f}" stroke="#94A3B8" stroke-dasharray="4 4"/>
  <line x1="{x_root1:.1f}" y1="{ly0}" x2="{x_root1:.1f}" y2="{ly0+lph}" stroke="#123B5D" stroke-opacity="0.35" stroke-dasharray="4 4"/>
  <polyline points="{p_j0}" fill="none" stroke="#123B5D" stroke-width="2.2"/>
  <polyline points="{p_j1}" fill="none" stroke="#9A3412" stroke-width="1.9"/>
  <polyline points="{p_j2}" fill="none" stroke="#1F6E5C" stroke-width="1.7"/>
  <circle cx="{x_root1:.1f}" cy="{y_zero:.1f}" r="4" fill="#123B5D"/>
  <text x="{x_root1+7:.1f}" y="{y_zero-9:.1f}" fill="#123B5D" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5" font-weight="600">x₀₁ = 2.4048</text>
  <text x="{lx0+10}" y="{ly0+20}" fill="#16181D" font-family="Inter,sans-serif" font-size="11.5" font-weight="600">Bessel Modes J₀, J₁, J₂</text>
  <text x="{lx0+lpw-78}" y="{ly0+22}" fill="#123B5D" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5">— J₀(x)</text>
  <text x="{lx0+lpw-78}" y="{ly0+38}" fill="#9A3412" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5">— J₁(x)</text>
  <text x="{lx0+lpw-78}" y="{ly0+54}" fill="#1F6E5C" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5">— J₂(x)</text>
  <text x="{lx0+lpw/2:.1f}" y="{ly0+lph+22}" text-anchor="middle" fill="#4B5563" font-family="JetBrains Mono,Consolas,monospace" font-size="11">x ∈ [0, 10]</text>

  <rect x="{rx0}" y="{ry0}" width="{rpw}" height="{rph}" fill="#FAF9F6" stroke="#CBD5E1"/>
  <rect x="{x_core_edge:.1f}" y="{ry0}" width="{rx0+rpw-x_core_edge:.1f}" height="{rph}" fill="#123B5D" fill-opacity="0.06"/>
  <line x1="{x_core_edge:.1f}" y1="{ry0}" x2="{x_core_edge:.1f}" y2="{ry0+rph}" stroke="#123B5D" stroke-dasharray="5 4"/>
  <polyline points="{p_bare}" fill="none" stroke="#64748B" stroke-width="1.8" stroke-dasharray="5 4"/>
  <polyline points="{p_rin}" fill="none" stroke="#9A3412" stroke-width="2.4"/>
  <polyline points="{p_rout}" fill="none" stroke="#123B5D" stroke-width="2.4"/>
  <text x="{rx0+10}" y="{ry0+20}" fill="#16181D" font-family="Inter,sans-serif" font-size="11.5" font-weight="600">Cylindrical Core + H₂O Reflector</text>
  <text x="{x_core_edge+7:.1f}" y="{ry0+42}" fill="#123B5D" font-family="JetBrains Mono,Consolas,monospace" font-size="10">H₂O Reflector</text>
  <text x="{x_core_edge+7:.1f}" y="{ry0+56}" fill="#123B5D" font-family="JetBrains Mono,Consolas,monospace" font-size="10">~ K₀(r/L_r)</text>
  <text x="{rx0+12}" y="{ry0+rph-30}" fill="#9A3412" font-family="JetBrains Mono,Consolas,monospace" font-size="10">— Reflected Core J₀(αr)</text>
  <text x="{rx0+12}" y="{ry0+rph-13}" fill="#64748B" font-family="JetBrains Mono,Consolas,monospace" font-size="10">-- Bare Core J₀(2.4048 r/R̃)</text>
  <text x="{rx0+rpw/2:.1f}" y="{ry0+rph+22}" text-anchor="middle" fill="#4B5563" font-family="JetBrains Mono,Consolas,monospace" font-size="11">Normalized Radius r / R̃</text>
'''
    with open(os.path.join(OUT_DIR, "03-bessel-cylindrical-core.svg"), "w", encoding="utf-8") as f:
        f.write(svg_wrap(W, H, "Bessel Functions and Cylindrical Reactor Flux", body))


def gen_04_legendre_scattering():
    W, H = 880, 400
    mu = np.linspace(-1, 1, 260)
    lx0, ly0, lpw, lph = 54, 74, 390, 272
    colors = ["#71717A", "#123B5D", "#1F6E5C", "#9A3412", "#5B4B8A"]
    curves = []
    for n, col in enumerate(colors):
        yn = special.eval_legendre(n, mu)
        pts = polyline_pts(mu, yn, lx0, ly0, lpw, lph, -1, 1, -1.08, 1.08)
        curves.append(f'<polyline points="{pts}" fill="none" stroke="{col}" stroke-width="1.9"/>')
    y_mid = ly0 + lph / 2

    pcx, pcy, prad = 665, 210, 114
    theta = np.linspace(0, 2 * np.pi, 360)
    iso_pts = " ".join(f"{pcx + 0.50*prad*math.cos(t):.1f},{pcy - 0.50*prad*math.sin(t):.1f}" for t in theta)
    h_theta = np.linspace(-np.pi / 2, np.pi / 2, 200)
    h_pts = " ".join(f"{pcx + prad*math.cos(t)*math.cos(t):.1f},{pcy - prad*math.cos(t)*math.sin(t):.1f}" for t in h_theta)

    body = f'''
  <text x="54" y="34" fill="#16181D" font-family="Georgia,serif" font-size="17" font-weight="700">Figure 4 · Legendre Polynomials P_ℓ(μ) &amp; Lab-Frame Scattering Anisotropy</text>
  <text x="54" y="54" fill="#52525B" font-family="JetBrains Mono,Consolas,monospace" font-size="11">∫₋₁¹ P_m(μ)P_n(μ) dμ = 2/(2n+1) δ_mn   |   Elastic Mean Cosine μ̄₀ = 2/(3A)</text>

  <rect x="{lx0}" y="{ly0}" width="{lpw}" height="{lph}" fill="#FAF9F6" stroke="#CBD5E1"/>
  <line x1="{lx0}" y1="{y_mid:.1f}" x2="{lx0+lpw}" y2="{y_mid:.1f}" stroke="#CBD5E1" stroke-dasharray="4 4"/>
  <line x1="{lx0+lpw/2:.1f}" y1="{ly0}" x2="{lx0+lpw/2:.1f}" y2="{ly0+lph}" stroke="#CBD5E1" stroke-dasharray="4 4"/>
  {''.join(curves)}
  <text x="{lx0+10}" y="{ly0+20}" fill="#16181D" font-family="Inter,sans-serif" font-size="11.5" font-weight="600">Orthogonal Basis P₀ .. P₄(μ)</text>
  <text x="{lx0+10}" y="{ly0+lph-10}" fill="#52525B" font-family="JetBrains Mono,Consolas,monospace" font-size="10">P₀(gray) · P₁(navy) · P₂(pine) · P₃(terracotta) · P₄(violet)</text>
  <text x="{lx0+lpw/2:.1f}" y="{ly0+lph+22}" text-anchor="middle" fill="#4B5563" font-family="JetBrains Mono,Consolas,monospace" font-size="11">Scattering Cosine μ = cos θ ∈ [-1, +1]</text>

  <rect x="472" y="74" width="375" height="272" fill="#FAF9F6" stroke="#CBD5E1"/>
  <circle cx="{pcx}" cy="{pcy}" r="{prad}" fill="none" stroke="#E2DFD7"/>
  <circle cx="{pcx}" cy="{pcy}" r="{prad*0.5:.1f}" fill="none" stroke="#E2DFD7" stroke-dasharray="3 3"/>
  <line x1="{pcx-prad-12}" y1="{pcy}" x2="{pcx+prad+16}" y2="{pcy}" stroke="#94A3B8"/>
  <line x1="{pcx}" y1="{pcy-prad-8}" x2="{pcx}" y2="{pcy+prad+8}" stroke="#94A3B8"/>
  <polygon points="{iso_pts}" fill="#64748B" fill-opacity="0.10" stroke="#64748B" stroke-width="1.6" stroke-dasharray="4 3"/>
  <polygon points="{h_pts}" fill="#123B5D" fill-opacity="0.14" stroke="#123B5D" stroke-width="2.2"/>
  <line x1="{pcx-prad-18}" y1="{pcy}" x2="{pcx-12}" y2="{pcy}" stroke="#9A3412" stroke-width="2.2"/>
  <polygon points="{pcx-6},{pcy} {pcx-15},{pcy-4.5} {pcx-15},{pcy+4.5}" fill="#9A3412"/>
  <text x="484" y="94" fill="#16181D" font-family="Inter,sans-serif" font-size="11.5" font-weight="600">Lab-Frame Elastic Scattering Lobes</text>
  <text x="484" y="318" fill="#123B5D" font-family="JetBrains Mono,Consolas,monospace" font-size="10">— ¹H (H₂O): μ̄₀ = 2/3 (forward-peaked)</text>
  <text x="484" y="334" fill="#64748B" font-family="JetBrains Mono,Consolas,monospace" font-size="10">-- ²³⁸U: μ̄₀ = 0.0028 (near isotropic)</text>
'''
    with open(os.path.join(OUT_DIR, "04-legendre-scattering-lobes.svg"), "w", encoding="utf-8") as f:
        f.write(svg_wrap(W, H, "Legendre Polynomials and Anisotropic Scattering", body))


def gen_05_reactor_transfer():
    W, H = 880, 400
    beta_i = np.array([0.000215, 0.001424, 0.001274, 0.002568, 0.000748, 0.000273])
    lam_i = np.array([0.0124, 0.0305, 0.111, 0.301, 1.14, 3.01])
    Lambda = 5e-5
    w = np.logspace(-3, 3, 400)
    s = 1j * w
    G = 1.0 / (s * (Lambda + np.sum(beta_i[:, None] / (s[None, :] + lam_i[:, None]), axis=0)))
    mag_db = 20.0 * np.log10(np.abs(G))
    phase_deg = np.degrees(np.angle(G))

    logw = np.log10(w)
    x0, pw = 66, 770
    ty0, tph = 74, 138
    by0, bph = 228, 120
    p_mag = polyline_pts(logw, mag_db, x0, ty0, pw, tph, -3, 3, 20, 95)
    p_ph = polyline_pts(logw, phase_deg, x0, by0, pw, bph, -3, 3, -95, 5)
    x_brk = x0 + (math.log10(0.0065 / Lambda) + 3) / 6.0 * pw
    y_plat = ty0 + tph - (20.0 * math.log10(1.0 / 0.0065) - 20.0) / 75.0 * tph

    ticks = "".join(
        f'<line x1="{x0 + (k+3)/6*pw:.1f}" y1="{ty0}" x2="{x0 + (k+3)/6*pw:.1f}" y2="{by0+bph}" stroke="#E5E2DA"/>'
        f'<text x="{x0 + (k+3)/6*pw:.1f}" y="{by0+bph+18}" text-anchor="middle" fill="#4B5563" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5">10^{k}</text>'
        for k in range(-3, 4)
    )

    body = f'''
  <text x="54" y="34" fill="#16181D" font-family="Georgia,serif" font-size="17" font-weight="700">Figure 5 · Zero-Power ²³⁵U Reactor Transfer Function G₀(iω)</text>
  <text x="54" y="54" fill="#52525B" font-family="JetBrains Mono,Consolas,monospace" font-size="11">Keepin (1965) 6-Group Parameters (β = 0.0065, Λ = 50 μs)   |   G₀(s) = [s(Λ + Σ β_i/(s+λ_i))]⁻¹</text>

  <rect x="{x0}" y="{ty0}" width="{pw}" height="{tph}" fill="#FAF9F6" stroke="#CBD5E1"/>
  <rect x="{x0}" y="{by0}" width="{pw}" height="{bph}" fill="#FAF9F6" stroke="#CBD5E1"/>
  {ticks}
  <line x1="{x0}" y1="{y_plat:.1f}" x2="{x0+pw}" y2="{y_plat:.1f}" stroke="#9A3412" stroke-opacity="0.5" stroke-dasharray="4 4"/>
  <line x1="{x_brk:.1f}" y1="{ty0}" x2="{x_brk:.1f}" y2="{by0+bph}" stroke="#B91C1C" stroke-opacity="0.55" stroke-dasharray="4 4"/>
  <polyline points="{p_mag}" fill="none" stroke="#123B5D" stroke-width="2.4"/>
  <polyline points="{p_ph}" fill="none" stroke="#9A3412" stroke-width="2.2"/>

  <text x="{x0+12}" y="{ty0+20}" fill="#123B5D" font-family="JetBrains Mono,Consolas,monospace" font-size="11" font-weight="700">|G₀(iω)| (dB)</text>
  <text x="{x0+pw-235}" y="{y_plat-7:.1f}" fill="#9A3412" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5">Delayed Plateau: 1/β ≈ +43.7 dB</text>
  <text x="{x_brk-160:.1f}" y="{ty0+36}" fill="#B91C1C" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5">Prompt Break ω = β/Λ = 130 rad/s →</text>
  <text x="{x0+12}" y="{by0+20}" fill="#9A3412" font-family="JetBrains Mono,Consolas,monospace" font-size="11" font-weight="700">∠G₀(iω) (deg)  [-90° → -10° → -90°]</text>
  <text x="{x0+pw/2:.1f}" y="{by0+bph+36}" text-anchor="middle" fill="#4B5563" font-family="JetBrains Mono,Consolas,monospace" font-size="11">Angular Frequency ω (rad/s)</text>
'''
    with open(os.path.join(OUT_DIR, "05-reactor-transfer-bode-nyquist.svg"), "w", encoding="utf-8") as f:
        f.write(svg_wrap(W, H, "Zero-Power Reactor Transfer Function Bode Plot", body))


def gen_06_dag_overview():
    W, H = 880, 390
    cols = [
        ("I · COMPLEX CORE", 40, "#123B5D", [
            "复数与复平面", "复导数与解析函数", "柯西-黎曼与调和函数", "柯西积分定理与公式", "泰勒与洛朗级数"
        ]),
        ("II · RESIDUES & MAPS", 252, "#1F6E5C", [
            "孤立奇点与零点", "留数与留数定理", "留数算实积分", "辐角原理与鲁歇定理", "共形映射与莫比乌斯"
        ]),
        ("III · TRANSFORMS", 464, "#5B4B8A", [
            "傅里叶级数与积分", "傅里叶变换与性质", "δ函数与卷积", "DFT 与酉矩阵 FFT", "拉普拉斯正逆变换"
        ]),
        ("IV · NUCLEAR PDES", 676, "#9A3412", [
            "亥姆霍兹临界曲率 B²", "贝塞尔柱形堆芯通量", "勒让德与球谐输运展开", "反应堆传递函数与倒时", "费米年龄与贝特曼链"
        ]),
    ]
    blocks = []
    for i in range(3):
        x1 = cols[i][1] + 168
        x2 = cols[i + 1][1] - 4
        for r in range(5):
            yy = 112 + r * 50
            blocks.append(f'<line x1="{x1}" y1="{yy}" x2="{x2}" y2="{yy}" stroke="#CBD5E1" stroke-width="1.2" stroke-dasharray="3 3"/>')
            blocks.append(f'<polygon points="{x2},{yy} {x2-6},{yy-3.5} {x2-6},{yy+3.5}" fill="#94A3B8"/>')

    for title, x, col, items in cols:
        blocks.append(f'<text x="{x}" y="84" fill="{col}" font-family="JetBrains Mono,Consolas,monospace" font-size="10.5" font-weight="700">{title}</text>')
        for idx, item in enumerate(items):
            y = 95 + idx * 50
            blocks.append(f'<rect x="{x}" y="{y}" width="166" height="34" rx="5" fill="#FAF9F6" stroke="{col}" stroke-opacity="0.55" stroke-width="1.1"/>')
            blocks.append(f'<text x="{x+83}" y="{y+21}" text-anchor="middle" fill="#16181D" font-family="Microsoft YaHei,Inter,sans-serif" font-size="11.5">{item}</text>')

    body = f'''
  <text x="40" y="34" fill="#16181D" font-family="Georgia,serif" font-size="17" font-weight="700">Figure 6 · Dependency Architecture: Complex Analysis to Nuclear PDEs (44 Nodes)</text>
  <text x="40" y="54" fill="#52525B" font-family="JetBrains Mono,Consolas,monospace" font-size="11">Tier 01 Foundation · 28 Complex Concepts + 6 Threads/Review + 10 Nuclear Physics Bridges (249 Directed Edges)</text>
  {''.join(blocks)}
  <text x="40" y="368" fill="#71717A" font-family="JetBrains Mono,Consolas,monospace" font-size="10">Ref: 梁昆淼《数学物理方法》(4th Ed.) · Ahlfors · Arfken &amp; Weber · Zephyr-zzf27/mathematical-physics-map</text>
'''
    with open(os.path.join(OUT_DIR, "06-knowledge-dag-overview.svg"), "w", encoding="utf-8") as f:
        f.write(svg_wrap(W, H, "Knowledge DAG Architecture Overview", body))


if __name__ == "__main__":
    gen_01_domain_coloring()
    gen_02_bromwich_contour()
    gen_03_bessel_core()
    gen_04_legendre_scattering()
    gen_05_reactor_transfer()
    gen_06_dag_overview()
    print("MATHPHYS_ARCHIVAL_FIGURES_OK")
