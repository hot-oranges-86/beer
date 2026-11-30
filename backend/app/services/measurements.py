from ..core.config import MODEL_PARAMETERS

MEASUREMENT_PARAMETERS = MODEL_PARAMETERS["measurements"]
INITIAL_ETHANOL = MEASUREMENT_PARAMETERS["E_0_g_per_l"]


def calculate_measurements(
    co2: float,
    initial_sugar: float,
    initial_ethanol: float = INITIAL_ETHANOL,
) -> dict[str, float]:
    return {
        "sugar": initial_sugar - MEASUREMENT_PARAMETERS["k_S_sugar_g_per_l_co2"] * co2,
        "ethanol": initial_ethanol + MEASUREMENT_PARAMETERS["k_E_g_per_l_co2"] * co2,
    }
