"""visual-learning-resources · 09 Neuronpedia: look at what features inside a model mean.

Every English text sits next to its Bangla text. Every claim restates the section's own text (the section carries the citations):

  1 Problem   Glossary: "Superposition: A model packs many ideas into the same neurons, in overlapping ways. So one neuron fires for several unrelated things." "Feature: A direction inside a model that stands for an idea, such as a place, a language, or a style."
  2 SAE       Glossary: "Sparse autoencoder (SAE): A small network that turns an activation into a wide vector with only a few active entries, then rebuilds the activation." Diagram caption: "A dense activation of 2,304 numbers becomes a wide vector of 16,384 features with a few active ... Sizes are examples."
  3 Gemma     Body: "Neuronpedia shows the output of such SAEs. One featured release is Gemma Scope, a set of open SAEs that Google DeepMind trained on Gemma 2."
  4 Page      Point: "Read a feature page by checking its top examples and weak examples. The explanation is a first guess, not a fact."
  5 Steering  Glossary: "Steering: Adding a scaled copy of a feature's direction to the activation while the model writes, to test whether the feature matters."
  6 Small     Point: "a small steering strength (α) leans toward the idea."
  7 Too large Point: "A too large α makes the text break down."
  8 Remember  Point: "Features are hypotheses. Check a claim with examples and with steering before you rely on it."
"""
from kit import walk, node, sh, ln, st

NODES = [
    node("i1", "note", ("Idea: a place", "ধারণা: একটি জায়গা"), 150, 80),
    node("i2", "note", ("Idea: a language", "ধারণা: একটি ভাষা"), 150, 244),
    node("nr", "model", ("One neuron", "একটি নিউরন"), 500, 162),
    node("act", "file", ("Activation", "অ্যাক্টিভেশন"), 110, 162),
    node("sae", "tool", ("Sparse autoencoder", "স্পার্স অটোএনকোডার"), 340, 162),
    node("ft", "model", ("Features", "ফিচার"), 600, 162),
    node("gs", "model", ("Gemma Scope", "Gemma Scope"), 600, 262),
    node("np", "browser", ("Neuronpedia", "Neuronpedia"), 150, 262),
    node("pg", "note", ("Feature page", "ফিচার পাতা"), 150, 162),
    node("top", "file", ("Top examples", "সবচেয়ে সক্রিয় উদাহরণ"), 500, 70),
    node("wk", "file", ("Weak examples", "দুর্বল উদাহরণ"), 500, 254),
    node("stl", "tool", ("Steering", "স্টিয়ারিং"), 340, 162),
]

METRICS = [
    ("Strength (α)", "শক্তি (α)"),
    ("Text", "লেখা"),
]

CAPTION = (
    "Illustrative, not a benchmark: the labels are the section's own words.",
    "উদাহরণমাত্র, বেঞ্চমার্ক নয়: লেবেলগুলো সেকশনের নিজের কথা।",
)

STEPS = [
    st(("Problem", "সমস্যা"),
       ("One neuron, several ideas", "একটি নিউরন, কয়েকটি ধারণা"),
       [("A model packs many ideas into the same neurons, in overlapping ways. This is called superposition.",
         "মডেল অনেক ধারণা একই নিউরনে জড়িয়ে রাখে। একে সুপারপজিশন বলে।"),
        ("So one neuron fires for several unrelated things.",
         "তাই একটি নিউরন কয়েকটি সম্পর্কহীন জিনিসে সক্রিয় হয়।")],
       [sh("i1", "hot"), sh("i2", "hot"), sh("nr", "warn", ("several unrelated things", "কয়েকটি সম্পর্কহীন জিনিস"))],
       [ln("i1", "nr", "to", state="warn"), ln("i2", "nr", "to", state="warn")],
       [None, None]),

    st(("SAE", "SAE"),
       ("A sparse autoencoder splits the activity", "স্পার্স অটোএনকোডার সক্রিয়তা ভাগ করে"),
       [("A sparse autoencoder, SAE, turns an activation into a wide vector with only a few active entries, then rebuilds the activation.",
         "স্পার্স অটোএনকোডার (SAE) অ্যাক্টিভেশনকে চওড়া ভেক্টরে বদলায়, যেখানে মাত্র কয়েকটি ঘর সক্রিয়। তারপর সে অ্যাক্টিভেশন আবার বানায়।"),
        ("In the example, an activation of 2,304 numbers becomes a wide vector of 16,384 features with a few active. Sizes are examples.",
         "উদাহরণে ২,৩০৪টি সংখ্যার অ্যাক্টিভেশন একটি চওড়া ভেক্টরে (১৬,৩৮৪টি ফিচার) পরিণত হয়, যার অল্প কয়েকটি সক্রিয়। আকারগুলো উদাহরণ।")],
       [sh("act", "hot"), sh("sae", "hot"), sh("ft", "hot", ("wide, a few active", "চওড়া, অল্প সক্রিয়"))],
       [ln("act", "sae", "to", state="hot"), ln("sae", "ft", "to", state="hot")],
       [None, None]),

    st(("Gemma", "Gemma"),
       ("Neuronpedia shows SAE output", "Neuronpedia SAE-র আউটপুট দেখায়"),
       [("Neuronpedia shows the output of such SAEs.",
         "Neuronpedia এমন SAE-র আউটপুট দেখায়।"),
        ("One featured release is Gemma Scope, a set of open SAEs that Google DeepMind trained on Gemma 2.",
         "একটি বিশেষ রিলিজ Gemma Scope, ওপেন SAE-র একটি সেট, যা Google DeepMind Gemma 2-এর উপর ট্রেন করেছে।")],
       [sh("gs", "hot", ("open SAEs", "ওপেন SAE")), sh("ft", "hot"), sh("np", "hot")],
       [ln("gs", "ft", "to", state="hot"), ln("ft", "np", "to", state="hot")],
       [None, None]),

    st(("Page", "পাতা"),
       ("Read a feature page", "ফিচার পাতা পড়ুন"),
       [("Read a feature page by checking its top examples and weak examples.",
         "ফিচার পাতা পড়তে সবচেয়ে সক্রিয় আর দুর্বল উদাহরণ দেখুন।"),
        ("The explanation is a first guess, not a fact.",
         "ব্যাখ্যা প্রথম অনুমান, তথ্য নয়।")],
       [sh("pg", "hot", ("first guess", "প্রথম অনুমান")), sh("top", "hot"), sh("wk", "warn")],
       [ln("pg", "top", "to", state="hot"), ln("pg", "wk", "to", state="warn")],
       [None, None]),

    st(("Steering", "স্টিয়ারিং"),
       ("Steering tests a feature", "স্টিয়ারিং ফিচার পরীক্ষা করে"),
       [("Steering adds a scaled copy of a feature's direction to the activation while the model writes.",
         "স্টিয়ারিং মডেল লেখার সময় অ্যাক্টিভেশনে ফিচারের দিকের একটি মাপমতো কপি যোগ করে।"),
        ("It tests whether the feature matters.",
         "এতে বোঝা যায় ফিচারটি আসলে কাজে লাগে কিনা।")],
       [sh("ft", "hot"), sh("stl", "hot"), sh("act", "hot")],
       [ln("ft", "stl", "to", state="hot"), ln("stl", "act", "to", state="hot")],
       [None, None]),

    st(("Small α", "ছোট α"),
       ("A small strength leans toward the idea", "ছোট শক্তিতে লেখা ধারণার দিকে ঝোঁকে"),
       [("With a small steering strength (α), the text leans a little toward the idea.",
         "স্টিয়ারিংয়ের শক্তি (α) ছোট হলে লেখা ধারণার দিকে একটু ঝোঁকে।")],
       [sh("stl", "hot", ("small α", "ছোট α")), sh("act", "hot")],
       [ln("stl", "act", "to", state="hot")],
       [("small", "ছোট"), ("leans toward the idea", "ধারণার দিকে ঝোঁকে")]),

    st(("Too large", "খুব বড়"),
       ("A too large strength breaks the text", "খুব বড় শক্তিতে লেখা ভেঙে পড়ে"),
       [("A too large α makes the text break down.",
         "α খুব বড় হলে লেখা ভেঙে পড়ে।")],
       [sh("stl", "warn", ("too large α", "খুব বড় α")), sh("act", "warn")],
       [ln("stl", "act", "to", state="warn")],
       [("too large", "খুব বড়"), ("breaks down", "ভেঙে পড়ে")]),

    st(("Remember", "মনে রাখুন"),
       ("What to remember", "যা মনে রাখবেন"),
       [("Features are hypotheses.",
         "ফিচার হলো অনুমান।"),
        ("Check a claim with examples and with steering before you rely on it.",
         "ভরসা করার আগে উদাহরণ আর স্টিয়ারিং দিয়ে যাচাই করুন।")],
       [sh("pg", "hot"), sh("top", "hot"), sh("wk", "hot"), sh("stl", "hot", x=500, y=162)],
       [ln("pg", "top", "to", state="hot"), ln("pg", "wk", "to", state="hot"), ln("pg", "stl", "to", state="hot")],
       [None, None],
       note=("insight", "A feature label is a first guess: test it with examples and with steering.",
             "ফিচারের লেবেল প্রথম অনুমান: উদাহরণ আর স্টিয়ারিং দিয়ে পরীক্ষা করুন।")),
]

WALK = walk(760, 320, NODES, METRICS, CAPTION, STEPS)
