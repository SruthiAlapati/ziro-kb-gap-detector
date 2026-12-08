
# Ziro KB Gap Detector Agent

An AI-powered Knowledge Base Gap Detection system that analyzes customer support tickets, identifies repeated unanswered questions, detects knowledge base gaps, and generates draft knowledge articles and FAQs.

## Features

- Upload and analyze support ticket CSV files.
- Identify tickets with unhelpful KB responses or high handling time.
- Cluster similar customer questions using Sentence Transformers.
- Compare customer questions with existing knowledge base articles.
- Identify missing and incomplete knowledge topics.
- Analyze synthetic search query logs for indexing issues.
- Generate Markdown knowledge article drafts.
- Generate FAQs with answers and review status.
- Interactive dashboard with ticket metrics.
- Safe handling of invalid CSV files and empty datasets.

## Technology Stack

**Frontend:** React, Vite, Tailwind CSS, Recharts, Lucide React

**Backend:** Python, FastAPI, Pandas, Scikit-learn, Sentence Transformers, LangGraph

## Project Structure

```text
ziro-kb-gap-detector/
├── backend/
│   ├── knowledge_base/
│   ├── main.py
│   ├── clustering.py
│   ├── kb_comparison.py
│   ├── article_generator.py
│   ├── faq_generator.py
│   ├── query_log_analysis.py
│   └── workflow.py
├── frontend/
├── .gitignore
└── README.md
```

## Setup Instructions

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ziro-kb-gap-detector
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Backend: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## Input CSV Format

The uploaded CSV must contain:

- ticket_id
- customer_question
- agent_notes
- resolution_summary
- handle_time_minutes
- kb_helpful

## Analysis Workflow

1. Upload support tickets.
2. Identify unhelpful KB responses and high handle-time tickets.
3. Cluster repeated customer questions.
4. Compare questions against existing KB articles.
5. Identify missing and incomplete topics.
6. Analyze synthetic search query logs.
7. Generate draft knowledge articles and FAQs.

## Synthetic Query Log Note

The current implementation generates synthetic query logs from flagged support tickets for demonstration and testing. These are not real customer search logs.

## Safe Failure Handling

The backend validates CSV uploads and handles missing columns, empty datasets, and valid datasets with zero flagged tickets.

## Future Improvements

- Integration with real support platforms.
- Real search query log ingestion.
- Advanced semantic knowledge retrieval.
- Automated article publishing with human approval.
- Authentication and role-based access.

## Disclaimer

Generated articles and FAQs are drafts and should be reviewed before publication.
