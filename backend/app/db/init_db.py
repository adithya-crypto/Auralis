from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine

from app.db.base import Base


def initialize_database(engine: Engine) -> None:
    Base.metadata.create_all(bind=engine)

    inspector = inspect(engine)
    if "documents" not in inspector.get_table_names():
        return

    document_columns = {column["name"] for column in inspector.get_columns("documents")}
    with engine.begin() as connection:
        if "page_count" not in document_columns:
            connection.execute(text("ALTER TABLE documents ADD COLUMN page_count INTEGER"))
