"""Recount selected Salford Priors index rows from SurnamesA.txt … SurnamesZZ.txt.

Unzip the public WCRO BMB index locally. Beside each PDF run
pdftotext -layout SurnamesA.pdf SurnamesA.txt
using each letter in turn. Pass the directory with these 27 files to this script.
No internet connection or archive credentials are used.
"""
from pathlib import Path
from collections import Counter
from string import ascii_uppercase
import sys
import re


def records(folder):
    pattern = re.compile(
        r"^\s*(.*?)\s+([12]\d{3})(?:/\d+)?\s+"
        r"(Baptism|Marriage|Burial|Banns)\s+Salford Priors\s*$"
    )
    for letter in [*ascii_uppercase, "ZZ"]:
        with (folder / f"Surnames{letter}.txt").open(encoding="utf-8") as file:
            for line in file:
                if "Salford Priors" not in line:
                    continue
                result = pattern.match(line.lstrip("\f"))
                if result:
                    name, year, event = result.groups()
                    yield int(year), event, name


def compare(rows):
    for start, end in ((1696, 1710), (1729, 1746)):
        names = Counter(name for y, kind, name in rows
                        if start <= y <= end and kind == "Baptism")
        print(start, end, sum(names.values()), "baptism rows")
        for group in ["John", "Mary", "Ann Anne", "Sarah", "George Georg",
                      "Elizabeth Eliz. Eliz Eliz:", "Thomas Tho. Tho", "Hester Hestar Esther"]:
            print(group, sum(names[g] for g in group.split()))
    counts = Counter((y, kind) for y, kind, _ in rows)
    for y in (1624, 1667, 1668, 1670, 1693, 1696, 1698, 1729, *range(1756, 1766)):
        print(y, *(counts[y, kind] for kind in ("Baptism", "Burial", "Marriage", "Banns")))
    for start, end in [(1624, 1632), (1634, 1659), (1660, 1668)]:
        print(start, end, Counter(kind for y, kind, _ in rows if start <= y <= end))


if __name__ == "__main__":
    compare(list(records(Path(sys.argv[1]))))
