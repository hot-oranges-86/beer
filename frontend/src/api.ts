import type {
  Recipe,
  RecipeName,
  SimulationResult,
} from "./types/process";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init);

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export async function fetchRecipes(): Promise<Recipe[]> {
  const result = await request<{ recipes: Recipe[] }>("/api/recipes");
  return result.recipes;
}

export function simulateFermentation(
  recipeName: RecipeName,
  targetTemperature: number,
  initialTemperature: number,
): Promise<SimulationResult> {
  return request<SimulationResult>("/api/fermentation/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      recipe_name: recipeName,
      target_temperature: targetTemperature,
      initial_temperature: initialTemperature,
      duration_hours: 240,
      time_step_hours: 0.5,
    }),
  });
}
