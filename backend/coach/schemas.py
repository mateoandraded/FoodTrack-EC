from pydantic import BaseModel, Field

class GapEvidence(BaseModel):
    area: str = Field(description="Área del hábito (e.g., 'proteína', 'desayuno', 'fibra')")
    gap_type: str = Field(description="Tipo de brecha detectada")
    evidence_quote: str = Field(description="Cita o parafraseo de lo que dijo el usuario como evidencia")
    confidence: float = Field(description="Confianza del modelo en esta brecha", ge=0.0, le=1.0)

class NutritionalGapMap(BaseModel):
    gaps: list[GapEvidence] = Field(description="Lista de brechas nutricionales detectadas")
    narrative_summary: str = Field(description="Resumen narrativo de las brechas y consejos a futuro")
