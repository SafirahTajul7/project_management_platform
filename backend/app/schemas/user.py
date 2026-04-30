from pydantic import BaseModel, EmailStr
from datetime import datetime


# Data yang diperlukan masa REGISTER
class UserCreate(BaseModel):
    username: str
    email: str
    password: str


# Data yang diperlukan masa LOGIN
class UserLogin(BaseModel):
    username: str
    password: str


# Data yang kita RETURN balik ke frontend (NEVER include password)
class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime

    # This tells Pydantic: "read data from ORM object, not just plain dict"
    model_config = {"from_attributes": True}


# Token yang kita bagi lepas login berjaya
class Token(BaseModel):
    access_token: str
    token_type: str


# Data yang tersimpan dalam token tu sendiri
class TokenData(BaseModel):
    username: str | None = None