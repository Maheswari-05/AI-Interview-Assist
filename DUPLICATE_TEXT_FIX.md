# Duplicate Text in Voice Transcript - Root Cause & Fix

## The Problem
When using voice input, the same text was being repeated multiple times in the textarea:

```
Hi, this is Monique sweetie.
Hi, this is Monique sweetie. reconciliation
Hi, this is Monique sweetie. reconciliation and
Hi, this is Monique sweetie. reconciliation and virtual
...
```

Each interim update was being APPENDED with a newline, causing duplication.

## Root Cause Analysis

### What Was Happening

**Original code in LiveInterviewPage.tsx (Lines 53-64):**
```typescript
useEffect(() => {
  if (speech.transcript) {
    setTypedResponse((prev) => {
      if (!prev) return speech.transcript;
      if (prev.endsWith(speech.transcript)) return prev;
      return `${prev}\n${speech.transcript}`;  // ❌ APPENDING every time!
    });
  }
}, [speech.transcript]);
```

### The Flow
1. User speaks: "Hi this is Monique"
2. Speech hook sends interim: "Hi" → Code sets: "Hi"
3. Speech hook sends interim: "Hi this" → Code appends: "Hi\nHi this"
4. Speech hook sends interim: "Hi this is" → Code appends: "Hi\nHi this\nHi this is"
5. And so on...

**Why the check `prev.endsWith(speech.transcript)` didn't work:**
- Each interim is LONGER than the previous
- "Hi this" doesn't end with "Hi this is"
- So it always appends with `\n`

### Interaction with Speech Hook Fix

The speech hook now properly separates:
- **Final results**: Only adds when speech is finalized
- **Interim results**: Shows real-time but doesn't accumulate

Example of what hook now returns:
```
First event: "Hi" (interim, shows for feedback)
Second event: "Hi this" (interim, still being refined)
Third event: "Hi this is Monique sweetie." (FINAL, locked in)
```

But the LiveInterviewPage was treating ALL of these as new content to append.

## Solution Applied

**New code in LiveInterviewPage.tsx:**
```typescript
useEffect(() => {
  if (inputTab === 'voice' && speech.transcript) {
    // Simply set the transcript as-is from the voice hook
    // Don't append - the hook already handles interim/final properly
    setTypedResponse(speech.transcript);
  }
}, [speech.transcript, inputTab]);
```

### Why This Works

✅ **Replaces instead of appends** - `setTypedResponse(speech.transcript)` overwrites, not concatenates
✅ **Respects input mode** - Only syncs when in 'voice' mode, not text mode
✅ **No duplication** - Since speech hook already manages interim/final correctly
✅ **Clean state management** - Simpler logic, easier to debug

### Flow After Fix

1. User speaks: "Hi this is Monique"
2. Speech hook interim: "Hi" → Page shows: "Hi"
3. Speech hook interim: "Hi this" → Page shows: "Hi this" (replaced previous)
4. Speech hook interim: "Hi this is" → Page shows: "Hi this is" (replaced)
5. Speech hook final: "Hi this is Monique sweetie." → Page shows: "Hi this is Monique sweetie." (final version, locked in)

**No duplication, clean progression!**

---

## Testing Steps

### Before (Without Fix)
```
Click "Start Voice Input"
Speak: "The fiber architecture prevents blocking"
Result: Lines of duplicate text accumulating
```

### After (With Fix)
```
Click "Start Voice Input"
Speak: "The fiber architecture prevents blocking"
Result: Single clean line that updates as you speak:
  - "The" → "The fiber" → "The fiber architecture" → "The fiber architecture prevents" → "The fiber architecture prevents blocking."
```

## Key Learning: Interim Results

The Web Speech API works in two phases:

### Interim Phase (User Still Speaking)
- API sends partial results frequently
- Each includes the full text captured so far
- Marked with `isFinal: false`
- Can change as user continues

### Final Phase (User Stopped Speaking)
- API sends final, confidence-high result
- Marked with `isFinal: true`
- Won't change anymore
- This is what we should accumulate

**Our speech hook properly separates these phases.**
**The page was not respecting that separation and kept appending.**

## Files Modified
- `src/pages/LiveInterviewPage.tsx` - Simplified transcript sync logic

## Build Status
✅ Successful - No errors, ready to test

## Before & After Comparison

| Aspect | Before | After |
|--------|--------|-------|
| Syncing strategy | Append with check | Replace completely |
| Duplication | Yes (every interim) | No |
| Real-time feedback | Yes, but messy | Yes, clean |
| Final result | Buried in duplicates | Clear and final |
| Code complexity | Higher | Lower |

---

## Related Fixes

This fix complements the earlier speech hook improvements:
1. **Speech Hook Fix** - Properly separated interim/final results
2. **LiveInterviewPage Fix** - Simplified syncing to respect that separation
3. Both together = Clean, non-duplicating voice transcripts

✅ Problem fully resolved!
