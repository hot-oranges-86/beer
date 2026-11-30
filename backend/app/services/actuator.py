def calculate_actuator_power(control_output: float, parameters: dict[str, float]) -> float:
    maximum_output = parameters["u_max"]
    bounded_output = min(max(control_output, -maximum_output), maximum_output)
    if bounded_output >= 0:
        return parameters["qh_max"] * bounded_output / maximum_output
    return parameters["qg_max"] * bounded_output / maximum_output
