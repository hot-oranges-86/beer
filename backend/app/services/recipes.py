import json
from pathlib import Path

RECIPES_PATH = Path(__file__).parent.parent / "data" / "recipes.json"
RECIPES: dict[str, float] = json.loads(
    RECIPES_PATH.read_text(encoding="utf-8"))


def get_recipe(recipe_name: str) -> dict[str, str | float]:
    return {"name": recipe_name, "initial_sugar": float(RECIPES[recipe_name])}


def list_recipes() -> list[dict[str, str | float]]:
    return [get_recipe(recipe_name) for recipe_name in RECIPES]
