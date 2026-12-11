
import json
import sqlite3
from datetime import datetime, timedelta, timezone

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

        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS profiles (
                user_id INTEGER PRIMARY KEY,
                age INTEGER NOT NULL,
                gender TEXT NOT NULL,
                height_cm REAL NOT NULL,
                weight_kg REAL NOT NULL,
                goal TEXT NOT NULL,
                experience TEXT NOT NULL,
                activity_level TEXT NOT NULL,
                equipment TEXT NOT NULL,
                diet_type TEXT NOT NULL,
                injuries TEXT NOT NULL,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
            """
        )

        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS gym_checkins (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                checked_in_at TEXT NOT NULL,
                checked_out_at TEXT,
                checkout_reason TEXT,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
            """
        )
        connection.execute(
            """
            CREATE UNIQUE INDEX IF NOT EXISTS one_open_gym_checkin_per_user
            ON gym_checkins(user_id) WHERE checked_out_at IS NULL
            """
        )

        connection.commit()


def _expire_gym_checkins(now: datetime):
    cutoff = now - timedelta(hours=3)
    with get_connection() as connection:
        active = connection.execute(
            "SELECT id, checked_in_at FROM gym_checkins WHERE checked_out_at IS NULL"
        ).fetchall()
        for row in active:
            checked_in_at = datetime.fromisoformat(row["checked_in_at"])
            if checked_in_at <= cutoff:
                auto_checkout = checked_in_at + timedelta(hours=3)
                connection.execute(
                    """
                    UPDATE gym_checkins
                    SET checked_out_at = ?, checkout_reason = 'automatic'
                    WHERE id = ? AND checked_out_at IS NULL
                    """,
                    (auto_checkout.isoformat(), row["id"]),
                )
        connection.commit()


def get_gym_occupancy(user_id: int):
    now = datetime.now(timezone.utc)
    _expire_gym_checkins(now)
    with get_connection() as connection:
        count = connection.execute(
            "SELECT COUNT(*) AS total FROM gym_checkins WHERE checked_out_at IS NULL"
        ).fetchone()["total"]
        row = connection.execute(
            """
            SELECT checked_in_at
            FROM gym_checkins
            WHERE user_id = ? AND checked_out_at IS NULL
            ORDER BY id DESC LIMIT 1
            """,
            (user_id,),
        ).fetchone()
    return {
        "member_count": count,
        "is_checked_in": bool(row),
        "checked_in_at": row["checked_in_at"] if row else None,
        "auto_checkout_at": (datetime.fromisoformat(row["checked_in_at"]) + timedelta(hours=3)).isoformat() if row else None,
        "updated_at": now.isoformat(),
    }


def create_gym_checkin(user_id: int):
    now = datetime.now(timezone.utc)
    _expire_gym_checkins(now)
    try:
        with get_connection() as connection:
            current = connection.execute(
                "SELECT checked_in_at FROM gym_checkins WHERE user_id = ? AND checked_out_at IS NULL",
                (user_id,),
            ).fetchone()
            if current:
                return False
            connection.execute(
                "INSERT INTO gym_checkins (user_id, checked_in_at) VALUES (?, ?)",
                (user_id, now.isoformat()),
            )
            connection.commit()
    except sqlite3.IntegrityError:
        return False
    return True


def end_gym_checkin(user_id: int):
    now = datetime.now(timezone.utc)
    _expire_gym_checkins(now)
    with get_connection() as connection:
        cursor = connection.execute(
            """
            UPDATE gym_checkins SET checked_out_at = ?, checkout_reason = 'member'
            WHERE user_id = ? AND checked_out_at IS NULL
            """,
            (now.isoformat(), user_id),
        )
        connection.commit()
    return cursor.rowcount > 0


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


def get_profile(user_id: int):
    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM profiles WHERE user_id = ?", (user_id,)
        ).fetchone()

    if not row:
        return None

    profile = dict(row)
    profile.pop("user_id")
    profile["equipment"] = json.loads(profile["equipment"])
    profile["injuries"] = json.loads(profile["injuries"])
    return profile


def save_profile(user_id: int, data: dict):
    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO profiles (
                user_id, age, gender, height_cm, weight_kg, goal, experience,
                activity_level, equipment, diet_type, injuries
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
                age = excluded.age,
                gender = excluded.gender,
                height_cm = excluded.height_cm,
                weight_kg = excluded.weight_kg,
                goal = excluded.goal,
                experience = excluded.experience,
                activity_level = excluded.activity_level,
                equipment = excluded.equipment,
                diet_type = excluded.diet_type,
                injuries = excluded.injuries,
                updated_at = CURRENT_TIMESTAMP
            """,
            (
                user_id,
                data["age"],
                data["gender"],
                data["height_cm"],
                data["weight_kg"],
                data["goal"],
                data["experience"],
                data["activity_level"],
                json.dumps(data["equipment"]),
                data["diet_type"],
                json.dumps(data["injuries"]),
            ),
        )
        connection.commit()
