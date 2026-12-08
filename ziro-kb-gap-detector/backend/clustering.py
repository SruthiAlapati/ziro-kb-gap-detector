
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np


# Load the sentence embedding model
model = SentenceTransformer("all-MiniLM-L6-v2")


def cluster_questions(questions, similarity_threshold=0.55):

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

    # Convert questions into sentence embeddings
    embeddings = model.encode(
        questions,
        convert_to_numpy=True,
        normalize_embeddings=True
    )

    # Calculate semantic similarity
    similarity_matrix = cosine_similarity(embeddings)

    # Group questions using similarity threshold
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
            questions[index]
            for index in current_cluster
        ]

        average_similarity = []

        for index in current_cluster:
            other_indices = [
                other for other in current_cluster
                if other != index
            ]

            if other_indices:
                average_similarity.append(
                    float(np.mean([
                        similarity_matrix[index][other]
                        for other in other_indices
                    ]))
                )

        clusters.append({
            "cluster_id": len(clusters) + 1,
            "frequency": len(current_cluster),
            "theme": cluster_questions_list[0],
            "questions": cluster_questions_list,
            "average_similarity": round(
                float(np.mean(average_similarity)), 3
            ) if average_similarity else 1.0
        })

    return {
        "clusters": clusters,
        "total_questions": len(questions),
        "number_of_clusters": len(clusters),
        "similarity_threshold": similarity_threshold,
        "clustering_method": "Sentence Transformers + Cosine Similarity",
        "silhouette_score": None
    }
