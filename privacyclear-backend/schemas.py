from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, model_validator


USERNAME_RE = r"^[A-Za-z0-9_]{3,30}$"


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    username: str | None = Field(default=None, pattern=USERNAME_RE)


class UsernameIn(BaseModel):
    username: str = Field(pattern=USERNAME_RE)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: int
    email: EmailStr
    username: str | None = None
    is_admin: bool
    model_config = {"from_attributes": True}


class Finding(BaseModel):
    category: str
    severity: Literal["low", "medium", "high"]
    title: str
    detail: str
    excerpt: str | None = None


class AnalyzeIn(BaseModel):
    url: str | None = Field(default=None, max_length=2048)
    text: str | None = None

    @model_validator(mode="after")
    def one_source(self):
        if bool(self.url) == bool(self.text):
            raise ValueError("Provide exactly one of 'url' or 'text'.")
        return self


class AnalysisOut(BaseModel):
    id: int
    source_url: str | None
    domain: str | None
    score: int
    grade: str
    summary: str
    findings: list[Finding]
    engine: str
    created_at: datetime
    cached: bool = False
    model_config = {"from_attributes": True}


class ArticleIn(BaseModel):
    slug: str = Field(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=200)
    title: str = Field(max_length=300)
    body: str
    published: bool = True


class ArticleOut(ArticleIn):
    id: int
    created_at: datetime
    model_config = {"from_attributes": True}
