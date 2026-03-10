"""
Grammar-correction pipeline for ASL-to-English text.

Works standalone with rule-based fixes; optionally enhanced
by LanguageTool when Java is available on the host.

Pipeline:
  1. Normalise whitespace
  2. Fix contractions   ("dont" → "don't", "im" → "I'm")
  3. Spell correction   (conservative, short-word safe)
  4. Pronoun "I"        ("i" → "I")
  5. Subject–verb agree ("love are" → "love is", "I is" → "I am")
  6. Article a / an     ("a apple" → "an apple")
  7. LanguageTool pass   (optional, if Java/server available)
  8. Capitalise & punctuate
"""

import re

# ─────────────────────────────────────────────────────────────────────────────
# Lazy singletons
# ─────────────────────────────────────────────────────────────────────────────
_spell = None
_lang_tool = None
_lt_tried = False


def _get_spell():
    global _spell
    if _spell is None:
        try:
            from spellchecker import SpellChecker
            _spell = SpellChecker()
        except ImportError:
            _spell = False
    return _spell if _spell is not False else None


def _get_lang_tool():
    global _lang_tool, _lt_tried
    if not _lt_tried:
        _lt_tried = True
        try:
            import language_tool_python
            _lang_tool = language_tool_python.LanguageTool('en-US')
            print('[grammar] LanguageTool ready')
        except Exception as e:
            print(f'[grammar] LanguageTool unavailable ({e}); rule-based mode')
            _lang_tool = None
    return _lang_tool


# ─────────────────────────────────────────────────────────────────────────────
# Constants
# ─────────────────────────────────────────────────────────────────────────────

# Short / domain words the spell-checker must never touch
_SKIP_SPELL = frozenset({
    'a', 'i', 'o', 'ok', 'hi', 'hey', 'am', 'is', 'are', 'an', 'as', 'at',
    'be', 'by', 'do', 'go', 'he', 'if', 'in', 'it', 'me', 'my', 'no',
    'of', 'oh', 'on', 'or', 'so', 'to', 'up', 'us', 'we', 'ye', 'yo',
    'asl', 'has', 'had', 'was', 'the', 'can', 'did', 'get', 'got', 'has',
    'her', 'him', 'his', 'how', 'its', 'let', 'may', 'new', 'not', 'now',
    'old', 'our', 'out', 'own', 'run', 'say', 'she', 'too', 'use', 'way',
    'who', 'why', 'yes', 'yet', 'you',
})

# Unambiguous contractions (the key is NOT a common standalone word)
_CONTRACTION_MAP = {
    'dont':     "don't",
    'doesnt':   "doesn't",
    'didnt':    "didn't",
    'cant':     "can't",
    'couldnt':  "couldn't",
    'wouldnt':  "wouldn't",
    'shouldnt': "shouldn't",
    'wont':     "won't",
    'isnt':     "isn't",
    'arent':    "aren't",
    'wasnt':    "wasn't",
    'werent':   "weren't",
    'hasnt':    "hasn't",
    'havent':   "haven't",
    'hadnt':    "hadn't",
    'im':       "I'm",
    'ive':      "I've",
    'youre':    "you're",
    'youve':    "you've",
    'youd':     "you'd",
    'youll':    "you'll",
    'theyre':   "they're",
    'theyve':   "they've",
    'theyd':    "they'd",
    'theyll':   "they'll",
    'weve':     "we've",
    'hes':      "he's",
    'shes':     "she's",
    'thats':    "that's",
    'whats':    "what's",
    'whos':     "who's",
    'lets':     "let's",
}

# Subjects that are always grammatically plural
_ALWAYS_PLURAL = frozenset({
    'they', 'we', 'these', 'those', 'you',
    'people', 'children', 'men', 'women', 'teeth', 'feet',
    'mice', 'geese', 'oxen', 'sheep', 'deer', 'cattle', 'fish',
    'both', 'few', 'many', 'several', 'all', 'some',
})

# Words ending in -s that are actually singular
_SINGULAR_S = frozenset({
    'news', 'mathematics', 'physics', 'economics', 'ethics', 'politics',
    'statistics', 'linguistics', 'athletics', 'series', 'species',
    'this', 'class', 'glass', 'grass', 'mass', 'pass', 'stress',
    'success', 'illness', 'fitness', 'business', 'happiness', 'sadness',
    'goodness', 'darkness', 'kindness', 'weakness', 'progress',
    'bus', 'plus', 'thus', 'campus', 'focus', 'bonus', 'status',
    'virus', 'circus', 'genius', 'census',
})

_PLURAL_ENDINGS = re.compile(
    r'(?:'
    r'[^aeiou]ies'     # puppies, families
    r'|[sxz]es'        # boxes, buses
    r'|[ch]es'         # watches, dishes
    r'|(?<!s)s'        # cats, dogs (but not "class")
    r')$', re.I,
)

_AN_VOWEL_SOUND = re.compile(r'^[aeiou]|^hour|^honest|^honor|^heir', re.I)
_AN_EXCEPTIONS = frozenset({
    'union', 'united', 'unique', 'uniform', 'unit',
    'universe', 'university', 'unicorn', 'usual',
    'use', 'user', 'useful', 'useless', 'used',
    'one', 'once', 'european',
})


# ─────────────────────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────────────────────

def _is_plural(word):
    w = word.lower().rstrip('.,!?:;')
    if w in _ALWAYS_PLURAL:
        return True
    if w in _SINGULAR_S:
        return False
    if w.endswith(('ss', 'ness', 'less', 'ment', 'tion', 'sion',
                   'ism', 'ous', 'ious', 'ance', 'ence', 'ure', 'ity')):
        return False
    return bool(_PLURAL_ENDINGS.search(w)) and len(w) > 3


def _needs_an(next_word):
    """Should the article be 'an' rather than 'a' before *next_word*?"""
    w = next_word.lower()
    if w in _AN_EXCEPTIONS:
        return False
    return bool(_AN_VOWEL_SOUND.match(w))


# ─────────────────────────────────────────────────────────────────────────────
# Pipeline stages
# ─────────────────────────────────────────────────────────────────────────────

def _normalise_whitespace(text):
    return ' '.join(text.split())


def _fix_contractions(text):
    """Insert apostrophes into common contractions typed without them."""
    words = text.split()
    out = []
    changes = 0
    for w in words:
        key = w.lower().rstrip('.,!?:;')
        if key in _CONTRACTION_MAP:
            trailing = w[len(key):]          # preserve trailing punctuation
            out.append(_CONTRACTION_MAP[key] + trailing)
            changes += 1
        else:
            out.append(w)
    return ' '.join(out), changes


def _spell_correct(text):
    """Conservative spell correction — skips short / safe words."""
    spell = _get_spell()
    if spell is None:
        return text, 0

    words = text.split()
    out = []
    changes = 0
    for w in words:
        stripped = w.lower().rstrip('.,!?:;')
        # Skip: safe words, non-alpha, single char, already known
        if (stripped in _SKIP_SPELL
                or not stripped.isalpha()
                or len(stripped) <= 1
                or stripped in spell):
            out.append(w)
            continue

        correction = spell.correction(stripped)
        if correction and correction != stripped:
            trailing = w[len(stripped):] if len(w) > len(stripped) else ''
            out.append(correction + trailing)
            changes += 1
        else:
            out.append(w)
    return ' '.join(out), changes


def _fix_pronoun_i(text):
    """Capitalise standalone 'i' → 'I' and contractions like 'i'm' → 'I'm'."""
    text = re.sub(r"\bi\b", "I", text)
    text = re.sub(r"\bi'", "I'", text)
    return text


def _fix_sv_agreement(text):
    """Fix subject–verb agreement for common patterns."""
    words = text.split()
    out = list(words)
    changes = 0

    for i, raw in enumerate(words):
        verb = raw.lower().rstrip('.,!?:;')
        if i == 0 or verb not in ('are', 'is', 'was', 'were', 'have', 'has', 'am'):
            continue

        subj = words[i - 1].lower().rstrip('.,!?:;')

        # Skip "there is/are" — determined by the noun *after* the verb
        if subj == 'there':
            continue

        # Skip question words / adverbs that aren't real subjects
        if subj in ('how', 'what', 'where', 'when', 'why', 'who', 'which',
                     'that', 'just', 'also', 'still', 'never', 'always',
                     'really', 'very', 'even', 'often', 'already', 'then',
                     'here', 'not', 'so', 'now', 'only', 'ever'):
            continue

        plural = subj in _ALWAYS_PLURAL or _is_plural(subj)
        first_person = (subj == 'i')

        replacement = None

        # ── be (present) ──
        if verb == 'is':
            if first_person:
                replacement = _replace_verb(raw, 'is', 'am')
            elif plural:
                replacement = _replace_verb(raw, 'is', 'are')
        elif verb == 'am' and not first_person:
            replacement = _replace_verb(raw, 'am', 'are' if plural else 'is')
        elif verb == 'are' and not plural and not first_person and subj != 'you':
            replacement = _replace_verb(raw, 'are', 'is')

        # ── be (past) ──
        elif verb == 'were' and not plural and not first_person and subj != 'you':
            replacement = _replace_verb(raw, 'were', 'was')
        elif verb == 'was' and (plural or subj in ('you', 'we', 'they')):
            replacement = _replace_verb(raw, 'was', 'were')

        # ── have ──
        elif verb == 'have' and not plural and not first_person and subj not in ('you', 'we', 'they'):
            replacement = _replace_verb(raw, 'have', 'has')
        elif verb == 'has' and (plural or subj in ('i', 'you', 'we', 'they')):
            replacement = _replace_verb(raw, 'has', 'have')

        if replacement and replacement != raw:
            out[i] = replacement
            changes += 1

    return ' '.join(out), changes


def _replace_verb(raw, old, new):
    """Case-aware single verb replacement."""
    if raw[:len(old)].isupper():
        return raw.replace(old.upper(), new.upper(), 1)
    if raw[0].isupper():
        return raw.replace(old.capitalize(), new.capitalize(), 1)
    return raw.replace(old, new, 1)


def _fix_article_an(text):
    """Fix 'a' ↔ 'an' before vowel / consonant sounds."""
    words = text.split()
    out = list(words)
    changes = 0

    for i, w in enumerate(words):
        lo = w.lower().rstrip('.,!?:;')
        if lo not in ('a', 'an') or i + 1 >= len(words):
            continue

        next_w = words[i + 1].lower().rstrip('.,!?:;')
        should_an = _needs_an(next_w)

        if lo == 'a' and should_an:
            out[i] = ('An' if w[0].isupper() else 'an') + w[1:]
            changes += 1
        elif lo == 'an' and not should_an:
            out[i] = ('A' if w[0].isupper() else 'a') + w[2:]
            changes += 1

    return ' '.join(out), changes


def _apply_lang_tool(text):
    """LanguageTool pass — local server first, then public API fallback."""
    tool = _get_lang_tool()

    if tool is not None:
        try:
            import language_tool_python
            matches = tool.check(text)
            corrected = language_tool_python.utils.correct(text, matches)
            return corrected, len(matches)
        except Exception as e:
            print(f'[grammar] LanguageTool error: {e}')

    # Fallback: public LanguageTool API (rate-limited, best-effort)
    try:
        import requests as http
        resp = http.post(
            'https://api.languagetool.org/v2/check',
            data={'text': text, 'language': 'en-US'},
            timeout=8,
        )
        resp.raise_for_status()
        matches = resp.json().get('matches', [])
        result = text
        for m in sorted(matches, key=lambda m: m['offset'], reverse=True):
            reps = m.get('replacements', [])
            if reps:
                o, l = m['offset'], m['length']
                result = result[:o] + reps[0]['value'] + result[o + l:]
        return result, len(matches)
    except Exception as e:
        print(f'[grammar] API fallback error: {e}')
        return text, 0


def _capitalise_sentences(text):
    """Capitalise the first letter of each sentence."""
    if not text:
        return text
    result = text[0].upper() + text[1:]
    result = re.sub(
        r'([.!?]\s+)([a-z])',
        lambda m: m.group(1) + m.group(2).upper(),
        result,
    )
    return result


def _ensure_end_punctuation(text):
    """Add a full stop if the text doesn't already end with punctuation."""
    text = text.rstrip()
    if text and text[-1] not in '.!?':
        text += '.'
    return text


# ─────────────────────────────────────────────────────────────────────────────
# Public API
# ─────────────────────────────────────────────────────────────────────────────

def correct(text):
    """
    Run the full correction pipeline.
    Returns (corrected_text, total_change_count).
    """
    if not text or not text.strip():
        return text, 0

    total = 0

    # 1. Whitespace
    text = _normalise_whitespace(text)
    if not text:
        return '', 0

    # 2. Contractions (before spell-check so "dont" isn't mangled to "font")
    text, n = _fix_contractions(text)
    total += n

    # 3. Spell correction (conservative)
    text, n = _spell_correct(text)
    total += n

    # 4. Pronoun "I"
    before = text
    text = _fix_pronoun_i(text)
    total += sum(1 for a, b in zip(before.split(), text.split()) if a != b)

    # 5. Subject–verb agreement
    text, n = _fix_sv_agreement(text)
    total += n

    # 6. Article a / an
    text, n = _fix_article_an(text)
    total += n

    # 7. LanguageTool (optional — enhances quality when Java is present)
    text, n = _apply_lang_tool(text)
    total += n

    # 8. Capitalisation & punctuation
    text = _capitalise_sentences(text)
    text = _ensure_end_punctuation(text)

    return text, total
