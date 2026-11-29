"""Part rag-knowledge-systems · 04 Comparing vector databases: Qdrant, Pinecone, Weaviate, pgvector, Chroma, Milvus.

The section is a vendor feature table, not a flow. This restates it as a walk-through, one question per step
(how you run it, hybrid search, index, isolation). No number or fact of its own. Every claim restates the section:

  1 Same job   Body: "Six vector databases do the same core job. They differ in how you run them, which indexes they offer, how they handle hybrid search, and how they keep customers apart."
  2 Run it     Body: "Pinecone is managed and serverless, pgvector is a Postgres extension, and Milvus runs as Lite, Standalone or Distributed."
  3 BYOC       Term "BYOC (bring your own cloud)": "A service that runs inside your own cloud account instead of the vendor's." Table row Pinecone: "Managed, serverless; BYOC option".
  4 Hybrid     Term "Hybrid search": "Using meaning-based vector search together with keyword search in one query." Table column "Sparse / hybrid" cells.
  5 Index      Table column "Index types (as stated)" cells; "Not stated means the page did not say, not that the feature is missing."; term "Quantization": "SQ8 stores one byte per value."
  6 Isolation  Body: "Pinecone uses namespaces; Milvus works at database, collection, partition or partition-key level."; "Weaviate docs suggest a flat index for multi-tenant SaaS with small per-tenant data."
  7 ACID       Table row pgvector: "Open-source Postgres extension; ACID, point-in-time recovery"; term "ACID": "A group of changes is applied safely, or not at all."
  8 Remember   Callout: "Not stated in the table means the page did not say, not that the feature is missing."; analogy: "No choice is best for everyone."
"""
from kit import walk, node, sh, ln, st

NODES = [
    node("core", "database", ("Same core job", "একই মূল কাজ"), 380, 205),
    node("hy", "note", ("Hybrid search", "হাইব্রিড সার্চ"), 380, 205),
    node("byoc", "service", ("BYOC", "BYOC"), 380, 205),
    node("ns", "key", ("Namespace", "নেমস্পেস"), 380, 205),
    node("acid", "shield", ("ACID", "ACID"), 130, 205),
    node("qd", "database", ("Qdrant", "Qdrant"), 130, 70),
    node("pc", "database", ("Pinecone", "Pinecone"), 380, 70),
    node("wv", "database", ("Weaviate", "Weaviate"), 630, 70),
    node("pg", "database", ("pgvector", "pgvector"), 130, 340),
    node("ch", "database", ("Chroma", "Chroma"), 380, 340),
    node("mv", "database", ("Milvus", "Milvus"), 630, 340),
]

METRICS = [
    ("Run it", "চালানো"),
    ("Hybrid", "হাইব্রিড"),
    ("Isolation", "আলাদা রাখা"),
]

CAPTION = (
    "Illustrative, not a benchmark: the labels are the section's own words.",
    "উদাহরণমাত্র, বেঞ্চমার্ক নয়: লেবেলগুলো সেকশনের নিজের কথা।",
)

DBS = ["qd", "pc", "wv", "pg", "ch", "mv"]


def dbs(state, **subs):
    return [sh(d, state, subs[d]) if d in subs else sh(d, state) for d in DBS]


STEPS = [
    st(("Same job", "একই কাজ"),
       ("Six databases, one core job", "ছয় ডেটাবেস, একই মূল কাজ"),
       [("Six vector databases do the same core job.",
         "ছয়টি ভেক্টর ডেটাবেস মূল কাজ একই করে।"),
        ("They differ in how you run them, which indexes they offer, how they handle hybrid search, and how they keep customers apart.",
         "তফাত হলো কীভাবে চালাবেন, কোন ইনডেক্স পাবেন, হাইব্রিড সার্চ কেমন, আর গ্রাহকদের ডেটা কীভাবে আলাদা রাখে।")],
       [sh("core", "hot")] + dbs("hot"),
       [ln(d, "core", "to", state="hot") for d in DBS],
       [None, None, None]),

    st(("Run it", "চালানো"),
       ("How you run each one", "কোনটা কীভাবে চালাবেন"),
       [("Pinecone is managed and serverless, and pgvector is a Postgres extension.",
         "Pinecone ম্যানেজড সার্ভারলেস, আর pgvector Postgres এক্সটেনশন।"),
        ("Milvus runs as Lite, Standalone or Distributed.",
         "Milvus চলে Lite, Standalone বা Distributed রূপে।")],
       [
           sh("qd", "dim"),
           sh("pc", "hot", ("managed, serverless", "ম্যানেজড সার্ভারলেস")),
           sh("wv", "dim"),
           sh("pg", "hot", ("Postgres extension", "Postgres এক্সটেনশন")),
           sh("ch", "dim"),
           sh("mv", "hot", ("Lite, Standalone, Distributed", "Lite, Standalone, Distributed")),
       ],
       [],
       [("Managed, serverless", "ম্যানেজড সার্ভারলেস"), None, None]),

    st(("BYOC", "BYOC"),
       ("BYOC: runs in your own cloud", "BYOC: আপনার নিজের ক্লাউডে চলে"),
       [("BYOC means bring your own cloud: a service that runs inside your own cloud account instead of the vendor's.",
         "BYOC মানে যে সেবা বিক্রেতার নয়, আপনার নিজের ক্লাউড অ্যাকাউন্টের ভেতরে চলে।"),
        ("The table lists Pinecone as managed and serverless, with a BYOC option.",
         "টেবিলে Pinecone ম্যানেজড ও সার্ভারলেস, সঙ্গে BYOC বিকল্প।")],
       [sh("pc", "hot", ("managed, serverless", "ম্যানেজড সার্ভারলেস")), sh("byoc", "hot", ("your own cloud", "আপনার নিজের ক্লাউড"))],
       [ln("pc", "byoc", "to", state="hot")],
       [("BYOC option", "BYOC বিকল্প"), None, None]),

    st(("Hybrid", "হাইব্রিড"),
       ("Hybrid search: meaning plus keywords", "হাইব্রিড সার্চ: অর্থ আর কিওয়ার্ড"),
       [("Hybrid search uses meaning-based vector search together with keyword search in one query.",
         "হাইব্রিড সার্চ মানে অর্থ ধরে ভেক্টর সার্চ আর কিওয়ার্ড সার্চ এক কুয়েরিতে একসাথে ব্যবহার করা।"),
        ("The table shows hybrid for Qdrant, Pinecone, Weaviate, Chroma and Milvus. pgvector's hybrid is not covered in the notes.",
         "টেবিলে Qdrant, Pinecone, Weaviate, Chroma ও Milvus-এ হাইব্রিড আছে। pgvector-এর হাইব্রিড নোটে নেই।")],
       [sh("hy", "hot", ("vector + keyword", "ভেক্টর + কিওয়ার্ড")),
        sh("qd", "hot", ("dense, sparse", "ডেন্স, স্পার্স")),
        sh("pc", "hot", ("one index", "এক ইনডেক্সে")),
        sh("wv", "hot", ("vector + BM25", "ভেক্টর + BM25")),
        sh("pg", "dim", ("not covered", "নোটে নেই")),
        sh("ch", "hot", ("dense, sparse", "ডেন্স, স্পার্স")),
        sh("mv", "hot", ("BM25, reranking", "BM25, রির্যাঙ্কিং"))],
       [ln("qd", "hy", "to", state="hot"), ln("pc", "hy", "to", state="hot"), ln("wv", "hy", "to", state="hot"),
        ln("ch", "hy", "to", state="hot"), ln("mv", "hy", "to", state="hot")],
       [None, ("vector + keyword", "ভেক্টর + কিওয়ার্ড"), None]),

    st(("Index", "ইনডেক্স"),
       ("Which indexes each offers", "কোনটা কোন ইনডেক্স দেয়"),
       [("Weaviate lists HNSW (default), flat and dynamic. pgvector lists HNSW and IVFFlat. Milvus lists many, such as IVF_SQ8 and HNSW_PQ.",
         "Weaviate-এর তালিকায় HNSW (ডিফল্ট), flat ও dynamic। pgvector-এ HNSW ও IVFFlat। Milvus-এ অনেক, যেমন IVF_SQ8 ও HNSW_PQ।"),
        ("Pinecone says not stated and Chroma says not verified. That means the page did not say, not that the feature is missing.",
         "Pinecone-এ not stated আর Chroma-তে not verified। মানে সেই পাতায় লেখা নেই, ফিচারটি নেই এমন নয়।")],
       [sh("qd", "hot", ("HNSW", "HNSW")),
        sh("pc", "dim", ("not stated", "not stated")),
        sh("wv", "hot", ("HNSW, flat", "HNSW, flat")),
        sh("pg", "hot", ("HNSW, IVFFlat", "HNSW, IVFFlat")),
        sh("ch", "dim", ("not verified", "not verified")),
        sh("mv", "hot", ("IVF_SQ8, HNSW_PQ", "IVF_SQ8, HNSW_PQ"))],
       [],
       [None, None, None],
       note=("tip", "In SQ, quantization stores one byte per value. Quantization means storing numbers with less precision to save space.",
             "SQ-তে কোয়ান্টাইজেশন প্রতিটি মানের জন্য এক বাইট রাখে। কোয়ান্টাইজেশন মানে জায়গা বাঁচাতে সংখ্যা কম নির্ভুলতায় জমানো।")),

    st(("Isolation", "আলাদা রাখা"),
       ("Keeping customers apart", "গ্রাহকদের আলাদা রাখা"),
       [("Multitenancy means keeping the data of many customers apart inside one system.",
         "মাল্টিটেন্যান্সি মানে একটি সিস্টেমের ভেতরে অনেক গ্রাহকের ডেটা আলাদা রাখা।"),
        ("Pinecone uses namespaces, and Milvus works at database, collection, partition or partition-key level.",
         "Pinecone নেমস্পেস ব্যবহার করে; Milvus ডেটাবেস, কালেকশন, পার্টিশন বা পার্টিশন-কী স্তরে কাজ করে।")],
       [sh("ns", "hot", ("named section", "নাম দেওয়া ভাগ")),
        sh("pc", "hot", ("namespaces", "নেমস্পেস")),
        sh("wv", "hot", ("flat index", "ফ্ল্যাট ইনডেক্স")),
        sh("mv", "hot", ("partition-key level", "পার্টিশন-কী স্তর")),
        sh("qd", "dim"), sh("pg", "dim"), sh("ch", "dim")],
       [ln("pc", "ns", "to", state="hot")],
       [None, None, ("Namespaces", "নেমস্পেস")],
       note=("tip", "Weaviate docs suggest a flat index for multi-tenant SaaS with small per-tenant data.",
             "প্রতি টেন্যান্টের ডেটা ছোট হলে Weaviate-এর ডকুমেন্টেশন মাল্টি-টেন্যান্ট SaaS-এ ফ্ল্যাট ইনডেক্সের পরামর্শ দেয়।")),

    st(("ACID", "ACID"),
       ("pgvector lives in Postgres", "pgvector থাকে Postgres-এর ভেতরে"),
       [("pgvector is an open-source Postgres extension, with ACID and point-in-time recovery.",
         "pgvector ওপেন-সোর্স Postgres এক্সটেনশন, সঙ্গে ACID আর পয়েন্ট-ইন-টাইম রিকভারি।"),
        ("ACID means a group of changes is applied safely, or not at all.",
         "ACID মানে একগুচ্ছ পরিবর্তন নিরাপদে পুরোটা হয়, না হলে একেবারেই হয় না।")],
       [sh("pg", "hot", ("Postgres extension", "Postgres এক্সটেনশন")), sh("acid", "hot", ("safe, or not at all", "নিরাপদে, নয়তো একেবারেই না"))],
       [ln("pg", "acid", "to", state="hot")],
       [("Postgres extension", "Postgres এক্সটেনশন"), None, None]),

    st(("Remember", "মনে রাখুন"),
       ("Remember: not stated is not missing", "মনে রাখুন: not stated মানে নেই নয়"),
       [("Not stated in the table means the page did not say, not that the feature is missing.",
         "টেবিলে not stated মানে সেই পাতায় লেখা নেই, ফিচারটি নেই এমন নয়।"),
        ("No choice is best for everyone.",
         "কোনো একটি পছন্দ সবার জন্য সেরা নয়।")],
       [sh("core", "hot")] + dbs("dim"),
       [ln(d, "core", "to", state="dim") for d in DBS],
       [None, None, None]),
]

WALK = walk(760, 400, NODES, METRICS, CAPTION, STEPS)
