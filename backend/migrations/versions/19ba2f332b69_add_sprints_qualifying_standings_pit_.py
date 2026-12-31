"""add sprints qualifying standings pit stops

Revision ID: 19ba2f332b69
Revises: 83b82473a9e9
Create Date: 2026-12-31 11:39:30.109602

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '19ba2f332b69'
down_revision: Union[str, Sequence[str], None] = '83b82473a9e9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table('constructor_standings',
    sa.Column('constructor_id', sa.Integer(), nullable=False),
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('season_id', sa.Integer(), nullable=False),
    sa.Column('round', sa.Integer(), nullable=False),
    sa.Column('position', sa.Integer(), nullable=True),
    sa.Column('position_text', sa.String(length=30), nullable=False),
    sa.Column('points', sa.Numeric(precision=6, scale=2), nullable=False),
    sa.Column('wins', sa.Integer(), nullable=False),
    sa.ForeignKeyConstraint(['constructor_id'], ['constructors.id'], ),
    sa.ForeignKeyConstraint(['season_id'], ['seasons.id'], ),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('season_id', 'constructor_id', name='uq_season_constructor_standing')
    )
    op.create_index(op.f('ix_constructor_standings_constructor_id'), 'constructor_standings', ['constructor_id'], unique=False)
    op.create_table('driver_standings',
    sa.Column('driver_id', sa.Integer(), nullable=False),
    sa.Column('constructor_id', sa.Integer(), nullable=True),
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('season_id', sa.Integer(), nullable=False),
    sa.Column('round', sa.Integer(), nullable=False),
    sa.Column('position', sa.Integer(), nullable=True),
    sa.Column('position_text', sa.String(length=30), nullable=False),
    sa.Column('points', sa.Numeric(precision=6, scale=2), nullable=False),
    sa.Column('wins', sa.Integer(), nullable=False),
    sa.ForeignKeyConstraint(['constructor_id'], ['constructors.id'], ),
    sa.ForeignKeyConstraint(['driver_id'], ['drivers.id'], ),
    sa.ForeignKeyConstraint(['season_id'], ['seasons.id'], ),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('season_id', 'driver_id', name='uq_season_driver_standing')
    )
    op.create_index(op.f('ix_driver_standings_constructor_id'), 'driver_standings', ['constructor_id'], unique=False)
    op.create_index(op.f('ix_driver_standings_driver_id'), 'driver_standings', ['driver_id'], unique=False)
    op.create_table('pit_stops',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('race_id', sa.Integer(), nullable=False),
    sa.Column('driver_id', sa.Integer(), nullable=False),
    sa.Column('stop_number', sa.Integer(), nullable=False),
    sa.Column('lap', sa.Integer(), nullable=False),
    sa.Column('local_time', sa.Time(), nullable=True),
    sa.Column('duration_seconds', sa.Numeric(precision=8, scale=3), nullable=True),
    sa.ForeignKeyConstraint(['driver_id'], ['drivers.id'], ),
    sa.ForeignKeyConstraint(['race_id'], ['races.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('race_id', 'driver_id', 'stop_number', name='uq_race_driver_stop')
    )
    op.create_index(op.f('ix_pit_stops_driver_id'), 'pit_stops', ['driver_id'], unique=False)
    op.create_table('qualifying_results',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('race_id', sa.Integer(), nullable=False),
    sa.Column('driver_id', sa.Integer(), nullable=False),
    sa.Column('constructor_id', sa.Integer(), nullable=False),
    sa.Column('car_number', sa.Integer(), nullable=True),
    sa.Column('position', sa.Integer(), nullable=True),
    sa.Column('q1_time', sa.String(length=20), nullable=True),
    sa.Column('q2_time', sa.String(length=20), nullable=True),
    sa.Column('q3_time', sa.String(length=20), nullable=True),
    sa.ForeignKeyConstraint(['constructor_id'], ['constructors.id'], ),
    sa.ForeignKeyConstraint(['driver_id'], ['drivers.id'], ),
    sa.ForeignKeyConstraint(['race_id'], ['races.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('race_id', 'driver_id', name='uq_qualifying_driver_result')
    )
    op.create_index(op.f('ix_qualifying_results_constructor_id'), 'qualifying_results', ['constructor_id'], unique=False)
    op.create_index(op.f('ix_qualifying_results_driver_id'), 'qualifying_results', ['driver_id'], unique=False)
    op.create_table('sprint_results',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('race_id', sa.Integer(), nullable=False),
    sa.Column('driver_id', sa.Integer(), nullable=False),
    sa.Column('constructor_id', sa.Integer(), nullable=False),
    sa.Column('car_number', sa.Integer(), nullable=True),
    sa.Column('grid_position', sa.Integer(), nullable=True),
    sa.Column('finishing_position', sa.Integer(), nullable=True),
    sa.Column('position_text', sa.String(length=30), nullable=True),
    sa.Column('points', sa.Numeric(precision=6, scale=2), nullable=False),
    sa.Column('laps_completed', sa.Integer(), nullable=False),
    sa.Column('status', sa.String(length=100), nullable=True),
    sa.Column('race_time', sa.String(length=50), nullable=True),
    sa.Column('fastest_lap_rank', sa.Integer(), nullable=True),
    sa.Column('fastest_lap_time', sa.String(length=30), nullable=True),
    sa.Column('fastest_lap_speed', sa.Numeric(precision=8, scale=3), nullable=True),
    sa.ForeignKeyConstraint(['constructor_id'], ['constructors.id'], ),
    sa.ForeignKeyConstraint(['driver_id'], ['drivers.id'], ),
    sa.ForeignKeyConstraint(['race_id'], ['races.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('race_id', 'driver_id', name='uq_sprint_driver_result')
    )
    op.create_index(op.f('ix_sprint_results_constructor_id'), 'sprint_results', ['constructor_id'], unique=False)
    op.create_index(op.f('ix_sprint_results_driver_id'), 'sprint_results', ['driver_id'], unique=False)
    op.drop_constraint(op.f('race_results_race_id_fkey'), 'race_results', type_='foreignkey')
    op.create_foreign_key('race_results_race_id_fkey', 'race_results', 'races', ['race_id'], ['id'], ondelete='CASCADE')
    # Keep the log rows written before this change: they all imported results.
    op.add_column('import_runs', sa.Column('dataset', sa.String(length=30), nullable=False, server_default='results'))
    op.alter_column('import_runs', 'dataset', server_default=None)
    op.alter_column('import_runs', 'results_saved', new_column_name='rows_saved')
    op.drop_column('import_runs', 'races_saved')


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_constraint('race_results_race_id_fkey', 'race_results', type_='foreignkey')
    op.create_foreign_key(op.f('race_results_race_id_fkey'), 'race_results', 'races', ['race_id'], ['id'])
    op.drop_index(op.f('ix_sprint_results_driver_id'), table_name='sprint_results')
    op.drop_index(op.f('ix_sprint_results_constructor_id'), table_name='sprint_results')
    op.drop_table('sprint_results')
    op.drop_index(op.f('ix_qualifying_results_driver_id'), table_name='qualifying_results')
    op.drop_index(op.f('ix_qualifying_results_constructor_id'), table_name='qualifying_results')
    op.drop_table('qualifying_results')
    op.drop_index(op.f('ix_pit_stops_driver_id'), table_name='pit_stops')
    op.drop_table('pit_stops')
    op.drop_index(op.f('ix_driver_standings_driver_id'), table_name='driver_standings')
    op.drop_index(op.f('ix_driver_standings_constructor_id'), table_name='driver_standings')
    op.drop_table('driver_standings')
    op.drop_index(op.f('ix_constructor_standings_constructor_id'), table_name='constructor_standings')
    op.drop_table('constructor_standings')
    op.add_column('import_runs', sa.Column('races_saved', sa.Integer(), nullable=False, server_default='0'))
    op.alter_column('import_runs', 'races_saved', server_default=None)
    op.alter_column('import_runs', 'rows_saved', new_column_name='results_saved')
    op.drop_column('import_runs', 'dataset')
