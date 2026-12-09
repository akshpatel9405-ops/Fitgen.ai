
from pydantic import BaseModel, ConfigDict


class User(BaseModel):
    id: int
    full_name: str
    email: str
    created_at: str

    model_config = ConfigDict(from_attributes=True)
