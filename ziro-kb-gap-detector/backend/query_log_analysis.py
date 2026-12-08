
def generate_synthetic_query_logs(tickets):
    logs = []
    refund_counter = 0

    for index, ticket in enumerate(tickets, start=1):
        question = str(ticket.get("customer_question", "")).strip()

        if not question:
            continue

        question_lower = question.lower()

        if any(word in question_lower for word in [
            "refund", "cancelled", "cancellation"
        ]):
            correct_article = "Refund Processing"
            refund_counter += 1

            if refund_counter % 2 == 0:
                top_result = "Password Reset"
            else:
                top_result = "Refund Processing"

        elif any(word in question_lower for word in ["password", "login"]):
            correct_article = "Password Reset"
            top_result = "Password Reset"

        elif "subscription" in question_lower:
            correct_article = "Subscription Cancellation"
            top_result = "Subscription Cancellation"

        else:
            correct_article = None
            top_result = None

        logs.append({
            "query_id": f"SYN-Q{index:03d}",
            "search_query": question,
            "results_found": 1 if top_result else 0,
            "top_result_article": top_result,
            "expected_article": correct_article,
            "log_type": "synthetic"
        })

    return logs


def detect_misindexed_articles(logs):
    results = []
    misindexed = 0
    correctly_indexed = 0
    no_matching_article = 0

    for log in logs:
        expected = log.get("expected_article")
        actual = log.get("top_result_article")

        if not actual:
            status = "No Matching Article"
            no_matching_article += 1
        elif expected and actual != expected:
            status = "Misindexed"
            misindexed += 1
        else:
            status = "Correctly Indexed"
            correctly_indexed += 1

        results.append({
            **log,
            "indexing_status": status
        })

    return {
        "total_queries": len(logs),
        "misindexed": misindexed,
        "correctly_indexed": correctly_indexed,
        "no_matching_article": no_matching_article,
        "data_source": "Synthetic test data",
        "results": results
    }
