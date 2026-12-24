from pydantic import BaseModel, ConfigDict


class ApiModel(BaseModel):
    """Base for API shapes. JSON field names are snake_case, same as in Python."""

    model_config = ConfigDict(from_attributes=True)
