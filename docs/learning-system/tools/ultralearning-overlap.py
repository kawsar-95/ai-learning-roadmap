#!/usr/bin/env python3
"""Measure content overlap between lessons and pages of the two learning apps.

Method: TF-IDF cosine similarity of the prose of every lesson (AI Engineering Roadmap) and every
page (AI Testing Guide). Code blocks, front matter and markup are removed first. A score of 1.0
means the same words in the same proportions. Two pages in one series (for example "MCP Fundamentals"
and "Building an MCP Server") score high because they share a vocabulary, so a high score is a flag
for a person to read both pages. It is not proof of a copy.

Usage (python3, standard library only):
  python3 scripts/ultralearning-overlap.py --roadmap ../ai-learning-roadmap --guide ../ai-testing-guide --min 0.40
"""
import argparse
import collections
import json
import math
import os
import re

STOP = set(
    "the a an of for and with to in on from your you how what is are vs or by at as it its this that into using use be can will "
    "not do if when then than but so we our they their these those which also more most such each any all one two has have had been was were".split()
)


def tokens(text):
    text = re.sub(r"^---[\s\S]*?---", "", text)
    text = re.sub(r"```[\s\S]*?```", " ", text)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"[^A-Za-z0-9 ]", " ", text).lower()
    return [w for w in text.split() if len(w) > 2 and w not in STOP]


def load_roadmap(root):
    docs = {}
    with open(os.path.join(root, "src/data/roadmap-lessons.json"), encoding="utf8") as f:
        phases = json.load(f)["phases"]
    for phase in phases:
        for lesson in phase["lessons"]:
            path = os.path.join(root, "src/content/lessons", phase["folder"], lesson["dir"] + ".md")
            if os.path.exists(path):
                docs[f"roadmap:{phase['folder']}#{lesson['n']}"] = (phase["folder"], lesson["title"], path)
    return docs


def load_guide(root):
    docs = {}
    base = os.path.join(root, "content")
    for module in sorted(os.listdir(base)):
        folder = os.path.join(base, module)
        if not os.path.isdir(folder):
            continue
        for name in sorted(os.listdir(folder)):
            if not name.endswith((".mdx", ".md")):
                continue
            path = os.path.join(folder, name)
            with open(path, encoding="utf8") as f:
                head = f.read(600)
            match = re.search(r"title:\s*(['\"])(.*?)\1", head)
            slug = name.rsplit(".", 1)[0]
            docs[f"guide:{module}/{slug}"] = (module, match.group(2) if match else slug, path)
    return docs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--roadmap", default="../ai-learning-roadmap")
    ap.add_argument("--guide", default="../ai-testing-guide")
    ap.add_argument("--min", type=float, default=0.40)
    ap.add_argument("--same-topic", action="store_true", help="also list pairs inside one phase or module")
    ap.add_argument("--dump-titles", metavar="PATH", help="write {key: [module, title]} of every document as JSON")
    args = ap.parse_args()

    meta = {**load_roadmap(args.roadmap), **load_guide(args.guide)}
    if args.dump_titles:
        with open(args.dump_titles, "w", encoding="utf8") as f:
            json.dump({k: [v[0], v[1]] for k, v in meta.items()}, f, ensure_ascii=False)
    counts = {}
    for key, (_, _, path) in meta.items():
        with open(path, encoding="utf8") as f:
            counts[key] = collections.Counter(tokens(f.read()))
    n = len(counts)
    df = collections.Counter()
    for c in counts.values():
        df.update(c.keys())
    vecs = {}
    for key, c in counts.items():
        v = {w: (1 + math.log(k)) * math.log(n / (1 + df[w])) for w, k in c.items()}
        norm = math.sqrt(sum(x * x for x in v.values())) or 1.0
        vecs[key] = {w: x / norm for w, x in v.items()}

    keys = list(vecs)
    pairs = []
    for i, a in enumerate(keys):
        va = vecs[a]
        for b in keys[i + 1 :]:
            if not args.same_topic and meta[a][0] == meta[b][0]:
                continue
            vb = vecs[b]
            small, big = (va, vb) if len(va) <= len(vb) else (vb, va)
            score = sum(x * big[w] for w, x in small.items() if w in big)
            if score >= args.min:
                pairs.append((score, a, b))
    pairs.sort(reverse=True)
    print(f"{n} documents, {len(pairs)} pairs with overlap >= {args.min:.2f}")
    print("overlap | first | second")
    for score, a, b in pairs:
        print(f"{score:.2f} | {a} {meta[a][1]} | {b} {meta[b][1]}")


if __name__ == "__main__":
    main()
