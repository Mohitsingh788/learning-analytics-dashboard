from pydantic import BaseModel


class StudentRecord(BaseModel):
    student_id: str
    student_name: str | None = None
    topic: str | None = None
    assessment_date: str | None = None
    score: float
    max_score: float | None = None


class SchemaInfo(BaseModel):
    layout: str  # "long" or "wide"
    columns: list[str]
    detected_topics: list[str]
