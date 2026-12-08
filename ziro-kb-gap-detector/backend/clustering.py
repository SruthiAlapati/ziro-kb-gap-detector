
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np


def cluster_questions(questions, similarity_threshold=0.20):

    questions = [
        str(question).strip()
        for question in questions
        if question and str(question).strip()
    ]

    if len(questions) < 2:
        return {
            "clusters": [],
            "total_questions": len(questions),
            "number_of_clusters": 0,
            "silhouette_score": None,
            "message": "At least two valid questions are required."
        }

    # Convert questions into TF-IDF vectors
    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2)
    )

    try:
        vectors = vectorizer.fit_transform(questions)
    except ValueError:
        vectors = None

    if vectors is None:
        similarity_matrix = np.zeros((len(questions), len(questions)))
    else:
        similarity_matrix = cosine_similarity(vectors)

    clusters = []
    assigned = set()

    for i in range(len(questions)):

        if i in assigned:
            continue

        current_cluster = [i]
        assigned.add(i)

        for j in range(i + 1, len(questions)):

            if j in assigned:
                continue

            if similarity_matrix[i][j] >= similarity_threshold:
                current_cluster.append(j)
                assigned.add(j)

        cluster_questions_list = [
            questions[index] for index in current_cluster
        ]

        similarities = [
            similarity_matrix[a][b]
            for pos, a in enumerate(current_cluster)
            for b in current_cluster[pos + 1:]
        ]

        clusters.append({
            "cluster_id": len(clusters) + 1,
            "frequency": len(current_cluster),
            "theme": cluster_questions_list[0],
            "questions": cluster_questions_list,
            "average_similarity": round(
                float(np.mean(similarities)), 3
            ) if similarities else 1.0
        })

    return {
        "clusters": clusters,
        "total_questions": len(questions),
        "number_of_clusters": len(clusters),
        "similarity_threshold": similarity_threshold,
        "clustering_method": "TF-IDF + Cosine Similarity",
        "silhouette_score": None
    }
