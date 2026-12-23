"""Run with Python 3 and a local copy of 2026-12-19.json as the first argument.
Source https://aipromptindex.io/research/prompt-fields/2026-12-19.json
Print the summary to stderr and redirect stdout to a CSV for all pairs.
"""
import csv
import json
import sys
from collections import Counter
from itertools import combinations

with open(sys.argv[1], encoding="utf-8") as source:
    rows = json.load(source)
assert len(rows) == len({row["url"] for row in rows}) == 177
counts = Counter()
out = csv.writer(sys.stdout)
out.writerow(["first", "second", "same_category", "shared_count", "shared_labels"])
for first, second in combinations(rows, 2):
    shared = set(first["fields"]).intersection(second["fields"])
    same = first["category"] == second["category"]
    counts[same, len(shared)] += 1
    out.writerow([first["url"], second["url"], int(same), len(shared), "|".join(sorted(shared))])
for group in [True, False, None]:
    dist = [(n, total) for (same, n), total in counts.items() if group is None or group == same]
    for minimum in range(1, 5):
        hits = sum(total for n, total in dist if n >= minimum)
        pairs = sum(total for _, total in dist)
        print({True:"Within", False:"Across", None:"All"}[group], minimum, hits, pairs,
              f"{hits / pairs:.3%}", file=sys.stderr)
