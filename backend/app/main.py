from fastapi import FastAPI

from .api.routes.fermentation import router as fermentation_router
from .api.routes.recipes import router as recipes_router

app = FastAPI(title="Fermentation API")
app.include_router(recipes_router)
app.include_router(fermentation_router)
