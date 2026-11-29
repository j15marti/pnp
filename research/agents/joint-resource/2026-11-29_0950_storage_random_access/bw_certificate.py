#!/usr/bin/env python3
"""Check an exact Buss-Williams SAT time-space certificate.

This program checks the arithmetic and numerical hypotheses of a specialization
of Lemmas 7.12, 7.13, and 7.23 in Buss and Williams (2015). It does not formally
verify those lemmas, their complexity-theoretic soundness, or a RAM simulation.

Source:
https://mathweb.ucsd.edu/~sbuss/ResearchWeb/npProofLimits/paper-journal.pdf
Printed pp. 38, 40-41, 44; PDF pages 38, 40-41, 44 (one-based).

Python 3.9+; standard library only. No files are read or written. Run:
    python bw_certificate.py
"""

from dataclasses import dataclass
from fractions import Fraction
import json


F = Fraction
C = F(31, 25)
EPSILON = F(31, 50)


@dataclass(frozen=True)
class Triple:
    name: str
    mu: Fraction
    nu: Fraction
    ell: int


def require(condition: bool, message: str) -> None:
    """Checks remain active even if Python is run with -O."""
    if not condition:
        raise ValueError(message)


def rho(triple: Triple) -> Fraction:
    """Definition 7.11, also equation (7.29)."""
    return C * (C + triple.ell * EPSILON) * triple.nu / (C + EPSILON)


def check_parameter_domain() -> None:
    require(C > 1, "Definition 7.1 requires c > 1")
    require(0 <= EPSILON < 1, "Definition 7.1 requires 0 <= epsilon < 1")
    require(C + EPSILON < 2, "Definition 7.1 requires c + epsilon < 2")


def check_triple_domain(triple: Triple) -> None:
    require(triple.mu >= 1, f"{triple.name}: mu must be >= 1")
    require(0 < triple.nu < 1, f"{triple.name}: nu must be in (0,1)")
    require(isinstance(triple.ell, int) and triple.ell >= 1,
            f"{triple.name}: ell must be a positive integer")


def compose(name: str, first: Triple, second: Triple) -> tuple[Triple, dict]:
    """Apply Lemma 7.23, equations (7.24)-(7.26), exactly.

    Achievability is inherited from the supplied lemma and the derivation DAG;
    the numeric domain, formulas, and max branch are checked here.
    """
    check_triple_domain(first)
    check_triple_domain(second)

    r1 = rho(first)
    unmaximized_mu = r1 * second.mu
    mu = max(unmaximized_mu, first.mu)

    # Literal formula (7.25).
    nu = (
        C * (C + EPSILON) * (C + first.ell * EPSILON)
        * first.mu * first.nu * second.nu
        / (
            (C + EPSILON) ** 2 * first.mu
            + C * (C + first.ell * EPSILON) * first.nu * second.nu
        )
    )

    # Independently arranged equivalent formula, equation (7.31).
    nu_reciprocal = 1 / (
        1 / ((C + EPSILON) * first.mu) + 1 / (r1 * second.nu)
    )
    require(nu == nu_reciprocal, f"{name}: the two nu formulas disagree")

    result = Triple(name, mu, nu, second.ell + 1)
    check_triple_domain(result)

    # Both applications in this particular certificate also meet the stronger
    # hypothesis of Lemma 7.14, so the max in Lemma 7.23 is inactive.
    require(unmaximized_mu >= first.mu,
            f"{name}: expected the Lemma 7.14 branch of Lemma 7.23")

    return result, {
        "rule": "Lemma 7.23 (also Lemma 7.14: max branch inactive)",
        "parents": [first.name, second.name],
        "unmaximized_mu": str(unmaximized_mu),
        "first_mu": str(first.mu),
        "unmaximized_mu_ge_first_mu": True,
        "literal_and_reciprocal_nu_agree": True,
    }


def serialize(triple: Triple, derivation: dict) -> dict:
    return {
        "name": triple.name,
        "mu": str(triple.mu),
        "nu": str(triple.nu),
        "ell": triple.ell,
        "rho": str(rho(triple)),
        "c_mu_epsilon": str(C * triple.mu * EPSILON),
        "useful": rho(triple) < C,
        "derivation": derivation,
    }


def main() -> None:
    check_parameter_domain()

    # Lemma 7.13 supplies achievability of this base triple.
    a = Triple("A", F(1), C + EPSILON - 1, 1)
    check_triple_domain(a)
    b, b_derivation = compose("B", a, a)
    d, d_derivation = compose("C", b, b)

    # Exact expected values make the certificate easy to compare independently.
    require((a.mu, a.nu, a.ell) == (F(1), F(43, 50), 1), "Unexpected A")
    require((b.mu, b.nu, b.ell) ==
            (F(1333, 1250), F(171957, 279950), 2), "Unexpected B")
    require((d.mu, d.nu, d.ell) ==
            (F(2368593037, 2187109375),
             F(305548501773, 643869828125), 3), "Unexpected C")

    r = rho(d)
    ce = C * d.mu * EPSILON
    require(r == F(3157334518321, 3219349140625), "Unexpected final rho")
    require(ce == F(2276217908557, 2733886718750),
            "Unexpected final c*mu*epsilon")

    # These are BOTH numerical conditions in Lemma 7.12.
    require(r < 1, "Lemma 7.12 requires rho < 1")
    require(ce < 1, "Lemma 7.12 requires c*mu*epsilon < 1")

    # Replay the exponent arithmetic in the proof of Lemma 7.12.
    quantified_exponent = max(EPSILON, r / (C * d.mu))
    require(EPSILON <= quantified_exponent <= C,
            "The retained-quantifier exponent must satisfy e <= b <= d")
    require(quantified_exponent < 1 / C, "Lemma 7.12 needs b < 1/c")

    # Here the equality in Definition 7.1 holds, so the triple step applies
    # directly after increasing the retained-quantifier exponent to b.
    require((C + EPSILON) * d.mu * quantified_exponent ==
            d.nu * (C + d.ell * EPSILON),
            "Definition 7.1 balance equality failed")

    # One final slowdown removes the remaining quantified block.
    final_time = C ** 2 * d.mu * quantified_exponent
    final_space = EPSILON * C * d.mu * quantified_exponent
    require(final_time < C, "Final time exponent is not strictly smaller")
    require(final_space < EPSILON, "Final space exponent is not strictly smaller")

    payload = {
        "status": "PASS",
        "c": str(C),
        "epsilon": str(EPSILON),
        "triples": [
            serialize(a, {"rule": "Lemma 7.13", "parents": []}),
            serialize(b, b_derivation),
            serialize(d, d_derivation),
        ],
        "lemma_7_12": {
            "rho_lt_one": True,
            "c_mu_epsilon_lt_one": True,
            "one_minus_rho": str(1 - r),
            "one_minus_c_mu_epsilon": str(1 - ce),
            "quantified_exponent_b": str(quantified_exponent),
            "definition_7_1_balance": True,
            "final_time_exponent": str(final_time),
            "initial_time_exponent": str(C),
            "final_space_exponent": str(final_space),
            "initial_space_exponent": str(EPSILON),
            "strict_time_and_space_improvements": True,
        },
        "scope": (
            "Exact numerical specialization of published lemmas. The checker "
            "does not formally verify the source lemmas, their hierarchy "
            "argument, or the RAM-to-source-model simulation."
        ),
    }
    print(json.dumps(payload, indent=2))


if __name__ == "__main__":
    main()
