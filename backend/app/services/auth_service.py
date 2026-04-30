from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.user import UserCreate, TokenData

# ===== CONFIGURATION =====
SECRET_KEY = "your-secret-key-change-this-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# CryptContext handles all password hashing logic
# bcrypt is the hashing algorithm — industry standard
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class AuthService:
    """
    OOP: Encapsulation — all authentication logic lives in this one class.
    Nothing outside needs to know HOW we hash passwords or verify tokens.
    They just call the methods.
    """

    # ===== PASSWORD METHODS =====

    @staticmethod
    def hash_password(plain_password: str) -> str:
        """Convert plain text password to hashed version"""
        return pwd_context.hash(plain_password)

    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """Check if plain password matches the stored hash"""
        return pwd_context.verify(plain_password, hashed_password)

    # ===== JWT TOKEN METHODS =====

    @staticmethod
    def create_access_token(data: dict) -> str:
        """
        Create a JWT token.
        Token contains: username + expiry time
        Think of it like a 'temporary ID card' that expires in 30 mins
        """
        to_encode = data.copy()
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        to_encode.update({"exp": expire})
        return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

    @staticmethod
    def verify_token(token: str) -> TokenData | None:
        """
        Decode and verify a JWT token.
        Returns the username stored inside the token, or None if invalid.
        """
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            username: str = payload.get("sub")
            if username is None:
                return None
            return TokenData(username=username)
        except JWTError:
            return None

    # ===== USER DB METHODS =====

    @staticmethod
    def get_user_by_username(db: Session, username: str) -> User | None:
        """Fetch a user from DB by username"""
        return db.query(User).filter(User.username == username).first()

    @staticmethod
    def get_user_by_email(db: Session, email: str) -> User | None:
        """Fetch a user from DB by email"""
        return db.query(User).filter(User.email == email).first()

    @staticmethod
    def register_user(db: Session, user_data: UserCreate) -> User:
        """
        Register a new user.
        Steps: validate → hash password → save to DB
        """
        # Hash the password before storing — NEVER store plain text
        hashed = AuthService.hash_password(user_data.password)

        new_user = User(
            username=user_data.username,
            email=user_data.email,
            hashed_password=hashed
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)  # refresh to get the auto-generated id
        return new_user

    @staticmethod
    def authenticate_user(db: Session, username: str, password: str) -> User | None:
        """
        Verify username + password.
        Returns User object if valid, None if invalid.
        """
        user = AuthService.get_user_by_username(db, username)
        if not user:
            return None
        if not AuthService.verify_password(password, user.hashed_password):
            return None
        return user