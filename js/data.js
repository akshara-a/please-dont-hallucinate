/* =========================================================================
   LexiQuest — NLP Curriculum, Game Levels, Vectors, Docs & Badges Data
   Mirrors Learning Documents/Natural Language Processing/*.md so the app works offline & on GitHub Pages
   ========================================================================= */

window.NLP_DATA = {
  /* Exploration Ranks (kept unused for backwards safety) */
  ranks: [],

  stopwords: new Set([
    'a', 'an', 'the', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
    'in', 'on', 'at', 'to', 'of', 'for', 'with', 'by', 'from', 'as', 'into',
    'and', 'or', 'but', 'if', 'then', 'than', 'so', 'it', 'its', 'this', 'that',
    'these', 'those', 'he', 'she', 'they', 'we', 'you', 'i', 'me', 'my', 'our',
    'their', 'his', 'her', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
    'would', 'can', 'could', 'should', 'very', 'just', 'over', 'about', 'after',
    'before', 'up', 'down', 'out', 'all', 'also', 'there', 'here'
  ]),

  negations: new Set(['not', "don't", "didn't", "isn't", "wasn't", "can't", "won't", 'never', 'no', 'hardly', 'barely']),

  sentimentLexicon: {
    amazing: 2, awesome: 2, brilliant: 2, excellent: 2, fantastic: 2, love: 2,
    loved: 2, great: 1.8, clever: 1.5, happy: 1.5, fast: 1, good: 1.2, best: 2,
    helpful: 1.4, clean: 1, fun: 1.4, win: 1.3, smart: 1.3, cool: 1,
    bad: -1.6, terrible: -2.2, awful: -2.2, horrible: -2.2, slow: -1.1, hate: -2,
    hated: -2, bug: -1.2, bugs: -1.2, crash: -2, crashed: -2, delay: -1.5,
    delayed: -1.5, broken: -1.8, worst: -2.2, angry: -1.4, boring: -1.3, fail: -1.7,
    failed: -1.7, hallucinate: -1.3, hallucinated: -1.4, noisy: -0.9, lazy: -0.6
  },

  /* 6 Playable Worlds */
  worlds: [
    {
      id: 'w1',
      num: 'WORLD 1',
      title: 'Token Slicer',
      topic: 'Text Preprocessing',
      emoji: '✂️',
      color: '#2563eb',
      time: '4 min',
      docId: 'doc-01',
      docFile: 'Learning Documents/Natural Language Processing/01-text-preprocessing.md',
      description: 'Slice raw sentences into tokens, zap stopwords, and tell crude stems apart from true lemmas.',
      briefing: {
        lead: 'Computers only understand numbers — not sentences! Preprocessing slices messy human text into clean, meaningful tokens.',
        points: [
          { title: 'Tokenization', text: 'Split words, punctuation, and contractions deliberately. Keep "!" and "?" because they carry tone.' },
          { title: 'Stopwords', text: 'Words like "the", "is", and "of" add noise for search — but never delete "not" during sentiment analysis!' },
          { title: 'Stem vs Lemma', text: 'Stemming chops endings ("studies → studi"). Lemmatization returns real dictionary words ("better → good").' }
        ]
      },
      rounds: [
        {
          type: 'slicer',
          label: 'Word Box Split · 1/6',
          prompt: 'Tap any word box that has punctuation glued to it!',
          sub: 'Separate punctuation so "Hello," and "world!" become clean standalone token boxes.',
          text: 'Hello, NLP world!',
          explain: 'Clean tokenization detaches punctuation so "Hello," and "Hello" — or "world!" and "world" — map to the same vocabulary word.'
        },
        {
          type: 'slicer',
          label: 'Word Box Split · 2/6',
          prompt: 'Tap every word box that hides a contraction, hashtag, or "?"!',
          sub: 'Watch "Don\'t", "#NLP", and "today?" pop into separate token boxes.',
          text: "Don't skip #NLP today?",
          customCuts: {
            "Don't": [3],
            '#NLP': [1],
            'today?': [5]
          },
          explain: 'Detaching contractions ("Don" + "\'t"), symbols ("#" + "NLP"), and punctuation ("?") gives downstream models clean, reusable pieces!'
        },
        {
          type: 'sweeper',
          label: 'Stopword Sweeper · 3/6',
          prompt: 'Tap ALL stopwords to sweep them out for a search index.',
          sub: 'Keep every content word that carries the core topic!',
          tokens: ['The', 'neural', 'model', 'is', 'trained', 'on', 'the', 'clean', 'dataset'],
          stopwords: [0, 3, 5, 6],
          explain: 'Removing "The", "is", "on", and "the" shrinks the sentence by 44% while keeping all topic keywords: neural, model, trained, clean, dataset.'
        },
        {
          type: 'sweeper',
          label: 'Stopword Trap · 4/6',
          prompt: 'SENTIMENT MODE: Sweep filler stopwords — PROTECT the negation word!',
          sub: 'Do NOT delete "not"! Removing it completely flips the review from negative to positive.',
          tokens: ['This', 'app', 'is', 'not', 'fast', 'in', 'the', 'rain'],
          stopwords: [0, 2, 5, 6],
          explain: 'Notice "not" MUST stay for sentiment analysis! Stopword lists are never one-size-fits-all — always protect negations when tone matters.'
        },
        {
          type: 'sorter',
          label: 'Stem vs Lemma Factory · 5/6',
          prompt: 'Stamp each word transformation into STEM (crude chop) or LEMMA (dictionary root)!',
          sub: 'If the result is a real irregular base word like "good" or "mouse", it is a LEMMA!',
          items: [
            { pair: 'studies → studi', answer: 'stem', note: 'Crude suffix chop (non-word)' },
            { pair: 'better → good', answer: 'lemma', note: 'Irregular dictionary lemma!' },
            { pair: 'universities → univers', answer: 'stem', note: 'Rule chopped "-ities"' },
            { pair: 'mice → mouse', answer: 'lemma', note: 'Plural → valid singular lemma' },
            { pair: 'happily → happili', answer: 'stem', note: 'Non-word ending in "-i"' },
            { pair: 'geese → goose', answer: 'lemma', note: 'Dictionary root form' }
          ],
          explain: 'Stemming uses fast chop rules (creating non-words like "studi"). Lemmatization uses vocabulary & grammar to return true base words ("good", "mouse", "goose")!'
        },
        {
          type: 'subword',
          label: 'Subword BPE Builder · 6/6',
          prompt: 'Snap the right reusable SUBWORD tiles together to spell "unbelievable" exactly!',
          sub: 'Watch the spelling carefully: every character must match the target word — no extra "e"!',
          targetWord: 'unbelievable',
          targetPieces: ['un', 'believ', 'able'],
          pool: ['un', 're', 'believ', 'believe', 'able', 'ing', 'ful', 'tion'],
          explain: 'Exact character rule! "un" + "believe" + "able" spells "unbelieveable" (extra "e"!). Because English drops the silent "e" before "-able", subword tokenizers store the chunk "believ" (not "believe") so they can reconstruct "unbelievable", "believing", and "believable" accurately. In real BPE (Byte Pair Encoding), the algorithm starts with single characters and repeatedly merges the most frequent adjacent pairs — it does NOT need full dictionary words! (Note: "##" is WordPiece notation meaning "attached to the previous chunk with no space.")'
        }
      ]
    },
    {
      id: 'w2',
      num: 'WORLD 2',
      title: 'Grammar Guard',
      topic: 'POS Tagging & Ambiguity',
      emoji: '🛡️',
      color: '#059669',
      time: '4 min',
      docId: 'doc-02',
      docFile: 'Learning Documents/Natural Language Processing/02-pos-and-syntax.md',
      description: 'Assign Part-of-Speech tags using context and defeat classic English ambiguity traps.',
      briefing: {
        lead: 'The exact same spelling can play completely different roles! POS taggers use neighboring words to disambiguate grammar.',
        points: [
          { title: 'Drag & Drop Tags', text: 'Drag NOUN, VERB, ADJ, ADV, PRON, DET, or PREP straight onto highlighted words (or tap to assign).' },
          { title: 'Look Left & Right', text: 'Words after "a", "an", or "the" are usually NOUNs. Words right after "I" or "they" are often VERBs.' },
          { title: 'Why It Matters', text: 'Lemmatization, speech synthesis ("REcord" vs "reCORD"), and question answering all depend on accurate POS tags.' }
        ]
      },
      rounds: [
        {
          type: 'pos',
          label: 'Context Paint · 1/6',
          prompt: 'Tag the 3 highlighted words in this sentence.',
          sub: 'Clue: A describing word before a noun is an ADJ!',
          palette: ['NOUN', 'VERB', 'ADJ', 'DET'],
          words: [
            { text: 'The', target: false },
            { text: 'tiny', target: true, answer: 'ADJ' },
            { text: 'robot', target: true, answer: 'NOUN' },
            { text: 'waves', target: true, answer: 'VERB' },
            { text: 'cheerfully.', target: false }
          ],
          explain: '"tiny" describes the robot (ADJ), "robot" is the thing doing the action (NOUN), and "waves" is the action (VERB).'
        },
        {
          type: 'pos',
          label: 'Ambiguity Trap · 2/6',
          prompt: 'Same word twice! Tag both uses of "book".',
          sub: 'One is an action, the other is a physical object!',
          palette: ['NOUN', 'VERB', 'PRON', 'DET'],
          words: [
            { text: 'I', target: true, answer: 'PRON' },
            { text: 'book', target: true, answer: 'VERB' },
            { text: 'a', target: false },
            { text: 'book', target: true, answer: 'NOUN' },
            { text: 'online.', target: false }
          ],
          explain: 'After "I", "book" means to reserve (VERB). After "a", "book" is the item you read (NOUN). Dictionaries alone fail here — context wins!'
        },
        {
          type: 'pos',
          label: 'Classic NLP Joke · 3/6',
          prompt: 'Tag "Time flies like an arrow."',
          sub: 'Watch "flies" and "like" carefully — this famous sentence fooled early computers!',
          palette: ['NOUN', 'VERB', 'PREP', 'DET'],
          words: [
            { text: 'Time', target: true, answer: 'NOUN' },
            { text: 'flies', target: true, answer: 'VERB' },
            { text: 'like', target: true, answer: 'PREP' },
            { text: 'an', target: false },
            { text: 'arrow.', target: true, answer: 'NOUN' }
          ],
          explain: 'Here "flies" is a VERB (passes quickly) and "like" is a PREP (similar to). Compare with "Fruit flies (NOUN) like (VERB) a banana"!'
        },
        {
          type: 'pos',
          label: 'Speed Run · 4/6',
          prompt: 'Wait — "fast" appears TWICE with two different jobs!',
          sub: 'Which one modifies a noun, and which modifies a verb?',
          palette: ['ADJ', 'ADV', 'NOUN', 'VERB'],
          words: [
            { text: 'A', target: false },
            { text: 'fast', target: true, answer: 'ADJ' },
            { text: 'runner', target: true, answer: 'NOUN' },
            { text: 'sprints', target: true, answer: 'VERB' },
            { text: 'fast.', target: true, answer: 'ADV' }
          ],
          explain: 'Before "runner" (NOUN), "fast" is an ADJ. After "sprints" (VERB), "fast" modifies how they sprint, making it an ADV!'
        },
        {
          type: 'twins',
          label: 'Ambiguity Twins · 5/6',
          prompt: 'Match each sentence to the TRUE meaning & POS of the bold word!',
          sub: 'Notice how the exact same spelling flips meaning based on context.',
          pairs: [
            { sentence: 'They <strong>saw</strong> the owl at night.', choices: ['VERB (past of see)', 'NOUN (cutting tool)'], answer: 'VERB (past of see)' },
            { sentence: 'Pass me the rusty <strong>saw</strong>.', choices: ['VERB (past of see)', 'NOUN (cutting tool)'], answer: 'NOUN (cutting tool)' },
            { sentence: 'We will <strong>record</strong> the demo.', choices: ['VERB (capture audio)', 'NOUN (best score/vinyl)'], answer: 'VERB (capture audio)' },
            { sentence: 'She broke the world <strong>record</strong>!', choices: ['VERB (capture audio)', 'NOUN (best score/vinyl)'], answer: 'NOUN (best score/vinyl)' }
          ],
          explain: 'Context even changes pronunciation in English TTS: "RE-cord" (NOUN) puts stress on the first syllable, while "re-CORD" (VERB) stresses the second!'
        },
        {
          type: 'chunker',
          label: 'Syntax Phrase Architect · 6/6',
          prompt: 'Click every word that belongs to the SUBJECT NOUN PHRASE (NP)!',
          sub: 'Hint: Grab the whole "who/what" chunk right BEFORE the main action verb.',
          tokens: ['The', 'clever', 'neural', 'network', 'learned', 'fast', 'patterns.'],
          answerIndices: [0, 1, 2, 3],
          explain: 'Syntax chunking groups tokens into phrases: [The clever neural network] = NP (subject), [learned] = VP, [fast patterns] = NP (object)!'
        }
      ]
    },
    {
      id: 'w3',
      num: 'WORLD 3',
      title: 'Vector Forge',
      topic: 'Bag of Words & TF-IDF',
      emoji: '⚒️',
      color: '#d97706',
      time: '5 min',
      docId: 'doc-03',
      docFile: 'Learning Documents/Natural Language Processing/03-bag-of-words-and-tfidf.md',
      description: 'Turn documents into count tables, master N-grams, and uncover rare signature words using TF-IDF.',
      briefing: {
        lead: 'Computers cannot do math on words — only numbers! Here are 3 simple tricks to turn sentences into numbers without losing what matters most.',
        points: [
          { title: '1. Bag of Words (Counts)', text: 'Toss every word into a paper bag and count repeats. Easy and fast, though it forgets order ("dog bites man" = "man bites dog").' },
          { title: '2. N-grams (Word Pairs)', text: 'Look through 2-word glasses so phrases like "not happy" stay glued together instead of splitting apart.' },
          { title: '3. TF-IDF (Smart Importance)', text: 'Give a HIGH score to words repeated on THIS page but rare across the WHOLE library — words like "the" drop to zero!' }
        ]
      },
      rounds: [
        {
          type: 'bow',
          label: 'BoW Builder · 1/5',
          prompt: 'Fill in the Bag-of-Words counts for each document!',
          sub: 'Count exact occurrences of each vocabulary word in Doc 1 and Doc 2.',
          vocab: ['cat', 'code', 'model'],
          docs: [
            { id: 'Doc 1', text: 'cat loves model cat' },
            { id: 'Doc 2', text: 'code model builds code' }
          ],
          answers: [
            [2, 0, 1],
            [0, 2, 1]
          ],
          explain: 'Each row is a numeric document vector: Doc 1 = [2, 0, 1], Doc 2 = [0, 2, 1]. Notice "order" disappeared — just counts!'
        },
        {
          type: 'tfidf',
          label: 'TF-IDF Detective · 2/5',
          prompt: 'Which word has the HIGHEST TF-IDF score for Doc 1?',
          sub: 'Look at which word appears often in Doc 1, yet rarely across the whole corpus.',
          focusDoc: 0,
          docs: [
            { id: 'Doc 1', text: 'the attention model uses attention heads' },
            { id: 'Doc 2', text: 'the model trains on text data' },
            { id: 'Doc 3', text: 'the simple model predicts spam' }
          ],
          candidates: [
            { word: 'the', score: 0.0, note: 'TF=1/6, DF=3/3 → log(3/3) = 0!' },
            { word: 'model', score: 0.0, note: 'TF=1/6, DF=3/3 → appears in EVERY doc!' },
            { word: 'attention', score: 0.366, note: 'TF=2/6, DF=1/3 → unique & repeated!' }
          ],
          answer: 'attention',
          explain: 'TF-IDF crushes "the" and "model" to 0 because they appear in all 3 docs. "attention" appears twice ONLY in Doc 1, making it the signature keyword!'
        },
        {
          type: 'bigram',
          label: 'Bigram Catcher · 3/5',
          prompt: 'Build ALL consecutive BIGRAMS (2-word pairs) by tapping the valid ones!',
          sub: 'Slide a 2-word window left → right across the sentence below.',
          sentence: 'I am not happy',
          valid: ['I am', 'am not', 'not happy'],
          decoys: ['I happy', 'am happy', 'happy not'],
          explain: 'A sentence of length L has L − 1 bigrams. Here 4 − 1 = 3 bigrams: "I am", "am not", and "not happy" — keeping the negation glued to "happy"!'
        },
        {
          type: 'tfidf',
          label: 'TF-IDF Boss · 4/5',
          prompt: 'Round 2! Pick the highest TF-IDF signature keyword for Doc 1.',
          sub: 'Spot the word that stands out ONLY in Doc 1!',
          focusDoc: 0,
          docs: [
            { id: 'Doc 1', text: 'study volcano lava flows from volcano' },
            { id: 'Doc 2', text: 'study ocean currents in winter' },
            { id: 'Doc 3', text: 'study climate patterns in cities' }
          ],
          candidates: [
            { word: 'study', score: 0.0, note: 'DF = 3/3 docs → IDF = log(3/3) = 0' },
            { word: 'lava', score: 0.183, note: 'TF = 1/6, DF = 1/3 → unique, used once' },
            { word: 'volcano', score: 0.366, note: 'TF = 2/6, DF = 1/3 → unique & repeated!' }
          ],
          answer: 'volcano',
          explain: 'Both "lava" and "volcano" are unique to Doc 1, so they share the same high IDF — and "volcano" doubles it with 2× higher Term Frequency!'
        },
        {
          type: 'mcq',
          label: 'Order Blindness · 5/5',
          prompt: 'What happens when a pure Bag-of-Words model encodes "Dog bites man" and "Man bites dog"?',
          sub: 'Think about what a bag of words throws away.',
          options: [
            { text: 'They get completely opposite negative vectors', ok: false },
            { text: 'They produce the exact same vector!', ok: true },
            { text: 'Only the verb is kept', ok: false },
            { text: 'The longer word gets higher weight', ok: false }
          ],
          explain: 'Because Bag of Words ignores position, both sentences contain {dog:1, bites:1, man:1} — identical vectors despite opposite stories!'
        }
      ]
    },
    {
      id: 'w4',
      num: 'WORLD 4',
      title: 'Meaning Galaxy',
      topic: 'Embeddings & Vector Math',
      emoji: '🪐',
      color: '#7c3aed',
      time: '5 min',
      docId: 'doc-04',
      docFile: 'Learning Documents/Natural Language Processing/04-embeddings-and-semantics.md',
      description: 'Explore a 2D semantic star map, spot nearest neighbors via cosine similarity, and solve vector analogies.',
      briefing: {
        lead: 'Word embeddings place meanings on a geometric map. Similar words cluster tightly — and directions encode real relationships!',
        points: [
          { title: 'Dense Vectors', text: 'Unlike giant sparse tables, embeddings compress meaning into compact numeric coordinates.' },
          { title: 'Cosine Similarity', text: 'Measures the angle between two arrows: +1.0 means same direction (similar), 0 means unrelated.' },
          { title: 'Analogy Arithmetic', text: 'Moving from Man→Woman traces the exact same arrow as King→Queen!' }
        ]
      },
      rounds: [
        {
          type: 'galaxy-neighbor',
          label: 'Nearest Neighbor · 1/5',
          prompt: 'Click the star on the galaxy map that is CLOSEST in meaning to "King".',
          sub: 'Watch the semantic neighborhood (Royalty vs Tech vs Food vs Animals).',
          target: 'king',
          answer: 'queen',
          explain: '"Queen" sits right in the Royalty cluster with "King" (high cosine similarity!), far away from Tech or Food words.'
        },
        {
          type: 'galaxy-analogy',
          label: 'Vector Math · 2/5',
          prompt: 'Solve the geometry puzzle: King − Man + Woman = ?',
          sub: 'Click the star that lands at the tip of the parallel displacement arrow!',
          a: 'king', b: 'man', c: 'woman',
          answer: 'queen',
          explain: 'Subtracting "man" and adding "woman" shifts purely along the gender axis while preserving the Royalty coordinate → landing right on "queen"!'
        },
        {
          type: 'galaxy-analogy',
          label: 'Capital Analogy · 3/5',
          prompt: 'Solve the geography vector: Paris − France + Japan = ?',
          sub: 'Apply the same "Country → Capital" arrow to Japan.',
          a: 'paris', b: 'france', c: 'japan',
          answer: 'tokyo',
          explain: 'The arrow from France → Paris encodes "capital of". Shifting Japan by that exact arrow lands directly on Tokyo!'
        },
        {
          type: 'galaxy-analogy',
          label: 'Life Stage Analogy · 4/5',
          prompt: 'Solve the species vector: Puppy − Dog + Cat = ?',
          sub: 'Apply the "Adult → Young" direction to Cat.',
          a: 'puppy', b: 'dog', c: 'cat',
          answer: 'kitten',
          explain: 'Because embeddings capture shared semantic directions across millions of contexts, Dog→Puppy mirrors Cat→Kitten!'
        },
        {
          type: 'angle',
          label: 'Cosine Angle Matcher · 5/5',
          prompt: 'Dial the vector angle θ until cos(θ) matches strong similarity (+0.85 ± 0.08)!',
          sub: 'Watch the live geometric gauge turn emerald green right inside the sweet spot.',
          targetCos: 0.85,
          tolerance: 0.08,
          wordA: 'search',
          wordB: 'query',
          explain: 'cos(32°) ≈ 0.85! Small angles mean vectors point in nearly the same semantic direction — identical vectors sit at θ = 0° (cos = 1.00).'
        }
      ]
    },
    {
      id: 'w5',
      num: 'WORLD 5',
      title: 'Entity & Vibe Detective',
      topic: 'NER & Sentiment Analysis',
      emoji: '🕵️',
      color: '#e11d48',
      time: '5 min',
      docId: 'doc-05',
      docFile: 'Learning Documents/Natural Language Processing/05-sentiment-and-ner.md',
      description: 'Highlight people, organizations, locations & dates — and outsmart negation and sarcasm traps!',
      briefing: {
        lead: 'Extract structured facts with Named Entity Recognition (NER) and read human emotion carefully — watch out for sarcasm!',
        points: [
          { title: 'NER Tags', text: 'Use colored brushes to label PERSON, ORG, LOC, DATE, and PRODUCT entities inside raw news text.' },
          { title: 'Negation Flips Tone', text: '"not bad" contains "bad" — yet it usually means slightly POSITIVE!' },
          { title: 'Sarcasm Breaks Rules', text: 'Positive words like "fantastic" inside a complaint show why context beats simple word lists.' }
        ]
      },
      rounds: [
        {
          type: 'ner',
          label: 'Entity Highlighter · 1/5',
          prompt: 'Highlight the PERSON, ORG, and LOC in this news snippet.',
          sub: 'Pick a brush tag, then click the matching word(s). Click a tagged word again to clear it.',
          brushes: ['PERSON', 'ORG', 'LOC'],
          tokens: [
            { text: 'Ada', tag: 'PERSON' },
            { text: 'visited', tag: null },
            { text: 'OpenAI', tag: 'ORG' },
            { text: 'in', tag: null },
            { text: 'London', tag: 'LOC' },
            { text: 'yesterday.', tag: null }
          ],
          explain: 'NER extracts structured triples from unstructured prose: PERSON = Ada, ORG = OpenAI, LOC = London.'
        },
        {
          type: 'ner',
          label: 'Tech Headline · 2/5',
          prompt: 'Tag the PRODUCT, ORG, LOC, and DATE.',
          sub: 'Look carefully — four different entity types appear here!',
          brushes: ['PRODUCT', 'ORG', 'LOC', 'DATE'],
          tokens: [
            { text: 'Google', tag: 'ORG' },
            { text: 'launched', tag: null },
            { text: 'Gemini', tag: 'PRODUCT' },
            { text: 'across', tag: null },
            { text: 'Bengaluru', tag: 'LOC' },
            { text: 'in', tag: null },
            { text: '2025.', tag: 'DATE' }
          ],
          explain: 'Tagging PRODUCT (Gemini), ORG (Google), LOC (Bengaluru), and DATE (2025) lets search engines answer "When did Google launch Gemini?"'
        },
        {
          type: 'sentiment',
          label: 'Negation Trap · 3/5',
          prompt: 'What is the TRUE sentiment of this product review?',
          sub: 'Do not just count the word "bad"!',
          review: '"The battery life is honestly not bad at all — pretty decent for the price."',
          answer: 'positive',
          breakdown: 'Naive lexicon sees "bad" (-1.6) → WRONG! Negation-aware NLP flips "not bad" (+1.2) and recognizes overall mild POSITIVE sentiment.'
        },
        {
          type: 'sentiment',
          label: 'Sarcasm Boss · 4/5',
          prompt: 'Read between the lines! What is the TRUE sentiment?',
          sub: 'Ask yourself: Would a happy customer actually write this?',
          review: '"Oh fantastic! Another 4-hour flight delay and lost luggage. Just love it!"',
          answer: 'negative',
          breakdown: 'Naive word counters cheer at "fantastic" (+2) and "love" (+2), completely missing the sarcastic frustration about a 4-hour delay and lost luggage!'
        },
        {
          type: 'sentiment',
          label: 'Domain Shift Trap · 5/5',
          prompt: 'Context matters! What is the sentiment of this MOVIE REVIEW?',
          sub: 'The word "unpredictable" is awful for a database — what about a thriller movie?',
          review: '"This sci-fi thriller was wildly unpredictable from start to finish — pure genius!"',
          answer: 'positive',
          breakdown: 'Domain shift! Words flip polarity across industries: "unpredictable" is praise for movies, yet a bug report for software reliability.'
        }
      ]
    },
    {
      id: 'w6',
      num: 'WORLD 6',
      title: 'Attention Arena',
      topic: 'Transformers & Hallucinations',
      emoji: '⚡',
      color: '#0891b2',
      time: '5 min',
      docId: 'doc-06',
      docFile: 'Learning Documents/Natural Language Processing/06-attention-and-transformers.md',
      description: 'Wire self-attention arcs between context clues, play with LLM Temperature, and stop hallucinations!',
      briefing: {
        lead: 'Final Boss! Self-Attention lets Transformers connect distant clues across a sentence — and explains why fluent LLMs can still hallucinate.',
        points: [
          { title: 'Self-Attention', text: 'Every word uses Query (what it seeks), Key (what others offer), and Value (meaning payload) to focus on context.' },
          { title: 'Temperature', text: 'Low temperature = safe, predictable tokens. High temperature = creative surprises (and riskier facts!).' },
          { title: 'Hallucinations', text: 'LLMs predict plausible next tokens, NOT guaranteed truth. Always pair AI with grounding & verification!' }
        ]
      },
      rounds: [
        {
          type: 'attention',
          label: 'Pronoun Spotlight · 1/5',
          prompt: 'In this sentence, which word should "it" pay the STRONGEST attention to?',
          sub: 'Read the adjective at the very end ("tired") — it solves the pronoun!',
          tokens: ['The', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired.'],
          queryIndex: 7,
          answerIndices: [1, 10],
          primaryAnswer: 1,
          explain: 'Only an "animal" can feel "tired"! Self-attention links "it" strongly to "animal" (with help from the clue word "tired").'
        },
        {
          type: 'attention',
          label: 'Flip the Context · 2/5',
          prompt: 'ONE word changed ("wide")! Now which word should "it" attend to?',
          sub: 'Compare with the previous round — context flipped the meaning completely.',
          tokens: ['The', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'wide.'],
          queryIndex: 7,
          answerIndices: [5, 10],
          primaryAnswer: 5,
          explain: 'Because a "street" (not an animal) is described as "wide", the attention wire swings all the way from "animal" to "street"!'
        },
        {
          type: 'temperature',
          label: 'Softmax & Temperature · 3/5',
          prompt: 'Set Temperature to a LOW factual range (0.0 – 0.35) for a medical/history Q&A bot.',
          sub: 'Drag the slider and watch the next-token probabilities sharpen or flatten in real time!',
          prefix: 'The capital of France is',
          candidates: [
            { token: 'Paris', logit: 4.8 },
            { token: 'Lyon', logit: 2.1 },
            { token: 'cheese', logit: 0.7 },
            { token: 'Mars', logit: -0.2 }
          ],
          targetMax: 0.35,
          targetMin: 0.0,
          explain: 'Low temperature sharpens softmax so "Paris" captures ~98% probability — far fewer random or hallucinated answers!'
        },
        {
          type: 'temperature',
          label: 'Creative Decoding · 4/5',
          prompt: 'Now set Temperature HIGH (0.95 – 1.60) for a wild sci-fi brainstorming assistant!',
          sub: 'Watch rarer creative tokens rise up to compete with the safe predictable choice.',
          prefix: 'Behind the glowing portal stood a',
          candidates: [
            { token: 'door', logit: 3.1 },
            { token: 'clockwork', logit: 2.3 },
            { token: 'whale', logit: 1.9 },
            { token: 'nebula', logit: 1.4 }
          ],
          targetMin: 0.95,
          targetMax: 1.60,
          explain: 'Higher temperature flattens the softmax curve so imaginative tokens ("clockwork", "whale", "nebula") actually get sampled!'
        },
        {
          type: 'factcheck',
          label: 'Hallucination Judge · 5/5',
          prompt: 'FINAL BOSS! Stamp each AI response as GROUNDED or HALLUCINATION using the source card!',
          sub: 'Never trust fluent confidence — verify every number, date, and name against evidence.',
          source: 'Source Fact Sheet: Transformer ("Attention Is All You Need") was published in 2017 by Vaswani et al. at Google. It replaced recurrence with self-attention.',
          cases: [
            { claim: 'The Transformer paper debuted in 2017 and introduced self-attention.', answer: 'grounded', note: 'Matches both year (2017) and core idea!' },
            { claim: 'OpenAI published "Attention Is All You Need" in 2015 using LSTMs.', answer: 'hallucination', note: '3 fabrications: wrong org, wrong year (2015 vs 2017), wrong architecture!' },
            { claim: 'Vaswani et al. wrote the paper while at Google.', answer: 'grounded', note: 'Exact match with source fact sheet.' },
            { claim: 'The paper won the Nobel Prize in Literature in 2019.', answer: 'hallucination', note: 'Pure fluent fiction — unsupported by evidence!' }
          ],
          explain: 'Fluent phrasing ≠ factual truth! Real-world Agentic AI pairs LLMs with RAG retrieval, citation checks, and human review — please don\'t hallucinate!'
        }
      ]
    }
  ],

  /* 2D Coordinates + Higher-dim semantic vectors for World 4 & Lab Explorer */
  wordVectors: {
    king:   { x: 0.75, y: 0.80, group: 'Royalty', vec: [1.00, 0.25, 0.05, 0.0, 0.0] },
    queen:  { x: 0.25, y: 0.82, group: 'Royalty', vec: [1.00, -0.25, 0.05, 0.0, 0.0] },
    man:    { x: 0.74, y: 0.56, group: 'People',  vec: [0.15, 0.25, 0.05, 0.0, 0.0] },
    woman:  { x: 0.26, y: 0.58, group: 'People',  vec: [0.15, -0.25, 0.05, 0.0, 0.0] },
    paris:  { x: 0.82, y: 0.32, group: 'City',    vec: [0.0, 0.0, 0.95, 0.35, 0.0] },
    france: { x: 0.62, y: 0.28, group: 'Country', vec: [0.0, 0.0, 0.95, -0.35, 0.0] },
    tokyo:  { x: 0.80, y: 0.14, group: 'City',    vec: [0.0, 0.0, 0.92, 0.35, 0.12] },
    japan:  { x: 0.60, y: 0.10, group: 'Country', vec: [0.0, 0.0, 0.92, -0.35, 0.12] },
    dog:    { x: 0.14, y: 0.28, group: 'Animal',  vec: [0.0, 0.06, 0.0, 0.0, 0.95] },
    puppy:  { x: 0.14, y: 0.11, group: 'Animal',  vec: [0.0, -0.18, 0.0, 0.0, 0.95] },
    cat:    { x: 0.34, y: 0.28, group: 'Animal',  vec: [0.0, -0.02, 0.0, 0.0, 0.92] },
    kitten: { x: 0.34, y: 0.11, group: 'Animal',  vec: [0.0, -0.26, 0.0, 0.0, 0.92] }
  },

  /* Individual Concept Mini-Games Launcher (every concept playable in 1 click!) */
  conceptGames: [
    { id: 'cg-tokenize', emoji: '✂️', title: 'Token Slicer', concept: 'Tokenization', worldId: 'w1', roundIndex: 0, color: '#2563eb' },
    { id: 'cg-contractions', emoji: '🔖', title: 'Contraction Split', concept: 'Punctuation & Tags', worldId: 'w1', roundIndex: 1, color: '#2563eb' },
    { id: 'cg-stopwords', emoji: '🧹', title: 'Stopword Sweeper', concept: 'Noise Filtering', worldId: 'w1', roundIndex: 2, color: '#2563eb' },
    { id: 'cg-neg-trap', emoji: '🛡️', title: 'Protect "not"', concept: 'Stopword Trap', worldId: 'w1', roundIndex: 3, color: '#2563eb' },
    { id: 'cg-stem-lemma', emoji: '🏭', title: 'Stem vs Lemma', concept: 'Factory Sorter', worldId: 'w1', roundIndex: 4, color: '#2563eb' },
    { id: 'cg-bpe', emoji: '🧩', title: 'Subword BPE Builder', concept: 'Tile Snap Puzzle', worldId: 'w1', roundIndex: 5, color: '#2563eb' },
    { id: 'cg-pos', emoji: '🎨', title: 'POS Painter', concept: 'Context Tagging', worldId: 'w2', roundIndex: 0, color: '#059669' },
    { id: 'cg-twins', emoji: '👯', title: 'Ambiguity Twins', concept: 'Homograph Duel', worldId: 'w2', roundIndex: 4, color: '#059669' },
    { id: 'cg-chunker', emoji: '🌳', title: 'Phrase Architect', concept: 'Syntax Chunking', worldId: 'w2', roundIndex: 5, color: '#059669' },
    { id: 'cg-bow', emoji: '📊', title: 'BoW Matrix Forge', concept: 'Word Counts', worldId: 'w3', roundIndex: 0, color: '#d97706' },
    { id: 'cg-bigram', emoji: '🔗', title: 'Bigram Catcher', concept: 'Sliding Window', worldId: 'w3', roundIndex: 2, color: '#d97706' },
    { id: 'cg-tfidf', emoji: '🔍', title: 'TF-IDF Keyword Duel', concept: 'Rarity Weighting', worldId: 'w3', roundIndex: 1, color: '#d97706' },
    { id: 'cg-analogy', emoji: '🪐', title: 'Analogy Star Map', concept: 'Vector Math', worldId: 'w4', roundIndex: 1, color: '#7c3aed' },
    { id: 'cg-angle', emoji: '📐', title: 'Cosine Angle Dial', concept: 'Similarity Gauge', worldId: 'w4', roundIndex: 4, color: '#7c3aed' },
    { id: 'cg-ner', emoji: '🖍️', title: 'NER Highlighter', concept: 'Entity Spans', worldId: 'w5', roundIndex: 0, color: '#e11d48' },
    { id: 'cg-vibe', emoji: '🎭', title: 'Sarcasm & Domain', concept: 'Sentiment Traps', worldId: 'w5', roundIndex: 3, color: '#e11d48' },
    { id: 'cg-attention', emoji: '⚡', title: 'Attention Wires', concept: 'Self-Attention', worldId: 'w6', roundIndex: 0, color: '#0891b2' },
    { id: 'cg-temp', emoji: '🌡️', title: 'Temp Roulette', concept: 'Softmax Decoding', worldId: 'w6', roundIndex: 2, color: '#0891b2' },
    { id: 'cg-factcheck', emoji: '🚨', title: 'Hallucination Judge', concept: 'RAG Verification', worldId: 'w6', roundIndex: 4, color: '#0891b2' }
  ],

  /* 12 Milestone Badges (purely exploration-based, no scores!) */
  badges: [
    { id: 'first-steps', icon: '👟', title: 'First Step', desc: 'Explore any world for the first time.' },
    { id: 'w1-clear', icon: '✂️', title: 'Clean Sweep', desc: 'Finish World 1: Token Slicer.' },
    { id: 'w2-clear', icon: '🛡️', title: 'Ambiguity Slayer', desc: 'Finish World 2: Grammar Guard.' },
    { id: 'w3-clear', icon: '⚒️', title: 'TF-IDF Forger', desc: 'Finish World 3: Vector Forge.' },
    { id: 'w4-clear', icon: '🪐', title: 'Vector Wizard', desc: 'Finish World 4: Meaning Galaxy.' },
    { id: 'w5-clear', icon: '🕵️', title: 'Sarcasm Detector', desc: 'Finish World 5: Entity & Vibe Detective.' },
    { id: 'w6-clear', icon: '⚡', title: 'Hallucination Buster', desc: 'Finish World 6: Attention Arena.' },
    { id: 'concept-hopper', icon: '🎲', title: 'Arcade Explorer', desc: 'Launch a concept mini-game directly.' },
    { id: 'fact-checker', icon: '🚨', title: 'Truth Stamp', desc: 'Complete the Hallucination Judge!' },
    { id: 'lab-scientist', icon: '🧪', title: 'Lab Scientist', desc: 'Test your own sentence in the NLP Lab.' },
    { id: 'collector', icon: '💎', title: 'Sorter Pro', desc: 'Complete the Stem vs Lemma Factory!' },
    { id: 'grandmaster', icon: '🏆', title: 'NLP Explorer', desc: 'Explore all 6 worlds!' }
  ],

  /* Integrated Learning Docs (synced with Learning Documents/Natural Language Processing/*.md) */
  docs: [
    {
      id: 'doc-01',
      num: '01',
      title: 'Text Preprocessing',
      file: 'Learning Documents/Natural Language Processing/01-text-preprocessing.md',
      worldId: 'w1',
      keywords: 'tokenization subword bpe normalization stopwords stemming lemmatization',
      html: `
        <span class="mini-label">MODULE 01 · LEARNING DOCUMENTS</span>
        <h2>Text Preprocessing</h2>
        <p>Computers do not read words, grammar, or sarcasm the way humans do — they process <strong>numbers</strong>. Preprocessing turns messy human text into clean units called <strong>tokens</strong>.</p>
        <h3>1. Tokenization Strategies</h3>
        <table class="doc-table">
          <thead><tr><th>Strategy</th><th>Example: "Don't stop learning!"</th><th>Trade-off</th></tr></thead>
          <tbody>
            <tr><td>Whitespace split</td><td><code>["Don't", "stop", "learning!"]</code></td><td>Fast, but glues punctuation to words</td></tr>
            <tr><td>Word + punctuation</td><td><code>["Do", "n't", "stop", "learning", "!"]</code></td><td>Clean vocabulary; isolates tone marks</td></tr>
            <tr><td>Subword (BPE)</td><td><code>["Don", "'", "t", "stop", "learn", "ing", "!"]</code></td><td>Handles rare words &amp; typos (used in LLMs)</td></tr>
          </tbody>
        </table>
        <h3>2. Stopword Removal</h3>
        <p>Ultra-frequent glue words (<code>the</code>, <code>is</code>, <code>in</code>, <code>and</code>, <code>of</code>) are great to strip for search and Bag of Words — but <strong>never remove <code>not</code></strong> when doing sentiment analysis!</p>
        <h3>3. Stemming vs. Lemmatization</h3>
        <table class="doc-table">
          <thead><tr><th>Word</th><th>Stemming (Chop rules)</th><th>Lemmatization (Dictionary)</th></tr></thead>
          <tbody>
            <tr><td><code>studies</code></td><td><code>studi</code></td><td><code>study</code></td></tr>
            <tr><td><code>better</code></td><td><code>better</code></td><td><code>good</code></td></tr>
            <tr><td><code>mice</code></td><td><code>mice</code></td><td><code>mouse</code></td></tr>
          </tbody>
        </table>
        <div class="doc-callout"><strong>Rule of thumb:</strong> Use stemming when you only care about raw speed; use lemmatization when human-readable base forms matter.</div>
        <h3>4. What Is BPE (Byte Pair Encoding)?</h3>
        <p><strong>BPE</strong> builds a subword vocabulary directly from data: start with single characters, repeatedly merge the <strong>most frequent adjacent pair</strong>, and stop at your target vocab size (e.g., 50k–100k tokens).</p>
        <div class="doc-callout"><strong>Why <code>believ</code> instead of <code>believe</code> in <code>unbelievable</code>?</strong> Subword tokenizers must reconstruct exact characters losslessly. Because English drops the silent <code>e</code> before <code>-able</code>/<code>-ing</code>, <code>un + believe + able</code> would spell <code>unbeliev<u>e</u>able</code> ❌ — whereas <code>un + ##believ + ##able</code> spells <code>unbelievable</code> ✅! (<code>##</code> is WordPiece notation meaning “attached with no space.”)</div>
      `
    },
    {
      id: 'doc-02',
      num: '02',
      title: 'POS Tagging & Syntax',
      file: 'Learning Documents/Natural Language Processing/02-pos-and-syntax.md',
      worldId: 'w2',
      keywords: 'pos part of speech noun verb adj adv pron det prep ambiguity syntax',
      html: `
        <span class="mini-label">MODULE 02 · LEARNING DOCUMENTS</span>
        <h2>Part-of-Speech Tagging &amp; Syntax</h2>
        <p><strong>POS tagging</strong> labels every token with its grammatical role based on both definition and surrounding context.</p>
        <table class="doc-table">
          <thead><tr><th>Tag</th><th>Role</th><th>Examples</th></tr></thead>
          <tbody>
            <tr><td><code>NOUN</code></td><td>Person, place, thing, idea</td><td>model, book, city</td></tr>
            <tr><td><code>VERB</code></td><td>Action or state</td><td>train, book, flies</td></tr>
            <tr><td><code>ADJ</code></td><td>Describes a noun</td><td>fast, tiny, neural</td></tr>
            <tr><td><code>ADV</code></td><td>Modifies verb/adjective</td><td>quickly, fast, never</td></tr>
            <tr><td><code>PRON</code></td><td>Replaces a noun</td><td>I, she, they, it</td></tr>
            <tr><td><code>DET</code></td><td>Introduces a noun</td><td>the, a, an, this</td></tr>
            <tr><td><code>PREP</code></td><td>Shows relationship</td><td>in, on, with, like</td></tr>
          </tbody>
        </table>
        <h3>Classic Lexical Ambiguity Traps</h3>
        <ul>
          <li>"I <strong>book</strong> (<code>VERB</code>) a <strong>book</strong> (<code>NOUN</code>)."</li>
          <li>"Time <strong>flies</strong> (<code>VERB</code>) like (<code>PREP</code>) an arrow." vs "Fruit <strong>flies</strong> (<code>NOUN</code>) like (<code>VERB</code>) a banana."</li>
          <li>"A <strong>fast</strong> (<code>ADJ</code>) runner sprints <strong>fast</strong> (<code>ADV</code>)."</li>
        </ul>
      `
    },
    {
      id: 'doc-03',
      num: '03',
      title: 'Bag of Words & TF-IDF',
      file: 'Learning Documents/Natural Language Processing/03-bag-of-words-and-tfidf.md',
      worldId: 'w3',
      keywords: 'bag of words bow ngram bigram trigram tfidf tf idf frequency sparse',
      html: `
        <span class="mini-label">MODULE 03 · LEARNING DOCUMENTS</span>
        <h2>Bag of Words, N-grams &amp; TF-IDF</h2>
        <p>Imagine tossing every word in a document into a paper bag and counting frequencies. That is <strong>Bag of Words</strong> — fast and simple, but order-blind (<code>"dog bites man"</code> = <code>"man bites dog"</code>).</p>
        <h3>N-grams Keep Local Order</h3>
        <ul>
          <li><strong>Unigrams:</strong> <code>"not"</code>, <code>"good"</code></li>
          <li><strong>Bigrams:</strong> <code>"not good"</code> (preserves negation!)</li>
          <li><strong>Trigrams:</strong> <code>"is not good"</code></li>
        </ul>
        <h3>TF-IDF Formula</h3>
        <div class="doc-formula">TF(t, d) = count(t in d) / total_terms(d)
IDF(t)   = log( N / df(t) )
TF-IDF   = TF(t, d) × IDF(t)</div>
        <div class="doc-callout"><strong>Intuition:</strong> TF asks <em>"How loud is this word here?"</em> — IDF asks <em>"How rare is it across all other documents?"</em> Words appearing in every document collapse toward <code>0</code>.</div>
      `
    },
    {
      id: 'doc-04',
      num: '04',
      title: 'Word Embeddings & Semantics',
      file: 'Learning Documents/Natural Language Processing/04-embeddings-and-semantics.md',
      worldId: 'w4',
      keywords: 'embedding vector cosine similarity word2vec glove analogy semantic',
      html: `
        <span class="mini-label">MODULE 04 · LEARNING DOCUMENTS</span>
        <h2>Word Embeddings &amp; Semantics</h2>
        <p>BoW treats <code>"car"</code> and <code>"automobile"</code> as unrelated columns. <strong>Embeddings</strong> place similar meanings close together in a dense geometric space.</p>
        <div class="doc-formula">cos(θ) = (A · B) / (‖A‖ × ‖B‖)</div>
        <ul>
          <li><strong>+1.0:</strong> Same direction (very similar meaning)</li>
          <li><strong>0.0:</strong> Perpendicular (unrelated)</li>
          <li><strong>-1.0:</strong> Opposite direction</li>
        </ul>
        <h3>Vector Arithmetic Analogies</h3>
        <ul>
          <li><code>King − Man + Woman ≈ Queen</code></li>
          <li><code>Paris − France + Japan ≈ Tokyo</code></li>
          <li><code>Puppy − Dog + Cat ≈ Kitten</code></li>
        </ul>
        <div class="doc-callout">Static embeddings assign one fixed vector per word (mixing "river bank" and "savings bank"). <strong>Contextual Transformers</strong> fix this in Module 06!</div>
      `
    },
    {
      id: 'doc-05',
      num: '05',
      title: 'Sentiment & Named Entities',
      file: 'Learning Documents/Natural Language Processing/05-sentiment-and-ner.md',
      worldId: 'w5',
      keywords: 'sentiment polarity negation sarcasm ner named entity person org loc date product',
      html: `
        <span class="mini-label">MODULE 05 · LEARNING DOCUMENTS</span>
        <h2>Sentiment Analysis &amp; NER</h2>
        <h3>Why Simple Sentiment Rules Fail</h3>
        <ul>
          <li><strong>Negation:</strong> <code>"not bad"</code> contains <code>"bad"</code> yet carries positive intent!</li>
          <li><strong>Sarcasm:</strong> <code>"Oh fantastic, another 4-hour delay!"</code> uses positive words to express anger.</li>
          <li><strong>Domain shift:</strong> <code>"unpredictable"</code> is praise for a thriller movie, bad for a database.</li>
        </ul>
        <h3>Named Entity Recognition (NER) Tags</h3>
        <table class="doc-table">
          <thead><tr><th>Tag</th><th>Represents</th><th>Examples</th></tr></thead>
          <tbody>
            <tr><td><code>PERSON</code></td><td>People</td><td>Ada Lovelace, Alan Turing</td></tr>
            <tr><td><code>ORG</code></td><td>Organizations</td><td>OpenAI, ISRO, Google</td></tr>
            <tr><td><code>LOC</code></td><td>Locations</td><td>Bengaluru, London, Tokyo</td></tr>
            <tr><td><code>DATE</code></td><td>Dates / times</td><td>2025, Monday, June 5</td></tr>
            <tr><td><code>PRODUCT</code></td><td>Apps / models</td><td>Gemini, PyTorch</td></tr>
          </tbody>
        </table>
      `
    },
    {
      id: 'doc-06',
      num: '06',
      title: 'Attention & Transformers',
      file: 'Learning Documents/Natural Language Processing/06-attention-and-transformers.md',
      worldId: 'w6',
      keywords: 'attention transformer qkv query key value softmax temperature llm hallucination rag',
      html: `
        <span class="mini-label">MODULE 06 · LEARNING DOCUMENTS</span>
        <h2>Self-Attention, Transformers &amp; Hallucinations</h2>
        <p><strong>Self-Attention</strong> lets every token look across the whole sentence and dynamically weight relevant clues. In <em>"The animal didn't cross the street because <strong>it</strong> was too tired"</em>, <code>it</code> attends to <strong>animal</strong> — flip <code>tired</code> to <code>wide</code> and attention swings to <strong>street</strong>!</p>
        <div class="doc-formula">Attention(Q, K, V) = softmax( (Q · Kᵀ) / √d ) · V</div>
        <ul>
          <li><strong>Query (Q):</strong> What this token is searching for.</li>
          <li><strong>Key (K):</strong> What each other token advertises.</li>
          <li><strong>Value (V):</strong> The meaning payload passed along when Q matches K.</li>
        </ul>
        <h3>Temperature &amp; Hallucinations</h3>
        <p><strong>Low Temperature (0.0 – 0.3)</strong> sharpens probabilities toward the safest next token. <strong>High Temperature (1.0+)</strong> flattens the distribution for creativity — raising hallucination risk.</p>
        <div class="doc-callout"><strong>Please don't hallucinate!</strong> Fluent prose is not verified truth. Pair LLMs with retrieval (RAG), grounding, clear prompts, and human review.</div>
      `
    },
    {
      id: 'doc-07',
      num: '07',
      title: 'Teacher & Classroom Guide',
      file: 'Learning Documents/Natural Language Processing/07-nlp-teacher-guide.md',
      worldId: null,
      keywords: 'teacher classroom lesson plan github pages deploy projector mode',
      html: `
        <span class="mini-label">MODULE 07 · FACILITATOR GUIDE</span>
        <h2>Teaching NLP Live With LexiQuest</h2>
        <p>Turn a 50-minute session into an energetic, hands-on NLP workshop with zero setup.</p>
        <table class="doc-table">
          <thead><tr><th>Time</th><th>Activity</th><th>Where to Click</th></tr></thead>
          <tbody>
            <tr><td>0–5 min</td><td>Live Hook</td><td>Front Page pipeline demo — let students shout a sarcastic sentence!</td></tr>
            <tr><td>5–12 min</td><td>Token Slicer</td><td>World 1 — slice contractions &amp; discuss why <code>not</code> matters</td></tr>
            <tr><td>12–18 min</td><td>Grammar Guard</td><td>World 2 — vote aloud on <em>"Time flies like an arrow"</em></td></tr>
            <tr><td>18–26 min</td><td>Vector Forge</td><td>World 3 — compare TF-IDF scores for <code>the</code> vs <code>attention</code></td></tr>
            <tr><td>26–34 min</td><td>Meaning Galaxy</td><td>World 4 — trace parallel analogy arrows together</td></tr>
            <tr><td>34–40 min</td><td>Entity &amp; Vibe</td><td>World 5 — beat the sarcasm trap</td></tr>
            <tr><td>40–47 min</td><td>Attention Arena</td><td>World 6 — flip <code>tired</code>/<code>wide</code> &amp; drag Temperature</td></tr>
            <tr><td>47–50 min</td><td>Open Challenge</td><td>Students explore Worlds 1–6 or experiment in the NLP Lab</td></tr>
          </tbody>
        </table>
        <div class="doc-callout"><strong>GitHub Pages Deploy:</strong> Push this repo, open <strong>Settings → Pages</strong>, pick <code>main</code> and <code>/ (root)</code>, and hit Save!</div>
      `
    }
  ],

  glossary: [
    { term: 'Token', def: 'The smallest unit (word, subword, or punctuation) a language model reads.' },
    { term: 'Subword / BPE', def: 'Splitting rare words into reusable pieces so vocab stays compact and handles typos.' },
    { term: 'Stopword', def: 'Ultra-common glue words ("the", "is", "of") often stripped for search tasks.' },
    { term: 'Stemming', def: 'Fast, rule-based suffix chopping that can produce non-words ("studies → studi").' },
    { term: 'Lemmatization', def: 'Dictionary-aware reduction to true base word ("better → good").' },
    { term: 'POS Tagging', def: 'Labeling each token as NOUN, VERB, ADJ, ADV, etc. using sentence context.' },
    { term: 'Bag of Words', def: 'Representing text purely as word counts, ignoring word order.' },
    { term: 'N-gram', def: 'A sliding sequence of N consecutive tokens (e.g., bigram "not good").' },
    { term: 'TF-IDF', def: 'Weight boosting words that are frequent in one document but rare overall.' },
    { term: 'Embedding', def: 'A dense numeric vector encoding word meaning inside a geometric space.' },
    { term: 'Cosine Similarity', def: 'Angle-based similarity score between two vectors (-1 to +1).' },
    { term: 'NER', def: 'Named Entity Recognition: extracting PERSON, ORG, LOC, DATE, and PRODUCT spans.' },
    { term: 'Self-Attention', def: 'Mechanism letting each token dynamically weigh every other token for context.' },
    { term: 'Softmax', def: 'Math function turning raw scores (logits) into probabilities that sum to 100%.' },
    { term: 'Temperature', def: 'Decoding dial controlling deterministic (0.0) vs. creative/risky (1.5) sampling.' },
    { term: 'Hallucination', def: 'When an LLM outputs fluent, confident-sounding text that is factually wrong.' }
  ]
};
