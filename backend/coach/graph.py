from typing import TypedDict, List, Dict, Any
from langgraph.graph import StateGraph, END
from langchain_openai import ChatOpenAI
import os

class CoachState(TypedDict):
    user_id: int
    messages: List[Dict[str, str]]
    meal_summary: Dict[str, Any]
    identified_gaps: List[Dict[str, Any]]
    turn_count: int
    phase: str

def analyze_context(state: CoachState):
    # En esta fase podríamos enriquecer o estructurar más el contexto si es necesario
    return {"phase": "analyzing"}

def generate_question(state: CoachState):
    llm = ChatOpenAI(model="gpt-4o-mini", api_key=os.getenv("OPENAI_API_KEY"))
    summary = state.get("meal_summary", {})
    
    prompt = (
        f"Eres un coach nutricional socrático. "
        f"Basado en el siguiente historial y metas del usuario: {summary}\n"
        f"Haz una única pregunta empática y breve (máx 2 líneas) para indagar "
        f"sobre sus hábitos. Menciona algún dato real de sus macros o comidas recientes. "
        f"No des consejos todavía, sólo haz la pregunta."
    )
    
    response = llm.invoke(prompt)
    messages = state.get("messages", []) + [{"role": "assistant", "content": response.content}]
    
    return {"messages": messages, "turn_count": state.get("turn_count", 0) + 1}

def build_coach_graph():
    workflow = StateGraph(CoachState)
    
    workflow.add_node("analyze_context", analyze_context)
    workflow.add_node("generate_question", generate_question)
    
    workflow.set_entry_point("analyze_context")
    workflow.add_edge("analyze_context", "generate_question")
    workflow.add_edge("generate_question", END)
    
    return workflow.compile()
