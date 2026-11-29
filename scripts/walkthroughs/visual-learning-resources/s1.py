"""Part visual-learning-resources · 01 Transformer Explainer: watch a model predict the next token.

Every English text sits next to its Bangla text. Every claim restates the section's own text (the section carries the citations):

  1 Open      Body: "Transformer Explainer is a free web page that runs a small GPT-2 model in your browser. It shows each stage that turns your text into a guess for the next token." Info: "No install and no account."
  2 Embed     Table rows "Tokenize" and "Embed": "Text is cut into tokens. Each token gets an integer id." "Each id becomes a vector. A position vector is added, so the model knows the order." "768 numbers for each token".
  3 Blocks    Table rows "Attention", "MLP", "Repeat": "Each token looks at the earlier tokens and takes in the useful ones. Several heads do this in parallel." "A small network refines each token on its own." "12 blocks".
  4 Output    Table row "Output": "The last vector becomes one score for every token in the vocabulary. Softmax turns the scores into probabilities." "50,257 probabilities".
  5 Sample    Table row "Sample" and the sliders text: "One token is picked from the probabilities. Temperature, top-k and top-p control this pick." Top-k keeps the k likeliest tokens; top-p keeps the smallest group whose chances add up to at least p. Low temperature favors the top token; high temperature flattens the list.
  6 Loop      Figure caption: "The model never writes a whole answer at once. It picks one token, appends it, and repeats."
  7 Remember  Warn: "GPT-2 (small) ... shows the shape of a transformer, not the quality of a modern model." Also: "Setting top-k to 1 gives the same output every time. This is greedy decoding." "124 million parameters".
"""
from kit import walk, node, sh, ln, st

NODES = [
    node("prompt", "file", ("Prompt", "প্রম্পট"), 110, 70),
    node("tok", "tool", ("Tokens", "টোকেন"), 290, 70),
    node("emb", "model", ("Embedding", "এমবেডিং"), 470, 70),
    node("blocks", "model", ("Blocks", "ব্লক"), 650, 70),
    node("soft", "chart", ("Softmax", "সফটম্যাক্স"), 580, 250),
    node("samp", "tool", ("Sample", "স্যাম্পল"), 340, 250),
    node("browser", "browser", ("Your browser", "আপনার ব্রাউজার"), 100, 250),
]

METRICS = [
    ("Parameters", "প্যারামিটার"),
    ("Embedding", "এমবেডিং"),
    ("Blocks", "ব্লক"),
    ("Vocabulary", "ভোকাবুলারি"),
]

CAPTION = (
    "Illustrative, not a benchmark: the labels and numbers are the section's own.",
    "উদাহরণমাত্র, বেঞ্চমার্ক নয়: লেবেল আর সংখ্যাগুলো সেকশনের নিজের।",
)

STEPS = [
    st(("Open", "খুলুন"),
       ("A GPT-2 that runs in your browser", "ব্রাউজারে চলা একটি GPT-2"),
       [("Transformer Explainer is a free web page that runs a small GPT-2 model in your browser.",
         "Transformer Explainer একটি ফ্রি ওয়েব পাতা। এটি ব্রাউজারে একটি ছোট GPT-2 মডেল চালায়।"),
        ("It shows each stage that turns your text into a guess for the next token. No install and no account.",
         "আপনার লেখা কীভাবে পরের টোকেনের অনুমানে পৌঁছায়, প্রতিটি ধাপ দেখিয়ে দেয়। ইনস্টল বা অ্যাকাউন্ট লাগে না।")],
       [sh("prompt", "hot"), sh("browser", "hot", ("GPT-2 (small)", "GPT-2 (small)"))],
       [ln("prompt", "browser", "to", state="hot")],
       [None, None, None, None]),

    st(("Embed", "এমবেড"),
       ("Text becomes tokens, then numbers", "লেখা হয় টোকেন, তারপর সংখ্যা"),
       [("Text is cut into tokens, and each token gets an integer id.",
         "লেখাকে টোকেনে কাটা হয়, আর প্রতিটি টোকেন একটি পূর্ণসংখ্যার আইডি পায়।"),
        ("Each id becomes a vector, and a position vector is added so the model knows the order.",
         "প্রতিটি আইডি একটি ভেক্টর হয়, আর ক্রম বোঝাতে একটি পজিশন ভেক্টর যোগ করা হয়।")],
       [sh("prompt", "dim"), sh("tok", "hot", ("ids", "আইডি")), sh("emb", "hot", ("768 numbers", "৭৬৮টি সংখ্যা"))],
       [ln("prompt", "tok", "to", state="dim"), ln("tok", "emb", "to", state="hot")],
       [None, "768", None, None]),

    st(("Blocks", "ব্লক"),
       ("Attention and MLP, repeated", "অ্যাটেনশন আর MLP, বারবার"),
       [("In attention, each token looks at the earlier tokens and takes in the useful ones. Several heads do this in parallel.",
         "অ্যাটেনশনে প্রতিটি টোকেন আগের টোকেনগুলোর দিকে তাকিয়ে দরকারি তথ্য নেয়। কয়েকটি হেড একসাথে কাজ করে।"),
        ("The MLP then refines each token on its own. The pair repeats, and each repeat is one transformer block.",
         "এরপর MLP প্রতিটি টোকেনকে আলাদাভাবে পরিশোধন করে। এই জোড়া বারবার আসে, আর প্রতিটি পুনরাবৃত্তি একটি ট্রান্সফর্মার ব্লক।")],
       [sh("emb", "dim"), sh("blocks", "hot", ("12 blocks", "১২টি ব্লক"))],
       [ln("emb", "blocks", "to", state="hot")],
       [None, "768", "12", None]),

    st(("Output", "আউটপুট"),
       ("Scores become probabilities", "স্কোর হয় সম্ভাবনা"),
       [("The last vector becomes one score for every token in the vocabulary.",
         "শেষ ভেক্টর ভোকাবুলারির প্রতিটি টোকেনের জন্য একটি করে স্কোর হয়।"),
        ("Softmax turns the scores into probabilities.",
         "সফটম্যাক্স স্কোরগুলোকে সম্ভাবনায় বদলায়।")],
       [sh("blocks", "dim"), sh("soft", "hot", ("50,257 probabilities", "৫০,২৫৭টি সম্ভাবনা"))],
       [ln("blocks", "soft", "to", state="hot")],
       [None, "768", "12", "50,257"]),

    st(("Sample", "বাছাই"),
       ("One token is picked", "একটি টোকেন বাছা হয়"),
       [("One token is picked from the probabilities. Temperature, top-k and top-p control this pick.",
         "সম্ভাবনার তালিকা থেকে একটি টোকেন বাছা হয়। টেম্পারেচার, top-k আর top-p এই বাছাই নিয়ন্ত্রণ করে।"),
        ("A low temperature favors the top token. A high temperature flattens the list.",
         "টেম্পারেচার কম হলে সেরা টোকেন এগিয়ে যায়। বেশি হলে তালিকা সমান হয়ে আসে।")],
       [sh("soft", "dim"), sh("samp", "hot", ("new token", "নতুন টোকেন"))],
       [ln("soft", "samp", "to", state="hot")],
       [None, None, None, None],
       changes=[("+", "Top-k: keeps the k likeliest tokens",
                 "top-k: সবচেয়ে সম্ভাব্য kটি টোকেন রাখে"),
                ("+", "Top-p: keeps the smallest group whose chances add up to at least p",
                 "top-p: এমন ছোট দল রাখে, যার সম্ভাবনার যোগফল অন্তত p")]),

    st(("Loop", "লুপ"),
       ("One token at a time", "একবারে একটি টোকেন"),
       [("The model never writes a whole answer at once.",
         "মডেল একবারে পুরো উত্তর লেখে না।"),
        ("It picks a token, adds it to the prompt, and repeats.",
         "সে একটি টোকেন বাছে, প্রম্পটে জুড়ে দেয়, আবার চলে।")],
       [sh("prompt", "hot"), sh("samp", "hot", ("new token", "নতুন টোকেন")), sh("tok", "dim"), sh("emb", "dim")],
       [ln("samp", "prompt", "to", state="hot"), ln("prompt", "tok", "to", state="dim"), ln("tok", "emb", "to", state="dim")],
       [None, None, None, None],
       note=("insight", "Low temperature gives safe words. High temperature gives more creative text and also more mistakes.",
             "টেম্পারেচার কম হলে নিরাপদ শব্দ আসে। বেশি হলে সৃজনশীল লেখা আসে, ভুলও বাড়ে।")),

    st(("Remember", "মনে রাখুন"),
       ("Remember: the shape, not the quality", "মনে রাখুন: গঠন, মান নয়"),
       [("GPT-2 (small) has 124 million parameters. It shows the shape of a transformer, not the quality of a modern model.",
         "GPT-2 (small)-এ ১২৪ মিলিয়ন প্যারামিটার। এটি ট্রান্সফর্মারের গঠন দেখায়, আজকের মডেলের মান নয়।"),
        ("Setting top-k to 1 gives the same output every time. This is greedy decoding.",
         "top-k 1 করলে প্রতিবার একই আউটপুট আসে। একে গ্রিডি ডিকোডিং বলে।")],
       [sh("browser", "hot", ("GPT-2 (small)", "GPT-2 (small)")), sh("blocks", "hot"), sh("samp", "hot", ("same output", "একই আউটপুট"))],
       [ln("browser", "samp", "to", state="hot")],
       [("124 million", "১২৪ মিলিয়ন"), "768", "12", "50,257"],
       note=("warn", "A transformer from 2019 shows the shape of the design. Newer models change parts.",
             "২০১৯ সালের একটি ট্রান্সফর্মার নকশার গঠন দেখায়। নতুন মডেলগুলো কিছু অংশ বদলেছে।")),
]

WALK = walk(760, 320, NODES, METRICS, CAPTION, STEPS)
