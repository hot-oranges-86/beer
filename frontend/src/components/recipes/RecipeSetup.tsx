<<<<<<< Updated upstream
export function RecipeSetup() {
  // Miejsce na wybór rodzaju piwa i przekazanie receptury do backendu.
  return null
=======
import type { Recipe, RecipeName } from "../../types/process";

const recipeLabels: Record<RecipeName, { name: string; detail: string }> = {
  light: { name: "Lekkie", detail: "10° Blg" },
  medium: { name: "Średnie", detail: "12° Blg" },
  strong: { name: "Mocne", detail: "16° Blg" },
};

interface RecipeSetupProps {
  recipes: Recipe[];
  selectedRecipe: RecipeName | null;
  onSelectRecipe: (recipe: RecipeName) => void;
  targetTemperature: number;
  onTargetTemperatureChange: (temperature: number) => void;
  onSimulate: () => void;
  isLoading: boolean;
  error: string | null;
}

function BeerGlassIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-7 w-7"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="M6 4h12l-1.3 16H7.3L6 4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 9.5c2.2-1.4 3.2 1.4 5.5 0s3.3 1.4 5.5 0"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M9 2.8c.5-1 1.5-1 2 0m3-1c.5-1 1.5-1 2 0"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function RecipeSetup({
  recipes,
  selectedRecipe,
  onSelectRecipe,
  targetTemperature,
  onTargetTemperatureChange,
  onSimulate,
  isLoading,
  error,
}: RecipeSetupProps) {
  return (
    <aside className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
            Ustawienia procesu
          </p>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-stone-900">
            Wybierz piwo
          </h2>
        </div>
        <span className="rounded-full bg-amber-50 p-3 text-amber-700">
          <BeerGlassIcon />
        </span>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2">
        {recipes.map((recipe) => {
          const label = recipeLabels[recipe.name];
          const selected = selectedRecipe === recipe.name;

          return (
            <button
              aria-pressed={selected}
              className="group flex flex-col items-center gap-2 rounded-2xl px-1 py-2 text-center transition hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              key={recipe.name}
              onClick={() => onSelectRecipe(recipe.name)}
              type="button"
            >
              <span
                className={`flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-full border transition ${
                  selected
                    ? "border-amber-500 bg-amber-100 text-amber-800 shadow-[0_0_0_5px_rgba(245,158,11,0.12)]"
                    : "border-stone-200 bg-stone-50 text-stone-400 group-hover:border-amber-300 group-hover:text-amber-700"
                }`}
              >
                <BeerGlassIcon />
              </span>
              <span
                className={`text-sm font-semibold ${selected ? "text-stone-950" : "text-stone-600"}`}
              >
                {label.name}
              </span>
              <span className="text-[11px] text-stone-400">
                {recipe.initial_sugar} g/L
              </span>
            </button>
          );
        })}
      </div>

      {selectedRecipe && (
        <p className="mt-4 rounded-xl bg-stone-50 px-3 py-2 text-xs leading-5 text-stone-500">
          {recipeLabels[selectedRecipe].detail} · początkowe stężenie cukru
        </p>
      )}

      <div className="my-6 h-px bg-stone-100" />

      <label
        className="flex items-center justify-between text-sm font-semibold text-stone-800"
        htmlFor="target-temperature"
      >
        Temperatura zadana
        <span className="rounded-lg bg-stone-100 px-2.5 py-1 font-mono text-sm text-stone-700">
          {targetTemperature.toFixed(1)}°C
        </span>
      </label>
      <input
        className="mt-4 h-2 w-full cursor-pointer accent-amber-600"
        id="target-temperature"
        max="22"
        min="16"
        onChange={(event) =>
          onTargetTemperatureChange(Number(event.currentTarget.value))
        }
        step="0.5"
        type="range"
        value={targetTemperature}
      />
      <div className="mt-1 flex justify-between text-[11px] text-stone-400">
        <span>16°C</span>
        <span>22°C</span>
      </div>

      <button
        className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-stone-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!selectedRecipe || isLoading}
        onClick={onSimulate}
        type="button"
      >
        {isLoading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Liczę fermentację…
          </>
        ) : (
          <>
            Uruchom symulację
            <span aria-hidden="true">→</span>
          </>
        )}
      </button>

      {error && (
        <p
          aria-live="polite"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-5 text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}

      <p className="mt-4 text-center text-xs leading-5 text-stone-400">
        Model uwzględnia CO₂, VDK, cukier, etanol i przerwę diacetylową.
      </p>
    </aside>
  );
>>>>>>> Stashed changes
}
