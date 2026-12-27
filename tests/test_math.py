"""Numerical verification suite for Zephyr-zzf27/mathematical-physics-map theorems and nuclear math bridges."""
import math
import unittest
import numpy as np
from scipy import integrate, linalg, optimize, special


class TestComplexAnalysisAndMathPhysics(unittest.TestCase):
    def test_cauchy_integral_formula_and_derivatives(self):
        # Verify f^(n)(z0) = n!/(2*pi*i) * oint f(z)/(z-z0)^(n+1) dz for f(z) = exp(z) at z0 = 0.5 + 0.3j
        z0 = 0.5 + 0.3j
        r = 0.8
        theta = np.linspace(0, 2 * np.pi, 2048, endpoint=False)
        dtheta = 2 * np.pi / len(theta)
        z = z0 + r * np.exp(1j * theta)
        dz = 1j * r * np.exp(1j * theta) * dtheta
        for n in range(4):
            num = math.factorial(n) / (2j * np.pi) * np.sum(np.exp(z) / ((z - z0) ** (n + 1)) * dz)
            self.assertAlmostEqual(num.real, np.exp(z0).real, places=10)
            self.assertAlmostEqual(num.imag, np.exp(z0).imag, places=10)

    def test_residue_theorem_real_integral(self):
        # int_{-inf}^{inf} dx / (1 + x^4) = pi / sqrt(2)
        val, err = integrate.quad(lambda x: 1.0 / (1.0 + x**4), -np.inf, np.inf)
        self.assertAlmostEqual(val, np.pi / math.sqrt(2.0), places=10)

    def test_dft_unitary_matrix_parseval(self):
        N = 16
        k = np.arange(N)[:, None]
        n = np.arange(N)[None, :]
        F = np.exp(-2j * np.pi * k * n / N) / math.sqrt(N)
        self.assertTrue(np.allclose(F.conj().T @ F, np.eye(N), atol=1e-12))

    def test_bessel_j0_cylindrical_core_peaking_factor(self):
        x01 = special.jn_zeros(0, 1)[0]
        self.assertAlmostEqual(x01, 2.4048255577, places=9)
        j1_x01 = special.j1(x01)
        F_r = x01 / (2.0 * j1_x01)
        self.assertAlmostEqual(F_r, 2.3161294, places=6)
        # Verify by direct numerical cylindrical integration
        num_avg, _ = integrate.quad(lambda r: 2.0 * r * special.j0(x01 * r), 0.0, 1.0)
        self.assertAlmostEqual(1.0 / num_avg, F_r, places=8)

    def test_optimal_cylinder_aspect_ratio(self):
        # Minimize V = pi R^2 H subject to (x01/R)^2 + (pi/H)^2 = B^2 => H/D = pi / (sqrt(2) * x01)
        x01 = special.jn_zeros(0, 1)[0]
        h_over_d = math.pi / (math.sqrt(2.0) * x01)
        self.assertAlmostEqual(h_over_d, 0.9238, places=3)

    def test_legendre_orthogonality_and_p1_forward_scattering(self):
        for m in range(5):
            for n in range(5):
                val, _ = integrate.quad(
                    lambda mu: special.eval_legendre(m, mu) * special.eval_legendre(n, mu),
                    -1.0, 1.0
                )
                expected = 2.0 / (2 * n + 1) if m == n else 0.0
                self.assertAlmostEqual(val, expected, places=12)

    def test_diffusion_green_function_normalization_and_mean_square_distance(self):
        L = 2.85  # thermal diffusion length in H2O (cm)
        D = 0.16  # cm
        Sigma_a = D / (L**2)
        # int_0^inf 4*pi*r^2 * Sigma_a * exp(-r/L)/(4*pi*D*r) dr = 1
        norm, _ = integrate.quad(lambda r: (Sigma_a / D) * r * math.exp(-r / L), 0.0, np.inf)
        self.assertAlmostEqual(norm, 1.0, places=10)
        # <r^2> = 6 L^2
        r2, _ = integrate.quad(lambda r: (Sigma_a / D) * (r**3) * math.exp(-r / L), 0.0, np.inf)
        self.assertAlmostEqual(r2, 6.0 * L**2, places=8)

    def test_fermi_age_gaussian_kernel_mean_square_slowing_distance(self):
        tau = 27.0  # cm^2 for water
        norm, _ = integrate.quad(
            lambda r: 4.0 * math.pi * r**2 * math.exp(-r**2 / (4.0 * tau)) / ((4.0 * math.pi * tau) ** 1.5),
            0.0, np.inf
        )
        r2, _ = integrate.quad(
            lambda r: 4.0 * math.pi * r**4 * math.exp(-r**2 / (4.0 * tau)) / ((4.0 * math.pi * tau) ** 1.5),
            0.0, np.inf
        )
        self.assertAlmostEqual(norm, 1.0, places=10)
        self.assertAlmostEqual(r2, 6.0 * tau, places=8)

    def test_reactor_inhour_equation_seven_real_roots(self):
        beta_i = np.array([0.000215, 0.001424, 0.001274, 0.002568, 0.000748, 0.000273])
        lam_i = np.array([0.0124, 0.0305, 0.111, 0.301, 1.14, 3.01])
        Lambda = 5e-5
        rho = 0.0015  # +150 pcm (~$0.23 delayed supercritical)

        def inhour(s):
            return s * Lambda + np.sum(s * beta_i / (s + lam_i)) - rho

        # Positive asymptotic root s0 > 0
        s0 = optimize.brentq(inhour, 1e-6, 10.0)
        self.assertGreater(s0, 0.0)
        self.assertLess(s0, 0.2)  # delayed supercritical period is seconds, not milliseconds

        # 5 bracketed negative roots between -lam_{i+1} and -lam_i
        roots = [s0]
        for i in range(5):
            a = -lam_i[i + 1] + 1e-6
            b = -lam_i[i] - 1e-6
            roots.append(optimize.brentq(inhour, a, b))
        # 7th prompt negative root < -lam_6
        roots.append(optimize.brentq(inhour, -500.0, -lam_i[-1] - 1e-4))
        self.assertEqual(len(roots), 7)

    def test_bateman_matrix_exponential_matches_residue_solution(self):
        # 3-nuclide linear chain: lam1 -> lam2 -> lam3 (stable)
        l1, l2 = 0.15, 0.04
        A = np.array([[-l1, 0.0, 0.0], [l1, -l2, 0.0], [0.0, l2, 0.0]])
        t = 12.5
        N0 = np.array([1.0, 0.0, 0.0])
        N_expm = linalg.expm(A * t) @ N0
        n1 = math.exp(-l1 * t)
        n2 = (l1 / (l2 - l1)) * (math.exp(-l1 * t) - math.exp(-l2 * t))
        n3 = 1.0 - n1 - n2
        self.assertTrue(np.allclose(N_expm, [n1, n2, n3], atol=1e-12))

    def test_mobius_eccentric_gap_thermal_resistance_concentric_limit(self):
        R1, R2, k = 4.1e-3, 4.2e-3, 0.25
        R_conc = math.log(R2 / R1) / (2.0 * math.pi * k)
        R_ecc0 = math.acosh((R1**2 + R2**2 - 0.0**2) / (2.0 * R1 * R2)) / (2.0 * math.pi * k)
        self.assertAlmostEqual(R_ecc0, R_conc, places=10)
        # Eccentricity reduces overall resistance (steeper local heat flux in narrow gap)
        e = 0.05e-3
        R_ecc = math.acosh((R1**2 + R2**2 - e**2) / (2.0 * R1 * R2)) / (2.0 * math.pi * k)
        self.assertLess(R_ecc, R_conc)


if __name__ == "__main__":
    unittest.main()
