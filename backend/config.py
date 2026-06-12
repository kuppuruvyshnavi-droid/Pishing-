import os
from datetime import timedelta
from dotenv import load_dotenv

# Load environmental variables from .env if present
load_dotenv()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'phishguard_super_secret_key_1337')
    
    # Database configuration - fall back to SQLite locally
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', 'sqlite:///phishguard.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # JWT configuration
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'jwt_phishguard_secret_token_signature')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
