import mysql.connector
from mysql.connector import pooling
from config import Config

_pool = None

def get_pool():
    global _pool
    if _pool is None:
        _pool = pooling.MySQLConnectionPool(
            pool_name="shareplate_pool", pool_size=5,
            host=Config.MYSQL_HOST, user=Config.MYSQL_USER,
            password=Config.MYSQL_PASSWORD, database=Config.MYSQL_DATABASE
        )
    return _pool

def get_connection():
    return get_pool().get_connection()
