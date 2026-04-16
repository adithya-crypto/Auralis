from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db_session
from app.schemas.chat import ChatQueryRequest, ChatQueryResponse
from app.services.query_service import QueryService, QueryServiceError, get_query_service
from app.services.retrieval_service import NoReadyDocumentsError


router = APIRouter(prefix="/chat", tags=["chat"])

DbSession = Annotated[Session, Depends(get_db_session)]
QueryServiceDep = Annotated[QueryService, Depends(get_query_service)]


@router.post("/query", response_model=ChatQueryResponse)
def query_chat(
    request: ChatQueryRequest,
    db: DbSession,
    query_service: QueryServiceDep,
) -> ChatQueryResponse:
    try:
        return query_service.query(db, request)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    except NoReadyDocumentsError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc
    except QueryServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
