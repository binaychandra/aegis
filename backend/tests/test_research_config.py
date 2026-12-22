"""Offline regression tests for research setup and search failures."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import Mock, patch

from app.agents.research_agent import config
from app.agents.research_agent.nodes import web_research


class ResearchSetupTests(TestCase):
    def test_new_key_is_read_without_restart(self):
        with TemporaryDirectory() as tmp, patch.dict(os.environ, {"TAVILY_API_KEY": ""}):
            path = Path(tmp) / ".env"
            with patch.object(config, "env_path", path):
                with self.assertRaisesRegex(config.ResearchError, "TAVILY_API_KEY"):
                    config.research_key("TAVILY_API_KEY")
                path.write_text("TAVILY_API_KEY=test-value\n")
                self.assertEqual(config.research_key("TAVILY_API_KEY"), "test-value")
                os.environ["TAVILY_API_KEY"] = "deployment-value"
                self.assertEqual(config.research_key("TAVILY_API_KEY"), "deployment-value")

    def test_failed_search_does_not_produce_an_unsourced_report(self):
        client = Mock()
        client.search.side_effect = RuntimeError("offline")
        with self.assertRaisesRegex(config.ResearchError, "Tavily"):
            web_research({"search_queries": ["test"]}, client)

    def test_partial_search_results_are_usable(self):
        client = Mock()
        client.search.side_effect = [RuntimeError("offline"), {"results": [{"title": "demo"}]}]
        state = web_research({"search_queries": ["one", "two"]}, client)
        self.assertEqual(state["search_results"][1]["results"][0]["title"], "demo")
