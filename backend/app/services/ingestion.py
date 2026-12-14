from typing import List


def chunk_text(text: str, chunk_size: int = 600, overlap: int = 100) -> List[str]:
    cleaned = " ".join(text.split())
    if not cleaned:
        return []
    chunks: List[str] = []
    start = 0
    step = max(1, chunk_size - overlap)
    while start < len(cleaned):
        end = start + chunk_size
        chunks.append(cleaned[start:end].strip())
        start += step
    return [c for c in chunks if c]