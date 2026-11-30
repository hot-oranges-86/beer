export type RecipeName = 'light' | 'medium' | 'strong'

export interface Recipe {
  name: RecipeName;
  initial_sugar: number;
}

export interface FermentationPoint {
  time: number;
  co2: number;
  vdk: number;
  sugar: number;
  ethanol: number;
}

export interface ControlPoint {
  time: number;
  target_temperature: number;
  temperature: number;
  error: number;
  controller_output: number;
  heating_power: number;
  cooling_power: number;
}

export interface HeatBalancePoint {
  time: number;
  fermentation_heat_w: number;
  ambient_heat_transfer_w: number;
  heating_power_w: number;
  cooling_power_w: number;
  net_heat_w: number;
  temperature_rate: number;
}

export interface SimulationResult {
  control: ControlPoint[];
  heat_balance: HeatBalancePoint[];
  fermentation: FermentationPoint[];
}

export interface ProcessState {
  temperature: number
  co2: number
  vdk: number
  sugar: number
  ethanol: number
}

<<<<<<< Updated upstream
export interface Recipe {
  name: RecipeName
  initialSugar: number
}

=======
>>>>>>> Stashed changes
export interface ControlState {
  targetTemperature: number
  controlError: number
  output: number
}

export interface ActuatorState {
  coolantFlow: number
}
