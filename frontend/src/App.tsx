<<<<<<< Updated upstream
import { ProcessMetrics } from './components/telemetry/ProcessMetrics'
import { RecipeSetup } from './components/recipes/RecipeSetup'
=======
import { useEffect, useState } from "react";
import { fetchRecipes, simulateFermentation } from "./api";
import { ProcessMetrics } from "./components/telemetry/ProcessMetrics";
import { RecipeSetup } from "./components/recipes/RecipeSetup";
import type {
  Recipe,
  RecipeName,
  SimulationResult,
} from "./types/process";
>>>>>>> Stashed changes

function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeName | null>(null);
  const [targetTemperature, setTargetTemperature] = useState(18);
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
            error instanceof Error ? error.message : "Nie udało się połączyć z API.",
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
      );
      setSimulation(result);
    } catch (error: unknown) {
      setApiError(
        error instanceof Error ? error.message : "Nie udało się wykonać symulacji.",
      );
    } finally {
      setIsSimulating(false);
    }
  }

  const apiReady = !isLoadingRecipes && recipes.length > 0;

  return (
    <main className="min-h-screen bg-[#f7f6f3] text-stone-900">
      <header className="border-b border-stone-200/80 bg-white/90">
        <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <a
            aria-label="FermentLab — strona główna"
            className="flex items-center gap-3"
            href="#"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-lg text-white">
              <span aria-hidden="true">⌁</span>
            </span>
            <span className="text-sm font-bold tracking-tight text-stone-900">
              Ferment<span className="text-amber-700">Lab</span>
            </span>
          </a>
          <div className="flex items-center gap-5">
            <span className="hidden text-xs font-medium text-stone-400 sm:inline">
              Symulator fermentacji
            </span>
            <span className="flex items-center gap-2 rounded-full bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-600">
              <span
                className={`h-1.5 w-1.5 rounded-full ${apiReady ? "bg-emerald-500" : "bg-stone-300"}`}
              />
              {isLoadingRecipes
                ? "Łączenie z API"
                : apiReady
                  ? "API połączone"
                  : "API niedostępne"}
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-5 pb-12 pt-9 sm:px-8 sm:pt-12 lg:px-12">
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-[#25231f] px-6 py-8 text-white sm:px-10 sm:py-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-32 h-80 w-80 rounded-full border border-white/[0.07] sm:right-12 sm:top-[-8.5rem]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -top-20 h-60 w-60 rounded-full border border-white/[0.07] sm:right-20 sm:top-[-6rem]"
          />
          <div className="relative max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
              Twoja warzelnia, wgląd w czasie
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Zobacz, jak pracuje
              <br className="hidden sm:block" /> Twoja fermentacja.
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-stone-300">
              Wybierz styl piwa, ustaw temperaturę i prześledź najważniejsze
              parametry procesu z symulacji modelu.
            </p>
          </div>
          <div className="relative mt-6 flex flex-wrap gap-2 sm:absolute sm:bottom-10 sm:right-10 sm:mt-0">
            <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-stone-300">
              CO₂
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-stone-300">
              VDK
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-stone-300">
              Cukier
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-stone-300">
              Etanol
            </span>
          </div>
        </section>

        <div className="grid items-start gap-5 lg:grid-cols-[310px_minmax(0,1fr)]">
          <RecipeSetup
            error={apiError}
            isLoading={isSimulating || isLoadingRecipes}
            onSelectRecipe={(recipe) => {
              setSelectedRecipe(recipe);
              setSimulation(null);
              setApiError(null);
            }}
            onSimulate={handleSimulate}
            onTargetTemperatureChange={setTargetTemperature}
            recipes={recipes}
            selectedRecipe={selectedRecipe}
            targetTemperature={targetTemperature}
          />
          <ProcessMetrics simulation={simulation} />
        </div>

        <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-stone-200 pt-5 text-xs text-stone-400 sm:flex-row">
          <span>Model edukacyjny · uproszczona symulacja procesu</span>
          <span>FermentLab · 2026</span>
        </footer>
      </div>
    </main>
  )
}

export default App
