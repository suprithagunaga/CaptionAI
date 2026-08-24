import sqlite3
from datetime import datetime

DATABASE = "captions.db"


def get_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS caption_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL,
            caption TEXT NOT NULL,
            prompt TEXT,
            mode TEXT NOT NULL,
            generation_time REAL,
            image_url TEXT,
            created_at TEXT NOT NULL
        )
    """)

    columns = connection.execute(
        "PRAGMA table_info(caption_history)"
    ).fetchall()

    column_names = [column["name"] for column in columns]

    if "image_url" not in column_names:
        connection.execute(
            "ALTER TABLE caption_history ADD COLUMN image_url TEXT"
        )

    connection.commit()
    connection.close()


def save_caption(
    filename,
    caption,
    prompt,
    mode,
    generation_time,
    image_url=None
):
    connection = get_connection()

    created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    connection.execute("""
        INSERT INTO caption_history (
            filename,
            caption,
            prompt,
            mode,
            generation_time,
            image_url,
            created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        filename,
        caption,
        prompt,
        mode,
        generation_time,
        image_url,
        created_at
    ))

    connection.commit()
    connection.close()


def get_history():
    connection = get_connection()

    history = connection.execute("""
        SELECT *
        FROM caption_history
        ORDER BY id DESC
    """).fetchall()

    connection.close()

    return [dict(item) for item in history]


def get_caption_by_id(caption_id):
    connection = get_connection()

    caption = connection.execute(
        "SELECT * FROM caption_history WHERE id = ?",
        (caption_id,)
    ).fetchone()

    connection.close()

    return dict(caption) if caption else None


def delete_caption(caption_id):
    connection = get_connection()

    connection.execute(
        "DELETE FROM caption_history WHERE id = ?",
        (caption_id,)
    )

    connection.commit()
    connection.close()


def clear_history():
    connection = get_connection()

    connection.execute("DELETE FROM caption_history")

    connection.commit()
    connection.close()