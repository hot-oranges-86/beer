from pydantic import BaseModel, Field

from ..models.state import DEFAULT_SIMULATION_VALUES
from .recipes import RecipeName


class SimulationRequest(BaseModel):
    recipe_name: RecipeName
    target_temperature: float = Field(default=18.0, ge=10, le=50)
    initial_temperature: float = Field(
        default=DEFAULT_SIMULATION_VALUES["initial_temperature_c"],
        ge=10,
        le=80,
    )
    duration_hours: float = Field(
        default=240.0,
        gt=0,
        le=DEFAULT_SIMULATION_VALUES["max_duration_hours"],
    )
    time_step_hours: float = Field(default=0.5, gt=0, le=1)


class FermentationPoint(BaseModel):
    time: float
    co2: float
    vdk: float
    sugar: float
    ethanol: float


class ControlPoint(BaseModel):
    time: float
    target_temperature: float
    temperature: float
    error: float
    controller_output: float
    heating_power: float
    cooling_power: float


class HeatBalancePoint(BaseModel):
    time: float
    fermentation_heat_w: float
    ambient_heat_transfer_w: float
    heating_power_w: float
    cooling_power_w: float
    net_heat_w: float
    temperature_rate: float


class SimulationResult(BaseModel):
    control: list[ControlPoint]
    heat_balance: list[HeatBalancePoint]
    fermentation: list[FermentationPoint]
