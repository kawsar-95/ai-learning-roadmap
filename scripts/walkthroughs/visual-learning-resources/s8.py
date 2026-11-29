"""visual-learning-resources · 08 LLM Inference Handbook: from prompt to first token and beyond.

Every English text sits next to its Bangla text. Every claim restates the section's own text (the section carries the citations):

  1 Terms     Point: "Inference, inference server, serving, and inference optimization are four different things. The difference matters when you design infrastructure." Glossary for each term.
  2 Request   Point: "One request goes through five steps: tokenize, schedule, prefill, decode, and stream."
  3 Phases    Glossary: "Prefill reads the whole prompt in one pass. Decode then makes the answer one token per step." "KV cache: A memory of saved results for every token so far, so the model can look back at them while it writes."
  4 Times     Glossary: "TTFT is how long you wait for the first token. TPOT is the gap between the later tokens." Diagram caption: "The example numbers are made up. The end-to-end time is 5,375 ms for 200 output tokens." (400 ms and 25 ms are the diagram's example.)
  5 Stream    Body: "Stream: the server sends each token to the user as soon as it exists, so the user starts reading early."
  6 Optimize  Glossary: "Techniques that make inference faster, cheaper, or both, without lowering quality much." Point: "Each technique helps certain things most, such as TTFT, TPOT, throughput, or memory."
  7 Limit     Point: "Speed numbers depend on the model, the GPU, the batch size, and the prompt length. Measure your own system."
"""
from kit import walk, node, sh, ln, st

NODES = [
    node("inf", "model", ("Inference", "ইনফারেন্স"), 200, 100),
    node("srv", "server", ("Inference server", "ইনফারেন্স সার্ভার"), 560, 100),
    node("svc", "balancer", ("Serving", "সার্ভিং"), 200, 240),
    node("opt", "tool", ("Optimization", "অপটিমাইজেশন"), 110, 162),
    node("tk", "file", ("Tokenize", "টোকেনাইজ"), 110, 60),
    node("q", "queue", ("Schedule", "শিডিউল"), 340, 60),
    node("pf", "server", ("Prefill", "প্রিফিল"), 570, 60),
    node("dc", "server", ("Decode", "ডিকোড"), 570, 262),
    node("kv", "cache", ("KV cache", "KV ক্যাশ"), 340, 162),
    node("usr", "user", ("Stream", "স্ট্রিম"), 110, 262),
]

METRICS = [
    ("TTFT", "TTFT"),
    ("TPOT", "TPOT"),
    ("End-to-end", "এন্ড-টু-এন্ড"),
]

CAPTION = (
    "Illustrative, not a benchmark: the labels are the section's own words, and the example numbers are made up.",
    "উদাহরণমাত্র, বেঞ্চমার্ক নয়: লেবেলগুলো সেকশনের নিজের কথা, আর উদাহরণের সংখ্যাগুলো বানানো।",
)

STEPS = [
    st(("Terms", "শব্দ"),
       ("Four different things", "চারটি আলাদা জিনিস"),
       [("Inference, inference server, serving, and inference optimization are four different things.",
         "ইনফারেন্স, ইনফারেন্স সার্ভার, সার্ভিং আর ইনফারেন্স অপটিমাইজেশন চারটি আলাদা জিনিস।"),
        ("The difference matters when you design infrastructure.",
         "ইনফ্রাস্ট্রাকচার বানানোর সময় এই পার্থক্য কাজে লাগে।")],
       [sh("inf", "hot", ("the computation", "গণনা নিজে")), sh("srv", "hot", ("loads the model", "মডেল লোড করে")),
        sh("svc", "hot", ("whole service", "পুরো সেবা")), sh("opt", "hot", ("faster, cheaper", "দ্রুত, সস্তা"), x=560, y=240)],
       [],
       [None, None, None]),

    st(("Request", "রিকোয়েস্ট"),
       ("One request, five steps", "একটি রিকোয়েস্ট, পাঁচ ধাপ"),
       [("One request goes through five steps: tokenize, schedule, prefill, decode, and stream.",
         "একটি রিকোয়েস্ট পাঁচ ধাপ পার হয়: টোকেনাইজ, শিডিউল, প্রিফিল, ডিকোড ও স্ট্রিম।")],
       [sh("tk", "hot"), sh("q", "hot"), sh("pf", "hot"), sh("dc", "hot"), sh("usr", "hot")],
       [ln("tk", "q", "to", state="hot"), ln("q", "pf", "to", state="hot"), ln("pf", "dc", "to", state="hot"), ln("dc", "usr", "to", state="hot")],
       [None, None, None]),

    st(("Phases", "ফেজ"),
       ("Prefill, then decode", "প্রিফিল, তারপর ডিকোড"),
       [("Prefill reads the whole prompt in one pass. Decode then makes the answer one token per step.",
         "প্রিফিল একবারে পুরো প্রম্পট পড়ে। ডিকোড তারপর প্রতি ধাপে একটি টোকেন করে উত্তর বানায়।"),
        ("The KV cache is a memory of saved results for every token so far, so the model can look back at them while it writes.",
         "KV ক্যাশ হলো এখন পর্যন্ত আসা প্রতিটি টোকেনের হিসাবের ফল জমিয়ে রাখার জায়গা, যাতে মডেল লেখার সময় সেগুলো দেখে নিতে পারে।")],
       [sh("q", "dim"), sh("pf", "hot", ("whole prompt", "পুরো প্রম্পট")), sh("dc", "hot", ("one token per step", "প্রতি ধাপে একটি টোকেন")), sh("kv", "hot")],
       [ln("pf", "dc", "to", state="hot"), ln("pf", "kv", "to", state="hot"), ln("kv", "dc", "to", state="hot")],
       [None, None, None]),

    st(("Times", "সময়"),
       ("TTFT and TPOT", "TTFT আর TPOT"),
       [("TTFT is how long you wait for the first token. TPOT is the gap between the later tokens.",
         "TTFT হলো প্রথম টোকেনের জন্য অপেক্ষার সময়। TPOT হলো পরের টোকেনগুলোর মাঝের সময়।"),
        ("The example numbers are made up. The end-to-end time is 5,375 ms for 200 output tokens.",
         "উদাহরণের সংখ্যাগুলো বানানো। ২০০টি আউটপুট টোকেনে মোট সময় ৫,৩৭৫ ms।")],
       [sh("pf", "hot", ("TTFT", "TTFT")), sh("dc", "hot", ("TPOT", "TPOT")), sh("usr", "hot")],
       [ln("pf", "dc", "to", state="hot"), ln("dc", "usr", "to", state="hot")],
       [("400 ms", "৪০০ ms"), ("25 ms", "২৫ ms"), ("5,375 ms", "৫,৩৭৫ ms")]),

    st(("Stream", "স্ট্রিম"),
       ("Stream each token as it exists", "প্রতিটি টোকেন তৈরি হওয়ামাত্র স্ট্রিম"),
       [("The server sends each token to the user as soon as it exists.",
         "সার্ভার প্রতিটি টোকেন তৈরি হওয়ামাত্র ইউজারকে পাঠায়।"),
        ("So the user starts reading early.",
         "তাই ইউজার তাড়াতাড়ি পড়া শুরু করে।")],
       [sh("dc", "hot", ("a token exists", "টোকেন তৈরি")), sh("usr", "hot", ("reads early", "তাড়াতাড়ি পড়ে"))],
       [ln("dc", "usr", "to", state="hot")],
       [None, None, None]),

    st(("Optimize", "অপটিমাইজ"),
       ("Techniques that help certain things", "কৌশল, যা কিছু জিনিসে সাহায্য করে"),
       [("Inference optimization means techniques that make inference faster, cheaper, or both, without lowering quality much.",
         "ইনফারেন্স অপটিমাইজেশন মানে যেসব কৌশল ইনফারেন্সকে দ্রুত, সস্তা বা দুটোই করে, মান খুব বেশি না কমিয়ে।"),
        ("Each technique helps certain things most, such as TTFT, TPOT, throughput, or memory.",
         "প্রতিটি কৌশল কিছু নির্দিষ্ট জিনিস সবচেয়ে বেশি ভালো করে, যেমন TTFT, TPOT, থ্রুপুট বা মেমরি।")],
       [sh("opt", "hot"), sh("pf", "hot", ("TTFT", "TTFT")), sh("dc", "hot", ("TPOT", "TPOT")), sh("kv", "hot", ("memory", "মেমরি"))],
       [ln("opt", "kv", "to", state="hot"), ln("opt", "pf", "to", state="hot"), ln("opt", "dc", "to", state="hot")],
       [None, None, None]),

    st(("Limit", "সীমা"),
       ("Measure your own system", "নিজের সিস্টেম মাপুন"),
       [("Speed numbers depend on the model, the GPU, the batch size, and the prompt length.",
         "গতির সংখ্যা নির্ভর করে মডেল, GPU, ব্যাচ সাইজ ও প্রম্পটের দৈর্ঘ্যের উপর।"),
        ("Measure your own system.",
         "নিজের সিস্টেমে মেপে দেখুন।")],
       [sh("pf", "hot"), sh("dc", "hot"), sh("usr", "hot")],
       [ln("pf", "dc", "to", state="hot"), ln("dc", "usr", "to", state="hot")],
       [None, None, None],
       note=("warn", "The example numbers are made up: do not treat them as your own speed.",
             "উদাহরণের সংখ্যাগুলো বানানো: এগুলোকে নিজের গতি ভাববেন না।")),
]

WALK = walk(760, 320, NODES, METRICS, CAPTION, STEPS)
