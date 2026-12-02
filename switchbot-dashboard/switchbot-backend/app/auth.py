"""管理系 API 用の認証依存。

`ADMIN_API_TOKEN` が未設定の場合は fail-closed（エンドポイントを無効化）とする。
他の管理系エンドポイントでも `Depends(require_admin_token)` で再利用できる。
"""

import hmac
import os
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

ADMIN_API_TOKEN_ENV = "ADMIN_API_TOKEN"

_bearer_scheme = HTTPBearer(auto_error=False)


def get_admin_api_token() -> str:
    return os.getenv(ADMIN_API_TOKEN_ENV, "").strip()


async def require_admin_token(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer_scheme),
) -> None:
    expected = get_admin_api_token()
    if not expected:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="This endpoint is disabled: ADMIN_API_TOKEN is not configured",
        )

    if credentials is None or credentials.scheme.lower() != "bearer" or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not hmac.compare_digest(credentials.credentials.encode("utf-8"), expected.encode("utf-8")):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid admin token",
        )
