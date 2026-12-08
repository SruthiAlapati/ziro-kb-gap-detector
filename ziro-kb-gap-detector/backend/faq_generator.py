
def generate_faqs(comparison_results):
    results = comparison_results.get("results", [])

    gap_questions = [
        item for item in results
        if item.get("status") in ["Missing", "Incomplete"]
    ]

    if not gap_questions:
        return {
            "status": "success",
            "message": "No FAQ gaps identified.",
            "total_faqs": 0,
            "faqs": []
        }

    faqs = []
    seen_questions = set()

    for item in gap_questions:
        question = item.get("question", "").strip()

        if not question or question.lower() in seen_questions:
            continue

        seen_questions.add(question.lower())

        answer = (
            "A verified answer is not yet available in the current "
            "knowledge base. The support team should review this "
            "question, confirm the correct resolution, and add "
            "the approved instructions to the knowledge base."
        )

        faqs.append({
            "question": question,
            "answer": answer,
            "status": item.get("status"),
            "review_required": True
        })

    return {
        "status": "success",
        "message": "FAQ question and answer drafts generated.",
        "total_faqs": len(faqs),
        "faqs": faqs
    }
