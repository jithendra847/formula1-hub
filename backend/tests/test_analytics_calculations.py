from decimal import Decimal
from types import SimpleNamespace

from app.services.analytics_service import add_up_points, average, group_by_entry


def test_points_include_sprints_and_missing_rounds():
    races = [SimpleNamespace(id=1), SimpleNamespace(id=2), SimpleNamespace(id=3)]
    results = [
        SimpleNamespace(race_id=1, points=Decimal('25'), driver_id=4),
        SimpleNamespace(race_id=1, points=Decimal('8'), driver_id=4),
        SimpleNamespace(race_id=3, points=Decimal('18'), driver_id=4),
    ]
    grouped = group_by_entry(results, 'driver_id')
    assert add_up_points(races, grouped[4]) == [Decimal('33'), Decimal('33'), Decimal('51')]


def test_average_without_results_is_unknown():
    assert average([]) is None
    assert average([2, 5]) == 3.5
