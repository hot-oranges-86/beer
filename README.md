# Beer Fermentation Simulator

An educational project created for the **Podstawy automatyki** course.
The application allows users to select a beer type, adjust process parameters and observe a simulated fermentation process.

![Fermentation block diagram](image.png)

## Overview

The simulator describes fermentation as a control system:

- selecting a recipe and initial sugar concentration,
- controlling wort temperature,
- controlling coolant flow,
- measuring temperature and CO₂ production,
- monitoring VDK, sugar and alcohol concentrations,
- presenting simulation results in charts.

The model includes three beer types:

| Beer type | Initial sugar `S₀` |
|---|---:|
| Light | 72 g/L |
| Medium | 88 g/L |
| Strong | 120 g/L |

## Architecture

### Frontend

The React, TypeScript and Vite frontend contains components for recipes, fermentation, measurements, control, actuators and telemetry charts.

### Backend

The Python and FastAPI backend contains an API and services for:

- recipes,
- the fermentation process,
- the PI controller,
- the measurement system,
- the actuator system,
- time-based simulation.

The complete model equations and variable descriptions are available in [info.tex](info.tex).

## Model and equations

The main equations describe:

- CO₂ production,
- VDK synthesis and reduction,
- the relationship between temperature and maximum yeast metabolism,
- the actual yeast growth rate,
- sugar consumption and alcohol concentration,
- control error and PI controller operation,
- coolant flow as the actuator output.

### System diagram

Download the image directly:

- [schematic.png](image.png)

LaTeX source:

- [info.tex](info.tex)

## Project structure

```text
.
├── backend/
│   ├── app/
│   │   ├── api/routes/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   └── pyproject.toml
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   └── types/
│   └── package.json
├── image.png
└── info.tex
```

## Getting started

### Run with Docker

Build and start the frontend and API from the repository root:

```bash
docker compose up --build
```

Open the app at [http://localhost:8080](http://localhost:8080). The API is also available directly at [http://localhost:8000](http://localhost:8000), with its OpenAPI documentation at [http://localhost:8000/docs](http://localhost:8000/docs).

Stop the containers with `Ctrl+C`, or run `docker compose down` in another terminal.

### Requirements

- Python 3.11 or newer,
- Node.js and npm or Bun,
- backend and frontend dependencies.

### Backend

From the `backend` directory:

```bash
python -m pip install fastapi "uvicorn[standard]"
uvicorn app.main:app --reload
```

The API is available by default at:

```text
http://127.0.0.1:8000
```

OpenAPI documentation:

```text
http://127.0.0.1:8000/docs
```

### Frontend

From the `frontend` directory:

```bash
npm install
npm run dev
```

Alternatively, with Bun:

```bash
bun install
bun run dev
```

## Implementation status

The project contains the application structure, interface components and service/endpoint scaffolding. The calculation logic, frontend-backend integration and complete results presentation still require implementation.

## License

This project is released under the [Beerware License](LICENSE).
