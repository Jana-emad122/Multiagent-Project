import re
from typing import Any, Dict, List


class SemanticChunker:
    """Chunks text into semantic passages respecting heading boundaries,
    target token bounds (400-800 words/tokens), and overlap.
    """

    def __init__(self, target_chunk_size: int = 500, overlap_size: int = 75):
        self.target_chunk_size = target_chunk_size
        self.overlap_size = overlap_size

    def chunk_text(
        self,
        text: str,
        document_metadata: Dict[str, Any],
    ) -> List[Dict[str, Any]]:
        # Normalize text and split by headers/paragraphs
        sections = re.split(r"\n(?=#{1,4}\s+)", text)
        chunks: List[Dict[str, Any]] = []

        for sec in sections:
            sec = sec.strip()
            if not sec:
                continue

            words = sec.split()
            if len(words) <= self.target_chunk_size:
                chunks.append(
                    {
                        "content": sec,
                        "metadata": {
                            **document_metadata,
                            "word_count": len(words),
                        },
                    }
                )
            else:
                # Sliding window chunking
                start = 0
                while start < len(words):
                    end = min(start + self.target_chunk_size, len(words))
                    chunk_words = words[start:end]
                    chunk_text = " ".join(chunk_words)

                    chunks.append(
                        {
                            "content": chunk_text,
                            "metadata": {
                                **document_metadata,
                                "word_count": len(chunk_words),
                                "is_subchunk": True,
                            },
                        }
                    )
                    start += self.target_chunk_size - self.overlap_size

        return chunks
