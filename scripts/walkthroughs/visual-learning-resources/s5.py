"""Part visual-learning-resources · 05 TensorFlow Playground: train a tiny network and break it.

Every English text sits next to its Bangla text. Every claim restates the section's own text (the section carries the citations):

  1 Playground  Body: "TensorFlow Playground is a tiny neural network that trains in your browser. You pick a dataset, choose the inputs and the layers, press play, and watch the network learn a boundary between two classes."
  2 Line        Experiment 1: "Choose the circle dataset. Use only X1 and X2, with no hidden layers, and press play. The loss stays high. One neuron can only draw a straight line."
  3 Feature     Experiment 2: "A good feature can replace depth. On the same data, turn on X1² and X2². The loss drops to near zero."
  4 Hidden      Experiment 3: "Hidden layers learn their own features. ... add a hidden layer with 3 or 4 neurons. The network now finds the circle by itself."
  5 Linear      Experiment 4: "A linear activation stays linear. Set the activation to Linear and add many layers. The boundary is still a straight line."
  6 Fail        Experiment 5: "Set the learning rate to 10 and watch the loss jump. Then set noise to 40, make the network large, and compare training loss with test loss. A big gap means the network learned the noise (overfitting)." Control table: "0.03 learns well. 10 jumps around." "Use L2 to calm a network that fits the noise."
  7 LLM         "The playground uses the same four steps that train an LLM": forward pass, loss, backward pass, update; "The learning rate sets the step size."
  8 Remember    Warn: "It cannot show attention, tokens, or scale. Treat it as a gym for the training loop, not as a model of an LLM."
"""
from kit import walk, node, sh, ln, st

NODES = [
    node("data", "file", ("Data: circle", "ডেটা: circle"), 110, 70),
    node("feat", "tool", ("Features", "ফিচার"), 380, 70),
    node("hid", "model", ("Hidden layers", "হিডেন লেয়ার"), 640, 70),
    node("act", "tool", ("Activation", "অ্যাক্টিভেশন"), 100, 250),
    node("reg", "shield", ("L2", "L2"), 260, 250),
    node("lr", "clock", ("Learning rate", "লার্নিং রেট"), 440, 250),
    node("loss", "chart", ("Loss", "লস"), 650, 250),
]

METRICS = [
    ("Loss", "লস"),
    ("Learning rate", "লার্নিং রেট"),
    ("Noise", "নয়েজ"),
]

CAPTION = (
    "Illustrative, not a benchmark: the labels and numbers are the section's own.",
    "উদাহরণমাত্র, বেঞ্চমার্ক নয়: লেবেল আর সংখ্যাগুলো সেকশনের নিজের।",
)

STEPS = [
    st(("Playground", "প্লেগ্রাউন্ড"),
       ("A tiny network in your browser", "ব্রাউজারে একটি ছোট নেটওয়ার্ক"),
       [("TensorFlow Playground is a tiny neural network that trains in your browser.",
         "TensorFlow Playground ব্রাউজারে ট্রেন হওয়া একটি ছোট নিউরাল নেটওয়ার্ক।"),
        ("You pick a dataset, choose the inputs and the layers, press play, and watch the network learn a boundary between two classes.",
         "আপনি ডেটাসেট বাছেন, ইনপুট আর লেয়ার ঠিক করেন, প্লে চাপেন, আর দেখেন নেটওয়ার্ক দুটি ক্লাসের মাঝের সীমারেখা শিখছে।")],
       [sh("data", "hot"), sh("feat", "hot"), sh("hid", "hot"), sh("loss", "hot")],
       [ln("data", "feat", "to", state="hot"), ln("feat", "hid", "to", state="hot"), ln("hid", "loss", "to", state="hot")],
       [None, None, None]),

    st(("Line", "রেখা"),
       ("A line is not enough", "একটি রেখা যথেষ্ট নয়"),
       [("Choose the circle dataset. Use only X1 and X2, with no hidden layers, and press play.",
         "circle ডেটাসেটে শুধু X1, X2 নিন এবং কোনো হিডেন লেয়ার রাখবেন না।"),
        ("The loss stays high. One neuron can only draw a straight line.",
         "লস বেশি থাকে। একটি নিউরন শুধু সোজা রেখা আঁকতে পারে।")],
       [sh("data", "hot"), sh("feat", "hot", ("X1, X2", "X1, X2")), sh("loss", "warn", ("stays high", "বেশি থাকে"))],
       [ln("data", "feat", "to", state="hot"), ln("feat", "loss", "to", state="warn")],
       [("high", "বেশি"), None, None]),

    st(("Feature", "ফিচার"),
       ("A good feature replaces depth", "ভালো ফিচার গভীরতার কাজ করে"),
       [("On the same data, turn on X1² and X2².",
         "একই ডেটাতে X1² ও X2² চালু করুন।"),
        ("The loss drops to near zero. In the new feature space the ring becomes a straight line.",
         "লস প্রায় শূন্য হয়ে যায়। নতুন ফিচারে বৃত্ত সোজা রেখা হয়ে যায়।")],
       [sh("data", "hot"), sh("feat", "hot", ("X1², X2²", "X1², X2²")), sh("loss", "hot", ("near zero", "প্রায় শূন্য"))],
       [ln("data", "feat", "to", state="hot"), ln("feat", "loss", "to", state="hot")],
       [("near zero", "প্রায় শূন্য"), None, None]),

    st(("Hidden", "হিডেন"),
       ("Hidden layers learn features", "হিডেন লেয়ার নিজে ফিচার শেখে"),
       [("Turn the squared features off again and add a hidden layer with 3 or 4 neurons.",
         "স্কোয়ার্ড ফিচার বন্ধ করে ৩ বা ৪ নিউরনের একটি হিডেন লেয়ার দিন।"),
        ("The network now finds the circle by itself. Each neuron draws one line or curve.",
         "নেটওয়ার্ক নিজেই বৃত্ত খুঁজে পায়। প্রতিটি নিউরন একটি রেখা বা বক্ররেখা আঁকে।")],
       [sh("feat", "hot", ("X1, X2", "X1, X2")), sh("hid", "hot", ("3 or 4 neurons", "৩ বা ৪ নিউরন")), sh("loss", "hot")],
       [ln("feat", "hid", "to", state="hot"), ln("hid", "loss", "to", state="hot")],
       [None, None, None]),

    st(("Linear", "লিনিয়ার"),
       ("A linear activation stays linear", "লিনিয়ার অ্যাক্টিভেশন লিনিয়ারই থাকে"),
       [("Set the activation to Linear and add many layers. The boundary is still a straight line.",
         "অ্যাক্টিভেশন Linear করে অনেক লেয়ার দিন। সীমারেখা এখনও সোজা।"),
        ("A stack of linear steps is one linear step.",
         "অনেকগুলো লিনিয়ার ধাপ মিলে একটি লিনিয়ার ধাপই হয়।")],
       [sh("act", "hot", ("Linear", "Linear")), sh("hid", "warn", ("many layers", "অনেক লেয়ার")), sh("loss", "dim")],
       [ln("act", "hid", "to", state="warn"), ln("hid", "loss", "to", state="dim")],
       [None, None, None]),

    st(("Fail", "ব্যর্থ"),
       ("Training can fail", "ট্রেনিং ব্যর্থ হতে পারে"),
       [("A learning rate of 0.03 learns well, but 10 makes the loss jump around.",
         "লার্নিং রেট ০.০৩ হলে ভালো শেখে, কিন্তু ১০ হলে লস লাফায়।"),
        ("With noise at 40 and a large network, a big gap between training loss and test loss means the network learned the noise (overfitting). L2 calms it.",
         "নয়েজ ৪০ আর বড় নেটওয়ার্কে ট্রেনিং লস ও টেস্ট লসের বড় ফাঁক মানে নেটওয়ার্ক নয়েজ মুখস্থ করেছে (ওভারফিটিং)। L2 এটিকে শান্ত করে।")],
       [sh("lr", "warn", ("10 jumps around", "১০ হলে লাফায়")), sh("reg", "hot", ("calms noise", "নয়েজ শান্ত করে")),
        sh("hid", "warn", ("large", "বড়")), sh("loss", "warn", ("jumps", "লাফায়"))],
       [ln("lr", "loss", "to", state="warn"), ln("hid", "loss", "to", state="warn"), ln("reg", "lr", "to", state="hot")],
       [("jumps", "লাফায়"), "10", "40"]),

    st(("LLM", "LLM"),
       ("The same four steps train an LLM", "একই চারটি ধাপে LLM ট্রেন হয়"),
       [("The playground uses the same four steps that train an LLM: forward pass, loss, backward pass, and update.",
         "Playground-এ চারটি ধাপ চলে: ফরওয়ার্ড পাস, লস মাপা, ব্যাকওয়ার্ড পাস এবং ওয়েট আপডেট। LLM-ও এই চারটি ধাপেই ট্রেন হয়।"),
        ("Every weight takes a small step downhill. The learning rate sets the step size.",
         "প্রতিটি ওয়েট একটু নিচের দিকে নামে। লার্নিং রেট ধাপের মাপ ঠিক করে।")],
       [sh("feat", "hot"), sh("hid", "hot", ("forward pass", "ফরওয়ার্ড পাস")), sh("loss", "hot", ("loss", "লস")),
        sh("lr", "hot", ("update", "আপডেট"))],
       [ln("feat", "hid", "to", state="hot"), ln("hid", "loss", "to", state="hot"), ln("lr", "hid", "to", state="hot")],
       [None, None, None],
       points=[("Forward pass", "ফরওয়ার্ড পাস"), ("Loss", "লস মাপা"), ("Backward pass", "ব্যাকওয়ার্ড পাস"), ("Update", "ওয়েট আপডেট")]),

    st(("Remember", "মনে রাখুন"),
       ("Remember: a gym for the training loop", "মনে রাখুন: ট্রেনিং লুপের জিম"),
       [("The playground is a gym for the training loop.",
         "Playground ট্রেনিং লুপের জিম।"),
        ("It cannot show attention, tokens, or scale.",
         "এটি অ্যাটেনশন, টোকেন বা স্কেল দেখাতে পারে না।")],
       [sh("feat", "hot"), sh("hid", "hot"), sh("loss", "hot"), sh("lr", "hot")],
       [ln("feat", "hid", "to", state="hot"), ln("hid", "loss", "to", state="hot"), ln("lr", "hid", "to", state="hot")],
       [None, None, None],
       note=("warn", "Treat it as a gym for the training loop, not as a model of an LLM.",
             "এটিকে ট্রেনিং লুপের জিম হিসেবে দেখুন, LLM-এর মডেল হিসেবে নয়।")),
]

WALK = walk(760, 320, NODES, METRICS, CAPTION, STEPS)
