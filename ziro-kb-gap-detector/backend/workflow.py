
from typing import TypedDict
from langgraph.graph import StateGraph, END

from clustering import cluster_questions
from kb_comparison import compare_with_knowledge_base
from article_generator import generate_article_draft
from faq_generator import generate_faqs


class AgentState(TypedDict, total=False):
    tickets: list
    flagged_tickets: list
    questions: list
    clusters: dict
    kb_comparison: dict
    article: dict
    faqs: dict
    error: str


def validate_tickets(state: AgentState):
    tickets = state.get("tickets", [])

    if not tickets:
        return {"error": "No tickets provided."}

    return {"error": ""}


def filter_tickets(state: AgentState):
    tickets = state.get("tickets", [])
    flagged = []

    for ticket in tickets:
        helpful = str(
            ticket.get("kb_helpful", "")
        ).strip().lower()

        try:
            handle_time = float(
                ticket.get("handle_time_minutes", 0)
            )
        except (ValueError, TypeError):
            handle_time = 0

        if (
            helpful in ["no", "false", "unhelpful", "0"]
            or handle_time > 20
        ):
            flagged.append(ticket)

    questions = [
        str(ticket.get("customer_question", "")).strip()
        for ticket in flagged
        if ticket.get("customer_question")
        and str(ticket.get("customer_question")).strip()
    ]

    return {
        "flagged_tickets": flagged,
        "questions": questions
    }


def run_clustering(state: AgentState):
    questions = state.get("questions", [])

    result = cluster_questions(questions)

    return {"clusters": result}


def compare_knowledge_base(state: AgentState):
    questions = state.get("questions", [])

    result = compare_with_knowledge_base(questions)

    return {"kb_comparison": result}


def generate_outputs(state: AgentState):
    comparison = state.get("kb_comparison", {})

    article = generate_article_draft(comparison)
    faqs = generate_faqs(comparison)

    return {
        "article": article,
        "faqs": faqs
    }


def build_workflow():
    graph = StateGraph(AgentState)

    graph.add_node("validate", validate_tickets)
    graph.add_node("filter", filter_tickets)
    graph.add_node("cluster", run_clustering)
    graph.add_node("compare_kb", compare_knowledge_base)
    graph.add_node("generate", generate_outputs)

    graph.set_entry_point("validate")

    graph.add_conditional_edges(
        "validate",
        lambda state: (
            "stop" if state.get("error") else "continue"
        ),
        {
            "stop": END,
            "continue": "filter"
        }
    )

    graph.add_edge("filter", "cluster")
    graph.add_edge("cluster", "compare_kb")
    graph.add_edge("compare_kb", "generate")
    graph.add_edge("generate", END)

    return graph.compile()


agent_workflow = build_workflow()


def run_agent(tickets):
    return agent_workflow.invoke({
        "tickets": tickets
    })
