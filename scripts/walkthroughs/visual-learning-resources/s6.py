"""visual-learning-resources · 06 A Visual Guide to Attention Variants: how modern LLMs make attention cheaper for long inputs, side by side.

Every English text sits next to its Bangla text. Every claim restates the section's own text (the section carries the citations):

  1 Costs     Body: "Standard attention has two costs that grow with input length: the KV cache and the compute." Glossary: "KV cache: The stored keys and values of every earlier token, so the model does not recompute them for each new token." "Each variant attacks one of these costs: KV cache memory, compute, or both."
  2 MHA       Glossary: "The standard design and the baseline. Every head keeps its own keys and values, so it saves nothing."
  3 GQA       Glossary: "Several query heads share one set of keys and values. This saves KV cache memory."
  4 MLA       Glossary: "Stores one compressed form and rebuilds the keys and values when needed. This also saves KV cache memory."
  5 Window    Glossary: "Each token reads only a window of recent tokens, not the whole text. This saves compute and memory at long length."
  6 DSA       Glossary: "A learned selector keeps only the useful earlier tokens. This saves compute at long length."
  7 Hybrid    Glossary: "Mostly cheap linear layers, with a few full-attention layers mixed in." Table: "Cost at very long length".
  8 Remember  Points: "GQA and MLA shrink the KV cache; sliding window and DSA cut compute at long length." "MHA is the baseline; every other variant is compared against it."
"""
from kit import walk, node, sh, ln, st

NODES = [
    node("inp", "file", ("Long input", "লম্বা ইনপুট"), 95, 162),
    node("kv", "cache", ("KV cache", "KV ক্যাশ"), 320, 70),
    node("cmp", "server", ("Compute", "কম্পিউট"), 320, 254),
    node("mha", "model", ("MHA", "MHA"), 620, 162),
    node("gqa", "model", ("GQA", "GQA"), 620, 162),
    node("mla", "model", ("MLA", "MLA"), 620, 162),
    node("swa", "model", ("Sliding window", "স্লাইডিং উইন্ডো"), 620, 162),
    node("dsa", "model", ("DSA", "DSA"), 620, 162),
    node("hyb", "model", ("Hybrid", "হাইব্রিড"), 620, 162),
]

METRICS = [
    ("KV cache", "KV ক্যাশ"),
    ("Compute", "কম্পিউট"),
]

CAPTION = (
    "Illustrative, not a benchmark: the labels are the section's own words.",
    "উদাহরণমাত্র, বেঞ্চমার্ক নয়: লেবেলগুলো সেকশনের নিজের কথা।",
)

SAVES = ("saves", "বাঁচে")

STEPS = [
    st(("Costs", "খরচ"),
       ("Two costs grow with input length", "ইনপুটের সাথে দুটি খরচ বাড়ে"),
       [("Standard attention has two costs that grow with input length: the KV cache and the compute.",
         "সাধারণ অ্যাটেনশনের দুটি খরচ ইনপুটের দৈর্ঘ্যের সাথে বাড়ে: KV ক্যাশ আর কম্পিউট।"),
        ("The KV cache is the stored keys and values of every earlier token, so the model does not recompute them for each new token.",
         "KV ক্যাশ হলো আগের প্রতিটি টোকেনের জমা রাখা কি আর ভ্যালু, যাতে নতুন টোকেনের জন্য আবার হিসাব করতে না হয়।")],
       [sh("inp", "hot"), sh("kv", "warn"), sh("cmp", "warn")],
       [ln("inp", "kv", "to", state="warn"), ln("inp", "cmp", "to", state="warn")],
       [None, None],
       note=("insight", "Each variant attacks one of these costs: KV cache memory, compute, or both.",
             "প্রতিটি ভ্যারিয়েন্ট এই খরচগুলোর একটি কমায়: KV ক্যাশের মেমরি, কম্পিউট, বা দুটিই।")),

    st(("MHA", "MHA"),
       ("MHA is the baseline", "MHA হলো তুলনার ভিত্তি"),
       [("MHA, multi-head attention, is the standard design and the baseline.",
         "MHA (multi-head attention) মূল নকশা, তুলনার ভিত্তি।"),
        ("Every head keeps its own keys and values, so it saves nothing.",
         "প্রতিটি হেড নিজের কী আর ভ্যালু রাখে, তাই কিছু বাঁচে না।")],
       [sh("inp", "dim"), sh("kv", "warn"), sh("cmp", "warn"), sh("mha", "hot", ("saves nothing", "কিছু বাঁচে না"))],
       [ln("mha", "kv", "to", state="warn"), ln("mha", "cmp", "to", state="warn")],
       [("saves nothing", "কিছু বাঁচে না"), ("saves nothing", "কিছু বাঁচে না")]),

    st(("GQA", "GQA"),
       ("GQA shares keys and values", "GQA কী আর ভ্যালু ভাগ করে"),
       [("In GQA, grouped-query attention, several query heads share one set of keys and values.",
         "GQA-তে (grouped-query attention) কয়েকটি কুয়েরি হেড একসেট কী আর ভ্যালু ভাগ করে নেয়।"),
        ("This saves KV cache memory.",
         "এতে KV ক্যাশের মেমরি বাঁচে।")],
       [sh("kv", "hot", SAVES), sh("cmp", "dim"), sh("gqa", "hot", ("shared keys and values", "ভাগ করা কী আর ভ্যালু"))],
       [ln("gqa", "kv", "to", state="hot")],
       [SAVES, None]),

    st(("MLA", "MLA"),
       ("MLA stores one compressed form", "MLA একটি সংকুচিত রূপ রাখে"),
       [("In MLA, multi-head latent attention, the model stores one compressed form and rebuilds the keys and values when needed.",
         "MLA-তে (multi-head latent attention) মডেল একটি সংকুচিত রূপ জমা রাখে এবং দরকারে কী আর ভ্যালু আবার বানায়।"),
        ("This also saves KV cache memory.",
         "এতেও KV ক্যাশের মেমরি বাঁচে।")],
       [sh("kv", "hot", SAVES), sh("cmp", "dim"), sh("mla", "hot", ("one compressed form", "একটি সংকুচিত রূপ"))],
       [ln("mla", "kv", "to", state="hot")],
       [SAVES, None]),

    st(("Window", "উইন্ডো"),
       ("Sliding window reads only nearby tokens", "স্লাইডিং উইন্ডো শুধু কাছের টোকেন পড়ে"),
       [("In sliding window attention, each token reads only a window of recent tokens, not the whole text.",
         "স্লাইডিং উইন্ডো অ্যাটেনশনে প্রতিটি টোকেন পুরো লেখা নয়, শুধু কাছের কয়েকটি টোকেনের একটি উইন্ডো পড়ে।"),
        ("This saves compute and memory at long length.",
         "লম্বা ইনপুটে কম্পিউট ও মেমরি বাঁচে।")],
       [sh("kv", "hot", SAVES), sh("cmp", "hot", SAVES), sh("swa", "hot", ("recent tokens only", "শুধু কাছের টোকেন"))],
       [ln("swa", "kv", "to", state="hot"), ln("swa", "cmp", "to", state="hot")],
       [SAVES, SAVES]),

    st(("DSA", "DSA"),
       ("DSA keeps only useful tokens", "DSA শুধু কাজের টোকেন রাখে"),
       [("In DSA, DeepSeek sparse attention, a learned selector keeps only the useful earlier tokens.",
         "DSA-তে (DeepSeek sparse attention) একটি শেখা সিলেক্টর শুধু কাজের আগের টোকেনগুলো রাখে।"),
        ("This saves compute at long length.",
         "লম্বা ইনপুটে কম্পিউট বাঁচে।")],
       [sh("kv", "dim"), sh("cmp", "hot", SAVES), sh("dsa", "hot", ("learned selector", "শেখা সিলেক্টর"))],
       [ln("dsa", "cmp", "to", state="hot")],
       [None, SAVES]),

    st(("Hybrid", "হাইব্রিড"),
       ("Hybrid mixes cheap and full layers", "হাইব্রিড সস্তা আর ফুল লেয়ার মেশায়"),
       [("A hybrid has mostly cheap linear layers, with a few full-attention layers mixed in.",
         "হাইব্রিডে বেশিরভাগ লেয়ার সস্তা লিনিয়ার ধরনের, মাঝে কয়েকটি ফুল অ্যাটেনশন লেয়ার।"),
        ("In the section's table it saves cost at very long length.",
         "সেকশনের টেবিলে এটি অনেক লম্বা ইনপুটে খরচ বাঁচায়।")],
       [sh("inp", "hot", ("very long length", "অনেক লম্বা ইনপুট")), sh("hyb", "hot", ("mostly linear layers", "বেশিরভাগ লিনিয়ার লেয়ার"))],
       [ln("inp", "hyb", "to", state="hot")],
       [None, None]),

    st(("Remember", "মনে রাখুন"),
       ("What to remember", "যা মনে রাখবেন"),
       [("Each variant attacks one of the two costs: KV cache memory, compute, or both.",
         "প্রতিটি ভ্যারিয়েন্ট দুটি খরচের একটি কমায়: KV ক্যাশের মেমরি, কম্পিউট, বা দুটিই।")],
       [sh("kv", "hot"), sh("cmp", "hot"), sh("gqa", "hot")],
       [ln("gqa", "kv", "to", state="hot")],
       [None, None],
       points=[("GQA and MLA shrink the KV cache; sliding window and DSA cut compute at long length.",
                "GQA আর MLA KV ক্যাশ ছোট করে; স্লাইডিং উইন্ডো আর DSA লম্বা ইনপুটে কম্পিউট কমায়।"),
               ("MHA is the baseline; every other variant is compared against it.",
                "MHA হলো মূল রূপ; বাকি সব ভ্যারিয়েন্ট এর সাথে তুলনা করা হয়।")]),
]

WALK = walk(760, 320, NODES, METRICS, CAPTION, STEPS)
