import sqlite3
import os

db_path = os.path.join("instance", "database.db")  # update if you use a different DB file name

if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("DROP TABLE IF EXISTS alembic_version")
    conn.commit()
    conn.close()
    print("✅ Dropped alembic_version table directly from SQLite.")
else:
    print("❌ No database found at:", db_path)
