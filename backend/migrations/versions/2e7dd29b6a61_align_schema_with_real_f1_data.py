"""align schema with real f1 data

Revision ID: 2e7dd29b6a61
Revises: d86a61d040da
Create Date: 2026-12-31 10:55:57.365628

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '2e7dd29b6a61'
down_revision: Union[str, Sequence[str], None] = 'd86a61d040da'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.alter_column('drivers', 'date_of_birth',
               existing_type=sa.VARCHAR(length=10),
               type_=sa.Date(),
               existing_nullable=True,
               # PostgreSQL does not turn text into a date by itself.
               postgresql_using='date_of_birth::date')
    op.drop_constraint(op.f('drivers_code_key'), 'drivers', type_='unique')
    op.add_column('race_results', sa.Column('car_number', sa.Integer(), nullable=True))
    op.drop_constraint(op.f('uq_race_driver_result'), 'race_results', type_='unique')
    op.create_index(op.f('ix_race_results_constructor_id'), 'race_results', ['constructor_id'], unique=False)
    op.create_index(op.f('ix_race_results_driver_id'), 'race_results', ['driver_id'], unique=False)
    op.create_unique_constraint('uq_race_driver_car_result', 'race_results', ['race_id', 'driver_id', 'car_number'], postgresql_nulls_not_distinct=True)
    op.create_index(op.f('ix_races_circuit_id'), 'races', ['circuit_id'], unique=False)


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index(op.f('ix_races_circuit_id'), table_name='races')
    op.drop_constraint('uq_race_driver_car_result', 'race_results', type_='unique')
    op.drop_index(op.f('ix_race_results_driver_id'), table_name='race_results')
    op.drop_index(op.f('ix_race_results_constructor_id'), table_name='race_results')
    op.create_unique_constraint(op.f('uq_race_driver_result'), 'race_results', ['race_id', 'driver_id'], postgresql_nulls_not_distinct=False)
    op.drop_column('race_results', 'car_number')
    op.create_unique_constraint(op.f('drivers_code_key'), 'drivers', ['code'], postgresql_nulls_not_distinct=False)
    op.alter_column('drivers', 'date_of_birth',
               existing_type=sa.Date(),
               type_=sa.VARCHAR(length=10),
               existing_nullable=True)
