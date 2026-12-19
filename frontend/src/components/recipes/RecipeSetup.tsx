import type { Recipe, RecipeName } from '../../types/process';

const recipeLabels: Record<RecipeName, string> = {
  light: 'Lekkie',
  medium: 'Średnie',
  strong: 'Mocne',
};

interface RecipeSetupProps {
  recipes: Recipe[];
  selectedRecipe: RecipeName | null;
  onSelectRecipe: (recipe: RecipeName) => void;
  targetTemperature: number;
  onTargetTemperatureChange: (temperature: number) => void;
  initialTemperature: number;
  onInitialTemperatureChange: (temperature: number) => void;
  onSimulate: () => void;
  isLoading: boolean;
  error: string | null;
}

function BeerIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-7 w-7"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M17 11h1a3 3 0 0 1 0 6h-1" />
      <path d="M9 12v6" />
      <path d="M13 12v6" />
      <path d="M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5Z" />
      <path d="M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8" />
    </svg>
  );
}

export function RecipeSetup({
  recipes,
  selectedRecipe,
  onSelectRecipe,
  targetTemperature,
  onTargetTemperatureChange,
  initialTemperature,
  onInitialTemperatureChange,
  onSimulate,
  isLoading,
  error,
}: RecipeSetupProps) {
  return (
    <aside className="panel-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Ustawienia procesu
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-foreground">
            Wybierz piwo
          </h2>
        </div>
        <span className="rounded-full bg-accent p-2 text-accent-foreground">
          <BeerIcon />
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {recipes.map((recipe) => {
          const label = recipeLabels[recipe.name];
          const selected = selectedRecipe === recipe.name;

          return (
            <button
              aria-pressed={selected}
              className="group flex flex-col items-center gap-1 rounded-2xl px-1 py-1 text-center transition hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              key={recipe.name}
              onClick={() => onSelectRecipe(recipe.name)}
              type="button"
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-full border transition ${
                  selected
                    ? 'border-primary bg-accent text-accent-foreground ring-4 ring-primary/15'
                    : 'border-border bg-muted text-muted-foreground group-hover:border-primary group-hover:text-primary'
                }`}
              >
                <BeerIcon />
              </span>
              <span
                className={`text-sm font-semibold ${
                  selected ? 'text-foreground' : 'text-secondary-foreground'
                }`}
              >
                {label}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {recipe.initial_sugar} g/L
              </span>
            </button>
          );
        })}
      </div>

      <div className="my-3 h-px bg-border" />

      <label
        className="flex items-center justify-between text-sm font-semibold text-foreground"
        htmlFor="initial-temperature"
      >
        Temperatura początkowa
        <span className="rounded-lg bg-secondary px-2.5 py-1 font-mono text-sm text-secondary-foreground">
          {initialTemperature.toFixed(1)}°C
        </span>
      </label>
      <p className="mt-1 text-xs text-muted-foreground">
        Temperatura brzeczki na początku symulacji
      </p>
      <input
        className="temperature-slider mt-2 w-full cursor-pointer"
        id="initial-temperature"
        max="80"
        min="10"
        onChange={(event) =>
          onInitialTemperatureChange(Number(event.currentTarget.value))
        }
        step="0.5"
        type="range"
        value={initialTemperature}
      />
      <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
        <span>10°C</span>
        <span>80°C</span>
      </div>

      <div className="my-3 h-px bg-border" />

      <label
        className="flex items-center justify-between text-sm font-semibold text-foreground"
        htmlFor="target-temperature"
      >
        Nastawa regulatora
        <span className="rounded-lg bg-secondary px-2.5 py-1 font-mono text-sm text-secondary-foreground">
          {targetTemperature.toFixed(1)}°C
        </span>
      </label>
      <p className="mt-1 text-xs text-muted-foreground">
        Zadana temperatura fermentacji
      </p>
      <input
        className="temperature-slider mt-2 w-full cursor-pointer"
        id="target-temperature"
        max="50"
        min="10"
        onChange={(event) =>
          onTargetTemperatureChange(Number(event.currentTarget.value))
        }
        step="0.5"
        type="range"
        value={targetTemperature}
      />
      <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
        <span>10°C</span>
        <span>50°C</span>
      </div>
      {targetTemperature < 19 || targetTemperature > 35 ? (
        <p
          aria-live="polite"
          className="mt-2 rounded-xl border border-destructive-border bg-destructive-surface px-2 py-2 text-xs leading-5 text-destructive"
          role="status"
        >
          Nastawa poza bezpiecznym zakresem 19–35°C może zahamować lub
          zaburzyć fermentację. Sprawdź przebieg CO₂, VDK i etanolu po
          symulacji.
        </p>
      ) : (
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          Bezpieczny zakres temperatury: 19–35°C.
        </p>
      )}

      <button
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!selectedRecipe || isLoading}
        onClick={onSimulate}
        type="button"
      >
        {isLoading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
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
          className="mt-4 rounded-xl border border-destructive-border bg-destructive-surface px-3 py-2.5 text-sm leading-5 text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}

      <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
        Model uwzględnia CO₂, VDK, cukier, etanol i przerwę diacetylową.
      </p>
    </aside>
  );
}
