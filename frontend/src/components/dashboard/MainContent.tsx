import { ProcessMetrics } from "../telemetry/ProcessMetrics";
import { RecipeSetup } from "../recipes/RecipeSetup";
import type {
  Recipe,
  RecipeName,
  SimulationResult,
} from "../../types/process";

interface MainContentProps {
  recipes: Recipe[];
  selectedRecipe: RecipeName | null;
  targetTemperature: number;
  initialTemperature: number;
  simulation: SimulationResult | null;
  isLoading: boolean;
  error: string | null;
  onSelectRecipe: (recipe: RecipeName) => void;
  onTargetTemperatureChange: (temperature: number) => void;
  onInitialTemperatureChange: (temperature: number) => void;
  onSimulate: () => void;
}

export function MainContent({
  recipes,
  selectedRecipe,
  targetTemperature,
  initialTemperature,
  simulation,
  isLoading,
  error,
  onSelectRecipe,
  onTargetTemperatureChange,
  onInitialTemperatureChange,
  onSimulate,
}: MainContentProps) {
  return (
    <main className="page-container">
      <div className="content-grid">
        <RecipeSetup
          error={error}
          isLoading={isLoading}
          onSelectRecipe={onSelectRecipe}
          onSimulate={onSimulate}
          onInitialTemperatureChange={onInitialTemperatureChange}
          onTargetTemperatureChange={onTargetTemperatureChange}
          recipes={recipes}
          selectedRecipe={selectedRecipe}
          targetTemperature={targetTemperature}
          initialTemperature={initialTemperature}
        />
        <ProcessMetrics simulation={simulation} />
      </div>
    </main>
  );
}
