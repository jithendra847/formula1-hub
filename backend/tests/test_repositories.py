from app.models.driver import Driver
from app.repositories import BaseRepository, DriverRepository


def test_driver_repository_uses_base_repository():
    assert issubclass(DriverRepository, BaseRepository)


def test_driver_repository_targets_driver_model():
    repository = DriverRepository(database_session=None)

    assert repository.model is Driver


def test_base_repository_exposes_crud_operations():
    expected_methods = [
        "get_by_id",
        "get_all",
        "create",
        "update",
        "delete",
    ]

    for method_name in expected_methods:
        assert callable(getattr(BaseRepository, method_name))


def test_driver_repository_exposes_driver_search_operations():
    assert callable(DriverRepository.get_by_reference)
    assert callable(DriverRepository.search_by_name)
