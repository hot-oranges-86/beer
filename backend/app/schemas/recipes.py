"""Recipe and initialization schemas."""

from typing import Literal

from pydantic import BaseModel

RecipeName = Literal["light", "medium", "strong"]


class RecipeSummary(BaseModel):
    name: RecipeName
    initial_sugar: float


class RecipeList(BaseModel):
    recipes: list[RecipeSummary]
