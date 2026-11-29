"""visual-learning-resources · 10 Embedding Atlas by Apple: a visual map of your embeddings.

Every English text sits next to its Bangla text. Every claim restates the section's own text (the section carries the citations):

  1 Map       Lede: "Embedding Atlas turns a big table of text, images, or audio into a map. Similar rows sit close together, so you can understand data that is too big to read."
  2 Embedding Glossary: "Embedding: A list of numbers that stands for the meaning of a piece of data. Rows with similar meaning get similar numbers." "Vector: ... A table of 100,000 rows becomes 100,000 vectors."
  3 UMAP      Point: "The tool embeds each row, then UMAP reduces each vector to two numbers, so every row becomes a point." Glossary: "UMAP: ... keeps nearby points near each other."
  4 Clusters  Glossary: "Clustering: Finding dense groups of similar rows. The tool also names each group with a label."
  5 Linked    Glossary: "Cross-filtering: Linked charts where a filter on one chart or on the map also filters the others."
  6 Local     Point: "For files loaded on the website, the docs say your browser builds the embedding and map, and data stays local."
  7 Uses      Point: "Use it to debug RAG, clean a dataset, check evaluation coverage, and compare embedding models."
  8 Limits    Point: "A 2D map loses information. Automatic labels are guesses, so open some rows to check a region."
"""
from kit import walk, node, sh, ln, st

NODES = [
    node("tbl", "database", ("Table of rows", "সারির টেবিল"), 130, 70),
    node("emb", "model", ("Embedding", "এমবেডিং"), 380, 70),
    node("um", "tool", ("UMAP", "UMAP"), 630, 70),
    node("map", "chart", ("Map", "মানচিত্র"), 630, 250),
    node("ch", "chart", ("Linked chart", "যুক্ত চার্ট"), 360, 250),
    node("br", "browser", ("Your browser", "আপনার ব্রাউজার"), 130, 250),
    node("u1", "service", ("Debug RAG", "RAG ডিবাগ"), 130, 70),
    node("u2", "file", ("Clean a dataset", "ডেটাসেট পরিষ্কার"), 130, 254),
    node("u3", "chart", ("Check evaluation coverage", "ইভ্যালুয়েশনের কাভারেজ যাচাই"), 630, 70),
    node("u4", "model", ("Compare embedding models", "এমবেডিং মডেল তুলনা"), 630, 254),
]

METRICS = [
    ("Rows", "সারি"),
    ("Vectors", "ভেক্টর"),
    ("Map numbers", "মানচিত্রের সংখ্যা"),
]

CAPTION = (
    "Illustrative, not a benchmark: the labels are the section's own words.",
    "উদাহরণমাত্র, বেঞ্চমার্ক নয়: লেবেলগুলো সেকশনের নিজের কথা।",
)

STEPS = [
    st(("Map", "মানচিত্র"),
       ("A table becomes a map", "টেবিল হয়ে যায় মানচিত্র"),
       [("Embedding Atlas turns a big table of text, images, or audio into a map.",
         "Embedding Atlas টেক্সট, ছবি বা শব্দের একটি বড় টেবিলকে মানচিত্রে বদলায়।"),
        ("Similar rows sit close together, so you can understand data that is too big to read.",
         "একই ধরনের সারি পাশাপাশি বসে, তাই পড়ে শেষ করা যায় না এমন ডেটাও বোঝা যায়।")],
       [sh("tbl", "hot"), sh("map", "hot", ("similar rows close", "একই ধরনের সারি কাছাকাছি"))],
       [ln("tbl", "map", "to", state="hot")],
       [None, None, None]),

    st(("Embedding", "এমবেডিং"),
       ("An embedding is a list of numbers", "এমবেডিং সংখ্যার একটি তালিকা"),
       [("An embedding is a list of numbers that stands for the meaning of a piece of data. Rows with similar meaning get similar numbers.",
         "এমবেডিং একটি তথ্যের অর্থ বোঝানো সংখ্যার তালিকা। একই অর্থের সারির সংখ্যাও কাছাকাছি হয়।"),
        ("A vector is another name for that list. A table of 100,000 rows becomes 100,000 vectors.",
         "ভেক্টর সংখ্যার সেই তালিকারই আরেক নাম। ১,০০,০০০ সারির টেবিল থেকে ১,০০,০০০টি ভেক্টর হয়।")],
       [sh("tbl", "hot", ("100,000 rows", "১,০০,০০০ সারি")), sh("emb", "hot", ("100,000 vectors", "১,০০,০০০ ভেক্টর"))],
       [ln("tbl", "emb", "to", state="hot")],
       [("100,000", "১,০০,০০০"), ("100,000", "১,০০,০০০"), None]),

    st(("UMAP", "UMAP"),
       ("UMAP brings each vector down to two numbers", "UMAP প্রতিটি ভেক্টরকে দুটি সংখ্যায় নামায়"),
       [("The tool embeds each row, then UMAP reduces each vector to two numbers, so every row becomes a point.",
         "টুল প্রতিটি সারিকে এমবেড করে, তারপর UMAP প্রতিটি ভেক্টরকে দুটি সংখ্যায় নামায়, ফলে প্রতিটি সারি একটি বিন্দু হয়।"),
        ("UMAP moves points from many dimensions to two and keeps nearby points near each other.",
         "UMAP অনেক মাত্রা থেকে বিন্দুকে দুই মাত্রায় আনে, আর কাছাকাছি বিন্দুগুলোকে কাছাকাছিই রাখে।")],
       [sh("emb", "hot"), sh("um", "hot", ("many dimensions to two", "অনেক মাত্রা থেকে দুই")), sh("map", "hot", ("every row a point", "প্রতিটি সারি একটি বিন্দু"))],
       [ln("emb", "um", "to", state="hot"), ln("um", "map", "to", state="hot")],
       [None, None, ("two numbers", "দুটি সংখ্যা")]),

    st(("Clusters", "ক্লাস্টার"),
       ("Clustering finds dense groups", "ক্লাস্টারিং ঘন দল খুঁজে বের করে"),
       [("Clustering means finding dense groups of similar rows.",
         "ক্লাস্টারিং মানে একই ধরনের সারির ঘন দল খুঁজে বের করা।"),
        ("The tool also names each group with a label.",
         "টুল প্রতিটি দলের একটি লেবেলও দেয়।")],
       [sh("map", "hot", ("dense groups, labels", "ঘন দল, লেবেল"))],
       [],
       [None, None, None]),

    st(("Linked", "যুক্ত"),
       ("Linked charts filter each other", "যুক্ত চার্ট একে অপরকে ফিল্টার করে"),
       [("Cross-filtering means linked charts, where a filter on one chart or on the map also filters the others.",
         "ক্রস-ফিল্টারিং মানে যুক্ত চার্ট, যেখানে একটি চার্টে বা মানচিত্রে ফিল্টার দিলে অন্যগুলোও ফিল্টার হয়।")],
       [sh("map", "hot"), sh("ch", "hot", ("also filtered", "এটিও ফিল্টার হয়"))],
       [ln("map", "ch", "to", state="hot")],
       [None, None, None]),

    st(("Local", "লোকাল"),
       ("Your browser builds the map", "আপনার ব্রাউজারই মানচিত্র বানায়"),
       [("For files loaded on the website, the docs say your browser builds the embedding and map.",
         "ওয়েবসাইটে ফাইল লোড করলে, ডকস অনুযায়ী আপনার ব্রাউজারই এমবেডিং আর মানচিত্র বানায়।"),
        ("Your data stays local.",
         "ডেটা আপনার মেশিন ছেড়ে যায় না।")],
       [sh("br", "hot", ("data stays local", "ডেটা লোকাল থাকে")), sh("emb", "hot"), sh("map", "hot")],
       [ln("br", "emb", "to", state="hot"), ln("br", "map", "to", state="hot")],
       [None, None, None]),

    st(("Uses", "ব্যবহার"),
       ("What to use it for", "কীসে ব্যবহার করবেন"),
       [("Use it to debug RAG, clean a dataset, check evaluation coverage, and compare embedding models.",
         "RAG ডিবাগ, ডেটাসেট পরিষ্কার, ইভ্যালুয়েশনের কাভারেজ যাচাই আর এমবেডিং মডেল তুলনায় এটা ব্যবহার করুন।"),
        ("RAG means finding relevant text first and giving it to the LLM, so it answers from that text.",
         "RAG মানে আগে দরকারি লেখা খুঁজে LLM-কে দেওয়া, যাতে সে সেই লেখা থেকে উত্তর দেয়।")],
       [sh("u1", "hot"), sh("u2", "hot"), sh("u3", "hot"), sh("u4", "hot"), sh("map", "hot", x=380, y=162)],
       [ln("u1", "map", "to", state="hot"), ln("u2", "map", "to", state="hot"), ln("u3", "map", "to", state="hot"), ln("u4", "map", "to", state="hot")],
       [None, None, None]),

    st(("Limits", "সীমা"),
       ("A 2D map loses information", "২D মানচিত্রে কিছু তথ্য হারায়"),
       [("A 2D map loses information.",
         "২D মানচিত্রে কিছু তথ্য হারায়।"),
        ("Automatic labels are guesses, so open some rows to check a region.",
         "স্বয়ংক্রিয় লেবেল অনুমান, তাই একটি অঞ্চল যাচাই করতে কিছু সারি খুলে পড়ুন।")],
       [sh("map", "warn", ("labels are guesses", "লেবেল অনুমান")), sh("tbl", "hot", ("open some rows", "কিছু সারি খুলুন"), x=130, y=250)],
       [ln("map", "tbl", "to", state="hot")],
       [None, None, None],
       note=("warn", "Open some rows to check what a region contains.",
             "একটি অঞ্চলে কী আছে যাচাই করতে কিছু সারি খুলে পড়ুন।")),
]

WALK = walk(760, 320, NODES, METRICS, CAPTION, STEPS)
