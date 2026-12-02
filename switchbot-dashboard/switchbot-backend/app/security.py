import os
import secrets

from fastapi import Header, HTTPException


def require_admin_token(authorization: str = Header(default="")) -> None:
    expected = os.getenv("ADMIN_API_TOKEN", "")
    if not expected:
        raise HTTPException(status_code=503, detail="Admin API is disabled")
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not secrets.compare_digest(token, expected):
        raise HTTPException(status_code=401, detail="Unauthorized")
