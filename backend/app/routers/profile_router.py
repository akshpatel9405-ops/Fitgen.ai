from fastapi import APIRouter, Depends

from app.database import get_profile, save_profile
from app.dependencies import get_current_user
from app.schemas.profile_schema import ProfileRequest
from app.services.rules_engine import calculate_targets

router = APIRouter(prefix="/profile", tags=["Profile"])


def _response(profile):
    if not profile:
        return {"profile": None, "targets": None}
    return {"profile": profile, "targets": calculate_targets(profile)}


@router.get("")
def read_profile(user=Depends(get_current_user)):
    return _response(get_profile(user["id"]))


@router.put("")
def update_profile(payload: ProfileRequest, user=Depends(get_current_user)):
    save_profile(user["id"], payload.model_dump())
    return _response(get_profile(user["id"]))
