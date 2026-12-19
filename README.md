# Symulator fermentacji piwa

Edukacyjny symulator fermentacji przygotowany w ramach przedmiotu **Podstawy automatyki**. Aplikacja modeluje regulację temperatury oraz zmiany parametrów brzeczki w czasie.

![Symulator fermentacji w jasnym motywie](dashboard-light.png)

![Symulacja przy ekstremalnych ustawieniach temperatury](dashboard-extreme-settings.png)

## Funkcje

- Wybór jednej z trzech receptur: lekkiej, średniej lub mocnej.
- Ustawianie temperatury początkowej brzeczki od 10 do 80°C oraz temperatury zadanej od 10 do 50°C.
- Symulacja regulatora PI i układu grzania lub chłodzenia.
- Wykresy CO₂, VDK, cukru, etanolu i temperatury.
- Zakończenie symulacji po spełnieniu warunku redukcji VDK podczas przerwy diacetylowej.

## Uruchomienie

Wymagany jest Docker z wtyczką Compose. W katalogu projektu uruchom:

```bash
docker compose up --build
```

Aplikacja będzie dostępna pod adresem [localhost:8080](http://localhost:8080), a API pod [localhost:8000](http://localhost:8000). Zatrzymanie kontenerów:

```bash
docker compose down
```

## Model

Model obejmuje produkcję CO₂, powstawanie i redukcję VDK, zużycie cukru, produkcję etanolu oraz bilans cieplny procesu. Schemat regulatora i procesu:

![Schemat blokowy modelu fermentacji](fermentation-block-diagram.png)

Jest to model edukacyjny, nie instrukcja prowadzenia rzeczywistej fermentacji. Równania opisano w [info.tex](info.tex), a parametry w [backend/app/data/process_parameters.json](backend/app/data/process_parameters.json).

## API

- `GET /api/recipes` zwraca dostępne receptury.
- `POST /api/fermentation/simulate` uruchamia symulację.

Interaktywna dokumentacja API jest dostępna pod [localhost:8000/docs](http://localhost:8000/docs).

## Technologie

React, TypeScript, Vite, Tailwind CSS, Plotly, Python, FastAPI, Pydantic i Docker Compose.

## Licencja

[Beerware](LICENSE).
