def calculate_pi_output(target_temperature: float, temperature: float, integral_error: float,
                        dt: float, parameters: dict[str, float]) -> dict[str, float]:
    proportional_gain = parameters["kp"]
    sample_period = parameters["tp"]
    integral_time = parameters["ti"]
    if sample_period <= 0:
        raise ValueError("tp must be greater than zero.")
    if integral_time <= 0:
        raise ValueError("ti must be greater than zero.")
    if dt < 0:
        raise ValueError("dt must not be negative.")

    error = target_temperature - temperature
    updated_integral_error = integral_error + error * dt / sample_period
    output = proportional_gain * (
        error + (sample_period / integral_time) * updated_integral_error
    )
    return {
        "error": error,
        "output": output,
        "integral_error": updated_integral_error,
    }
