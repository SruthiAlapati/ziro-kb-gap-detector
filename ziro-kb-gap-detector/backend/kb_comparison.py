
from pathlib import Path

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


KB_FOLDER = Path(__file__).parent / "knowledge_base"


def compare_with_knowledge_base(questions):
    documents = []

    # Read Markdown knowledge-base articles
    for file_path in KB_FOLDER.glob("*.md"):
        content = file_path.read_text(encoding="utf-8")

        current_title = None
        current_lines = []

        for line in content.splitlines():

            if line.startswith("## "):

                if current_title and current_lines:
                    documents.append({
                        "title": current_title,
                        "content": " ".join(current_lines)
                    })

                current_title = line.replace("## ", "", 1).strip()
                current_lines = []

            elif current_title and line.strip():
                current_lines.append(line.strip())

        if current_title and current_lines:
            documents.append({
                "title": current_title,
                "content": " ".join(current_lines)
            })

    # Handle missing knowledge-base articles
    if not documents:
        return {
            "results": [
                {
                    "question": question,
                    "status": "Missing",
                    "matched_article": "No knowledge-base articles found",
                    "similarity_score": 0.0
                }
                for question in questions
            ],
            "total_questions": len(questions),
            "covered": 0,
            "incomplete": 0,
            "missing": len(questions),
            "misindexed": 0
        }

    if not questions:
        return {
            "results": [],
            "message": "No customer questions were provided.",
            "total_questions": 0,
            "covered": 0,
            "incomplete": 0,
            "missing": 0,
            "misindexed": 0
        }

    document_texts = [
        doc["title"] + " " + doc["content"]
        for doc in documents
    ]

    all_texts = questions + document_texts

    try:
        vectorizer = TfidfVectorizer(stop_words="english")
        vectors = vectorizer.fit_transform(all_texts)

    except ValueError:
        return {
            "results": [],
            "message": "Not enough meaningful text to compare.",
            "total_questions": len(questions),
            "covered": 0,
            "incomplete": 0,
            "missing": len(questions),
            "misindexed": 0
        }

    question_vectors = vectors[:len(questions)]
    document_vectors = vectors[len(questions):]

    similarities = cosine_similarity(
        question_vectors,
        document_vectors
    )

    results = []

    for index, question in enumerate(questions):

        best_index = int(similarities[index].argmax())
        score = float(similarities[index][best_index])

        matched_article = documents[best_index]["title"]

        if score >= 0.25:
            status = "Covered"

        elif score >= 0.10:
            status = "Incomplete"

        else:
            status = "Missing"
            matched_article = "No relevant article found"

        results.append({
            "question": question,
            "status": status,
            "matched_article": matched_article,
            "similarity_score": round(score, 3)
        })

    return {
        "results": results,
        "total_questions": len(questions),
        "covered": sum(
            r["status"] == "Covered" for r in results
        ),
        "incomplete": sum(
            r["status"] == "Incomplete" for r in results
        ),
        "missing": sum(
            r["status"] == "Missing" for r in results
        ),
        "misindexed": 0
    }
