from fastapi import APIRouter

from app.deps import CurrentUser
from app.schemas.auth import UserOut

router = APIRouter(tags=["me"])


@router.get("/me", responses={401: {"description": "Missing or invalid token"}})
async def me(user: CurrentUser) -> UserOut:
    """The logged-in user."""
    return UserOut.model_validate(user)
