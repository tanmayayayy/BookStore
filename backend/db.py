import psycopg2
from psycopg2 import pool
import os
from dotenv import load_dotenv

load_dotenv()

# Database connection parameters
DB_NAME = os.getenv("DB_NAME", "bookstore_db")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASS = os.getenv("DB_PASS", "password")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5432")

# Connection pool
try:
    connection_pool = psycopg2.pool.SimpleConnectionPool(
        1, 10,
        database=DB_NAME,
        user=DB_USER,
        password=DB_PASS,
        host=DB_HOST,
        port=DB_PORT
    )
    if connection_pool:
        print("Connection pool created successfully")
except Exception as e:
    print(f"Error creating connection pool: {e}")

def get_connection():
    return connection_pool.getconn()

def release_connection(conn):
    connection_pool.putconn(conn)

def execute_query(query, params=None, fetch=False):
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(query, params)
            if fetch:
                result = cursor.fetchall()
                # Get column names
                colnames = [desc[0] for desc in cursor.description]
                return [dict(zip(colnames, row)) for row in result]
            conn.commit()
            return True
    except Exception as e:
        conn.rollback()
        print(f"Database error: {e}")
        raise e
    finally:
        release_connection(conn)

def execute_transaction(queries_with_params):
    """
    Executes multiple queries in a single transaction.
    queries_with_params: List of (query_string, params_tuple)
    """
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            for query, params in queries_with_params:
                cursor.execute(query, params)
        conn.commit()
        return True
    except Exception as e:
        conn.rollback()
        print(f"Transaction error: {e}")
        raise e
    finally:
        release_connection(conn)
