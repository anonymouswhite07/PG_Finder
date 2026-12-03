from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import require_role
from app.core.database import get_db
from app.models.user import User, UserProfile
from app.schemas.user import UserProfileResponse, UserProfileUpdate

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserProfileResponse)
def get_my_profile(
    current_user: User = Depends(require_role("user")),
    db: Session = Depends(get_db),
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User profile not found.")
    return UserProfileResponse(
        user_id=current_user.id,
        email=current_user.email,
        role=current_user.role,
        full_name=profile.full_name,
        dob=profile.dob,
        address=profile.address,
        phone=profile.phone,
        gender=profile.gender,
        occupation=profile.occupation,
        college_name=profile.college_name,
        course_degree=profile.course_degree,
        year_of_study=profile.year_of_study,
        years_of_experience=profile.years_of_experience,
        company_name=profile.company_name,
        created_at=profile.created_at,
    )


@router.put("/me", response_model=UserProfileResponse)
def update_my_profile(
    payload: UserProfileUpdate,
    current_user: User = Depends(require_role("user")),
    db: Session = Depends(get_db),
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User profile not found.")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return UserProfileResponse(
        user_id=current_user.id,
        email=current_user.email,
        role=current_user.role,
        full_name=profile.full_name,
        dob=profile.dob,
        address=profile.address,
        phone=profile.phone,
        gender=profile.gender,
        occupation=profile.occupation,
        college_name=profile.college_name,
        course_degree=profile.course_degree,
        year_of_study=profile.year_of_study,
        years_of_experience=profile.years_of_experience,
        company_name=profile.company_name,
        created_at=profile.created_at,
    )
