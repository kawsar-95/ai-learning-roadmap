"""Part visual-learning-resources · 02 LLM Visualization: a 3D tour inside a GPT.

Every English text sits next to its Bangla text. Every claim restates the section's own text (the section carries the citations):

  1 Tour      Body: "LLM Visualization is a 3D tour inside a GPT-style model, where every number is a small cube. It helps you see how big each part is and follow one token from input to output." Open it: "Use a desktop browser."
  2 Models    Body: "The page includes these four models: nano-GPT, GPT-2 (small), and GPT-2 (XL), and GPT-3. They share one design." Table "Parameters": about 86K, about 124M, about 1.56B, about 175B. "Four models share one design; only the numbers get bigger."
  3 Table     Terms "Position (T)": "One slot in the input. The data is a table with one row for each position." "Width (C)": "How many numbers each position's row holds. GPT-2 (small) has 768." Table row GPT-2 (small): 1,024 positions.
  4 Block     Term "Block": "One repeat of attention plus MLP. GPT-2 (small) stacks 12 identical blocks." "Once you understand one block, you understand all of them, because the same block repeats."
  5 Attention Terms "Q, K and V": "Three matrices used in self-attention. They let each token compare itself with earlier tokens." "Causal mask": "A rule that hides later positions, so a token cannot read the future."
  6 Output    Term "Logits": "The raw scores at the end of the model. Softmax turns them into probabilities."
  7 Why 3D    "Why a 3D picture helps": you see the size of things, the data flow, the same block repeat; "Seeing sizes and data flow in 3D shows what a formula hides."
  8 Remember  Warn: "The page shows one forward pass of fixed models. It does not train anything, and it does not show newer parts such as grouped-query attention or mixture of experts."
"""
from kit import walk, node, sh, ln, st

NODES = [
    node("in", "file", ("Input tokens", "ইনপুট টোকেন"), 140, 80),
    node("emb", "model", ("Embedding", "এমবেডিং"), 390, 80),
    node("attn", "model", ("Self-attention", "সেলফ-অ্যাটেনশন"), 630, 80),
    node("mlp", "model", ("MLP", "MLP"), 560, 240),
    node("out", "chart", ("Output", "আউটপুট"), 190, 240),
    node("nano", "model", ("nano-GPT", "nano-GPT"), 150, 100),
    node("small", "model", ("GPT-2 (small)", "GPT-2 (small)"), 480, 100),
    node("xl", "model", ("GPT-2 (XL)", "GPT-2 (XL)"), 480, 240),
    node("gpt3", "model", ("GPT-3", "GPT-3"), 150, 240),
]

METRICS = [
    ("Positions (T)", "পজিশন (T)"),
    ("Width (C)", "প্রস্থ (C)"),
    ("Blocks", "ব্লক"),
    ("Parameters", "প্যারামিটার"),
]

CAPTION = (
    "Illustrative, not a benchmark: the labels and numbers are the section's own.",
    "উদাহরণমাত্র, বেঞ্চমার্ক নয়: লেবেল আর সংখ্যাগুলো সেকশনের নিজের।",
)

PIPE = ["in", "emb", "attn", "mlp", "out"]


def pipe(hot, dim=()):
    """The pipeline row: the hot boxes are lit, the rest are dim."""
    return [sh(i, "hot" if i in hot else "dim") for i in PIPE]


STEPS = [
    st(("Tour", "ভ্রমণ"),
       ("A 3D tour inside a GPT-style model", "GPT-ধরনের মডেলের ভেতরে 3D ভ্রমণ"),
       [("LLM Visualization is a 3D tour inside a GPT-style model, where every number is a small cube.",
         "LLM Visualization হলো GPT-ধরনের মডেলের ভেতরে একটি 3D ভ্রমণ, যেখানে প্রতিটি সংখ্যা একটি ছোট কিউব।"),
        ("It helps you see how big each part is and follow one token from input to output.",
         "এতে প্রতিটি অংশ কত বড় তা দেখা যায় এবং একটি টোকেনকে ইনপুট থেকে আউটপুট পর্যন্ত অনুসরণ করা যায়।")],
       pipe(PIPE),
       [ln("in", "emb", "to", state="hot"), ln("emb", "attn", "to", state="hot"),
        ln("attn", "mlp", "to", state="hot"), ln("mlp", "out", "to", state="hot")],
       [None, None, None, None],
       note=("tip", "Use a desktop browser. The page is a 3D scene and a phone screen is too small for it.",
             "ডেস্কটপ ব্রাউজার ব্যবহার করুন। পাতাটি একটি 3D দৃশ্য, ফোনের স্ক্রিন এর জন্য খুব ছোট।")),

    st(("Models", "মডেল"),
       ("Four models, one design", "চারটি মডেল, একই নকশা"),
       [("The page includes four models: nano-GPT, GPT-2 (small), GPT-2 (XL) and GPT-3. They share one design.",
         "পাতায় চারটি মডেল আছে: nano-GPT, GPT-2 (small), GPT-2 (XL) আর GPT-3। এগুলোর নকশা একই।"),
        ("Only the numbers get bigger, from nano-GPT to GPT-3.",
         "nano-GPT থেকে GPT-3 পর্যন্ত শুধু সংখ্যা বড় হয়।")],
       [sh("nano", "hot", ("about 86K", "প্রায় ৮৬ হাজার")), sh("small", "hot", ("about 124M", "প্রায় ১২৪ মিলিয়ন")),
        sh("xl", "hot", ("about 1.56B", "প্রায় ১.৫৬B")), sh("gpt3", "hot", ("about 175B", "প্রায় ১৭৫ বিলিয়ন"))],
       [ln("nano", "small", "to", state="hot"), ln("small", "xl", "to", state="hot"), ln("xl", "gpt3", "to", state="hot")],
       [None, None, None, ("about 86K to about 175B", "প্রায় ৮৬ হাজার থেকে প্রায় ১৭৫ বিলিয়ন")]),

    st(("Table", "টেবিল"),
       ("The data is a table", "ডেটা একটি টেবিল"),
       [("A position (T) is one slot in the input. The data is a table with one row for each position.",
         "পজিশন (T) হলো ইনপুটের একটি ঘর। ডেটা একটি টেবিল, যেখানে প্রতি পজিশনে একটি সারি।"),
        ("The width (C) is how many numbers each position's row holds. GPT-2 (small) has 768.",
         "প্রস্থ (C) হলো প্রতিটি পজিশনের সারিতে কয়টি সংখ্যা থাকে। GPT-2 (small)-এ ৭৬৮টি।")],
       [sh("in", "hot", ("Position (T)", "পজিশন (T)")), sh("emb", "hot", ("768 numbers", "৭৬৮টি সংখ্যা")),
        sh("attn", "dim"), sh("mlp", "dim"), sh("out", "dim")],
       [ln("in", "emb", "to", state="hot"), ln("emb", "attn", "to", state="dim"),
        ln("attn", "mlp", "to", state="dim"), ln("mlp", "out", "to", state="dim")],
       ["1,024", "768", None, None]),

    st(("Block", "ব্লক"),
       ("One block repeats", "একটি ব্লক বারবার আসে"),
       [("A block is one repeat of attention plus MLP. GPT-2 (small) stacks 12 identical blocks.",
         "ব্লক হলো অ্যাটেনশন আর MLP-এর একটি পুনরাবৃত্তি। GPT-2 (small)-এ ১২টি একই রকম ব্লক সাজানো।"),
        ("Once you understand one block, you understand all of them, because the same block repeats.",
         "একটি ব্লক বুঝলে সবগুলো বোঝা যায়, কারণ একই ব্লক বারবার আসে।")],
       [sh("attn", "hot", ("one block", "একটি ব্লক")), sh("mlp", "hot", ("12 identical blocks", "১২টি একই রকম ব্লক")),
        sh("emb", "dim"), sh("out", "dim")],
       [ln("emb", "attn", "to", state="dim"), ln("attn", "mlp", "to", state="hot"), ln("mlp", "out", "to", state="dim")],
       ["1,024", "768", "12", None]),

    st(("Attention", "অ্যাটেনশন"),
       ("Q, K, V and the causal mask", "Q, K, V আর কজাল মাস্ক"),
       [("Q, K and V are three matrices used in self-attention. They let each token compare itself with earlier tokens.",
         "Q, K ও V সেলফ-অ্যাটেনশনে ব্যবহৃত তিনটি ম্যাট্রিক্স। এগুলো দিয়ে প্রতিটি টোকেন আগের টোকেনগুলোর সাথে নিজেকে মেলায়।"),
        ("The causal mask is a rule that hides later positions, so a token cannot read the future.",
         "কজাল মাস্ক হলো পরের পজিশনগুলো লুকিয়ে রাখার নিয়ম, যাতে টোকেন ভবিষ্যৎ পড়তে না পারে।")],
       [sh("emb", "dim"), sh("attn", "hot", ("Q, K and V", "Q, K ও V")), sh("mlp", "dim")],
       [ln("emb", "attn", "to", state="dim"), ln("attn", "mlp", "to", state="dim")],
       [None, None, None, None],
       note=("insight", "The causal mask hides later positions, so a token cannot read the future.",
             "কজাল মাস্ক পরের পজিশনগুলো লুকিয়ে রাখে, তাই টোকেন ভবিষ্যৎ পড়তে পারে না।")),

    st(("Output", "আউটপুট"),
       ("Logits, then probabilities", "লজিট, তারপর সম্ভাবনা"),
       [("The logits are the raw scores at the end of the model.",
         "লজিট হলো মডেলের শেষে পাওয়া কাঁচা স্কোর।"),
        ("Softmax turns them into probabilities.",
         "সফটম্যাক্স এগুলোকে সম্ভাবনায় বদলায়।")],
       [sh("mlp", "dim"), sh("out", "hot", ("logits → softmax", "লজিট → সফটম্যাক্স"))],
       [ln("mlp", "out", "to", state="hot")],
       [None, None, None, None]),

    st(("Why 3D", "কেন 3D"),
       ("Why a 3D picture helps", "3D ছবি কেন কাজে লাগে"),
       [("You see the size of things and the data flow. You also see the same block repeat.",
         "আপনি জিনিসের আকার আর ডেটার চলাচল দেখেন। একই ব্লক বারবার আসাও দেখেন।"),
        ("Seeing sizes and data flow in 3D shows what a formula hides.",
         "3D ছবিতে আকার আর ডেটার চলাচল দেখা যায়, যা সূত্রে লুকিয়ে থাকে।")],
       pipe(PIPE),
       [ln("in", "emb", "to", state="hot"), ln("emb", "attn", "to", state="hot"),
        ln("attn", "mlp", "to", state="hot"), ln("mlp", "out", "to", state="hot")],
       [None, None, None, None],
       points=[("The size of things", "জিনিসের আকার"), ("The data flow", "ডেটার চলাচল"), ("The same block repeating", "একই ব্লক বারবার আসা")]),

    st(("Remember", "মনে রাখুন"),
       ("Remember: one forward pass, fixed models", "মনে রাখুন: একটি ফরওয়ার্ড পাস, স্থির মডেল"),
       [("The page shows one forward pass of fixed models.",
         "পাতাটি স্থির মডেলের একটি ফরওয়ার্ড পাস দেখায়।"),
        ("It does not train anything, and it skips newer parts.",
         "এটি ট্রেনিং দেখায় না, নতুন অংশগুলোও দেখায় না।")],
       pipe(["in", "emb", "attn", "mlp", "out"]),
       [ln("in", "emb", "to", state="hot"), ln("emb", "attn", "to", state="hot"),
        ln("attn", "mlp", "to", state="hot"), ln("mlp", "out", "to", state="hot")],
       [None, None, None, None],
       note=("warn", "It does not show newer parts such as grouped-query attention or mixture of experts.",
             "এটি গ্রুপড-কুয়েরি অ্যাটেনশন বা মিক্সচার অব এক্সপার্টসের মতো নতুন অংশ দেখায় না।")),
]

WALK = walk(760, 320, NODES, METRICS, CAPTION, STEPS)
