/**
 * Living Legacies — Default Story Prompt Library Snapshot
 *
 * Extracted from the current app (mock-data.ts + starter-ideas.ts) so the
 * editorial team can review, vote on, and refine prompts independently before
 * updating the live app.
 *
 * To replace or update the default list later, edit DEFAULT_PROMPTS below.
 */

window.PROMPT_REVIEW_CATEGORIES = [
  { id: "childhood", label: "Childhood" },
  { id: "love", label: "Love & family" },
  { id: "work", label: "Work & purpose" },
  { id: "values", label: "Values" },
  { id: "advice", label: "Advice" },
  { id: "custom", label: "Book-specific" },
];

window.PROMPT_REVIEW_BOOK_TYPES = [
  { id: "core", label: "Core Library (All Books)" },
  { id: "parent-story", label: "Parent's story" },
  { id: "grandparent-story", label: "Grandparent's story" },
  { id: "baby-book", label: "Baby book" },
  { id: "graduation-book", label: "Graduation book" },
  { id: "family-recipes", label: "Family recipes" },
  { id: "my-own-story", label: "My own story" },
  { id: "memorial-book", label: "Memorial book" },
  { id: "birthday-book", label: "Birthday book" },
  { id: "milestone-book", label: "Milestone book" },
];

window.PROMPT_REVIEW_REASON_TAGS = {
  up: [
    { id: "great_memory_spark", label: "Sparks vivid memories" },
    { id: "loved_specificity", label: "Great specificity" },
    { id: "warm_accessible", label: "Warm & easy to answer" },
    { id: "must_keep", label: "Must-keep staple" },
  ],
  down: [
    { id: "too_generic", label: "Too generic" },
    { id: "too_personal", label: "Too heavy / personal" },
    { id: "already_covered", label: "Overlaps another prompt" },
    { id: "wrong_perspective", label: "Awkward phrasing" },
    { id: "not_relevant", label: "Not relevant" },
  ],
};

window.DEFAULT_PROMPTS = [
  // =========================================================================
  // CORE PROMPT LIBRARY (22 prompts from src/lib/mock-data.ts)
  // =========================================================================
  {
    id: "p-child-1",
    source: "core",
    bookType: "core",
    category: "childhood",
    question: "What’s the first house or neighborhood you remember living in?",
    hint: "Even one room or street name is plenty.",
  },
  {
    id: "p-child-2",
    source: "core",
    bookType: "core",
    category: "childhood",
    question: "Who did you love hanging out with back then?",
    hint: "A friend, sibling, cousin, or neighbor all count.",
  },
  {
    id: "p-child-3",
    source: "core",
    bookType: "core",
    category: "childhood",
    question: "What’s a childhood family trip or outing you still remember?",
    hint: "Even a simple day trip counts.",
  },
  {
    id: "p-child-4",
    source: "core",
    bookType: "core",
    category: "childhood",
    question: "Think of an old school photo. What’s the first thing you remember about it?",
    hint: "You can add a photo too if you have one handy.",
  },
  {
    id: "p-child-5",
    source: "core",
    bookType: "core",
    category: "childhood",
    question: "Was there a teacher or coach who made a big impression on you?",
    hint: "One short memory of them is plenty.",
  },
  {
    id: "p-child-6",
    source: "core",
    bookType: "core",
    category: "childhood",
    question: "What funny story from school do you still tell people?",
    hint: "Big or small, pick the first one that comes to mind.",
  },
  {
    id: "p-child-7",
    source: "core",
    bookType: "core",
    category: "childhood",
    question: "Where did you love going after a game or to celebrate good news?",
    hint: "Any favorite hangout spot or small tradition counts.",
  },
  {
    id: "p-child-8",
    source: "core",
    bookType: "core",
    category: "childhood",
    question: "What do you remember most about finishing school?",
    hint: "It can be an ordinary day, graduation, or what came next.",
  },
  {
    id: "p-love-1",
    source: "core",
    bookType: "core",
    category: "love",
    question: "Who is someone you’ve shared a big part of your life with?",
    hint: "Start with one favorite memory together.",
  },
  {
    id: "p-love-2",
    source: "core",
    bookType: "core",
    category: "love",
    question: "What’s something your family did that you thought everyone did?",
    hint: "A funny habit, rule, or weekend routine.",
  },
  {
    id: "p-love-3",
    source: "core",
    bookType: "core",
    category: "love",
    question: "What’s a favorite everyday memory with the person we’re celebrating?",
    hint: "A simple, ordinary day is often the best one.",
  },
  {
    id: "p-love-4",
    source: "core",
    bookType: "core",
    category: "love",
    question: "What dish or recipe always reminds you of someone special?",
    hint: "Tell us who made it and what made it so good.",
  },
  {
    id: "p-love-5",
    source: "core",
    bookType: "core",
    category: "love",
    question: "What’s a favorite memory with the kids or younger people in your family?",
    hint: "Pick one person and one quick moment.",
  },
  {
    id: "p-work-1",
    source: "core",
    bookType: "core",
    category: "work",
    question: "What was your very first job?",
    hint: "Tell us how you got it and what it was like.",
  },
  {
    id: "p-work-2",
    source: "core",
    bookType: "core",
    category: "work",
    question: "What’s a job or project you’re still really proud of?",
    hint: "It can be from work, at home, or in your community.",
  },
  {
    id: "p-work-3",
    source: "core",
    bookType: "core",
    category: "work",
    question: "What did you do right after leaving school?",
    hint: "Work, college, travel, or whatever came first.",
  },
  {
    id: "p-values-1",
    source: "core",
    bookType: "core",
    category: "values",
    question: "When things got tough, what helped you get through it?",
    hint: "It could be a person, a habit, or a rule you lived by.",
  },
  {
    id: "p-values-2",
    source: "core",
    bookType: "core",
    category: "values",
    question: "What’s something you used to worry about that doesn’t seem like a big deal now?",
    hint: "Just share the first thing that comes to mind.",
  },
  {
    id: "p-values-3",
    source: "core",
    bookType: "core",
    category: "values",
    question: "What do you love doing when you have free time to yourself?",
    hint: "A hobby, a daily routine, or a favorite spot.",
  },
  {
    id: "p-values-4",
    source: "core",
    bookType: "core",
    category: "values",
    question: "What’s a trip you still think about?",
    hint: "Start with what you remember seeing first.",
  },
  {
    id: "p-advice-1",
    source: "core",
    bookType: "core",
    category: "advice",
    question: "What’s a piece of advice that really stuck with you?",
    hint: "Tell us who said it or how you learned it.",
  },
  {
    id: "p-advice-2",
    source: "core",
    bookType: "core",
    category: "advice",
    question: "What’s one thing you hope the next generation always remembers?",
    hint: "Say it just like you’d tell them over dinner.",
  },

  // =========================================================================
  // BOOK-TYPE STARTER PROMPTS (28 prompts from src/lib/starter-ideas.ts)
  // =========================================================================

  // Parent's story
  {
    id: "arch-parent-1",
    source: "archetype",
    bookType: "parent-story",
    category: "childhood",
    question: "What was the house or neighborhood you grew up in like, and what do you miss most about it?",
    hint: "Think of a favorite room, backyard, or summer evening from childhood.",
  },
  {
    id: "arch-parent-2",
    source: "archetype",
    bookType: "parent-story",
    category: "values",
    question: "What is one turning point in your life that quietly changed everything afterward?",
    hint: "It could be a move, a job, a conversation, or a leap of faith.",
  },
  {
    id: "arch-parent-3",
    source: "archetype",
    bookType: "parent-story",
    category: "advice",
    question: "What lesson or family saying do you most hope our family remembers?",
    hint: "Share a moment that taught you why it matters.",
  },

  // Grandparent's story
  {
    id: "arch-grandparent-1",
    source: "archetype",
    bookType: "grandparent-story",
    category: "childhood",
    question: "What is your earliest clear memory of growing up, and who was there with you?",
    hint: "A kitchen smell, a favorite relative, or a small moment you still picture vividly.",
  },
  {
    id: "arch-grandparent-2",
    source: "archetype",
    bookType: "grandparent-story",
    category: "love",
    question: "What family story from before our time should never be forgotten?",
    hint: "Think of your own parents, grandparents, or how the family built its roots.",
  },
  {
    id: "arch-grandparent-3",
    source: "archetype",
    bookType: "grandparent-story",
    category: "advice",
    question: "Looking back across the decades, what has brought you the deepest joy?",
    hint: "Share a chapter, habit, or person that made life feel richest.",
  },

  // Baby book
  {
    id: "arch-baby-1",
    source: "archetype",
    bookType: "baby-book",
    category: "custom",
    question: "What do you remember most vividly about the day we met you and brought you home?",
    hint: "Include a tiny detail—the weather, a song playing, or how they looked.",
  },
  {
    id: "arch-baby-2",
    source: "archetype",
    bookType: "baby-book",
    category: "custom",
    question: "What funny little face, sound, or habit has been making everyone smile lately?",
    hint: "Attach a favorite photo or short voice note if you have one.",
  },
  {
    id: "arch-baby-3",
    source: "archetype",
    bookType: "baby-book",
    category: "custom",
    question: "What new milestone or favorite thing happened this month that you never want to forget?",
    hint: "A first laugh, favorite toy, new word, or bedtime routine.",
  },
  {
    id: "arch-baby-4",
    source: "archetype",
    bookType: "baby-book",
    category: "advice",
    question: "What is one wish or note you want them to read when they're older?",
    hint: "Write directly to them as if they're opening this book years from now.",
  },

  // Graduation book
  {
    id: "arch-grad-1",
    source: "archetype",
    bookType: "graduation-book",
    category: "custom",
    question: "What moment from their school years made you smile or feel especially proud?",
    hint: "Could be a big achievement, a game or performance, or a quiet moment of growth.",
  },
  {
    id: "arch-grad-2",
    source: "archetype",
    bookType: "graduation-book",
    category: "childhood",
    question: "What funny or unforgettable memory from growing up or school still comes up every time?",
    hint: "Think of a class story, late-night project, or favorite tradition.",
  },
  {
    id: "arch-grad-3",
    source: "archetype",
    bookType: "graduation-book",
    category: "advice",
    question: "What piece of advice or wish do you want them to carry into their next chapter?",
    hint: "Share something practical, encouraging, or heartfelt in your own voice.",
  },

  // Family recipes
  {
    id: "arch-recipe-1",
    source: "archetype",
    bookType: "family-recipes",
    category: "custom",
    question: "Which family dish feels most like home, and who taught you how to make it?",
    hint: "Include the recipe, a photo of a handwritten card, or the little trick that makes it work.",
  },
  {
    id: "arch-recipe-2",
    source: "archetype",
    bookType: "family-recipes",
    category: "childhood",
    question: "What holiday meal or Sunday table tradition do you still remember vividly?",
    hint: "Who sat where, what smelled amazing, and who always snuck the first bite?",
  },
  {
    id: "arch-recipe-3",
    source: "archetype",
    bookType: "family-recipes",
    category: "custom",
    question: "What kitchen mishap or cooking story still makes everyone laugh when it comes up?",
    hint: "Burnt pies, swapped ingredients, or crowded kitchens make the best memories.",
  },

  // My own story
  {
    id: "arch-self-1",
    source: "archetype",
    bookType: "my-own-story",
    category: "childhood",
    question: "What place from your childhood still feels vivid whenever you close your eyes?",
    hint: "Describe who was there, what you loved doing, and how it shaped you.",
  },
  {
    id: "arch-self-2",
    source: "archetype",
    bookType: "my-own-story",
    category: "values",
    question: "What chapter or decision made you the person you are today?",
    hint: "It might be a risk you took, someone who believed in you, or an unexpected turn.",
  },
  {
    id: "arch-self-3",
    source: "archetype",
    bookType: "my-own-story",
    category: "advice",
    question: "What do you most want the people you love to know about your life and what mattered most?",
    hint: "Speak plainly—like a letter to future generations.",
  },

  // Memorial book
  {
    id: "arch-memorial-1",
    source: "archetype",
    bookType: "memorial-book",
    category: "custom",
    question: "What everyday memory with them still brings warmth or a smile when you think of it?",
    hint: "A quiet afternoon, a shared meal, a road trip, or a small ritual you loved.",
  },
  {
    id: "arch-memorial-2",
    source: "archetype",
    bookType: "memorial-book",
    category: "values",
    question: "What saying, laugh, or little habit instantly reminds you of them?",
    hint: "Small details help keep someone's presence vivid on the page.",
  },
  {
    id: "arch-memorial-3",
    source: "archetype",
    bookType: "memorial-book",
    category: "love",
    question: "What moment showed their kindness, humor, or heart best—and what do you hope future generations know about them?",
    hint: "Share one story that captures who they truly were.",
  },

  // Birthday book
  {
    id: "arch-birthday-1",
    source: "archetype",
    bookType: "birthday-book",
    category: "custom",
    question: "What is one of your all-time favorite memories or laughs you've shared together?",
    hint: "Pick a trip, celebration, or ordinary day that still makes you grin.",
  },
  {
    id: "arch-birthday-2",
    source: "archetype",
    bookType: "birthday-book",
    category: "love",
    question: "What do you admire or appreciate most about them, and what moment proves it?",
    hint: "A specific story always lands warmer than a general compliment.",
  },
  {
    id: "arch-birthday-3",
    source: "archetype",
    bookType: "birthday-book",
    category: "advice",
    question: "What is your birthday toast or wish for them in the year ahead?",
    hint: "Write it the way you'd say it raising a glass across the table.",
  },

  // Milestone book
  {
    id: "arch-milestone-1",
    source: "archetype",
    bookType: "milestone-book",
    category: "custom",
    question: "What defining moment from this chapter stands out most when you look back?",
    hint: "Share where you were and why that memory stayed with you.",
  },
  {
    id: "arch-milestone-2",
    source: "archetype",
    bookType: "milestone-book",
    category: "values",
    question: "What behind-the-scenes story or small moment deserves to be remembered in this book?",
    hint: "Often the unplanned moments become everyone's favorite pages.",
  },
  {
    id: "arch-milestone-3",
    source: "archetype",
    bookType: "milestone-book",
    category: "advice",
    question: "What warm wish or reflection would you love to leave for what comes next?",
    hint: "Share a note they can revisit years down the road.",
  },
];
