from math import ceil, isfinite, log

from ..core.config import MODEL_PARAMETERS
from ..models.state import DEFAULT_SIMULATION_VALUES
from .measurements import INITIAL_ETHANOL, calculate_measurements
from .recipes import get_recipe

FERMENTATION_PARAMETERS = MODEL_PARAMETERS["fermentation"]
VDK_STOP_THRESHOLD = MODEL_PARAMETERS["termination"]["vdk_stop_threshold_ppm"]


def calculate_mu_max(temperature: float) -> float:
    if temperature <= 0:
        raise ValueError("temperature must be greater than zero for ln(T).")
    return (
        FERMENTATION_PARAMETERS["a_per_hour"] * log(temperature)
        + FERMENTATION_PARAMETERS["b_per_hour"]
    )


def calculate_growth_rate(temperature: float, sugar: float, co2: float, initial_sugar: float) -> float:
    saturation_constant = FERMENTATION_PARAMETERS["K_S_g_per_l"]
    if saturation_constant + sugar == 0:
        raise ValueError("Monod denominator must not be zero.")
    if initial_sugar <= 0:
        raise ValueError("initial_sugar must be greater than zero.")

    return (
        calculate_mu_max(temperature)
        * (sugar / (saturation_constant + sugar))
        * (
            1.0
            - co2
            / (
                FERMENTATION_PARAMETERS["Cp_max_l_per_g"]
                * initial_sugar
            )
        )
    )


def calculate_vdk_reduction_rate(temperature: float) -> float:
    return (
        FERMENTATION_PARAMETERS["c_per_celsius_squared_hour"] * temperature**2
        + FERMENTATION_PARAMETERS["d_per_celsius_hour"] * temperature
        + FERMENTATION_PARAMETERS["e_per_hour"]
    )


def calculate_process_derivatives(state: dict[str, float], temperature: float, recipe: dict[str, str | float]) -> dict[str, float]:
    co2 = state["co2"]
    vdk = state["vdk"]
    growth_rate = calculate_growth_rate(
        temperature=temperature,
        sugar=state["sugar"],
        co2=co2,
        initial_sugar=float(recipe["initial_sugar"]),
    )
    co2_rate = growth_rate * co2
    vdk_rate = FERMENTATION_PARAMETERS["k_V_ppm_per_l"] * co2_rate - calculate_vdk_reduction_rate(
        temperature
    ) * vdk
    return {"co2": co2_rate, "vdk": vdk_rate}


def simulate_fermentation(request: dict[str, str | float]) -> list[dict[str, float]]:
    recipe = get_recipe(str(request["recipe_name"]))
    duration = float(request["duration_hours"])
    time_step = float(request["time_step_hours"])
    temperature = float(
        request.get(
            "target_temperature",
            request.get(
                "initial_temperature",
                DEFAULT_SIMULATION_VALUES["temperature"],
            ),
        )
    )
    co2 = float(request.get("initial_co2", DEFAULT_SIMULATION_VALUES["co2"]))
    vdk = float(request.get("initial_vdk", DEFAULT_SIMULATION_VALUES["vdk"]))
    initial_ethanol = float(request.get("initial_ethanol", INITIAL_ETHANOL))

    if not isfinite(duration) or duration < 0:
        raise ValueError(
            "duration_hours must be a finite, non-negative value.")
    if not isfinite(time_step) or time_step <= 0:
        raise ValueError(
            "time_step_hours must be a finite value greater than zero.")
    if not isfinite(temperature) or temperature <= 0:
        raise ValueError(
            "The simulation temperature must be finite and greater than zero.")
    if not all(isfinite(value) for value in (co2, vdk, initial_ethanol)):
        raise ValueError("Initial state values must be finite.")

    def build_point(time: float) -> dict[str, float]:
        measurements = calculate_measurements(
            co2=co2,
            initial_sugar=float(recipe["initial_sugar"]),
            initial_ethanol=initial_ethanol,
        )
        return {
            "time": time,
            "temperature": temperature,
            "co2": co2,
            "vdk": vdk,
            **measurements,
        }

    points = [build_point(DEFAULT_SIMULATION_VALUES["time"])]
    vdk_was_above_threshold = vdk > VDK_STOP_THRESHOLD
    for step_index in range(1, ceil(duration / time_step) + 1):
        current_time = min(step_index * time_step, duration)
        dt = current_time - points[-1]["time"]
        measurements = calculate_measurements(
            co2=co2,
            initial_sugar=float(recipe["initial_sugar"]),
            initial_ethanol=initial_ethanol,
        )
        derivatives = calculate_process_derivatives(
            state={
                "co2": co2,
                "vdk": vdk,
                "sugar": measurements["sugar"],
            },
            temperature=temperature,
            recipe=recipe,
        )
        co2 += derivatives["co2"] * dt
        vdk += derivatives["vdk"] * dt
        points.append(build_point(current_time))
        if vdk_was_above_threshold and vdk <= VDK_STOP_THRESHOLD:
            break
        vdk_was_above_threshold = vdk_was_above_threshold or vdk > VDK_STOP_THRESHOLD

    return points
