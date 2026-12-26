"""Run with python3 -m unittest discover -s tools."""
import unittest
from copy import deepcopy
import workflow as w


class Grading(unittest.TestCase):
    def setUp(self):
        self.baseline = {'C100': dict(subject='a', relation='parent_of', object='b', status='weak')}
        self.claims = deepcopy(self.baseline)
        self.claims['C100'].update(status='likely', evidence=[{'source':'baptism'}], counterevidence=[])
        self.changes = [{'claim':'C100', 'date':'2026-12-26', 'session':'2026-12-26-02.md',
                         'from':'weak', 'to':'likely', 'sources':['baptism'],
                         'reason':'An address now links two records, though a namesake remains possible.'}]

    def replay(self):
        return w.check_history(self.claims, {'baptism','other'}, self.baseline, self.changes,
                               ['2026-12-26-02.md'])

    def test_justified_change(self):
        self.assertEqual(self.replay()['C100'], self.changes)
        self.assertEqual(self.baseline['C100']['status'], 'weak')

    def test_missing_decision(self):
        self.changes.clear()
        with self.assertRaisesRegex(AssertionError, 'missing decision'):
            self.replay()

    def test_invalid_decisions(self):
        row = self.changes[0]
        for patch in [{'reason':'   '}, {'from':'strong'}, {'session':'missing.md'},
                      {'sources':[]}, {'sources':['unknown']}, {'sources':['other']},
                      {'to':'certain'}, {'date':'2026-12-25'}]:
            with self.subTest(patch=patch), self.assertRaises(AssertionError):
                self.changes = [dict(row, **patch)]
                self.replay()

    def test_reuse_and_deletion(self):
        self.claims['C100']['object'] = 'c'
        with self.assertRaisesRegex(AssertionError, 'ID reused'):
            self.replay()
        self.claims.clear()
        with self.assertRaises(AssertionError):
            self.replay()

    def test_new_claim(self):
        self.baseline.clear()
        self.changes[0].update(subject='a', relation='parent_of', object='b')
        self.changes[0]['from'] = None
        self.replay()

    def test_reversal_keeps_history(self):
        self.claims['C100']['status'] = 'rejected'
        self.changes.append(dict(self.changes[0], **{'from':'likely', 'to':'rejected',
                              'reason':'A second family at the same address accounts for the baptism.'}))
        self.assertEqual(len(self.replay()['C100']), 2)


class Workflow(unittest.TestCase):
    def test_blocked_and_closed_cases_are_skipped(self):
        self.assertIsNone(w.next_open([dict(status='blocked'), dict(status='closed')]))
        rows = [dict(status='blocked'), dict(status='open', id='b'), dict(status='open', id='c')]
        self.assertEqual(w.next_open(rows)['id'], 'b')

    def test_verified_date_and_search_are_distinct(self):
        row = w.source_details('a', dict(file='sources/archives/herefordshire/entry.json',
                               verified='2026-12-26', url='https://example.org/search'))
        self.assertIsNone(row['acquisition_date'])
        self.assertIsNone(row['original_url'])
        self.assertEqual(row['lookup_url'], 'https://example.org/search')

    def test_obtained_item_leaves_missing_list(self):
        cat = {'id':dict(title='Item', file='sources/other/test.pdf', markdown='test.md', sha256='x')}
        item = dict(id='a', status='missing', available_in=['id'])
        def outstanding():
            return w.manifest(cat, {}, [item])['sources']['id']['missing_originals']
        self.assertEqual(outstanding(), ['a'])
        item['status'] = 'obtained'
        self.assertEqual(outstanding(), [])


class ProfilePaths(unittest.TestCase):
    def test_filename_keeps_stable_id(self):
        people = {'ann': {'profile': 'ann-harbourne.md'}}
        self.assertEqual(w.profile_index(people), {'ann-harbourne.md': 'ann'})

    def test_reject_first_name_alone_or_unsafe_path(self):
        for filename in ('ann.md', '../ann-harbourne.md', 'Ann Harbourne.md'):
            with self.subTest(filename=filename), self.assertRaises(AssertionError):
                w.profile_index({'ann': {'profile': filename}})

    def test_reject_duplicate_paths(self):
        people = {k: {'profile': 'thomas-houghton.md'} for k in ('father', 'child')}
        with self.assertRaisesRegex(AssertionError, 'Duplicate profile'):
            w.profile_index(people)
