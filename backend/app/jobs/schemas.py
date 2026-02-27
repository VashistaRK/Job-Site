import json
from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
from datetime import datetime
from decimal import Decimal
from app.models import EmploymentType, JobStatus


class JobCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: str = Field(..., min_length=1)
    role: Optional[str] = None
    responsibilities: Optional[List[str]] = None
    requirements: Optional[List[str]] = None
    location: Optional[str] = Field(None, max_length=255)
    employment_type: EmploymentType
    salary_min: Optional[Decimal] = Field(None, ge=0)
    salary_max: Optional[Decimal] = Field(None, ge=0)
    required_skills: Optional[str] = None
    company_id: int


class JobUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = Field(None, min_length=1)
    role: Optional[str] = None
    responsibilities: Optional[List[str]] = None
    requirements: Optional[List[str]] = None
    location: Optional[str] = Field(None, max_length=255)
    employment_type: Optional[EmploymentType] = None
    salary_min: Optional[Decimal] = Field(None, ge=0)
    salary_max: Optional[Decimal] = Field(None, ge=0)
    required_skills: Optional[str] = None
    status: Optional[JobStatus] = None


class JobResponse(BaseModel):
    id: int
    title: str
    description: str
    role: Optional[str] = None
    responsibilities: Optional[List[str]] = None
    requirements: Optional[List[str]] = None
    location: Optional[str] = None
    employment_type: EmploymentType
    salary_min: Optional[Decimal] = None
    salary_max: Optional[Decimal] = None
    required_skills: Optional[str] = None
    company_id: int
    status: JobStatus
    created_at: datetime

    @field_validator("responsibilities", "requirements", mode="before")
    @classmethod
    def parse_json_list(cls, v):
        if v is None:
            return None
        if isinstance(v, str):
            try:
                parsed = json.loads(v)
                if isinstance(parsed, list):
                    return parsed
            except (json.JSONDecodeError, TypeError):
                pass
            return [item.strip() for item in v.split("\n") if item.strip()]
        return v

    class Config:
        from_attributes = True


class CompanyInfo(BaseModel):
    id: int
    name: str
    description: Optional[str] = None

    class Config:
        from_attributes = True


class JobWithCompanyResponse(BaseModel):
    id: int
    title: str
    description: str
    role: Optional[str] = None
    responsibilities: Optional[List[str]] = None
    requirements: Optional[List[str]] = None
    location: Optional[str] = None
    employment_type: EmploymentType
    salary_min: Optional[Decimal] = None
    salary_max: Optional[Decimal] = None
    required_skills: Optional[str] = None
    company_id: int
    company: CompanyInfo
    status: JobStatus
    created_at: datetime

    @field_validator("responsibilities", "requirements", mode="before")
    @classmethod
    def parse_json_list(cls, v):
        if v is None:
            return None
        if isinstance(v, str):
            try:
                parsed = json.loads(v)
                if isinstance(parsed, list):
                    return parsed
            except (json.JSONDecodeError, TypeError):
                pass
            return [item.strip() for item in v.split("\n") if item.strip()]
        return v

    class Config:
        from_attributes = True
