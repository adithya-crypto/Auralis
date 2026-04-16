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
        for column_name, ddl in {
            "page_count": "ALTER TABLE documents ADD COLUMN page_count INTEGER",
        }.items():
            if column_name not in document_columns:
                connection.execute(text(ddl))

        connection.execute(
            text(
                """
                UPDATE documents
                SET status = 'failed',
                    error_message = 'Ingestion was interrupted before completion. Retry ingestion.'
                WHERE status = 'processing'
                """
            )
        )
