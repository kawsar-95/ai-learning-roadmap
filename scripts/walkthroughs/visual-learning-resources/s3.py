"""Part visual-learning-resources · 03 3Blue1Brown: neural networks and transformers, animated.

Every English text sits next to its Bangla text. Every claim restates the section's own text (the section carries the citations):

  1 Series    Body: "3Blue1Brown has a seven-chapter animated series on neural networks. It builds from one small network to the attention and MLP layers of an LLM." "Chapters 1 to 4 build one small network and teach how it learns. Chapters 5 to 7 cover the transformer."
  2 Network   Chapter 1 and term "Weights and biases": "The knobs of a network. Training turns them. A network for handwritten digits has about 13,000 of them."
  3 Cost      Chapter 2 and term "Cost function": "A score for how wrong the network is. Training tries to make it smaller."
  4 Descent   Term "Gradient descent": "A loop that measures the slope of the cost (loss) and moves a weight a little downhill. It repeats this many times." "A real network does this for billions of weights."
  5 Backprop  Chapters 3 and 4, terms "Backpropagation" and "Chain rule": "The method that finds how much to nudge every weight in one pass." "A rule from calculus that explains why backpropagation works." Chapter 4 is "Optional math".
  6 Attention Chapter 6 and term "Attention": "The step where each token looks at other tokens. It uses queries, keys, values, a causal mask, and many heads."
  7 MLP       Chapter 7 and term "MLP layers": "Layers that hold much of the model's knowledge. Many ideas share the same neurons."
  8 Remember  Warn: "The videos teach ideas, not production code. They use simple networks and they do not cover newer designs." Chapters 1 to 4 and 5 to 7.
"""
from kit import walk, node, sh, ln, st

NODES = [
    node("net", "model", ("Small network", "ছোট নেটওয়ার্ক"), 120, 70),
    node("cost", "chart", ("Cost function", "কস্ট ফাংশন"), 380, 70),
    node("gd", "tool", ("Gradient descent", "গ্রেডিয়েন্ট ডিসেন্ট"), 630, 70),
    node("bp", "tool", ("Backpropagation", "ব্যাকপ্রপাগেশন"), 630, 250),
    node("attn", "model", ("Attention", "অ্যাটেনশন"), 380, 250),
    node("mlp", "model", ("MLP layers", "MLP লেয়ার"), 130, 250),
]

METRICS = [
    ("Chapter", "অধ্যায়"),
    ("Knobs", "নব"),
]

CAPTION = (
    "Illustrative, not a benchmark: the labels and numbers are the section's own.",
    "উদাহরণমাত্র, বেঞ্চমার্ক নয়: লেবেল আর সংখ্যাগুলো সেকশনের নিজের।",
)

STEPS = [
    st(("Series", "সিরিজ"),
       ("Seven animated chapters", "সাত অধ্যায়ের অ্যানিমেশন"),
       [("3Blue1Brown has a seven-chapter animated series on neural networks.",
         "3Blue1Brown-এর নিউরাল নেটওয়ার্ক নিয়ে সাত অধ্যায়ের অ্যানিমেটেড সিরিজ আছে।"),
        ("It builds from one small network to the attention and MLP layers of an LLM.",
         "এটি একটি ছোট নেটওয়ার্ক থেকে শুরু করে LLM-এর অ্যাটেনশন আর MLP লেয়ার পর্যন্ত যায়।")],
       [sh("net", "hot"), sh("attn", "hot"), sh("mlp", "hot"),
        sh("cost", "dim"), sh("gd", "dim"), sh("bp", "dim")],
       [ln("net", "cost", "to", state="dim"), ln("cost", "gd", "to", state="dim"), ln("gd", "bp", "to", state="dim"),
        ln("bp", "attn", "to", state="dim"), ln("attn", "mlp", "to", state="hot")],
       [("seven", "সাত"), None]),

    st(("Network", "নেটওয়ার্ক"),
       ("Chapter 1: weights and biases are the knobs", "অধ্যায় ১: ওয়েট আর বায়াস হলো নব"),
       [("Weights and biases are the knobs of a network. Training turns them.",
         "ওয়েট আর বায়াস নেটওয়ার্কের নব। ট্রেনিং এগুলো ঘোরায়।"),
        ("A network for handwritten digits has about 13,000 of them.",
         "হাতে-লেখা অঙ্ক চেনার নেটওয়ার্কে এমন প্রায় ১৩,০০০টি থাকে।")],
       [sh("net", "hot", ("about 13,000", "প্রায় ১৩,০০০")), sh("cost", "dim")],
       [ln("net", "cost", "to", state="dim")],
       ["1", ("about 13,000", "প্রায় ১৩,০০০")]),

    st(("Cost", "কস্ট"),
       ("Chapter 2: a cost scores the network", "অধ্যায় ২: কস্ট নেটওয়ার্ককে স্কোর দেয়"),
       [("A cost function is a score for how wrong the network is.",
         "কস্ট ফাংশন হলো নেটওয়ার্ক কতটা ভুল করছে তার স্কোর।"),
        ("Training tries to make it smaller.",
         "ট্রেনিং এটিকে ছোট করতে চায়।")],
       [sh("net", "dim"), sh("cost", "hot", ("how wrong", "কতটা ভুল")), sh("gd", "dim")],
       [ln("net", "cost", "to", state="hot"), ln("cost", "gd", "to", state="dim")],
       ["2", None]),

    st(("Descent", "ডিসেন্ট"),
       ("Gradient descent: measure, step, repeat", "গ্রেডিয়েন্ট ডিসেন্ট: মাপুন, নামুন, আবার করুন"),
       [("Gradient descent is a loop. It measures the slope of the cost (loss) and moves a weight a little downhill.",
         "গ্রেডিয়েন্ট ডিসেন্ট একটি লুপ। এটি কস্টের (লস) ঢাল মাপে এবং ওয়েটকে একটু নিচের দিকে সরায়।"),
        ("It repeats this many times. A real network does this for billions of weights.",
         "এটি বারবার চলে। আসল নেটওয়ার্ক কয়েক বিলিয়ন ওয়েটের জন্য এটি করে।")],
       [sh("cost", "dim"), sh("gd", "hot", ("repeat", "আবার করুন")), sh("bp", "dim")],
       [ln("cost", "gd", "to", state="hot"), ln("gd", "bp", "to", state="dim")],
       ["2", None],
       points=[("Measure the slope", "ঢাল মাপুন"), ("Step downhill a little", "একটু নিচে নামুন"), ("Repeat", "আবার করুন")]),

    st(("Backprop", "ব্যাকপ্রপ"),
       ("Chapters 3 and 4: backpropagation", "অধ্যায় ৩ ও ৪: ব্যাকপ্রপাগেশন"),
       [("Backpropagation is the method that finds how much to nudge every weight in one pass.",
         "ব্যাকপ্রপাগেশন হলো যে পদ্ধতি এক পাসেই বের করে প্রতিটি ওয়েটকে কতটা ঠেলতে হবে।"),
        ("The chain rule, a rule from calculus, explains why it works. Chapter 4 is optional math.",
         "চেইন রুল, ক্যালকুলাসের একটি নিয়ম, বোঝায় এটি কেন কাজ করে। ৪ নম্বর অধ্যায় ঐচ্ছিক গণিত।")],
       [sh("gd", "dim"), sh("bp", "hot", ("chain rule", "চেইন রুল")), sh("attn", "dim")],
       [ln("gd", "bp", "to", state="hot"), ln("bp", "attn", "to", state="dim")],
       [("3 and 4", "৩ ও ৪"), None]),

    st(("Attention", "অ্যাটেনশন"),
       ("Chapter 6: attention", "অধ্যায় ৬: অ্যাটেনশন"),
       [("In attention, each token looks at other tokens.",
         "অ্যাটেনশনে প্রতিটি টোকেন অন্য টোকেনের দিকে তাকায়।"),
        ("It uses queries, keys, values, a causal mask, and many heads.",
         "এতে কুয়েরি, কী, ভ্যালু, কজাল মাস্ক আর একাধিক হেড থাকে।")],
       [sh("bp", "dim"), sh("attn", "hot", ("queries, keys, values", "কুয়েরি, কী, ভ্যালু")), sh("mlp", "dim")],
       [ln("bp", "attn", "to", state="dim"), ln("attn", "mlp", "to", state="hot")],
       ["6", None]),

    st(("MLP", "MLP"),
       ("Chapter 7: the MLP layers", "অধ্যায় ৭: MLP লেয়ার"),
       [("The MLP layers hold much of the model's knowledge.",
         "MLP লেয়ারে মডেলের অনেক জ্ঞান থাকে।"),
        ("Many ideas share the same neurons.",
         "একই নিউরন অনেক ধারণার কাজে লাগে।")],
       [sh("attn", "dim"), sh("mlp", "hot", ("much of the knowledge", "অনেক জ্ঞান"))],
       [ln("attn", "mlp", "to", state="hot")],
       ["7", None]),

    st(("Remember", "মনে রাখুন"),
       ("Remember: ideas, not production code", "মনে রাখুন: ধারণা, প্রোডাকশন কোড নয়"),
       [("Chapters 1 to 4 build one small network and teach how it learns. Chapters 5 to 7 cover the transformer.",
         "১ থেকে ৪ অধ্যায়ে একটি ছোট নেটওয়ার্ক ও তার শেখা, ৫ থেকে ৭-এ ট্রান্সফর্মার।"),
        ("The videos teach ideas, not production code, and they skip newer designs.",
         "ভিডিও ধারণা শেখায়, প্রোডাকশন কোড নয়, আর নতুন নকশাও দেখায় না।")],
       [sh("net", "hot", ("1 to 4", "১ থেকে ৪")), sh("gd", "hot"), sh("attn", "hot", ("5 to 7", "৫ থেকে ৭")), sh("mlp", "hot")],
       [ln("net", "gd", "to", state="hot"), ln("attn", "mlp", "to", state="hot")],
       [None, None],
       note=("warn", "The videos use simple networks and do not cover newer designs.",
             "ভিডিওগুলো সহজ নেটওয়ার্ক ব্যবহার করে এবং নতুন নকশা দেখায় না।")),
]

WALK = walk(760, 320, NODES, METRICS, CAPTION, STEPS)
