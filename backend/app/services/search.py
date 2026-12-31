from sqlalchemy import func


def contains_text(column, text: str):
    """Find text inside a column, ignoring capitals and accents.

    So "perez" finds "Pérez".
    """

    return func.strpos(simplify(column), simplify(text.strip())) > 0


def in_order(column, order: str):
    """Sort a column up ("asc") or down ("desc"). Missing values come last."""

    direction = column.desc() if order == "desc" else column.asc()
    return direction.nulls_last()


def simplify(value):
    return func.lower(func.unaccent(value))
