"""Recipe and initialization API routes."""

from fastapi import APIRouter

from ...schemas.recipes import RecipeList
from ...services.recipes import list_recipes

router = APIRouter(prefix="/api/recipes", tags=["recipes"])


@router.get("", response_model=RecipeList)
def read_recipes() -> RecipeList:
    return RecipeList(recipes=list_recipes())
