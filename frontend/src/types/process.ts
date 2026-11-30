export type RecipeName = "light" | "medium" | "strong";

export interface ProcessState {
  temperature: number;
  co2: number;
  vdk: number;
  sugar: number;
  ethanol: number;
}

export interface Recipe {
  name: RecipeName;
  initialSugar: number;
}

export interface ControlState {
  targetTemperature: number;
  controlError: number;
  output: number;
}

export interface ActuatorState {
  coolantFlow: number;
}
