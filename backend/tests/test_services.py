import math
import unittest

from pydantic import ValidationError

from backend.app.schemas.fermentation import SimulationRequest
from backend.app.services.actuator import calculate_actuator_power
from backend.app.services.control import calculate_pi_output
from backend.app.services.fermentation import (
    calculate_growth_rate,
    calculate_mu_max,
    calculate_process_derivatives,
    calculate_vdk_reduction_rate,
    simulate_fermentation,
)
from backend.app.services.measurements import calculate_measurements
from backend.app.services.recipes import get_recipe


class RecipeServiceTests(unittest.TestCase):
    def test_get_recipe_returns_initial_sugar_for_each_recipe(self) -> None:
        expected_sugar = {
            "light": 72.0,
            "medium": 88.0,
            "strong": 120.0,
        }

        for recipe_name, initial_sugar in expected_sugar.items():
            with self.subTest(recipe_name=recipe_name):
                recipe = get_recipe(recipe_name)
                self.assertEqual(recipe["name"], recipe_name)
                self.assertEqual(recipe["initial_sugar"], initial_sugar)

    def test_get_recipe_rejects_unknown_recipe(self) -> None:
        with self.assertRaises(KeyError):
            get_recipe("unknown")


class SimulationRequestTests(unittest.TestCase):
    def test_initial_temperature_accepts_range_limits(self) -> None:
        for temperature in (10.0, 80.0):
            with self.subTest(temperature=temperature):
                request = SimulationRequest(
                    recipe_name="light",
                    initial_temperature=temperature,
                )
                self.assertEqual(request.initial_temperature, temperature)

    def test_initial_temperature_rejects_values_outside_range(self) -> None:
        for temperature in (9.5, 80.5):
            with self.subTest(temperature=temperature):
                with self.assertRaises(ValidationError):
                    SimulationRequest(
                        recipe_name="light",
                        initial_temperature=temperature,
                    )

    def test_target_temperature_accepts_range_limits(self) -> None:
        for temperature in (10.0, 50.0):
            with self.subTest(temperature=temperature):
                request = SimulationRequest(
                    recipe_name="light",
                    target_temperature=temperature,
                )
                self.assertEqual(request.target_temperature, temperature)

    def test_target_temperature_rejects_values_outside_range(self) -> None:
        for temperature in (9.5, 50.5):
            with self.subTest(temperature=temperature):
                with self.assertRaises(ValidationError):
                    SimulationRequest(
                        recipe_name="light",
                        target_temperature=temperature,
                    )


class FermentationServiceTests(unittest.TestCase):
    def test_calculate_mu_max_uses_temperature_model(self) -> None:
        expected = 1.41 * math.log(20.0) - 3.89

        self.assertAlmostEqual(calculate_mu_max(20.0), expected)

    def test_calculate_growth_rate_uses_monod_and_co2_factors(self) -> None:
        temperature = 20.0
        sugar = 50.0
        co2 = 10.0
        initial_sugar = 88.0
        mu_max = 1.41 * math.log(temperature) - 3.89
        expected = (
            mu_max
            * (sugar / (12.0 + sugar))
            * (1.0 - co2 / (2.18 * initial_sugar))
        )

        result = calculate_growth_rate(temperature, sugar, co2, initial_sugar)

        self.assertAlmostEqual(result, expected)

    def test_calculate_growth_rate_does_not_become_negative_at_low_temperature(
        self,
    ) -> None:
        self.assertEqual(calculate_growth_rate(5.0, 50.0, 10.0, 88.0), 0.0)

    def test_calculate_vdk_reduction_rate_uses_temperature_polynomial(self) -> None:
        expected = -0.0003 * 20.0**2 + 0.016 * 20.0 - 0.175

        self.assertAlmostEqual(calculate_vdk_reduction_rate(20.0), expected)

    def test_calculate_process_derivatives_returns_co2_and_vdk_rates(self) -> None:
        state = {"co2": 10.0, "vdk": 0.5, "sugar": 50.0}
        recipe = {"name": "medium", "initial_sugar": 88.0}
        growth_rate = calculate_growth_rate(20.0, 50.0, 10.0, 88.0)
        expected_co2_rate = growth_rate * 10.0
        expected_vdk_rate = 0.0174 * expected_co2_rate - 0.025 * 0.5

        derivatives = calculate_process_derivatives(state, 20.0, recipe)

        self.assertAlmostEqual(derivatives["co2"], expected_co2_rate)
        self.assertAlmostEqual(derivatives["vdk"], expected_vdk_rate)

    def test_simulation_returns_time_series_for_chart(self) -> None:
        request = {
            "recipe_name": "light",
            "duration_hours": 0.2,
            "time_step_hours": 0.1,
            "target_temperature": 20.0,
        }

        result = simulate_fermentation(request)
        points = result["fermentation"]

        self.assertEqual(points[0]["time"], 0.0)
        self.assertAlmostEqual(points[-1]["time"], 0.2)
        self.assertEqual(points[0]["co2"], 0.1)
        self.assertEqual(points[0]["vdk"], 0.0)
        self.assertEqual(result["control"][0]["temperature"], 19.0)
        self.assertEqual(set(result), {"control", "heat_balance", "fermentation"})
        for point in points:
            for key in ("co2", "vdk", "sugar", "ethanol"):
                with self.subTest(time=point["time"], key=key):
                    self.assertIn(key, point)
        for point in result["control"]:
            self.assertIn("temperature", point)

    def test_simulation_generates_co2_and_ethanol_over_time(self) -> None:
        result = simulate_fermentation(
            {
                "recipe_name": "medium",
                "duration_hours": 1.0,
                "time_step_hours": 0.1,
                "initial_temperature": 18.0,
                "target_temperature": 20.0,
                "initial_vdk": 0.0,
            }
        )
        points = result["fermentation"]

        self.assertGreater(points[-1]["co2"], points[0]["co2"])
        self.assertGreater(points[-1]["ethanol"], points[0]["ethanol"])
        self.assertIn("temperature", result["control"][-1])

    def test_simulation_handles_extreme_initial_temperature(self) -> None:
        result = simulate_fermentation(
            {
                "recipe_name": "light",
                "duration_hours": 240.0,
                "time_step_hours": 0.5,
                "initial_temperature": 80.0,
                "target_temperature": 11.0,
            }
        )

        self.assertTrue(
            all(point["temperature"] > 0 for point in result["control"])
        )
        self.assertTrue(
            all(math.isfinite(point["temperature"]) for point in result["control"])
        )

    def test_controller_cools_when_actual_temperature_is_above_target(self) -> None:
        result = simulate_fermentation(
            {
                "recipe_name": "light",
                "duration_hours": 0.2,
                "time_step_hours": 0.1,
                "target_temperature": 18.0,
                "initial_temperature": 22.0,
                "initial_vdk": 0.0,
            }
        )

        self.assertGreater(result["control"][0]["cooling_power"], 0.0)
        self.assertLess(
            result["control"][1]["temperature"],
            result["control"][0]["temperature"],
        )

    def test_controller_heats_when_actual_temperature_is_below_target(self) -> None:
        result = simulate_fermentation(
            {
                "recipe_name": "light",
                "duration_hours": 0.1,
                "time_step_hours": 0.1,
                "target_temperature": 21.0,
                "initial_temperature": 19.0,
            }
        )

        self.assertGreater(result["control"][0]["heating_power"], 0.0)
        self.assertGreater(
            result["control"][1]["temperature"],
            result["control"][0]["temperature"],
        )

    def test_heat_balance_includes_each_heat_term(self) -> None:
        result = simulate_fermentation(
            {
                "recipe_name": "light",
                "duration_hours": 0.1,
                "time_step_hours": 0.1,
                "target_temperature": 18.0,
                "initial_temperature": 22.0,
            }
        )
        point = result["heat_balance"][0]

        self.assertAlmostEqual(
            point["net_heat_w"],
            point["fermentation_heat_w"]
            - point["ambient_heat_transfer_w"]
            + point["heating_power_w"]
            - point["cooling_power_w"],
        )

    def test_simulation_stops_after_diacetyl_rest_when_vdk_is_low(self) -> None:
        result = simulate_fermentation(
            {
                "recipe_name": "light",
                "duration_hours": 120.0,
                "time_step_hours": 8.0,
                "target_temperature": 20.0,
                "initial_vdk": 0.11,
            }
        )
        points = result["fermentation"]

        self.assertEqual(points[-1]["time"], 104.0)
        self.assertLessEqual(points[-1]["vdk"], 0.1)

    def test_simulation_keeps_target_temperature_after_96_hours(self) -> None:
        result = simulate_fermentation(
            {
                "recipe_name": "light",
                "duration_hours": 96.1,
                "time_step_hours": 0.1,
                "target_temperature": 18.0,
                "initial_co2": 1e-15,
                "initial_vdk": 0.0,
            }
        )

        self.assertEqual(result["control"][959]["target_temperature"], 18.0)
        self.assertEqual(result["control"][960]["target_temperature"], 18.0)
        self.assertEqual(result["control"][961]["target_temperature"], 18.0)


class MeasurementServiceTests(unittest.TestCase):
    def test_calculate_measurements_derives_sugar_and_ethanol_from_co2(self) -> None:
        measurements = calculate_measurements(
            co2=10.0,
            initial_sugar=72.0,
            initial_ethanol=0.0,
        )

        self.assertAlmostEqual(measurements["sugar"], 68.28)
        self.assertAlmostEqual(measurements["ethanol"], 1.62)


class ControlServiceTests(unittest.TestCase):
    def test_calculate_pi_output_returns_error_output_and_integral(self) -> None:
        result = calculate_pi_output(
            target_temperature=21.0,
            temperature=20.0,
            integral_error=0.0,
            dt=0.1,
            parameters={"kp": 2.0, "tp": 0.1, "ti": 1.0},
        )

        self.assertAlmostEqual(result["error"], 1.0)
        self.assertAlmostEqual(result["integral_error"], 1.0)
        self.assertAlmostEqual(result["output"], 2.2)

    def test_pi_output_prevents_integral_windup_at_output_limit(self) -> None:
        result = calculate_pi_output(
            target_temperature=11.0,
            temperature=80.0,
            integral_error=0.0,
            dt=0.5,
            parameters={"kp": 2.0, "tp": 0.5, "ti": 5.0, "u_max": 10.0},
        )

        self.assertEqual(result["integral_error"], 0.0)
        self.assertEqual(result["output"], -138.0)


class ActuatorServiceTests(unittest.TestCase):
    def test_calculate_actuator_power_scales_controller_output(self) -> None:
        parameters = {"qh_max": 100.0, "qg_max": 100.0, "u_max": 100.0}

        self.assertAlmostEqual(calculate_actuator_power(50.0, parameters), 50.0)
        self.assertAlmostEqual(calculate_actuator_power(-50.0, parameters), -50.0)

    def test_calculate_actuator_power_limits_output(self) -> None:
        parameters = {"qh_max": 100.0, "qg_max": 100.0, "u_max": 100.0}

        self.assertEqual(calculate_actuator_power(150.0, parameters), 100.0)
        self.assertEqual(calculate_actuator_power(-150.0, parameters), -100.0)


if __name__ == "__main__":
    unittest.main()
