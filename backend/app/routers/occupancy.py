from fastapi import APIRouter, Depends

from app.database import create_gym_checkin, end_gym_checkin, get_gym_occupancy
from app.dependencies import get_current_user

router = APIRouter(prefix="/occupancy", tags=["Gym occupancy"])


@router.get("")
def read_occupancy(user=Depends(get_current_user)):
    return get_gym_occupancy(user["id"])


@router.post("/check-in")
def check_in(user=Depends(get_current_user)):
    created = create_gym_checkin(user["id"])
    result = get_gym_occupancy(user["id"])
    result["message"] = "You are checked in." if created else "You are already checked in."
    return result


@router.post("/check-out")
def check_out(user=Depends(get_current_user)):
    ended = end_gym_checkin(user["id"])
    result = get_gym_occupancy(user["id"])
    result["message"] = "You are checked out." if ended else "You were not checked in."
    return result
