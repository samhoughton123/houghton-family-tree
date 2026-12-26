"""Reproduce the 1841 Studley comparison with a local 1124_html.zip from Hunimex."""
from collections import Counter
import csv
import html
import re
import sys
from zipfile import ZipFile


def children(filename):
    with ZipFile(filename) as archive:
        lines = archive.read("41124.html").decode("latin1").splitlines()
    district = heading = book = None
    for line in lines:
        if "<h3>Enumeration District" in line:
            district = re.search(r"District (\d+)", line)[1]
        if "<h4>Book" in line:
            heading = " ".join(re.sub("<.*?>", "", line).split())
            book = heading.split()[1]
        if book != "10" or "," not in line or line.startswith("<"):
            continue
        row = html.unescape(re.sub("<[^>]+>", "", line))
        _, _, name, male, female, job, _, _ = next(csv.reader([row]))
        age = male or female
        if age.isdigit() and 10 <= int(age) <= 14:
            yield district, heading, name, int(age), job


def report(filename):
    rows = list(children(filename))
    ages = Counter(row[3] for row in rows)
    workers = [row for row in rows if "needle" in row[4].lower()]
    print("All", len(rows), sorted(ages.items()))
    print("Needle trades", len(workers), Counter(row[4] for row in workers))
    for district in sorted(set(row[0] for row in rows)):
        print("District", district, "total and needle workers",
              *(sum(row[0] == district for row in group) for group in (rows, workers)))
    for row in rows:
        if row in workers or row[2].split(" ")[0] == "George":
            print(*row, sep=" | ")


if __name__ == "__main__":
    report(sys.argv[1])
