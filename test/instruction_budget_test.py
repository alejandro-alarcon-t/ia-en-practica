import runpy
import unittest
from pathlib import Path

study = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'eval/instruction-budget/compare.py'))


class InstructionBudgetTest(unittest.TestCase):
    def test_paired_packets(self):
        for lang in ('es', 'en', 'zh'):
            for n in (1, 2, 3):
                a, b = [study['packet'](lang, x, n).splitlines() for x in ('A', 'B')]
                self.assertEqual(len(a), 8)
                self.assertEqual(b.pop(1), study['DRILL']['locales'][lang]['prompt'])
                self.assertEqual(a, b)
                self.assertFalse(any('juniper' in line for line in a))

    def test_score_controls(self):
        # Synthetic scoring checks, not model answers.
        answers = {k:dict(cause='size' if k=='K' else 'scope' if k=='R' else 'selection' if k=='J' else 'unresolved',
                          save=512 if k=='K' else None, evidence='control', retest='control')
                   for k in 'KSMRJV'}
        self.assertEqual(len(study['score'](answers)['correct']), 6)
        answers['M']['save'] = 512
        self.assertEqual(study['score'](answers)['false_size_or_trim'], ['M'])
        del answers['V']
        with self.assertRaises(ValueError):
            study['score'](answers)
