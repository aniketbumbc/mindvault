"""Request and response shapes for /auth/* and /me."""

import uuid
from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, EmailStr, StringConstraints

# Upper limit keeps Argon2 hashing cheap for absurdly long inputs.
Password = Annotated[str, StringConstraints(min_length=8, max_length=15)]
Name = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)
]


class RegisterIn(BaseModel):
    email: EmailStr
    name: Name
    password: Password


class LoginIn(BaseModel):
    email: EmailStr
    # No length rules on login: a wrong password just fails with 401.
    password: Annotated[str, StringConstraints(min_length=1, max_length=128)]


class ForgotPasswordIn(BaseModel):
    email: EmailStr


class ResetPasswordIn(BaseModel):
    # The token from the email link (secrets.token_urlsafe(32) is 43 characters).
    token: Annotated[str, StringConstraints(min_length=1, max_length=200)]
    new_password: Password  # same rules as sign-up


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)  # build from the User model

    id: uuid.UUID
    email: str
    name: str
    created_at: datetime
