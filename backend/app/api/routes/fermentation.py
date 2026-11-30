"""Fermentation-process API routes."""

from fastapi import APIRouter

from ...schemas.fermentation import SimulationRequest, SimulationResult
from ...services.fermentation import simulate_fermentation

router = APIRouter(prefix="/api/fermentation", tags=["fermentation"])


@router.post("/simulate", response_model=SimulationResult)
def run_simulation(request: SimulationRequest) -> SimulationResult:
    return SimulationResult(**simulate_fermentation(request.model_dump()))
