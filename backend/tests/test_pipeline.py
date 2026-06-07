# test_pipeline.py — unit tests for the pipeline parser

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from main import analyse_pipeline

def make_nodes(*ids):
    return [{"id": i} for i in ids]

def make_edges(*pairs):
    return [{"source": s, "target": t} for s, t in pairs]


class TestNodeEdgeCounts:
    def test_empty_pipeline(self):
        r = analyse_pipeline([], [])
        assert r["num_nodes"] == 0
        assert r["num_edges"] == 0

    def test_counts_correctly(self):
        nodes = make_nodes("a", "b", "c")
        edges = make_edges(("a","b"), ("b","c"))
        r = analyse_pipeline(nodes, edges)
        assert r["num_nodes"] == 3
        assert r["num_edges"] == 2


class TestDAGDetection:
    def test_linear_chain_is_dag(self):
        nodes = make_nodes("a","b","c")
        edges = make_edges(("a","b"), ("b","c"))
        assert analyse_pipeline(nodes, edges)["is_dag"] is True

    def test_simple_cycle_is_not_dag(self):
        nodes = make_nodes("a","b","c")
        edges = make_edges(("a","b"), ("b","c"), ("c","a"))
        assert analyse_pipeline(nodes, edges)["is_dag"] is False

    def test_self_loop_is_not_dag(self):
        nodes = make_nodes("a")
        edges = make_edges(("a","a"))
        assert analyse_pipeline(nodes, edges)["is_dag"] is False

    def test_diamond_dag(self):
        nodes = make_nodes("a","b","c","d")
        edges = make_edges(("a","b"), ("a","c"), ("b","d"), ("c","d"))
        assert analyse_pipeline(nodes, edges)["is_dag"] is True

    def test_disconnected_nodes_dag(self):
        nodes = make_nodes("a","b","c")
        edges = make_edges(("a","b"))    # c is isolated
        assert analyse_pipeline(nodes, edges)["is_dag"] is True

    def test_two_separate_cycles(self):
        nodes = make_nodes("a","b","c","d")
        edges = make_edges(("a","b"), ("b","a"), ("c","d"), ("d","c"))
        assert analyse_pipeline(nodes, edges)["is_dag"] is False


class TestGraphMetrics:
    def test_source_nodes(self):
        nodes = make_nodes("a","b","c")
        edges = make_edges(("a","b"), ("b","c"))
        r = analyse_pipeline(nodes, edges)
        assert r["source_nodes"] == 1        # only "a" has in-degree 0

    def test_sink_nodes(self):
        nodes = make_nodes("a","b","c")
        edges = make_edges(("a","b"), ("a","c"))
        r = analyse_pipeline(nodes, edges)
        assert r["sink_nodes"] == 2          # b and c have out-degree 0

    def test_isolated_nodes(self):
        nodes = make_nodes("a","b","c")
        edges = make_edges(("a","b"))        # c is isolated
        r = analyse_pipeline(nodes, edges)
        assert r["isolated_nodes"] == 1

    def test_cycle_path_populated_on_cycle(self):
        nodes = make_nodes("a","b","c")
        edges = make_edges(("a","b"), ("b","c"), ("c","a"))
        r = analyse_pipeline(nodes, edges)
        assert len(r["cycle_path"]) > 0

    def test_cycle_path_empty_on_dag(self):
        nodes = make_nodes("a","b")
        edges = make_edges(("a","b"))
        r = analyse_pipeline(nodes, edges)
        assert r["cycle_path"] == []
