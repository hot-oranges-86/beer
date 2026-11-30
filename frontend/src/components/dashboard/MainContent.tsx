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
  simulation: SimulationResult | null;
  isLoading: boolean;
  error: string | null;
  onSelectRecipe: (recipe: RecipeName) => void;
  onTargetTemperatureChange: (temperature: number) => void;
  onSimulate: () => void;
}

export function MainContent({
  recipes,
  selectedRecipe,
  targetTemperature,
  simulation,
  isLoading,
  error,
  onSelectRecipe,
  onTargetTemperatureChange,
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
          onTargetTemperatureChange={onTargetTemperatureChange}
          recipes={recipes}
          selectedRecipe={selectedRecipe}
          targetTemperature={targetTemperature}
        />
        <ProcessMetrics simulation={simulation} />
      </div>
    </main>
  );
}
