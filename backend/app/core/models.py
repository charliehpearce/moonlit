from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class Record(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        allow_inf_nan=False,
        str_min_length=1,
        alias_generator=to_camel,
        validate_by_name=True,
        serialize_by_alias=True,
    )
