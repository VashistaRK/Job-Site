"""add role, responsibilities, requirements to jobs

Revision ID: 004
Revises: 003
Create Date: 2025-02-27

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '004'
down_revision = '003'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('jobs', sa.Column('role', sa.Text(), nullable=True))
    op.add_column('jobs', sa.Column('responsibilities', sa.Text(), nullable=True))
    op.add_column('jobs', sa.Column('requirements', sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column('jobs', 'requirements')
    op.drop_column('jobs', 'responsibilities')
    op.drop_column('jobs', 'role')
