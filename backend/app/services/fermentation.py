from math import ceil, log

from ..core.config import MODEL_PARAMETERS
from ..models.state import DEFAULT_SIMULATION_VALUES
from .actuator import calculate_actuator_power
from .control import calculate_pi_output
from .measurements import INITIAL_ETHANOL, calculate_measurements
from .recipes import get_recipe

FERMENTATION_PARAMETERS = MODEL_PARAMETERS["fermentation"]
VDK_STOP_THRESHOLD = MODEL_PARAMETERS["termination"]["vdk_stop_threshold_ppm"]
THERMAL_PARAMETERS = MODEL_PARAMETERS["thermal_general"]
CONTROL_PARAMETERS = MODEL_PARAMETERS["control"]


def calculate_mu_max(temperature: float) -> float:
    if temperature <= 0:
        raise ValueError("temperature must be greater than zero for ln(T).")
    return (
        FERMENTATION_PARAMETERS["a_per_hour"] * log(temperature)
        + FERMENTATION_PARAMETERS["b_per_hour"]
    )


def calculate_growth_rate(
    temperature: float, sugar: float, co2: float, initial_sugar: float
) -> float:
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


def calculate_process_derivatives(
    state: dict[str, float],
    temperature: float,
    recipe: dict[str, str | float],
) -> dict[str, float]:
    co2 = state["co2"]
    vdk = state["vdk"]
    growth_rate = calculate_growth_rate(
        temperature=temperature,
        sugar=state["sugar"],
        co2=co2,
        initial_sugar=float(recipe["initial_sugar"]),
    )
    co2_rate = growth_rate * co2
    vdk_rate = (
        FERMENTATION_PARAMETERS["k_V_ppm_per_l"] * co2_rate
        - calculate_vdk_reduction_rate(temperature) * vdk
    )
    return {"co2": co2_rate, "vdk": vdk_rate}


def simulate_fermentation(
    request: dict[str, str | float],
) -> dict[str, list[dict[str, float]]]:
    recipe_name = str(request["recipe_name"])
    recipe = get_recipe(recipe_name)
    initial_sugar = float(recipe["initial_sugar"])
    thermal = MODEL_PARAMETERS[f"thermal_{recipe_name}"]
    simulation = DEFAULT_SIMULATION_VALUES
    duration = float(request.get("duration_hours",
                     simulation["max_duration_hours"]))
    max_duration = simulation["max_duration_hours"]
    time_step = float(request.get("time_step_hours",
                      simulation["time_step_hours"]))
    initial_time = simulation["initial_time_hours"]
    initial_target_temperature = float(request["target_temperature"])
    temperature = float(request.get("initial_temperature",
                        simulation["initial_temperature_c"]))
    co2 = float(request.get("initial_co2", simulation["initial_co2_l"]))
    vdk = float(request.get("initial_vdk", simulation["initial_vdk_ppm"]))
    initial_ethanol = float(request.get("initial_ethanol", INITIAL_ETHANOL))

    if duration > max_duration:
        raise ValueError(f"duration_hours must not exceed {max_duration}.")

    parameters = {
        "kp": CONTROL_PARAMETERS["kp"],
        "tp": time_step,
        "ti": CONTROL_PARAMETERS["ti_hours"],
    }
    actuator_parameters = {
        "u_max": CONTROL_PARAMETERS["u_max"],
        "qg_max": THERMAL_PARAMETERS["maximum_cooling_power_w"],
        "qh_max": THERMAL_PARAMETERS["maximum_heating_power_w"],
    }
    integral_error = 0.0
    vdk_was_above_threshold = vdk > VDK_STOP_THRESHOLD
    chart_data: dict[str, list[dict[str, float]]] = {
        "control": [],
        "heat_balance": [],
        "fermentation": [],
    }
    for step_index in range(ceil(duration / time_step) + 1):
        elapsed_time = min(step_index * time_step, duration)
        current_time = initial_time + elapsed_time
        dt = min(time_step, duration - elapsed_time)
        target_temperature = initial_target_temperature
        if current_time >= simulation["diacetyl_rest_start_hours"]:
            target_temperature = simulation["diacetyl_rest_temperature_c"]
        measurements = calculate_measurements(
            co2=co2,
            initial_sugar=initial_sugar,
            initial_ethanol=initial_ethanol,
        )
        derivatives = calculate_process_derivatives(
            state={"co2": co2, "vdk": vdk, "sugar": measurements["sugar"]},
            temperature=temperature,
            recipe=recipe,
        )
        control = calculate_pi_output(
            target_temperature,
            temperature,
            integral_error,
            dt,
            parameters,
        )
        integral_error = control["integral_error"]

        actuator_power = calculate_actuator_power(
            control["output"], actuator_parameters)
        heating_power = max(actuator_power, 0.0)
        cooling_power = max(-actuator_power, 0.0)
        co2_rate = derivatives["co2"]
        fermentation_heat = (
            THERMAL_PARAMETERS["fermentation_heat_kj_per_l_co2"]
            * co2_rate
            / 3.6
        )
        ambient_heat_transfer = (
            thermal["k_ot_per_hour"]
            * thermal["thermal_capacity_kj_per_c"]
            * (temperature - THERMAL_PARAMETERS["ambient_temperature_c"])
            / 3.6
        )
        net_heat = fermentation_heat - ambient_heat_transfer + actuator_power
        temperature_rate = (
            thermal["k_ferm_c_per_l_co2"] * co2_rate
            - thermal["k_ot_per_hour"]
            * (temperature - THERMAL_PARAMETERS["ambient_temperature_c"])
            + thermal["k_chl_c_per_wh"] * actuator_power
        )

        chart_data["control"].append(
            {
                "time": current_time,
                "target_temperature": target_temperature,
                "temperature": temperature,
                "error": control["error"],
                "controller_output": control["output"],
                "heating_power": heating_power,
                "cooling_power": cooling_power,
            }
        )
        chart_data["heat_balance"].append(
            {
                "time": current_time,
                "fermentation_heat_w": fermentation_heat,
                "ambient_heat_transfer_w": ambient_heat_transfer,
                "heating_power_w": heating_power,
                "cooling_power_w": cooling_power,
                "net_heat_w": net_heat,
                "temperature_rate": temperature_rate,
            }
        )
        chart_data["fermentation"].append(
            {
                "time": current_time,
                "co2": co2,
                "vdk": vdk,
                "sugar": measurements["sugar"],
                "ethanol": measurements["ethanol"],
            }
        )

        if vdk > VDK_STOP_THRESHOLD:
            vdk_was_above_threshold = True
        rest_started = current_time > simulation["diacetyl_rest_start_hours"]
        if rest_started and vdk_was_above_threshold and vdk <= VDK_STOP_THRESHOLD:
            break
        if dt == 0:
            break

        co2 += co2_rate * dt
        vdk += derivatives["vdk"] * dt
        temperature += temperature_rate * dt

    return chart_data
