import rawWords from 'an-array-of-english-words'

const TIER0 = new Set([
  'THE','BE','TO','OF','AND','A','IN','THAT','HAVE','IT','FOR','NOT','ON',
  'WITH','HE','AS','YOU','DO','AT','THIS','BUT','HIS','BY','FROM','THEY',
  'WE','SAY','HER','SHE','OR','AN','WILL','MY','ONE','ALL','WOULD','THERE',
  'THEIR','WHAT','SO','UP','OUT','IF','ABOUT','WHO','GET','WHICH','GO','ME',
  'WHEN','CAN','MAKE','LIKE','TIME','NO','JUST','HIM','KNOW','TAKE','PEOPLE',
  'INTO','YEAR','YOUR','GOOD','SOME','COULD','THEM','SEE','OTHER','THAN','THEN',
  'NOW','LOOK','ONLY','COME','ITS','OVER','THINK','ALSO','BACK','AFTER','USE',
  'TWO','HOW','OUR','WORK','FIRST','WELL','WAY','EVEN','NEW','WANT','BECAUSE',
  'ANY','THESE','GIVE','DAY','MOST','US','HELP','HELLO','HI','THANK','THANKS',
  'PLEASE','SORRY','GOODBYE','BYE','YES','OKAY','GREAT','LOVE','NEED','HAPPY',
  'SAD','EAT','DRINK','COME','STOP','LEARN','WATER','FOOD','FAMILY','FRIEND',
  'SCHOOL','HOME','NAME','FEEL','SHOW','UNDERSTAND','REPEAT','SIGN','LANGUAGE',
])

// Tier 1: common everyday words (~next 800)
const TIER1 = new Set([
  'ABOUT','ABOVE','ACROSS','AFTER','AGAIN','AGAINST','AGO','AGREE','AHEAD',
  'ALREADY','ALWAYS','AMAZING','ANSWER','APPLE','ARE','ARMY','AROUND','ARRIVE',
  'ASK','AUNT','AWESOME','BACK','BAD','BANANA','BATHROOM','BEAR','BEAUTIFUL',
  'BECAUSE','BED','BEDROOM','BIG','BIRD','BLACK','BLUE','BODY','BOOK','BORN',
  'BOY','BREAD','BREAK','BRING','BROTHER','BRUSH','BUY','CALL','CALM','CAR',
  'CARE','CAT','CHAIR','CHANGE','CHEAP','CHEESE','CHILD','CHILDREN','CHOCOLATE',
  'CITY','CLASS','CLEAN','CLOSE','COFFEE','COLD','COLOR','COOK','COOL','COST',
  'COUSIN','DANCE','DANGEROUS','DARK','DAUGHTER','DEAR','DEEP','DEER','DESK',
  'DIFFERENT','DINNER','DOG','DONE','DOOR','DOWN','DREAM','DRIVE','EARLY','EASY',
  'EGG','EIGHT','ELEPHANT','EMPTY','ENEMY','ENJOY','ENOUGH','EVENING','EVERY',
  'EXAM','EXCITED','EXCUSE','EXPENSIVE','EYE','FACE','FALL','FAR','FAST','FATHER',
  'FIND','FINE','FINGER','FINISH','FIRE','FISH','FIVE','FLY','FOLLOW','FORGET',
  'FOUR','FREE','FRUIT','FULL','FUNNY','GIRL','GIVE','GLAD','GLASS','GOD',
  'GRANDMA','GRANDPA','GRASS','GREEN','GROUND','GROW','HAIR','HAND','HAPPEN',
  'HARD','HEAD','HEAR','HEART','HEAVY','HERE','HIGH','HOSPITAL','HOT','HOUSE',
  'HUNDRED','HUNGRY','HURT','ICE','IDEA','IMPORTANT','INSIDE','INTERNET','JOB',
  'JOIN','JUMP','KEEP','KEY','KIND','KITCHEN','LARGE','LAST','LATER','LAUGH',
  'LEAD','LEAVE','LEFT','LEG','LETTER','LIGHT','LISTEN','LITTLE','LIVE','LONG',
  'LOUD','LOW','LUNCH','MAN','MANY','MARKET','MAY','MEAN','MEAT','MEET','MILK',
  'MIND','MINUTE','MISS','MONEY','MONTH','MOON','MORE','MORNING','MOTHER','MOVE',
  'MUCH','MUSIC','NEAR','NECK','NEVER','NEXT','NICE','NIGHT','NINE','NORTH',
  'NOSE','NUMBER','NURSE','OFTEN','OLD','OPEN','ORANGE','OUTSIDE','OWN','PAIN',
  'PARENT','PARK','PARTY','PERSON','PHONE','PICK','PICTURE','PINK','PIZZA',
  'PLACE','PLANT','PLAY','POLICE','POOR','PRACTICE','PRAY','PRETTY','PROBLEM',
  'PROUD','PUSH','QUICK','QUIET','RAIN','REACH','READ','RED','REMEMBER','RICE',
  'RIGHT','ROOM','RUN','SAFE','SAME','SAND','SCHOOL','SEAT','SECOND','SEND',
  'SEVEN','SHARP','SHORT','SHOWER','SING','SISTER','SIT','SIX','SKIN','SLEEP',
  'SLOW','SMALL','SMILE','SNOW','SOFT','SON','SOON','SORRY','SPEAK','STAND',
  'STAR','START','STAY','STORY','STREET','STRONG','STUDY','SUN','SWIM','TABLE',
  'TALK','TALL','TEACH','TEACHER','TEN','THINK','THREE','TIRED','TODAY','TOGETHER',
  'TOMORROW','TONIGHT','TOOTH','TRAIN','TREE','TRUE','TRY','UNCLE','VERY','WALK',
  'WATCH','WEEK','WEST','WHITE','WIDE','WIFE','WINDOW','WINTER','WISH','WOMAN',
  'WONDER','WORD','WORLD','WORRY','WRITE','WRONG','YELLOW','YESTERDAY','YOUNG',
])

// -- Build prefix index (runs once at module load) ---------------------------
// Map: "HEL" -> ["HELLO", "HELP", "HELD", ...], sorted by tier then length
const PREFIX_INDEX = new Map()

for (const raw of rawWords) {
  const w = raw.toUpperCase()
  if (w.length < 2) continue
  // Index under every prefix from length 2 up to min(8, word.length-1)
  const maxPrefix = Math.min(8, w.length - 1)
  for (let len = 2; len <= maxPrefix; len++) {
    const key = w.slice(0, len)
    if (!PREFIX_INDEX.has(key)) PREFIX_INDEX.set(key, [])
    PREFIX_INDEX.get(key).push(w)
  }
}

// Pre-sort each bucket so runtime lookups are O(slice) only
for (const [, arr] of PREFIX_INDEX) {
  arr.sort((a, b) => {
    const ta = TIER0.has(a) ? 0 : TIER1.has(a) ? 1 : 2
    const tb = TIER0.has(b) ? 0 : TIER1.has(b) ? 1 : 2
    if (ta !== tb) return ta - tb
    return a.length - b.length   // shorter words first within same tier
  })
}

// -- Public API ---------------------------------------------------------------

/**
 * Returns up to `limit` word completions for a given partial input.
 * Falls back to fuzzy (off-by-1) prefix matching when exact prefixes return < 3 results.
 */
export function getSuggestions(partial, limit = 6) {
  if (!partial || partial.length < 2) return []
  const up = partial.toUpperCase()

  // 1. Exact prefix matches from the indexed dictionary
  const exact = (PREFIX_INDEX.get(up) || []).filter(w => w !== up)

  if (exact.length >= limit) return exact.slice(0, limit)

  // 2. Fuzzy fallback -- off-by-1 on each character of the typed prefix
  //    Useful when the signer misidentifies one letter (e.g. types "HEK" but meant "HELP")
  const fuzzySet = new Set(exact)
  if (up.length >= 3) {
    for (let i = 0; i < up.length; i++) {
      // Try every lowercase a-z replacement at position i
      for (let c = 65; c <= 90; c++) {
        const candidate = up.slice(0, i) + String.fromCharCode(c) + up.slice(i + 1)
        if (candidate === up) continue
        const hits = PREFIX_INDEX.get(candidate) || []
        for (const w of hits) {
          if (!fuzzySet.has(w) && w !== up) {
            fuzzySet.add(w)
            if (fuzzySet.size - exact.length >= limit) break
          }
        }
        if (fuzzySet.size - exact.length >= limit) break
      }
      if (fuzzySet.size - exact.length >= limit) break
    }
  }

  // Merge: exact first, then fuzzy extras, re-sort by tier
  const merged = [...fuzzySet]
  merged.sort((a, b) => {
    const ta = TIER0.has(a) ? 0 : TIER1.has(a) ? 1 : 2
    const tb = TIER0.has(b) ? 0 : TIER1.has(b) ? 1 : 2
    if (ta !== tb) return ta - tb
    return a.length - b.length
  })
  return merged.slice(0, limit)
}

/**
 * Simple Levenshtein distance (kept for autocorrect in other parts of the app).
 */
export function levenshtein(a, b) {
  const m = a.length, n = b.length
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
  return dp[m][n]
}
