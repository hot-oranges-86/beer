import json
from pathlib import Path

PARAMETERS_PATH = Path(__file__).parent.parent / \
    "data" / "process_parameters.json"
MODEL_PARAMETERS: dict[str, dict[str, float]] = json.loads(
    PARAMETERS_PATH.read_text(encoding="utf-8")
)
