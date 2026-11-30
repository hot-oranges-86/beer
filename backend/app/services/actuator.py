def calculate_coolant_flow(control_output: float, parameters: dict[str, float]) -> float:
    maximum_output = parameters["u_max"]
    if maximum_output == 0:
        raise ValueError("u_max must not be zero.")

    return parameters["qg_max"] * (control_output / maximum_output)
