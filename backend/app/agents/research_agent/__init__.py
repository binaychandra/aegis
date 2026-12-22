"""Research Agent Module - Web research + ML prediction pipeline."""

from .schemas import ResearchRequest, ResearchResponse

__all__ = ['ResearchAgent', 'ResearchRequest', 'ResearchResponse']


def __getattr__(name):
    if name == "ResearchAgent":
        from .agent import ResearchAgent
        return ResearchAgent
    raise AttributeError(name)
