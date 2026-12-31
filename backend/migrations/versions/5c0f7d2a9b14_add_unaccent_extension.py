"""add unaccent extension

Revision ID: 5c0f7d2a9b14
Revises: 19ba2f332b69
Create Date: 2026-12-31 13:30:00

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = '5c0f7d2a9b14'
down_revision: Union[str, Sequence[str], None] = '19ba2f332b69'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add a PostgreSQL function that removes accents, used by the search."""
    op.execute("CREATE EXTENSION IF NOT EXISTS unaccent")


def downgrade() -> None:
    op.execute("DROP EXTENSION IF EXISTS unaccent")
