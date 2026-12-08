
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from clustering import cluster_questions
from kb_comparison import compare_with_knowledge_base
from article_generator import generate_article_draft
from faq_generator import generate_faqs
from workflow import run_agent
from query_log_analysis import (
    generate_synthetic_query_logs,
    detect_misindexed_articles
)

import pandas as pd
import io


app = FastAPI(
    title="Ziro KB Gap Detector API",
    description="AI-powered Knowledge Base Gap Detection Agent",
    version="1.0.0"
)


# React frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Ziro KB Gap Detector Backend is running!",
        "status": "success"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Ziro KB Gap Detector"
    }


# Upload support tickets
@app.post("/upload/tickets")
async def upload_tickets(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file."
        )

    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))

        required_columns = [
            "ticket_id",
            "customer_question",
            "agent_notes",
            "resolution_summary",
            "handle_time_minutes",
            "kb_helpful"
        ]

        missing = [
            column for column in required_columns
            if column not in df.columns
        ]

        if missing:
            raise HTTPException(
                status_code=400,
                detail=f"Missing required columns: {missing}"
            )

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="The uploaded CSV contains no tickets."
            )

        df["handle_time_minutes"] = pd.to_numeric(
            df["handle_time_minutes"],
            errors="coerce"
        )

        if df["handle_time_minutes"].isna().any():
            raise HTTPException(
                status_code=400,
                detail="Handle time must contain valid numeric values."
            )

        unhelpful_values = [
            "no", "false", "unhelpful", "0"
        ]

        unhelpful = (
            df["kb_helpful"]
            .astype(str)
            .str.strip()
            .str.lower()
            .isin(unhelpful_values)
        )

        high_handle_time = df["handle_time_minutes"] > 20
        flagged = unhelpful | high_handle_time

        return {
            "status": "success",
            "message": "Support tickets uploaded successfully",
            "total_tickets": int(len(df)),
            "unhelpful_kb_tickets": int(unhelpful.sum()),
            "high_handle_time_tickets": int(high_handle_time.sum()),
            "flagged_tickets": int(flagged.sum()),
            "handle_time_threshold_minutes": 20,
            "preview": df.head(5).to_dict(orient="records")
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Could not process CSV: {str(e)}"
        )


@app.post("/analyze/clusters")
async def analyze_clusters(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file."
        )

    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))

        required_columns = [
            "customer_question",
            "handle_time_minutes",
            "kb_helpful"
        ]

        missing = [
            col for col in required_columns
            if col not in df.columns
        ]

        if missing:
            raise HTTPException(
                status_code=400,
                detail=f"Missing required columns: {missing}"
            )

        df["handle_time_minutes"] = pd.to_numeric(
            df["handle_time_minutes"],
            errors="coerce"
        )

        if df["handle_time_minutes"].isna().any():
            raise HTTPException(
                status_code=400,
                detail="Handle time must contain valid numeric values."
            )

        unhelpful = (
            df["kb_helpful"]
            .astype(str)
            .str.strip()
            .str.lower()
            .isin(["no", "false", "unhelpful", "0"])
        )

        high_handle_time = df["handle_time_minutes"] > 20
        flagged = df[unhelpful | high_handle_time]

        tickets = flagged.to_dict(orient="records")

        agent_result = run_agent(tickets)

        result = agent_result.get("clusters", {})

        return {
            "status": "success",
            "message": "Question clustering completed using LangGraph",
            "flagged_ticket_count": len(flagged),
            **result
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


# Compare customer questions with knowledge base
@app.post("/analyze/kb-comparison")
async def analyze_kb_comparison(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file."
        )

    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))

        required_columns = [
            "customer_question",
            "handle_time_minutes",
            "kb_helpful"
        ]

        missing = [
            col for col in required_columns
            if col not in df.columns
        ]

        if missing:
            raise HTTPException(
                status_code=400,
                detail=f"Missing columns: {missing}"
            )

        df["handle_time_minutes"] = pd.to_numeric(
            df["handle_time_minutes"],
            errors="coerce"
        )

        if df["handle_time_minutes"].isna().any():
            raise HTTPException(
                status_code=400,
                detail="Invalid handle time values."
            )

        unhelpful = (
            df["kb_helpful"]
            .astype(str)
            .str.strip()
            .str.lower()
            .isin(["no", "false", "unhelpful", "0"])
        )

        high_handle_time = df["handle_time_minutes"] > 20
        flagged = df[unhelpful | high_handle_time]

        questions = (
            flagged["customer_question"]
            .dropna()
            .astype(str)
            .tolist()
        )

        result = compare_with_knowledge_base(questions)

        return {
            "status": "success",
            "message": "Knowledge base comparison completed",
            "flagged_ticket_count": len(flagged),
            **result
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )
    
@app.post("/generate/article")
async def generate_kb_article(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))

        required_columns = [
            "customer_question",
            "handle_time_minutes",
            "kb_helpful"
        ]

        for column in required_columns:
            if column not in df.columns:
                raise HTTPException(
                    status_code=400,
                    detail=f"Missing required column: {column}"
                )

        df["handle_time_minutes"] = pd.to_numeric(
            df["handle_time_minutes"],
            errors="coerce"
        )

        kb_values = (
            df["kb_helpful"]
            .astype(str)
            .str.strip()
            .str.lower()
        )

        flagged = df[
            (kb_values.isin(["no", "false", "unhelpful", "0"]))
            | (df["handle_time_minutes"] > 20)
        ]

        questions = (
            flagged["customer_question"]
            .dropna()
            .astype(str)
            .tolist()
        )

        comparison_result = compare_with_knowledge_base(questions)

        article_result = generate_article_draft(comparison_result)

        return article_result

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
    
@app.post("/generate/faqs")
async def generate_faq_endpoint(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))

        required_columns = [
            "customer_question",
            "handle_time_minutes",
            "kb_helpful"
        ]

        for column in required_columns:
            if column not in df.columns:
                raise HTTPException(
                    status_code=400,
                    detail=f"Missing required column: {column}"
                )

        df["handle_time_minutes"] = pd.to_numeric(
            df["handle_time_minutes"],
            errors="coerce"
        )

        kb_values = (
            df["kb_helpful"]
            .astype(str)
            .str.strip()
            .str.lower()
        )

        flagged = df[
            (kb_values.isin(["no", "false", "unhelpful", "0"]))
            | (df["handle_time_minutes"] > 20)
        ]

        questions = (
            flagged["customer_question"]
            .dropna()
            .astype(str)
            .tolist()
        )

        comparison_result = compare_with_knowledge_base(questions)

        faq_result = generate_faqs(comparison_result)

        return faq_result

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
    
@app.post("/analyze/query-logs")
async def analyze_query_logs(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file."
        )

    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))

        required_columns = [
            "customer_question",
            "handle_time_minutes",
            "kb_helpful"
        ]

        missing = [
            column for column in required_columns
            if column not in df.columns
        ]

        if missing:
            raise HTTPException(
                status_code=400,
                detail=f"Missing required columns: {missing}"
            )

        df["handle_time_minutes"] = pd.to_numeric(
            df["handle_time_minutes"],
            errors="coerce"
        )

        if df["handle_time_minutes"].isna().any():
            raise HTTPException(
                status_code=400,
                detail="Handle time must contain valid numeric values."
            )

        kb_values = (
            df["kb_helpful"]
            .astype(str)
            .str.strip()
            .str.lower()
        )

        flagged = df[
            kb_values.isin(["no", "false", "unhelpful", "0"])
            | (df["handle_time_minutes"] > 20)
        ]

        tickets = flagged.to_dict(orient="records")

        logs = generate_synthetic_query_logs(tickets)
        result = detect_misindexed_articles(logs)

        return {
            "status": "success",
            "message": "Synthetic KB query-log analysis completed",
            **result
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )



