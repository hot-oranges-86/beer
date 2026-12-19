import { useEffect, useState } from 'react';
import { fetchRecipes, simulateFermentation } from './api';
import { MainContent } from './components/dashboard/MainContent';
import { Header, type ApiStatus } from './components/layout/Header';
import { ThemeProvider } from './context/ThemeContext';
import type { Recipe, RecipeName, SimulationResult } from './types/process';

function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeName | null>(null);
  const [targetTemperature, setTargetTemperature] = useState(18);
  const [initialTemperature, setInitialTemperature] = useState(19);
  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(true);
  const [isSimulating, setIsSimulating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetchRecipes()
      .then((availableRecipes) => {
        if (active) {
          setRecipes(availableRecipes);
          setSelectedRecipe(availableRecipes[0]?.name ?? null);
          setApiError(null);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setApiError(
            error instanceof Error
              ? error.message
              : 'Nie udało się połączyć z API.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingRecipes(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSimulate() {
    if (!selectedRecipe) {
      return;
    }

    setIsSimulating(true);
    setApiError(null);
    try {
      const result = await simulateFermentation(
        selectedRecipe,
        targetTemperature,
        initialTemperature,
      );
      setSimulation(result);
    } catch (error: unknown) {
      setApiError(
        error instanceof Error
          ? error.message
          : 'Nie udało się wykonać symulacji.',
      );
    } finally {
      setIsSimulating(false);
    }
  }

  function handleSelectRecipe(recipe: RecipeName) {
    setSelectedRecipe(recipe);
    setSimulation(null);
    setApiError(null);
  }

  const apiStatus: ApiStatus = isLoadingRecipes
    ? 'connecting'
    : recipes.length > 0
      ? 'connected'
      : 'unavailable';

  return (
    <ThemeProvider>
      <div className="app-shell">
        <Header apiStatus={apiStatus} />
        <MainContent
          error={apiError}
          isLoading={isSimulating || isLoadingRecipes}
          onSelectRecipe={handleSelectRecipe}
          onSimulate={handleSimulate}
          onInitialTemperatureChange={setInitialTemperature}
          onTargetTemperatureChange={setTargetTemperature}
          recipes={recipes}
          selectedRecipe={selectedRecipe}
          simulation={simulation}
          targetTemperature={targetTemperature}
          initialTemperature={initialTemperature}
        />
      </div>
    </ThemeProvider>
  );
}

export default App;
