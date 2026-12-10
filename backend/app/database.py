
import sqlite3

from app.config import DATABASE_PATH


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def init_db():
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS password_resets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                token_hash TEXT NOT NULL UNIQUE,
                expires_at TEXT NOT NULL,
                used INTEGER NOT NULL DEFAULT 0,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
            """
        )

        connection.commit()


def get_user_by_email(email: str):
    with get_connection() as connection:
        return connection.execute(
            """
            SELECT id, full_name, email, password_hash, created_at
            FROM users
            WHERE email = ?
            """,
            (email,),
        ).fetchone()


def get_user_by_id(user_id: int):
    with get_connection() as connection:
        return connection.execute(
            """
            SELECT id, full_name, email, created_at
            FROM users
            WHERE id = ?
            """,
            (user_id,),
        ).fetchone()


def create_user(full_name: str, email: str, password_hash: str):
    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO users (full_name, email, password_hash)
            VALUES (?, ?, ?)
            """,
            (full_name, email, password_hash),
        )

        connection.commit()
        return cursor.lastrowid


def create_password_reset(user_id: int, token_hash: str, expires_at: str):
    with get_connection() as connection:
        # Only the newest link should work
        connection.execute(
            "UPDATE password_resets SET used = 1 WHERE user_id = ?", (user_id,)
        )
        connection.execute(
            """
            INSERT INTO password_resets (user_id, token_hash, expires_at)
            VALUES (?, ?, ?)
            """,
            (user_id, token_hash, expires_at),
        )
        connection.commit()


def get_password_reset(token_hash: str):
    with get_connection() as connection:
        return connection.execute(
            """
            SELECT id, user_id, expires_at, used
            FROM password_resets
            WHERE token_hash = ?
            """,
            (token_hash,),
        ).fetchone()


def complete_password_reset(reset_id: int, user_id: int, password_hash: str):
    with get_connection() as connection:
        connection.execute(
            "UPDATE users SET password_hash = ? WHERE id = ?",
            (password_hash, user_id),
        )
        connection.execute(
            "UPDATE password_resets SET used = 1 WHERE user_id = ?", (user_id,)
        )
        connection.commit()
