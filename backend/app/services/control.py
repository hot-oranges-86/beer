"""PI controller service."""


def calculate_pi_output(
    target_temperature: float,
    temperature: float,
    integral_error: float,
    dt: float,
    parameters: dict[str, float],
) -> dict[str, float]:
    """Oblicza uchyb i sygnał regulatora PI oraz zwraca zaktualizowaną całkę."""
    pass
