import json
import unittest
from pathlib import Path
from urllib.parse import quote, urlsplit
from xml.etree import ElementTree


class Weekly(unittest.TestCase):
    def test_isolated_newsletter_feeds(self):
        item = json.loads(Path("content/agent-instructions.json").read_text())
        for lang in ("en", "es", "zh"):
            root = Path("dist") / lang
            page = (root / "subscribe/index.html").read_text()
            feed = ElementTree.parse(root / "weekly.xml").find("channel")
            self.assertEqual(feed.findtext("language").split("-")[0],lang)
            url = feed.findtext("link").removesuffix("subscribe/")+"weekly.xml"
            self.assertIn("https://feedrabbit.com/subscriptions/new?url="+quote(url,safe=""),page)
            self.assertNotIn("<input",page)
            ids = [i.text for i in feed.findall("item/guid")]
            self.assertEqual(len(ids),len(set(ids)))
            self.assertIn("agentdrills:weekly:"+lang+":agent-instructions",ids)
            for article in feed.findall("item"):
                self.assertTrue(urlsplit(article.findtext("link")).path.startswith("/"+lang+"/drills/"))
                body = article.findtext("description")
                self.assertIn("<blockquote>",body)
                self.assertNotIn("<script",body.lower())
                if article.findtext("guid").endswith(":agent-instructions"):
                    self.assertIn(item["locales"][lang]["weekly"]["prompt"],body)
