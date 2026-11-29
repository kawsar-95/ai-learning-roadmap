"""Part visual-learning-resources · 04 The Illustrated Transformer: Q, K and V, explained with pictures.

Every English text sits next to its Bangla text. Every claim restates the section's own text (the section carries the citations):

  1 Post      Body: "The Illustrated Transformer is a blog post that explains the transformer with one drawing for each step. Many readers find it the clearest explanation of how queries, keys and values work in attention."
  2 Q, K, V   "Every token creates three vectors from its own embedding." Query: "what this token is looking for"; Key: "a label that says what this token offers"; Value: "the content that this token hands over when someone picks it."
  3 Scores    "A token compares its query with the key of every token it may read. A high match gives a high score."
  4 Scale     Term "Scale factor": "Scores are divided by this number so they do not grow too large. In the base model it is √64 = 8."
  5 Softmax   "Softmax turns the scores into weights that add up to 1."
  6 Output    "The token then takes a weighted sum of the values." Worked example: "0.670 × [1, 2] + 0.330 × [3, 4] = [1.66, 2.66]. The output sits closer to the value of token 1, because its key matched the query better."
  7 Heads     Term "Multi-head attention": "Running several copies of attention with different weights. Outputs are joined and turned into one vector of the model's width (512 in the base model)."
  8 Remember  "Most LLMs today are decoder only, and many heads share K and V." Table "What changed since the post".
"""
from kit import walk, node, sh, ln, st

NODES = [
    node("emb", "model", ("Token embedding", "টোকেন এমবেডিং"), 95, 160),
    node("q", "tool", ("Query (Q)", "কুয়েরি (Q)"), 280, 60),
    node("k", "key", ("Key (K)", "কী (K)"), 280, 160),
    node("v", "file", ("Value (V)", "ভ্যালু (V)"), 280, 260),
    node("score", "chart", ("Scores", "স্কোর"), 520, 90),
    node("soft", "chart", ("Softmax weights", "সফটম্যাক্স ওজন"), 640, 175),
    node("z", "model", ("New vector", "নতুন ভেক্টর"), 640, 280),
]

METRICS = [
    ("Scale factor", "স্কেল ফ্যাক্টর"),
    ("Weights add up to", "ওজনের যোগফল"),
    ("Output", "ফল"),
    ("Model width", "মডেলের প্রস্থ"),
]

CAPTION = (
    "Illustrative, not a benchmark: the labels and numbers are the section's own.",
    "উদাহরণমাত্র, বেঞ্চমার্ক নয়: লেবেল আর সংখ্যাগুলো সেকশনের নিজের।",
)

STEPS = [
    st(("Post", "পোস্ট"),
       ("A blog post with one drawing per step", "প্রতি ধাপে একটি ছবির ব্লগ পোস্ট"),
       [("The Illustrated Transformer is a blog post that explains the transformer with one drawing for each step.",
         "The Illustrated Transformer একটি ব্লগ পোস্ট, যা প্রতিটি ধাপের একটি করে ছবি দিয়ে ট্রান্সফর্মার বোঝায়।"),
        ("Many readers find it the clearest explanation of how queries, keys and values work in attention.",
         "অনেকের মতে অ্যাটেনশনে কুয়েরি, কী আর ভ্যালু কীভাবে কাজ করে, তার সবচেয়ে পরিষ্কার ব্যাখ্যা এটিই।")],
       [sh("emb", "hot"), sh("q", "hot"), sh("k", "hot"), sh("v", "hot")],
       [ln("emb", "q", "to", state="hot"), ln("emb", "k", "to", state="hot"), ln("emb", "v", "to", state="hot")],
       [None, None, None, None]),

    st(("Q, K, V", "Q, K, V"),
       ("Every token makes a query, a key and a value", "প্রতিটি টোকেন বানায় কুয়েরি, কী ও ভ্যালু"),
       [("Every token creates three vectors from its own embedding.",
         "প্রতিটি টোকেন নিজের এমবেডিং থেকে তিনটি ভেক্টর বানায়।"),
        ("The three vectors have three different jobs.",
         "তিনটি ভেক্টরের কাজ তিন রকম।")],
       [sh("emb", "hot"), sh("q", "hot", ("what it looks for", "কী খুঁজছে")), sh("k", "hot", ("a label", "একটি লেবেল")),
        sh("v", "hot", ("the content", "বিষয়বস্তু"))],
       [ln("emb", "q", "to", state="hot"), ln("emb", "k", "to", state="hot"), ln("emb", "v", "to", state="hot")],
       [None, None, None, None],
       changes=[("+", "Query (Q): what this token is looking for",
                 "কুয়েরি (Q): এই টোকেন কী খুঁজছে"),
                ("+", "Key (K): a label for what this token offers",
                 "কী (K): এই টোকেন কী দিতে পারে তার লেবেল"),
                ("+", "Value (V): the content it hands over when another token picks it",
                 "ভ্যালু (V): অন্য টোকেন বাছলে সে যে বিষয়বস্তু দেয়")]),

    st(("Scores", "স্কোর"),
       ("Compare a query with the keys", "কুয়েরিকে কী-এর সাথে মেলান"),
       [("A token compares its query with the key of every token it may read.",
         "একটি টোকেন তার কুয়েরিকে পড়তে পারে এমন প্রতিটি টোকেনের কী-এর সাথে মেলায়।"),
        ("A high match gives a high score.",
         "বেশি মিললে স্কোর বেশি হয়।")],
       [sh("q", "hot"), sh("k", "hot"), sh("score", "hot", ("high match, high score", "বেশি মিল, বেশি স্কোর"))],
       [ln("q", "score", "to", state="hot"), ln("k", "score", "to", state="hot")],
       [None, None, None, None]),

    st(("Scale", "স্কেল"),
       ("Divide the scores by the scale factor", "স্কোরকে স্কেল ফ্যাক্টর দিয়ে ভাগ করুন"),
       [("The scores are divided by the scale factor so they do not grow too large.",
         "স্কোরগুলোকে স্কেল ফ্যাক্টর দিয়ে ভাগ করা হয়, যাতে সেগুলো খুব বড় না হয়ে যায়।"),
        ("In the base model it is √64 = 8.",
         "বেস মডেলে এটি √৬৪ = ৮।")],
       [sh("q", "dim"), sh("k", "dim"), sh("score", "hot", ("÷ √64", "÷ √৬৪")), sh("soft", "dim")],
       [ln("q", "score", "to", state="dim"), ln("k", "score", "to", state="dim"), ln("score", "soft", "to", state="hot")],
       ["√64 = 8", None, None, None]),

    st(("Softmax", "সফটম্যাক্স"),
       ("Softmax makes weights", "সফটম্যাক্স বানায় ওজন"),
       [("Softmax turns the scores into weights.",
         "সফটম্যাক্স স্কোরকে ওজনে বদলায়।"),
        ("The weights add up to 1.",
         "ওজনের যোগফল ১।")],
       [sh("score", "dim"), sh("soft", "hot", ("add up to 1", "যোগফল ১"))],
       [ln("score", "soft", "to", state="hot")],
       ["√64 = 8", "1", None, None]),

    st(("Output", "ফল"),
       ("A weighted sum of the values", "ভ্যালুগুলোর ওজনযুক্ত যোগফল"),
       [("The token takes a weighted sum of the values. The output leans toward the values of tokens whose keys match best.",
         "টোকেন ভ্যালুগুলোর ওজনযুক্ত যোগফল নেয়। যে টোকেনগুলোর কী বেশি মেলে, ফল সেগুলোর ভ্যালুর দিকে ঝোঁকে।"),
        ("In the worked example the output sits closer to the value of token 1, because its key matched the query better.",
         "হিসাবের উদাহরণে ফল টোকেন 1-এর ভ্যালুর কাছে থাকে, কারণ তার কী কুয়েরির সাথে ভালো মিলেছে।")],
       [sh("soft", "hot", ("0.670 and 0.330", "০.৬৭০ আর ০.৩৩০")), sh("v", "hot"), sh("z", "hot", ("[1.66, 2.66]", "[১.৬৬, ২.৬৬]"))],
       [ln("soft", "z", "to", state="hot"), ln("v", "z", "to", state="hot")],
       ["√64 = 8", "1", "[1.66, 2.66]", None]),

    st(("Heads", "হেড"),
       ("Multi-head attention", "মাল্টি-হেড অ্যাটেনশন"),
       [("Multi-head attention runs several copies of attention with different weights.",
         "মাল্টি-হেড অ্যাটেনশন আলাদা ওয়েটসহ অ্যাটেনশনের কয়েকটি কপি চালায়।"),
        ("The outputs are joined and turned into one vector of the model's width, 512 in the base model.",
         "ফলগুলো জুড়ে মডেলের প্রস্থের একটি ভেক্টরে আনা হয়, বেস মডেলে ৫১২।")],
       [sh("emb", "hot"), sh("q", "dim"), sh("k", "dim"), sh("v", "dim"), sh("z", "hot", ("width 512", "প্রস্থ ৫১২"))],
       [ln("emb", "q", "to", state="dim"), ln("emb", "k", "to", state="dim"), ln("emb", "v", "to", state="dim"),
        ln("v", "z", "to", state="hot")],
       [None, None, None, "512"]),

    st(("Remember", "মনে রাখুন"),
       ("Remember: attention in an LLM today", "মনে রাখুন: আজকের LLM-এর অ্যাটেনশন"),
       [("Each token makes a query, a key and a value. Scores come from comparing a query with keys, and softmax makes weights that add up to 1.",
         "প্রতিটি টোকেন একটি কুয়েরি, একটি কী ও একটি ভ্যালু বানায়। কুয়েরিকে কী-এর সাথে মিলিয়ে স্কোর আসে, আর সফটম্যাক্স এমন ওজন দেয় যার যোগফল ১।"),
        ("Most LLMs today are decoder only, and many heads share K and V.",
         "আজকের বেশিরভাগ LLM শুধু ডিকোডার, আর অনেক হেড একই K ও V ভাগ করে।")],
       [sh("emb", "hot"), sh("q", "hot"), sh("k", "hot"), sh("v", "hot"), sh("z", "hot")],
       [ln("emb", "q", "to", state="hot"), ln("emb", "k", "to", state="hot"), ln("emb", "v", "to", state="hot"),
        ln("v", "z", "to", state="hot")],
       [None, "1", None, None],
       note=("insight", "The output is a weighted sum of values, so it leans toward the values of tokens whose keys match best.",
             "ফল হলো ভ্যালুগুলোর ওজনযুক্ত যোগফল, তাই যে টোকেনগুলোর কী বেশি মেলে, ফল সেগুলোর ভ্যালুর দিকে ঝোঁকে।")),
]

WALK = walk(760, 320, NODES, METRICS, CAPTION, STEPS)
