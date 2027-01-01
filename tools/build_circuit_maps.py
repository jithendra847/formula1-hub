"""Build the files behind the circuit maps of the website.

    python tools/build_circuit_maps.py

The shapes come from https://github.com/julesr0y/f1-circuits-svg (CC BY 4.0).
The start line, the direction and the DRS zones come from the positions of real cars,
from https://openf1.org. It starts in 2023, so older layouts are only a shape.

Points are complex numbers: one value that holds both x and y.
"""

import json
import math
import re
import tempfile
import time
from datetime import datetime, timedelta
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import Request, urlopen

SHAPES = "https://raw.githubusercontent.com/julesr0y/f1-circuits-svg/main"
OPENF1 = "https://api.openf1.org/v1"

FRONTEND = Path(__file__).parent.parent / "frontend"
MAPS = FRONTEND / "public/circuit-maps"
LAYOUTS = FRONTEND / "src/features/circuits/layouts.json"
DOWNLOADS = Path(tempfile.gettempdir()) / "f1-circuit-maps"

STEPS = 400  # every lap is divided into this many equal parts
MARGIN = 30  # empty space around a shape

# Circuits that have another name in our database. The others only have _ for -.
OUR_NAMES = {
    "aida": "okayama",
    "ain-diab": "ain-diab",
    "austin": "americas",
    "bugatti": "lemans",
    "buenos-aires": "galvez",
    "caesars-palace": "las_vegas",
    "clermont-ferrand": "charade",
    "east-london": "george",
    "las-vegas": "vegas",
    "lusail": "losail",
    "melbourne": "albert_park",
    "mexico-city": "rodriguez",
    "mont-tremblant": "tremblant",
    "montreal": "villeneuve",
    "paul-ricard": "ricard",
    "porto": "boavista",
    "rouen": "essarts",
    "sirius": "sochi",
    "spa-francorchamps": "spa",
    "spielberg": "red_bull_ring",
}

# The number that OpenF1 uses for a circuit, and the layout since 2023.
OPENF1_CIRCUITS = {
    2: "silverstone-8",
    4: "hungaroring-3",
    6: "imola-3",
    7: "spa-francorchamps-4",
    9: "austin-1",
    10: "melbourne-2",
    12: "sepang-1",
    14: "interlagos-2",
    15: "catalunya-6",
    19: "spielberg-3",
    22: "monaco-6",
    23: "montreal-6",
    39: "monza-7",
    46: "suzuka-2",
    49: "shanghai-1",
    55: "zandvoort-5",
    61: "marina-bay-4",
    63: "bahrain-1",
    65: "mexico-city-3",
    70: "yas-marina-2",
    144: "baku-1",
    149: "jeddah-1",
    150: "lusail-1",
    151: "miami-1",
    152: "las-vegas-1",
    153: "madring-1",
}


# Downloads


def download(address):
    """Return the text of an address. It is kept, so a second run is fast."""

    DOWNLOADS.mkdir(exist_ok=True)
    saved = DOWNLOADS / re.sub(r"\W+", "-", address)
    if not saved.exists():
        request = Request(address, headers={"User-Agent": "circuit-maps"})
        try:
            with urlopen(request, timeout=60) as response:
                saved.write_bytes(response.read())
        except HTTPError as error:
            # OpenF1 answers 404 when it has no data for a question.
            if error.code != 404 or not address.startswith(OPENF1):
                raise
            saved.write_text("[]")
        if address.startswith(OPENF1):
            time.sleep(2.1)  # it allows 30 requests a minute
    return saved.read_text(encoding="utf-8")


def ask_openf1(question):
    return json.loads(download(f"{OPENF1}/{question}"))


# Shapes


def read_lines(path):
    """Turn the path of an SVG file into points. Returns a list for each line."""

    lines = []
    for command, text in re.findall(r"([MLC])([^MLCZ]*)", path):
        numbers = [float(x) for x in re.findall(r"-?[\d.]+", text)]
        points = [complex(x, y) for x, y in zip(numbers[::2], numbers[1::2])]

        if command == "M":
            lines.append(points)
        elif command == "L":
            lines[-1] += points
        else:  # a curve: two points that pull the line, and its end
            for i in range(0, len(points), 3):
                start = lines[-1][-1]
                pull_1, pull_2, end = points[i : i + 3]
                for t in (x / 10 for x in range(1, 11)):
                    lines[-1].append(
                        (1 - t) ** 3 * start
                        + 3 * (1 - t) ** 2 * t * pull_1
                        + 3 * (1 - t) * t**2 * pull_2
                        + t**3 * end
                    )
    return lines


def join_lines(lines):
    """Suzuka crosses itself and is drawn as two lines. A lap needs only one.

    The second line is drawn against the first one, so it is turned around.
    """

    if len(lines) == 1:
        return lines[0]
    first, second = lines
    crossing = min(range(len(first)), key=lambda i: abs(first[i] - second[0]))
    return first[:crossing] + second[::-1] + first[crossing:]


def view_box(points):
    """Return the part of the drawing that the shape needs."""

    left = min(p.real for p in points) - MARGIN
    top = min(p.imag for p in points) - MARGIN
    width = max(p.real for p in points) + MARGIN - left
    height = max(p.imag for p in points) + MARGIN - top
    return f"{left:.0f} {top:.0f} {width:.0f} {height:.0f}"


# Laps


def add_up_distances(points):
    distances = [0]
    for a, b in zip(points, points[1:]):
        distances.append(distances[-1] + abs(b - a))
    return distances


def split_equally(points):
    """Return points along a closed line that all have the same distance."""

    points = points + points[:1]
    distances = add_up_distances(points)
    result = []
    i = 0
    for step in range(STEPS):
        distance = distances[-1] * step / STEPS
        while distances[i + 1] <= distance:
            i += 1
        share = (distance - distances[i]) / (distances[i + 1] - distances[i])
        result.append(points[i] + (points[i + 1] - points[i]) * share)
    return result


def centre(points):
    middle = sum(points) / len(points)
    return [p - middle for p in points]


def in_driving_order(shape, lap):
    """Return the points of the shape as a car passes them, from the start line.

    Tries every point as the start, in both directions, and keeps the best match.
    """

    shape = split_equally(shape)
    lap = centre(split_equally(lap))
    best_score = 0
    best = None
    for points in (shape, shape[::-1]):
        centred = centre(points)
        for start in range(STEPS):
            turned = centred[start:] + centred[:start]
            # This sum is largest when both shapes are the same. Its size does not
            # change when one of them is turned.
            score = abs(sum(a * b.conjugate() for a, b in zip(turned, lap)))
            if score > best_score:
                best_score = score
                best = points[start:] + points[:start]
    return best


def fastest_lap(session):
    """Return the positions of the fastest lap, and the parts with an open wing."""

    key = session["session_key"]
    laps = [x for x in ask_openf1(f"laps?session_key={key}") if x["lap_duration"]]
    if not laps:
        return [], []
    lap = min(laps, key=lambda x: x["lap_duration"])
    start = datetime.fromisoformat(lap["date_start"])
    end = start + timedelta(seconds=lap["lap_duration"])
    question = quote(
        f"?session_key={key}&driver_number={lap['driver_number']}"
        f"&date>={start.isoformat()}&date<={end.isoformat()}",
        safe="?&=",
    )

    positions = sorted(ask_openf1("location" + question), key=lambda x: x["date"])
    times = [datetime.fromisoformat(x["date"]) for x in positions]
    # On a screen y grows downwards, on a circuit upwards.
    points = [complex(x["x"], -x["y"]) for x in positions]
    distances = add_up_distances(points)

    # DRS moves a part of the rear wing: 10, 12 and 14 mean that it is open.
    # It closes when the driver brakes. If not, the measurements are wrong.
    car = sorted(ask_openf1("car_data" + question), key=lambda x: x["date"])
    open_and_braking = [x for x in car if x["drs"] in (10, 12, 14) and x["brake"]]
    if len(open_and_braking) > 5:
        return points, []

    zones = []
    was_open = False
    for data in car:
        moment = datetime.fromisoformat(data["date"])
        nearest = min(range(len(times)), key=lambda i: abs(times[i] - moment))
        step = round(STEPS * distances[nearest] / distances[-1])
        is_open = data["drs"] in (10, 12, 14)
        if is_open and not was_open:
            zones.append([step, step])
        if is_open:
            zones[-1][1] = step
        was_open = is_open

    # The zone of the main straight goes on after the start line. Cars send their
    # position four times a second, so there can be a small gap between both parts.
    if len(zones) > 1 and zones[0][0] <= 5 and zones[-1][1] >= STEPS - 5:
        zones[0][0] = zones.pop()[0] - STEPS

    # A single measurement is a mistake, not a zone.
    return points, [zone for zone in zones if zone[1] > zone[0]]


def add_weekend(circuit_map, shape, year, sessions):
    """Add what the cars of one race weekend show."""

    # On a wet track nobody may use DRS. Then a practice session has the zones.
    for name in ("Qualifying", "Practice 3", "Practice 2", "Practice 1"):
        session = next((x for x in sessions if x["session_name"] == name), None)
        if session is None:
            continue
        lap, zones = fastest_lap(session)
        if zones or (lap and year >= 2026):  # DRS ended with the season of 2025
            break

    route = in_driving_order(shape, lap)
    direction = route[1] - route[-1]
    circuit_map["start"] = {
        "x": round(route[0].real, 1),
        "y": round(route[0].imag, 1),
        "angle": round(math.degrees(math.atan2(direction.imag, direction.real))),
    }
    if zones:
        circuit_map.setdefault("drs", {})[year] = [
            "M" + "L".join(
                f"{route[i % STEPS].real:.1f} {route[i % STEPS].imag:.1f}"
                for i in range(first, last + 1)
            )
            for first, last in zones
        ]
    print(year, session["circuit_short_name"], session["session_name"], zones)


# Files


def read_years(text):
    """Turn "1957-1959,1962" into [1957, 1958, 1959, 1962]."""

    years = []
    for part in text.split(","):
        first, _, last = part.partition("-")
        years += range(int(first), int(last or first) + 1)
    return years


def main():
    weekends = {}  # (circuit, year): sessions
    for year in (2023, 2024, 2025, 2026):
        for session in ask_openf1(f"sessions?year={year}"):
            layout = OPENF1_CIRCUITS[session["circuit_key"]]
            if not session["is_cancelled"]:
                weekends.setdefault((layout, year), []).append(session)

    MAPS.mkdir(parents=True, exist_ok=True)
    layouts = {}
    for circuit in json.loads(download(f"{SHAPES}/circuits.json")):
        name = circuit["id"]
        our_name = OUR_NAMES.get(name, name.replace("-", "_"))
        layouts[our_name] = [
            {"id": x["layoutId"], "years": read_years(x["seasons"])}
            for x in circuit["layouts"]
        ]

        for layout in layouts[our_name]:
            svg = download(f"{SHAPES}/circuits/minimal/white/{layout['id']}.svg")
            path = re.search(r'<path d="([^"]+)"', svg).group(1)
            lines = read_lines(path)
            points = [point for line in lines for point in line]
            circuit_map = {"viewBox": view_box(points), "path": path}

            for year in (2023, 2024, 2025):
                if (layout["id"], year) in weekends:
                    sessions = weekends[layout["id"], year]
                    add_weekend(circuit_map, join_lines(lines), year, sessions)
            # New circuits of 2026 have a start line, but no DRS zones.
            if "start" not in circuit_map and (layout["id"], 2026) in weekends:
                sessions = weekends[layout["id"], 2026]
                add_weekend(circuit_map, join_lines(lines), 2026, sessions)

            file = MAPS / f"{layout['id']}.json"
            file.write_text(json.dumps(circuit_map) + "\n", encoding="utf-8")

    rows = [f'  "{name}": {json.dumps(x)}' for name, x in sorted(layouts.items())]
    LAYOUTS.write_text("{\n" + ",\n".join(rows) + "\n}\n", encoding="utf-8")


if __name__ == "__main__":
    main()
