import unittest
from scripts.freshness import REPO, QWEN, scan


class Watch(unittest.TestCase):
    def test_baseline_and_outage(self):
        def read(_):
            return "text " * 100

        sources = {REPO: {"b", "a"}}
        initial, rows = scan(sources, {}, read)
        self.assertEqual(rows[0]["status"], "new")
        self.assertEqual(rows[0]["drills"], ["a", "b"])
        self.assertEqual(scan(sources, initial, lambda _: "text  \n"*100)[1][0]["status"], "stable")

        def failed(_):
            raise TimeoutError()

        cached, rows = scan(sources, initial, failed)
        self.assertEqual(cached, initial)
        self.assertEqual(rows[0]["status"], "unreachable")
        latest, rows = scan(sources, cached, lambda _: "updated "*100)
        self.assertEqual(rows[0]["status"], "changed")
        self.assertEqual(scan(sources, latest, lambda _: "updated "*100)[1][0]["status"], "stable")

    def test_passage_and_allowlist(self):
        sources = {QWEN[0]: {"config"}, "https://example.com": {"other"}}
        content = "<tr><td>context.autoCompactThreshold</td><td>" + "value "*25 + "</td></tr>"
        def read(url):
            self.assertEqual(url, QWEN[0])
            return content
        initial, rows = scan(sources, {}, read)
        self.assertEqual(rows[0]["status"], "review")
        self.assertEqual(scan(sources, initial, lambda _: content+"<footer>new</footer>")[1][1]["status"], "stable")
        self.assertEqual(scan(sources, initial, lambda _: "no settings")[1][1]["status"], "unreachable")
