import { ProcessMetrics } from "./components/telemetry/ProcessMetrics";
import { RecipeSetup } from "./components/recipes/RecipeSetup";

function App() {
  return (
    <main>
      <RecipeSetup />
      <ProcessMetrics />
    </main>
  );
}

export default App;
