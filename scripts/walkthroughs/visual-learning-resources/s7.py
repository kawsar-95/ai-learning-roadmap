"""visual-learning-resources · 07 A Visual Guide to Mixture of Experts: routers, experts and load balancing.

Every English text sits next to its Bangla text. Every claim restates the section's own text (the section carries the citations):

  1 Idea      Lede: "a big layer where only a few parts work for each token. A small router chooses which parts, and it must be kept fair." Glossary: "Expert: One of many FFNs in an MoE layer." "Feed-forward network (FFN): ... holds most of the block's parameters."
  2 Router    Glossary: "Router: A small network that scores the experts for each token and picks a few. The others do no work for that token." "Top-k: Keeping only the k largest router scores, for example 2, and masking the others out so they get zero probability."
  3 Combine   Point: "The router scores the experts, keeps the top k, and adds their outputs using the router probabilities."
  4 Experts   Glossary: "Experts seem to handle patterns of tokens and syntax, not subjects."
  5 Balance   Glossary: "Load balancing: Keeping all experts busy, so a few experts do not get most tokens while the rest hardly train." Point: "Without balancing, popular experts learn faster and get even more tokens."
  6 Fixes     Point: "Fixes include a balancing loss and expert capacity."
  7 Sizes     Glossary: "Sparse (total) parameters ... All of them must be loaded into memory." "Active parameters: ... only the experts that run for one token." Point: "Mixtral 8x7B has about 47B total parameters but about 13B active per token."
  8 Remember  Point: "Compute is like a small model, but memory is like a large one. Check total and active size before you compare costs."
"""
from kit import walk, node, sh, ln, st

NODES = [
    node("tok", "user", ("Token", "টোকেন"), 85, 162),
    node("rt", "tool", ("Router", "রাউটার"), 265, 162),
    node("e1", "model", ("Expert", "এক্সপার্ট"), 470, 62),
    node("e2", "model", ("Expert", "এক্সপার্ট"), 470, 162),
    node("e3", "model", ("Expert", "এক্সপার্ট"), 470, 262),
    node("out", "note", ("Output", "আউটপুট"), 650, 162),
    node("bal", "shield", ("Balancing", "ব্যালেন্সিং"), 150, 270),
    node("tot", "model", ("Sparse (total)", "স্পার্স (মোট)"), 200, 162),
    node("act", "model", ("Active", "অ্যাকটিভ"), 560, 162),
]

METRICS = [
    ("Total size", "মোট আকার"),
    ("Active size", "অ্যাকটিভ আকার"),
]

CAPTION = (
    "Illustrative, not a benchmark: the labels are the section's own words.",
    "উদাহরণমাত্র, বেঞ্চমার্ক নয়: লেবেলগুলো সেকশনের নিজের কথা।",
)

STEPS = [
    st(("Idea", "ধারণা"),
       ("A big layer where few parts work", "বড় লেয়ার, মাত্র কয়েকটি অংশ কাজ করে"),
       [("A Mixture of Experts is a big layer where only a few parts work for each token. The parts are experts: each one is one of many FFNs, feed-forward networks.",
         "মিক্সচার অফ এক্সপার্টস একটি বড় লেয়ার, যার মাত্র কয়েকটি অংশ প্রতিটি টোকেনের জন্য কাজ করে। অংশগুলো এক্সপার্ট: প্রতিটি অনেকগুলো FFN-এর (feed-forward network) একটি।"),
        ("A small router chooses which parts, and it must be kept fair.",
         "একটি ছোট রাউটার অংশগুলো বাছে, আর তাকে ন্যায্য রাখতে হয়।")],
       [sh("tok", "hot"), sh("rt", "hot", ("small network", "ছোট নেটওয়ার্ক")),
        sh("e1", "hot", ("one of many FFNs", "অনেক FFN-এর একটি")), sh("e2", "hot"), sh("e3", "hot")],
       [ln("tok", "rt", "to", state="hot"), ln("rt", "e1", "to", state="hot"), ln("rt", "e2", "to", state="hot"), ln("rt", "e3", "to", state="hot")],
       [None, None]),

    st(("Router", "রাউটার"),
       ("The router keeps the top k", "রাউটার সেরা k-টি রাখে"),
       [("The router scores the experts for each token and picks a few. The others do no work for that token.",
         "রাউটার প্রতিটি টোকেনের জন্য এক্সপার্টদের স্কোর দেয় এবং কয়েকটি বাছে। বাকিরা সেই টোকেনের জন্য কাজ করে না।"),
        ("Top-k keeps only the k largest router scores, for example 2, and masks the others out so they get zero probability.",
         "Top-k মানে রাউটারের সবচেয়ে বড় k-টি স্কোর রাখা, যেমন ২টি, আর বাকিগুলো বাদ দিয়ে শূন্য সম্ভাবনা দেওয়া।")],
       [sh("tok", "dim"), sh("rt", "hot", ("top-k", "top-k")),
        sh("e1", "hot", ("chosen", "বাছা")), sh("e2", "hot", ("chosen", "বাছা")), sh("e3", "dim", ("no work", "কাজ করে না"))],
       [ln("rt", "e1", "to", state="hot"), ln("rt", "e2", "to", state="hot"), ln("rt", "e3", "to", state="dim")],
       [None, None]),

    st(("Combine", "যোগ"),
       ("Add the outputs of the chosen experts", "বাছা এক্সপার্টদের আউটপুট যোগ"),
       [("The router scores the experts, keeps the top k, and adds their outputs using the router probabilities.",
         "রাউটার এক্সপার্টদের স্কোর দেয়, সেরা k-টি রাখে এবং রাউটারের সম্ভাবনা দিয়ে তাদের আউটপুট যোগ করে।")],
       [sh("rt", "dim"), sh("e1", "hot"), sh("e2", "hot"), sh("e3", "dim"), sh("out", "hot", ("probabilities", "সম্ভাবনা"))],
       [ln("e1", "out", "to", state="hot"), ln("e2", "out", "to", state="hot")],
       [None, None]),

    st(("Experts", "এক্সপার্ট"),
       ("What an expert handles", "এক্সপার্ট কী সামলায়"),
       [("Experts seem to handle patterns of tokens and syntax, not subjects.",
         "এক্সপার্টরা বিষয় নয়, টোকেন আর সিনট্যাক্সের ধরন সামলায় বলে মনে হয়।")],
       [sh("e1", "hot", ("tokens and syntax", "টোকেন আর সিনট্যাক্স")), sh("e2", "hot", ("tokens and syntax", "টোকেন আর সিনট্যাক্স")),
        sh("e3", "hot", ("tokens and syntax", "টোকেন আর সিনট্যাক্স"))],
       [],
       [None, None],
       note=("insight", "The word expert does not mean a subject specialist: they seem to handle patterns, not subjects.",
             "এক্সপার্ট মানে বিষয়ের বিশেষজ্ঞ নয়: তারা বিষয় নয়, ধরন সামলায় বলে মনে হয়।")),

    st(("Balance", "ব্যালেন্স"),
       ("Without balancing, a few experts win", "ব্যালেন্সিং ছাড়া কয়েকজনই জেতে"),
       [("Load balancing means keeping all experts busy, so a few experts do not get most tokens while the rest hardly train.",
         "লোড ব্যালেন্সিং মানে সব এক্সপার্টকে ব্যস্ত রাখা, যাতে কয়েকজন বেশিরভাগ টোকেন না পায় আর বাকিরা প্রায় ট্রেন না হয়।"),
        ("Without balancing, popular experts learn faster and get even more tokens.",
         "ব্যালেন্সিং ছাড়া জনপ্রিয় এক্সপার্টরা দ্রুত শেখে আর আরও টোকেন পায়।")],
       [sh("rt", "warn"), sh("e1", "warn", ("popular", "জনপ্রিয়")), sh("e2", "dim"), sh("e3", "dim", ("hardly train", "প্রায় ট্রেন হয় না"))],
       [ln("rt", "e1", "to", state="warn"), ln("rt", "e2", "to", state="dim"), ln("rt", "e3", "to", state="dim")],
       [None, None]),

    st(("Fixes", "সমাধান"),
       ("Fixes keep the router fair", "সমাধান রাউটারকে ন্যায্য রাখে"),
       [("Fixes include a balancing loss and expert capacity.",
         "সমাধান: ব্যালেন্সিং লস, এক্সপার্ট ক্যাপাসিটি।")],
       [sh("bal", "hot", ("balancing loss", "ব্যালেন্সিং লস")), sh("rt", "hot"),
        sh("e1", "hot"), sh("e2", "hot"), sh("e3", "hot")],
       [ln("bal", "rt", "to", state="hot"), ln("rt", "e1", "to", state="hot"), ln("rt", "e2", "to", state="hot"), ln("rt", "e3", "to", state="hot")],
       [None, None]),

    st(("Sizes", "আকার"),
       ("Total size versus active size", "মোট আকার বনাম অ্যাকটিভ আকার"),
       [("The sparse (total) size counts every expert in the model, and all of them must be loaded into memory. The active size counts only the experts that run for one token.",
         "স্পার্স (মোট) আকারে মডেলের প্রতিটি এক্সপার্ট গোনা হয়, আর সবগুলোকেই মেমরিতে লোড করতে হয়। অ্যাকটিভ আকারে শুধু সেই এক্সপার্টরা গোনা হয়, যারা একটি টোকেনের জন্য চলে।"),
        ("Mixtral 8x7B has about 47B total parameters but about 13B active per token.",
         "Mixtral 8x7B-তে মোট প্যারামিটার প্রায় ৪৭B, কিন্তু প্রতি টোকেনে সক্রিয় প্রায় ১৩B।")],
       [sh("tot", "hot", ("about 47B", "প্রায় ৪৭B")), sh("act", "hot", ("about 13B", "প্রায় ১৩B"))],
       [ln("tot", "act", "to", state="hot")],
       [("about 47B", "প্রায় ৪৭B"), ("about 13B", "প্রায় ১৩B")]),

    st(("Remember", "মনে রাখুন"),
       ("What to remember", "যা মনে রাখবেন"),
       [("Compute is like a small model, but memory is like a large one.",
         "কম্পিউট ছোট মডেলের মতো, কিন্তু মেমরি বড় মডেলের মতো।"),
        ("Check total and active size before you compare costs.",
         "খরচ তুলনার আগে মোট আর অ্যাকটিভ আকার দেখুন।")],
       [sh("tot", "warn", ("memory", "মেমরি")), sh("act", "hot", ("compute", "কম্পিউট"))],
       [ln("tot", "act", "to", state="hot")],
       [("about 47B", "প্রায় ৪৭B"), ("about 13B", "প্রায় ১৩B")],
       note=("warn", "Total size and active size are different numbers: check both.",
             "মোট আকার আর অ্যাকটিভ আকার আলাদা সংখ্যা: দুটোই দেখুন।")),
]

WALK = walk(760, 320, NODES, METRICS, CAPTION, STEPS)
