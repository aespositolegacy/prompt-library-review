/**
 * Living Legacies — Story Prompt Library & Editorial Review Data
 *
 * Includes:
 * - 22 Core Library prompts (existing app) + Personal Memoir rewrite variants
 * - 36 Book-Type Starter & Baby Book library prompts (28 archetypes + 8 p-baby-* additions)
 * - 109 Curated Journey Draft & Candidate prompts
 * - Proposed alternate wording variants, LivingLegacies app rewrites & adaptive follow-up examples across all 167 prompts
 *
 * All existing prompt IDs and original wording are preserved so live votes and notes stay intact.
 */

window.PROMPT_REVIEW_CATEGORIES = [
  {
    "id": "childhood",
    "label": "Early childhood"
  },
  {
    "id": "school",
    "label": "School years"
  },
  {
    "id": "love",
    "label": "Love & family"
  },
  {
    "id": "work",
    "label": "Work & purpose"
  },
  {
    "id": "values",
    "label": "Values"
  },
  {
    "id": "advice",
    "label": "Advice"
  },
  {
    "id": "photos",
    "label": "Photo stories"
  }
];

window.PROMPT_REVIEW_BOOK_TYPES = [
  {
    "id": "core",
    "label": "Core Library (All Books)"
  },
  {
    "id": "parent-story",
    "label": "Parent's story"
  },
  {
    "id": "grandparent-story",
    "label": "Grandparent's story"
  },
  {
    "id": "baby-book",
    "label": "Baby book"
  },
  {
    "id": "school-year",
    "label": "School year"
  },
  {
    "id": "graduation-book",
    "label": "Graduation book"
  },
  {
    "id": "anniversary",
    "label": "Anniversary"
  },
  {
    "id": "family-recipes",
    "label": "Family recipes"
  },
  {
    "id": "my-own-story",
    "label": "My own story"
  },
  {
    "id": "memorial-book",
    "label": "Memorial book"
  },
  {
    "id": "birthday-book",
    "label": "Birthday book"
  },
  {
    "id": "milestone-book",
    "label": "Milestone book"
  },
  {
    "id": "photo-stories",
    "label": "Photo stories"
  }
];

window.PROMPT_REVIEW_REASON_TAGS = {
  "up": [
    {
      "id": "great_memory_spark",
      "label": "Sparks vivid memories"
    },
    {
      "id": "loved_specificity",
      "label": "Great specificity"
    },
    {
      "id": "warm_accessible",
      "label": "Warm & easy to answer"
    },
    {
      "id": "must_keep",
      "label": "Must-keep staple"
    }
  ],
  "down": [
    {
      "id": "too_generic",
      "label": "Too generic"
    },
    {
      "id": "too_personal",
      "label": "Too heavy / personal"
    },
    {
      "id": "already_covered",
      "label": "Overlaps another prompt"
    },
    {
      "id": "wrong_perspective",
      "label": "Awkward phrasing"
    },
    {
      "id": "not_relevant",
      "label": "Not relevant"
    }
  ]
};

window.DEFAULT_PROMPTS = [
  {
    "id": "p-child-1",
    "source": "core",
    "bookType": "core",
    "category": "childhood",
    "question": "What’s the first house or neighborhood you remember living in?",
    "hint": "Even one room or street name is plenty.",
    "followUps": [
      {
        "condition": "If the response mentions house or street",
        "question": "What room or spot can you still picture?"
      },
      {
        "condition": "If the response mentions person at home",
        "question": "What would you usually find them doing?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What’s the first house or neighborhood you remember living in?",
        "hint": "Start with the first room or street that comes to mind.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-child-2",
    "source": "core",
    "bookType": "core",
    "category": "childhood",
    "question": "Who did you love hanging out with back then?",
    "hint": "A friend, sibling, cousin, or neighbor all count.",
    "proposedVariant": "Where did you and your friends usually hang out when you were growing up?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions friend",
        "question": "Where did you usually meet up?"
      },
      {
        "condition": "If the response mentions shared activity",
        "question": "What happened on a day you still remember?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "Who did you love hanging out with as a kid?",
        "hint": "A friend, sibling, cousin, or neighbor all count.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-child-3",
    "source": "core",
    "bookType": "core",
    "category": "childhood",
    "question": "What’s a childhood family trip or outing you still remember?",
    "hint": "Even a simple day trip counts.",
    "followUps": [
      {
        "condition": "If the response mentions outing",
        "question": "What do you remember doing when you arrived?"
      },
      {
        "condition": "If the response mentions unexpected event",
        "question": "How did everyone react?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What’s a childhood trip or summer outing you still remember well?",
        "hint": "Even a simple day trip counts.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-child-4",
    "source": "core",
    "bookType": "core",
    "category": "school",
    "question": "Think of an old school photo. What’s the first thing you remember about it?",
    "hint": "You can add a photo too if you have one handy.",
    "followUps": [
      {
        "condition": "If the response mentions photo detail",
        "question": "What was happening just outside the frame?"
      },
      {
        "condition": "If the response mentions person pictured",
        "question": "What do you remember about them then?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What did a normal Saturday look like when you were a kid?",
        "hint": "Think about what you did first thing in the morning.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-child-5",
    "source": "core",
    "bookType": "core",
    "category": "school",
    "question": "Was there a teacher or coach who made a big impression on you?",
    "hint": "One short memory of them is plenty.",
    "followUps": [
      {
        "condition": "If the response mentions teacher or coach",
        "question": "What did they do that stayed with you?"
      },
      {
        "condition": "If the response mentions lesson",
        "question": "When did you put it into practice?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "Who was an adult you really looked up to as a kid?",
        "hint": "It could be a teacher, a coach, a neighbor, or someone in your family.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-child-6",
    "source": "core",
    "bookType": "core",
    "category": "school",
    "question": "What funny story from school do you still tell people?",
    "hint": "Big or small, pick the first one that comes to mind.",
    "followUps": [
      {
        "condition": "If the response mentions funny incident",
        "question": "What happened just before everyone started laughing?"
      },
      {
        "condition": "If the response mentions classmate",
        "question": "Who still remembers it?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What funny story from school or childhood still makes you laugh?",
        "hint": "Big or small, pick the first one that comes to mind.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-child-7",
    "source": "core",
    "bookType": "core",
    "category": "school",
    "question": "Where did you love going after a game or to celebrate good news?",
    "hint": "Any favorite hangout spot or small tradition counts.",
    "followUps": [
      {
        "condition": "If the response mentions celebration spot",
        "question": "What did you usually order or do there?"
      },
      {
        "condition": "If the response mentions tradition",
        "question": "Who started going there?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What was your favorite hangout spot or treat when you were growing up?",
        "hint": "Anywhere you loved going as a kid.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-child-8",
    "source": "core",
    "bookType": "core",
    "category": "school",
    "question": "What do you remember most about finishing school?",
    "hint": "It can be an ordinary day, graduation, or what came next.",
    "proposedVariant": "What do you remember doing on your last ordinary day at school?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions last school day",
        "question": "What did you do when you left?"
      },
      {
        "condition": "If the response mentions next step",
        "question": "What were you expecting would happen next?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What was life like when you first moved out or started on your own?",
        "hint": "Think about your first place, your first job, or how it felt.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-love-1",
    "source": "core",
    "bookType": "core",
    "category": "love",
    "question": "Who is someone you’ve shared a big part of your life with?",
    "hint": "Start with one favorite memory together.",
    "proposedVariant": "Where did you first meet someone who became a big part of your life?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions person",
        "question": "Where did you first get to know each other?"
      },
      {
        "condition": "If the response mentions shared routine",
        "question": "What did you usually do together?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "Who has meant the most to you in your life?",
        "hint": "Start with one favorite memory together.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-love-2",
    "source": "core",
    "bookType": "core",
    "category": "love",
    "question": "What’s something your family did that you thought everyone did?",
    "hint": "A funny habit, rule, or weekend routine.",
    "followUps": [
      {
        "condition": "If the response mentions custom",
        "question": "When did you realize other families did it differently?"
      },
      {
        "condition": "If the response mentions origin",
        "question": "Who introduced it?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What’s something funny or unusual your family did that you thought everyone did?",
        "hint": "A family habit, rule, or weekend routine.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-love-3",
    "source": "core",
    "bookType": "core",
    "category": "love",
    "question": "What’s a favorite everyday memory with the person we’re celebrating?",
    "hint": "A simple, ordinary day is often the best one.",
    "proposedVariant": "What was something you and [Name] regularly did together that you still remember?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions ordinary moment",
        "question": "What were the two of you doing?"
      },
      {
        "condition": "If the response mentions habit",
        "question": "What did they do that made it memorable?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "If you could relive one ordinary day from your life, which one would it be?",
        "hint": "Just picture a normal day that made you happy.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-love-4",
    "source": "core",
    "bookType": "core",
    "category": "love",
    "question": "What dish or recipe always reminds you of someone special?",
    "hint": "Tell us who made it and what made it so good.",
    "followUps": [
      {
        "condition": "If the response mentions dish",
        "question": "What was distinctive about the way they made it?"
      },
      {
        "condition": "If the response mentions cook",
        "question": "Who learned the recipe from them?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What meal or family recipe always takes you right back?",
        "hint": "Tell us who made it and what made it so good.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-love-5",
    "source": "core",
    "bookType": "core",
    "category": "love",
    "question": "What’s a favorite memory with the kids or younger people in your family?",
    "hint": "Pick one person and one quick moment.",
    "proposedVariant": "What is something a younger person in your family said that you still remember?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions younger person",
        "question": "What did they say or do that you remember?"
      },
      {
        "condition": "If the response mentions activity",
        "question": "What was your favorite part of doing it together?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What’s a favorite memory with the kids or younger people in your life?",
        "hint": "Pick one person and one quick moment.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-work-1",
    "source": "core",
    "bookType": "core",
    "category": "work",
    "question": "What was your very first job?",
    "hint": "Tell us how you got it and what it was like.",
    "followUps": [
      {
        "condition": "If the response mentions first job",
        "question": "What did your first shift involve?"
      },
      {
        "condition": "If the response mentions pay",
        "question": "What do you remember doing with the money?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What was your very first job?",
        "hint": "Tell us how you got it and what the work was like.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-work-2",
    "source": "core",
    "bookType": "core",
    "category": "work",
    "question": "What’s a job or project you’re still really proud of?",
    "hint": "It can be from work, at home, or in your community.",
    "followUps": [
      {
        "condition": "If the response mentions project",
        "question": "What was the hardest part to get right?"
      },
      {
        "condition": "If the response mentions collaborator",
        "question": "What did they contribute?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What’s something you worked hard on that you’re really proud of?",
        "hint": "It can be from work, at home, or in your neighborhood.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-work-3",
    "source": "core",
    "bookType": "core",
    "category": "work",
    "question": "What did you do right after leaving school?",
    "hint": "Work, college, travel, or whatever came first.",
    "followUps": [
      {
        "condition": "If the response mentions next step",
        "question": "What do you remember about your first day?"
      },
      {
        "condition": "If the response mentions decision",
        "question": "What led you to choose that path?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What big decision or move changed the direction of your life?",
        "hint": "Tell the story of how you decided to go for it.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-values-1",
    "source": "core",
    "bookType": "core",
    "category": "values",
    "question": "When things got tough, what helped you get through it?",
    "hint": "It could be a person, a habit, or a rule you lived by.",
    "proposedVariant": "When you were going through a difficult period, was there a small routine or person you relied on?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions source of support",
        "question": "What did that person or routine actually do for you?"
      },
      {
        "condition": "If the response mentions coping method",
        "question": "When did you notice it helping?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "When you went through a tough time, what helped you get through it?",
        "hint": "It could be a person, a habit, or a bit of advice.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-values-2",
    "source": "core",
    "bookType": "core",
    "category": "values",
    "question": "What’s something you used to worry about that doesn’t seem like a big deal now?",
    "hint": "Just share the first thing that comes to mind.",
    "followUps": [
      {
        "condition": "If the response mentions old worry",
        "question": "What changed your perspective?"
      },
      {
        "condition": "If the response mentions specific incident",
        "question": "What would you tell your younger self about it?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What’s something you used to stress about that doesn’t seem like a big deal now?",
        "hint": "Just share the first thing that comes to mind.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-values-3",
    "source": "core",
    "bookType": "core",
    "category": "values",
    "question": "What do you love doing when you have free time to yourself?",
    "hint": "A hobby, a daily routine, or a favorite spot.",
    "followUps": [
      {
        "condition": "If the response mentions hobby",
        "question": "How did you first get interested in it?"
      },
      {
        "condition": "If the response mentions routine",
        "question": "What tools or supplies do you reach for first?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What’s a hobby or routine you’ve always come back to?",
        "hint": "Something small you genuinely enjoy doing.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-values-4",
    "source": "core",
    "bookType": "core",
    "category": "values",
    "question": "What’s a trip you still think about?",
    "hint": "Start with what you remember seeing first.",
    "proposedVariant": "What is a trip where something unexpected happened that you still remember?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions trip",
        "question": "What happened that you couldn't have anticipated?"
      },
      {
        "condition": "If the response mentions place",
        "question": "What would you show someone visiting it for the first time?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What’s a trip or place you’ve visited that you still talk about?",
        "hint": "Start with what you remember seeing first.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-advice-1",
    "source": "core",
    "bookType": "core",
    "category": "advice",
    "question": "What’s a piece of advice that really stuck with you?",
    "hint": "Tell us who said it or how you learned it.",
    "followUps": [
      {
        "condition": "If the response mentions advice",
        "question": "Where were you when you heard it?"
      },
      {
        "condition": "If the response mentions application",
        "question": "When did it turn out to be useful?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What’s the best piece of advice you’ve ever been given?",
        "hint": "Tell us who said it or how you learned it.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "p-advice-2",
    "source": "core",
    "bookType": "core",
    "category": "advice",
    "question": "What’s one thing you hope the next generation always remembers?",
    "hint": "Say it just like you’d tell them over dinner.",
    "recommendation": "Retain as optional reflection or closing",
    "followUps": [
      {
        "condition": "If the response mentions message",
        "question": "What experience taught you that?"
      },
      {
        "condition": "If the response mentions family custom",
        "question": "How could someone carry it on?"
      }
    ],
    "appRewrites": [
      {
        "label": "Personal memoir rewrite (LivingLegacies)",
        "question": "What’s one thing you hope your family always remembers about you?",
        "hint": "Say it just like you’d tell them over dinner.",
        "note": "Shown in LivingLegacies for Personal Memoir and direct-address honoree projects (project-voice-registry.ts)."
      }
    ]
  },
  {
    "id": "arch-parent-1",
    "source": "archetype",
    "bookType": "parent-story",
    "category": "childhood",
    "question": "What was the house or neighborhood you grew up in like, and what do you miss most about it?",
    "hint": "Think of a favorite room, backyard, or summer evening from childhood.",
    "proposedVariant": "What would I have seen if I walked into your childhood home after school?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions childhood place",
        "question": "What would you see first walking through the door?"
      },
      {
        "condition": "If the response mentions missed detail",
        "question": "Who or what made that spot distinctive?"
      }
    ]
  },
  {
    "id": "arch-parent-2",
    "source": "archetype",
    "bookType": "parent-story",
    "category": "values",
    "question": "What is one turning point in your life that quietly changed everything afterward?",
    "hint": "It could be a move, a job, a conversation, or a leap of faith.",
    "proposedVariant": "What is a small decision that took your life in a direction you never expected?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions turning point",
        "question": "What were you doing just before it happened?"
      },
      {
        "condition": "If the response mentions decision",
        "question": "What other path were you considering?"
      }
    ]
  },
  {
    "id": "arch-parent-3",
    "source": "archetype",
    "bookType": "parent-story",
    "category": "advice",
    "question": "What lesson or family saying do you most hope our family remembers?",
    "hint": "Share a moment that taught you why it matters.",
    "recommendation": "Retain as optional reflection or closing",
    "followUps": [
      {
        "condition": "If the response mentions value",
        "question": "What small decision illustrates it?"
      },
      {
        "condition": "If the response mentions person",
        "question": "What did they teach you by example?"
      }
    ]
  },
  {
    "id": "arch-grandparent-1",
    "source": "archetype",
    "bookType": "grandparent-story",
    "category": "childhood",
    "question": "What is your earliest clear memory of growing up, and who was there with you?",
    "hint": "A kitchen smell, a favorite relative, or a small moment you still picture vividly.",
    "followUps": [
      {
        "condition": "If the response mentions earliest memory",
        "question": "What can you picture about the setting?"
      },
      {
        "condition": "If the response mentions person",
        "question": "What were they doing?"
      }
    ]
  },
  {
    "id": "arch-grandparent-2",
    "source": "archetype",
    "bookType": "grandparent-story",
    "category": "love",
    "question": "What family story from before our time should never be forgotten?",
    "hint": "Think of your own parents, grandparents, or how the family built its roots.",
    "followUps": [
      {
        "condition": "If the response mentions family account",
        "question": "Who told you that story?"
      },
      {
        "condition": "If the response mentions uncertain detail",
        "question": "Who else might remember it?"
      }
    ]
  },
  {
    "id": "arch-grandparent-3",
    "source": "archetype",
    "bookType": "grandparent-story",
    "category": "advice",
    "question": "Looking back across the decades, what has brought you the deepest joy?",
    "hint": "Share a chapter, habit, or person that made life feel richest.",
    "proposedVariant": "What was an ordinary activity you always looked forward to?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions joyful activity",
        "question": "What did an ordinary day of doing that look like?"
      },
      {
        "condition": "If the response mentions person",
        "question": "What did you enjoy doing together?"
      }
    ]
  },
  {
    "id": "arch-baby-1",
    "source": "archetype",
    "bookType": "baby-book",
    "category": "childhood",
    "question": "What do you remember most vividly about the day we met you and brought you home?",
    "hint": "Include a tiny detail—the weather, a song playing, or how they looked.",
    "proposedVariant": "What is the first detail you remember noticing when you met your baby?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions arrival",
        "question": "What do you remember about the journey home?"
      },
      {
        "condition": "If the response mentions first meeting",
        "question": "What was the first detail you noticed?"
      }
    ],
    "appRewrites": [
      {
        "label": "Updated Baby Book starter (LivingLegacies)",
        "question": "What food did your little one try this month or year? And what was their reaction? Do you have a photo or video?",
        "hint": "A messy highchair photo or funny first-bite video makes this page unforgettable.",
        "note": "Replaced the original wording above in LivingLegacies (commits 1ac06bf & de98941). Original text is preserved above so existing Sheet votes stay linked."
      }
    ]
  },
  {
    "id": "arch-baby-2",
    "source": "archetype",
    "bookType": "baby-book",
    "category": "childhood",
    "question": "What funny little face, sound, or habit has been making everyone smile lately?",
    "hint": "Attach a favorite photo or short voice note if you have one.",
    "followUps": [
      {
        "condition": "If the response mentions expression",
        "question": "When did they usually make that face or sound?"
      },
      {
        "condition": "If the response mentions recording",
        "question": "Is there a clip you would like to preserve?"
      }
    ],
    "appRewrites": [
      {
        "label": "Updated Baby Book starter (LivingLegacies)",
        "question": "What funny face, sound, or little dance move is your little one doing on repeat right now?",
        "hint": "Drop in a short video if you caught it—you'll love watching it years from now.",
        "note": "Replaced the original wording above in LivingLegacies (commits 1ac06bf & de98941). Original text is preserved above so existing Sheet votes stay linked."
      }
    ]
  },
  {
    "id": "arch-baby-3",
    "source": "archetype",
    "bookType": "baby-book",
    "category": "childhood",
    "question": "What new milestone or favorite thing happened this month that you never want to forget?",
    "hint": "A first laugh, favorite toy, new word, or bedtime routine.",
    "followUps": [
      {
        "condition": "If the response mentions milestone",
        "question": "What happened the first time you noticed it?"
      },
      {
        "condition": "If the response mentions routine",
        "question": "How has it changed since last month?"
      }
    ],
    "appRewrites": [
      {
        "label": "Updated Baby Book starter (LivingLegacies)",
        "question": "Forget the expensive toys—what completely random household object (spatula, TV remote, empty box) is your little one obsessed with this month?",
        "hint": "Add a photo or quick video of them carrying it around everywhere.",
        "note": "Replaced the original wording above in LivingLegacies (commits 1ac06bf & de98941). Original text is preserved above so existing Sheet votes stay linked."
      }
    ]
  },
  {
    "id": "arch-baby-4",
    "source": "archetype",
    "bookType": "baby-book",
    "category": "advice",
    "question": "What is one wish or note you want them to read when they're older?",
    "hint": "Write directly to them as if they're opening this book years from now.",
    "recommendation": "Retain as optional reflection or closing",
    "followUps": [
      {
        "condition": "If the response mentions wish",
        "question": "Is there a moment from this year that explains it?"
      },
      {
        "condition": "If the response mentions message complete",
        "question": "Save without another question."
      }
    ],
    "appRewrites": [
      {
        "label": "Updated Baby Book starter (LivingLegacies)",
        "question": "What words does your little one currently mispronounce in a way you secretly hope they never grow out of?",
        "hint": "Write them out the way they sound—or record yourself mimicking how they say it.",
        "note": "Replaced the original wording above in LivingLegacies (commits 1ac06bf & de98941). Original text is preserved above so existing Sheet votes stay linked."
      }
    ]
  },
  {
    "id": "p-baby-1",
    "source": "archetype",
    "bookType": "baby-book",
    "category": "love",
    "question": "What food did this little one try this month or year? And what was their reaction? Do you have a photo or video?",
    "hint": "A messy highchair photo or funny first-bite video makes this page unforgettable.",
    "followUps": [
      {
        "condition": "If the response names a food",
        "question": "Did they go back for a second bite or immediately push it away?"
      },
      {
        "condition": "If there is a photo or video",
        "question": "Who was sitting next to them when they made that face?"
      }
    ],
    "recommendation": "New in LivingLegacies BABY_EXTRA_PROMPTS (mirrors updated arch-baby-1)"
  },
  {
    "id": "p-baby-2",
    "source": "archetype",
    "bookType": "baby-book",
    "category": "childhood",
    "question": "What song, weird noise, household sound (like the vacuum or a dog barking), or action instantly stops a meltdown?",
    "hint": "Capture the oddly specific trick that works like magic right now.",
    "followUps": [
      {
        "condition": "If the response names a sound or song",
        "question": "How did you discover that one worked?"
      },
      {
        "condition": "If the response mentions a routine",
        "question": "Does it still work every time, or only in certain moods?"
      }
    ],
    "recommendation": "New in LivingLegacies BABY_EXTRA_PROMPTS"
  },
  {
    "id": "p-baby-3",
    "source": "archetype",
    "bookType": "baby-book",
    "category": "childhood",
    "question": "Forget the expensive toys—what completely random household object (spatula, TV remote, empty box) is this little one obsessed with this month?",
    "hint": "Add a photo or quick video of them carrying it around everywhere.",
    "followUps": [
      {
        "condition": "If the response names an object",
        "question": "Where do you keep finding it hidden around the house?"
      },
      {
        "condition": "If the response mentions a favorite toy it beat",
        "question": "What toy is sitting untouched right next to it?"
      }
    ],
    "recommendation": "New in LivingLegacies BABY_EXTRA_PROMPTS (mirrors updated arch-baby-3)"
  },
  {
    "id": "p-baby-4",
    "source": "archetype",
    "bookType": "baby-book",
    "category": "childhood",
    "question": "What funny face, sound, or little dance move is this little one doing on repeat right now?",
    "hint": "Drop in a short video if you caught it—you’ll love watching it years from now.",
    "followUps": [
      {
        "condition": "If the response describes a face or move",
        "question": "What usually triggers it right on cue?"
      },
      {
        "condition": "If the response mentions someone copying it",
        "question": "Who in the family laughs the hardest when they do it?"
      }
    ],
    "recommendation": "New in LivingLegacies BABY_EXTRA_PROMPTS (mirrors updated arch-baby-2)"
  },
  {
    "id": "p-baby-5",
    "source": "archetype",
    "bookType": "baby-book",
    "category": "work",
    "question": "What words does this little one currently mispronounce in a way you secretly hope they never grow out of?",
    "hint": "Write them out the way they sound—or record yourself mimicking how they say it.",
    "followUps": [
      {
        "condition": "If the response lists a word",
        "question": "What was the funniest moment someone else tried to translate it?"
      },
      {
        "condition": "If the family uses the nickname too",
        "question": "Which version does the whole house say now?"
      }
    ],
    "recommendation": "New in LivingLegacies BABY_EXTRA_PROMPTS (mirrors updated arch-baby-4)"
  },
  {
    "id": "p-baby-6",
    "source": "archetype",
    "bookType": "baby-book",
    "category": "work",
    "question": "What grown-up phrase did this little one accidentally pick up, and did it get you in trouble?",
    "hint": "Tell us where they heard it and the exact moment they repeated it.",
    "followUps": [
      {
        "condition": "If the response quotes a phrase",
        "question": "How did you keep a straight face when it happened?"
      },
      {
        "condition": "If the response mentions where they heard it",
        "question": "Did everyone immediately know who they got it from?"
      }
    ],
    "recommendation": "New in LivingLegacies BABY_EXTRA_PROMPTS"
  },
  {
    "id": "p-baby-7",
    "source": "archetype",
    "bookType": "baby-book",
    "category": "love",
    "question": "What book, movie, or shirt do you have to read, watch, or wash so often that you can recite it in your sleep?",
    "hint": "You’ll laugh later remembering how many times a day this was requested.",
    "followUps": [
      {
        "condition": "If the response names a book or movie",
        "question": "What line or scene do they always wait for?"
      },
      {
        "condition": "If the response names a shirt or outfit",
        "question": "What happens if it is in the wash?"
      }
    ],
    "recommendation": "New in LivingLegacies BABY_EXTRA_PROMPTS"
  },
  {
    "id": "p-baby-8",
    "source": "archetype",
    "bookType": "baby-book",
    "category": "work",
    "question": "What is their current explanation for how something works (like where rain comes from, how babies are made, or what parents do at work)?",
    "hint": "Write it down word for word before they figure out the real answer.",
    "followUps": [
      {
        "condition": "If the response shares a quote",
        "question": "What made them bring that topic up in the first place?"
      },
      {
        "condition": "If you tried explaining the real answer",
        "question": "Did they believe you or stick with their own theory?"
      }
    ],
    "recommendation": "New in LivingLegacies BABY_EXTRA_PROMPTS"
  },
  {
    "id": "arch-grad-1",
    "source": "archetype",
    "bookType": "graduation-book",
    "category": "school",
    "question": "What moment from their school years made you smile or feel especially proud?",
    "hint": "Could be a big achievement, a game or performance, or a quiet moment of growth.",
    "proposedVariant": "What did [Name] do at school that made you realize how much they had grown?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions proud moment",
        "question": "What did you actually see them do?"
      },
      {
        "condition": "If the response mentions growth",
        "question": "How was that different from earlier years?"
      }
    ]
  },
  {
    "id": "arch-grad-2",
    "source": "archetype",
    "bookType": "graduation-book",
    "category": "school",
    "question": "What funny or unforgettable memory from growing up or school still comes up every time?",
    "hint": "Think of a class story, late-night project, or favorite tradition.",
    "followUps": [
      {
        "condition": "If the response mentions incident",
        "question": "What happened just before the funny part?"
      },
      {
        "condition": "If the response mentions friend",
        "question": "Who might have another version?"
      }
    ]
  },
  {
    "id": "arch-grad-3",
    "source": "archetype",
    "bookType": "graduation-book",
    "category": "advice",
    "question": "What piece of advice or wish do you want them to carry into their next chapter?",
    "hint": "Share something practical, encouraging, or heartfelt in your own voice.",
    "recommendation": "Retain as optional reflection or closing",
    "followUps": [
      {
        "condition": "If the response mentions advice",
        "question": "When did you learn that yourself?"
      },
      {
        "condition": "If the response mentions wish complete",
        "question": "Save without another question."
      }
    ]
  },
  {
    "id": "arch-recipe-1",
    "source": "archetype",
    "bookType": "family-recipes",
    "category": "love",
    "question": "Which family dish feels most like home, and who taught you how to make it?",
    "hint": "Include the recipe, a photo of a handwritten card, or the little trick that makes it work.",
    "followUps": [
      {
        "condition": "If the response mentions dish",
        "question": "What ingredient or technique makes it distinctive?"
      },
      {
        "condition": "If the response mentions teacher",
        "question": "Who else knows how to make it?"
      }
    ]
  },
  {
    "id": "arch-recipe-2",
    "source": "archetype",
    "bookType": "family-recipes",
    "category": "love",
    "question": "What holiday meal or Sunday table tradition do you still remember vividly?",
    "hint": "Who sat where, what smelled amazing, and who always snuck the first bite?",
    "followUps": [
      {
        "condition": "If the response mentions meal",
        "question": "What would you find everyone doing before dinner?"
      },
      {
        "condition": "If the response mentions tradition",
        "question": "Who kept it going?"
      }
    ]
  },
  {
    "id": "arch-recipe-3",
    "source": "archetype",
    "bookType": "family-recipes",
    "category": "love",
    "question": "What kitchen mishap or cooking story still makes everyone laugh when it comes up?",
    "hint": "Burnt pies, swapped ingredients, or crowded kitchens make the best memories.",
    "followUps": [
      {
        "condition": "If the response mentions mishap",
        "question": "What did everyone do when they realized?"
      },
      {
        "condition": "If the response mentions cook",
        "question": "How did they tell the story later?"
      }
    ]
  },
  {
    "id": "arch-self-1",
    "source": "archetype",
    "bookType": "my-own-story",
    "category": "childhood",
    "question": "What place from your childhood still feels vivid whenever you close your eyes?",
    "hint": "Describe who was there, what you loved doing, and how it shaped you.",
    "proposedVariant": "Where did you go when you wanted to be alone as a kid?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions place",
        "question": "What could you see or hear there?"
      },
      {
        "condition": "If the response mentions activity",
        "question": "Who usually joined you?"
      }
    ]
  },
  {
    "id": "arch-self-2",
    "source": "archetype",
    "bookType": "my-own-story",
    "category": "values",
    "question": "What chapter or decision made you the person you are today?",
    "hint": "It might be a risk you took, someone who believed in you, or an unexpected turn.",
    "proposedVariant": "What is a decision you made that surprised the people who knew you?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions decision",
        "question": "What made you choose that option?"
      },
      {
        "condition": "If the response mentions change",
        "question": "What was the first sign your life was different?"
      }
    ]
  },
  {
    "id": "arch-self-3",
    "source": "archetype",
    "bookType": "my-own-story",
    "category": "advice",
    "question": "What do you most want the people you love to know about your life and what mattered most?",
    "hint": "Speak plainly—like a letter to future generations.",
    "recommendation": "Retain as optional reflection or closing",
    "followUps": [
      {
        "condition": "If the response mentions value",
        "question": "What memory shows why it matters?"
      },
      {
        "condition": "If the response mentions message complete",
        "question": "Save without another question."
      }
    ]
  },
  {
    "id": "arch-memorial-1",
    "source": "archetype",
    "bookType": "memorial-book",
    "category": "love",
    "question": "What everyday memory with them still brings warmth or a smile when you think of it?",
    "hint": "A quiet afternoon, a shared meal, a road trip, or a small ritual you loved.",
    "proposedVariant": "What is a little routine you shared with them that you still remember?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions everyday memory",
        "question": "What were you doing together?"
      },
      {
        "condition": "If the response mentions detail",
        "question": "What do you remember them saying?"
      }
    ]
  },
  {
    "id": "arch-memorial-2",
    "source": "archetype",
    "bookType": "memorial-book",
    "category": "values",
    "question": "What saying, laugh, or little habit instantly reminds you of them?",
    "hint": "Small details help keep someone's presence vivid on the page.",
    "followUps": [
      {
        "condition": "If the response mentions saying",
        "question": "When would they usually say it?"
      },
      {
        "condition": "If the response mentions habit",
        "question": "Is there a moment that captures it?"
      }
    ]
  },
  {
    "id": "arch-memorial-3",
    "source": "archetype",
    "bookType": "memorial-book",
    "category": "love",
    "question": "What moment showed their kindness, humor, or heart best—and what do you hope future generations know about them?",
    "hint": "Share one story that captures who they truly were.",
    "proposedVariant": "What is something they did for someone else that you still remember?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions example",
        "question": "What did they actually do or say?"
      },
      {
        "condition": "If the response mentions witness",
        "question": "Who else remembers that side of them?"
      }
    ]
  },
  {
    "id": "arch-birthday-1",
    "source": "archetype",
    "bookType": "birthday-book",
    "category": "love",
    "question": "What is one of your all-time favorite memories or laughs you've shared together?",
    "hint": "Pick a trip, celebration, or ordinary day that still makes you grin.",
    "followUps": [
      {
        "condition": "If the response mentions shared memory",
        "question": "What happened that made it stick?"
      },
      {
        "condition": "If the response mentions person",
        "question": "What did they do that was so typical of them?"
      }
    ]
  },
  {
    "id": "arch-birthday-2",
    "source": "archetype",
    "bookType": "birthday-book",
    "category": "love",
    "question": "What do you admire or appreciate most about them, and what moment proves it?",
    "hint": "A specific story always lands warmer than a general compliment.",
    "proposedVariant": "What is something [Name] did that made you appreciate them even more?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions quality",
        "question": "When did you see them put it into practice?"
      },
      {
        "condition": "If the response mentions incident",
        "question": "What did they say or do?"
      }
    ]
  },
  {
    "id": "arch-birthday-3",
    "source": "archetype",
    "bookType": "birthday-book",
    "category": "advice",
    "question": "What is your birthday toast or wish for them in the year ahead?",
    "hint": "Write it the way you'd say it raising a glass across the table.",
    "recommendation": "Retain as optional reflection or closing",
    "followUps": [
      {
        "condition": "If the response mentions wish complete",
        "question": "Save without another question."
      },
      {
        "condition": "If the response mentions specific reference",
        "question": "Would you like to include that memory in the toast?"
      }
    ]
  },
  {
    "id": "arch-milestone-1",
    "source": "archetype",
    "bookType": "milestone-book",
    "category": "values",
    "question": "What defining moment from this chapter stands out most when you look back?",
    "hint": "Share where you were and why that memory stayed with you.",
    "proposedVariant": "What is a moment from this chapter that you wish someone had caught on camera?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions moment",
        "question": "What was happening just before it?"
      },
      {
        "condition": "If the response mentions change",
        "question": "What was different afterward?"
      }
    ]
  },
  {
    "id": "arch-milestone-2",
    "source": "archetype",
    "bookType": "milestone-book",
    "category": "values",
    "question": "What behind-the-scenes story or small moment deserves to be remembered in this book?",
    "hint": "Often the unplanned moments become everyone's favorite pages.",
    "followUps": [
      {
        "condition": "If the response mentions small detail",
        "question": "Who noticed it first?"
      },
      {
        "condition": "If the response mentions behind-the-scenes event",
        "question": "What would someone looking at the photos not know?"
      }
    ]
  },
  {
    "id": "arch-milestone-3",
    "source": "archetype",
    "bookType": "milestone-book",
    "category": "advice",
    "question": "What warm wish or reflection would you love to leave for what comes next?",
    "hint": "Share a note they can revisit years down the road.",
    "recommendation": "Retain as optional reflection or closing",
    "followUps": [
      {
        "condition": "If the response mentions wish complete",
        "question": "Save without another question."
      },
      {
        "condition": "If the response mentions reflection",
        "question": "What experience prompted that thought?"
      }
    ]
  },
  {
    "id": "LL-CEO-001",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "What do you know about how your parents met?",
    "hint": "Places, stories they told, old letters.",
    "followUps": [
      {
        "condition": "If the response mentions meeting story",
        "question": "Who first told you about it?"
      },
      {
        "condition": "If the response mentions location",
        "question": "What do you know about what happened there?"
      }
    ]
  },
  {
    "id": "LL-CEO-004",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "What would you usually find your grandparents doing when you visited them?",
    "hint": "Their kitchen, garden, workshop, or favorite chair.",
    "followUps": [
      {
        "condition": "If the response mentions grandparent activity",
        "question": "What would they say when you arrived?"
      },
      {
        "condition": "If the response mentions object",
        "question": "Is there a photo of that place or thing?"
      }
    ]
  },
  {
    "id": "LL-V2-001",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "What do you know about where your family came from?",
    "hint": "Countries, towns, moves.",
    "followUps": [
      {
        "condition": "If the response mentions origin",
        "question": "Who told you about that place?"
      },
      {
        "condition": "If the response mentions move",
        "question": "What do you know about why they moved?"
      }
    ]
  },
  {
    "id": "LL-CEO-005",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "Where and when were you born?",
    "hint": "Birthplace, approximate year, stories told later.",
    "followUps": [
      {
        "condition": "If the response mentions birthplace",
        "question": "What have you been told about the day you were born?"
      },
      {
        "condition": "If the response mentions uncertain date",
        "question": "Is an approximate year all you want to record?"
      }
    ]
  },
  {
    "id": "LL-CEO-007",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "Do you know the story behind your name?",
    "hint": "Namesakes, nicknames, pronunciation.",
    "followUps": [
      {
        "condition": "If the response mentions name origin",
        "question": "Who chose it, as far as you know?"
      },
      {
        "condition": "If the response mentions nickname",
        "question": "When did people start calling you that?"
      }
    ]
  },
  {
    "id": "LL-CEO-008",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "What did you and your siblings love doing together growing up?",
    "hint": "Games, shared rooms, outings, or secret adventures.",
    "followUps": [
      {
        "condition": "If the response mentions shared activity",
        "question": "Where did you usually do it?"
      },
      {
        "condition": "If the response mentions sibling",
        "question": "Who remembers a particular incident?"
      }
    ]
  },
  {
    "id": "LL-CEO-012",
    "source": "editorial",
    "bookType": "core",
    "category": "school",
    "question": "What do you remember about getting to school each morning?",
    "hint": "Walking, riding the bus, friends, weather.",
    "followUps": [
      {
        "condition": "If the response mentions journey",
        "question": "Who usually went with you?"
      },
      {
        "condition": "If the response mentions routine",
        "question": "What happened on a day that stands out?"
      }
    ]
  },
  {
    "id": "LL-CEO-013",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "Tell us about a time you got into trouble growing up.",
    "hint": "A prank, broken rule, accidental mishap.",
    "followUps": [
      {
        "condition": "If the response mentions mischief",
        "question": "What happened when someone found out?"
      },
      {
        "condition": "If the response mentions companion",
        "question": "How do they remember it?"
      }
    ]
  },
  {
    "id": "LL-V2-003",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "What did a typical Saturday look like when you were growing up?",
    "hint": "Meals, chores, friends.",
    "followUps": [
      {
        "condition": "If the response mentions Saturday routine",
        "question": "What did you look forward to most?"
      },
      {
        "condition": "If the response mentions person",
        "question": "What did you usually do together?"
      }
    ]
  },
  {
    "id": "LL-V2-004",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "Where did you go on your own as a kid?",
    "hint": "Neighborhood, shops, parks.",
    "followUps": [
      {
        "condition": "If the response mentions place",
        "question": "How did you get there?"
      },
      {
        "condition": "If the response mentions independence",
        "question": "What do you remember about the first time you went alone?"
      }
    ]
  },
  {
    "id": "LL-V2-005",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "What games did you play as a child?",
    "hint": "Outdoors, homemade toys, rainy days.",
    "followUps": [
      {
        "condition": "If the response mentions game",
        "question": "How did you play it?"
      },
      {
        "condition": "If the response mentions friends",
        "question": "Who was particularly good at it?"
      }
    ]
  },
  {
    "id": "LL-V3-004",
    "source": "editorial",
    "bookType": "core",
    "category": "school",
    "question": "What do you remember eating for lunch at school?",
    "hint": "Lunchbox, cafeteria, packed food.",
    "followUps": [
      {
        "condition": "If the response mentions lunch",
        "question": "Who prepared it or where did you get it?"
      },
      {
        "condition": "If the response mentions trade",
        "question": "Did you ever swap food with anyone?"
      }
    ]
  },
  {
    "id": "LL-V3-006",
    "source": "editorial",
    "bookType": "core",
    "category": "school",
    "question": "What did you wear growing up that made you feel especially cool?",
    "hint": "Shoes, jacket, hairstyle, school outfit.",
    "followUps": [
      {
        "condition": "If the response mentions outfit",
        "question": "Where did you get it?"
      },
      {
        "condition": "If the response mentions occasion",
        "question": "When did you most enjoy wearing it?"
      }
    ]
  },
  {
    "id": "LL-V3-007",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "What was a possession you treasured as a kid?",
    "hint": "Toy, handmade gift, collection.",
    "followUps": [
      {
        "condition": "If the response mentions possession",
        "question": "How did you get it?"
      },
      {
        "condition": "If the response mentions keepsake",
        "question": "What happened to it?"
      }
    ]
  },
  {
    "id": "LL-V2-006",
    "source": "editorial",
    "bookType": "core",
    "category": "school",
    "question": "What would you usually do on a Friday night as a teenager?",
    "hint": "Friends, music, work, sports, staying home.",
    "followUps": [
      {
        "condition": "If the response mentions Friday activity",
        "question": "Where did everyone meet?"
      },
      {
        "condition": "If the response mentions music",
        "question": "What would have been playing?"
      }
    ]
  },
  {
    "id": "LL-V2-008",
    "source": "editorial",
    "bookType": "core",
    "category": "values",
    "question": "When did you first feel independent?",
    "hint": "Moving out, travel, driving.",
    "proposedVariant": "What is the first thing you remember being allowed to do on your own?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions independence",
        "question": "What did you do differently that day?"
      },
      {
        "condition": "If the response mentions person",
        "question": "Who helped you get there?"
      }
    ]
  },
  {
    "id": "LL-V2-009",
    "source": "editorial",
    "bookType": "core",
    "category": "school",
    "question": "What do you remember about your first car or way of getting around?",
    "hint": "Bus, bike, borrowed car.",
    "followUps": [
      {
        "condition": "If the response mentions transport",
        "question": "How did you get it or arrange the ride?"
      },
      {
        "condition": "If the response mentions outing",
        "question": "Where did you go first?"
      }
    ]
  },
  {
    "id": "LL-V2-010",
    "source": "editorial",
    "bookType": "core",
    "category": "work",
    "question": "What did you imagine doing when you were young?",
    "hint": "Jobs, places, dreams.",
    "followUps": [
      {
        "condition": "If the response mentions ambition",
        "question": "What made that seem exciting?"
      },
      {
        "condition": "If the response mentions change",
        "question": "When did you start imagining something different?"
      }
    ]
  },
  {
    "id": "LL-V3-005",
    "source": "editorial",
    "bookType": "core",
    "category": "school",
    "question": "What was the first piece of music you remember buying for yourself?",
    "hint": "Record, cassette, CD, download.",
    "followUps": [
      {
        "condition": "If the response mentions music purchase",
        "question": "Where did you get it?"
      },
      {
        "condition": "If the response mentions listening",
        "question": "Who did you play it for?"
      }
    ]
  },
  {
    "id": "LL-CEO-014",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "How did you meet your partner, if applicable?",
    "hint": "First meeting, mutual friends, early dates.",
    "followUps": [
      {
        "condition": "If the response mentions meeting",
        "question": "What do you remember about your first conversation?"
      },
      {
        "condition": "If the response mentions friend",
        "question": "Who introduced you?"
      }
    ]
  },
  {
    "id": "LL-V2-012",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "What do you remember about your early dates with someone important to you?",
    "hint": "Places, conversations, funny moments.",
    "followUps": [
      {
        "condition": "If the response mentions early date",
        "question": "Where did you go?"
      },
      {
        "condition": "If the response mentions unexpected detail",
        "question": "How did each of you react?"
      }
    ]
  },
  {
    "id": "LL-V2-013",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "What do you remember about your wedding or commitment celebration?",
    "hint": "Guests, preparations, small details.",
    "followUps": [
      {
        "condition": "If the response mentions celebration",
        "question": "What happened that wasn't in the plan?"
      },
      {
        "condition": "If the response mentions guest",
        "question": "Who might remember another part of that day?"
      }
    ]
  },
  {
    "id": "LL-CEO-015",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "What do you remember about becoming a parent?",
    "hint": "Early days, surprises, routines.",
    "proposedVariant": "What surprised you most during your first few days as a parent?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions parenthood",
        "question": "What surprised you in the first few days?"
      },
      {
        "condition": "If the response mentions routine",
        "question": "What did you learn to do differently?"
      }
    ]
  },
  {
    "id": "LL-CEO-018",
    "source": "editorial",
    "bookType": "core",
    "category": "work",
    "question": "What is a workday you remember particularly well?",
    "hint": "A first day, a surprising opportunity, a memorable coworker.",
    "followUps": [
      {
        "condition": "If the response mentions workday",
        "question": "What happened that made it stand out?"
      },
      {
        "condition": "If the response mentions coworker",
        "question": "What did they do or say?"
      }
    ]
  },
  {
    "id": "LL-CEO-019",
    "source": "editorial",
    "bookType": "core",
    "category": "work",
    "question": "Have you been involved in military service, volunteering, or helping your community?",
    "hint": "Groups, service, informal helping.",
    "proposedVariant": "If you served in the military, volunteered or helped your community, what did an ordinary day of that work look like?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions service",
        "question": "What did a typical day involve?"
      },
      {
        "condition": "If the response mentions person",
        "question": "Who did you get to know through it?"
      }
    ]
  },
  {
    "id": "LL-V2-016",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "What did a typical evening look like in your household?",
    "hint": "Dinner, chores, television.",
    "followUps": [
      {
        "condition": "If the response mentions evening",
        "question": "Where did everyone usually gather?"
      },
      {
        "condition": "If the response mentions routine",
        "question": "Who was responsible for what?"
      }
    ]
  },
  {
    "id": "LL-V3-008",
    "source": "editorial",
    "bookType": "core",
    "category": "work",
    "question": "What was the first thing you bought to make your own place feel like home?",
    "hint": "Furniture, kitchen item, decoration.",
    "followUps": [
      {
        "condition": "If the response mentions first purchase",
        "question": "How did you choose it?"
      },
      {
        "condition": "If the response mentions home",
        "question": "Where did you put it?"
      }
    ]
  },
  {
    "id": "LL-CEO-023",
    "source": "editorial",
    "bookType": "core",
    "category": "values",
    "question": "What is a news event you remember hearing about as it happened?",
    "hint": "Where you were, radio, television, conversations.",
    "followUps": [
      {
        "condition": "If the response mentions news event",
        "question": "Where were you when you heard?"
      },
      {
        "condition": "If the response mentions reaction",
        "question": "What did people around you do or say?"
      }
    ]
  },
  {
    "id": "LL-V2-018",
    "source": "editorial",
    "bookType": "core",
    "category": "values",
    "question": "What was normal when you were young that might surprise children today?",
    "hint": "Technology, school, travel.",
    "followUps": [
      {
        "condition": "If the response mentions old routine",
        "question": "How did you actually do that back then?"
      },
      {
        "condition": "If the response mentions change",
        "question": "When did you notice things becoming different?"
      }
    ]
  },
  {
    "id": "LL-CEO-021",
    "source": "editorial",
    "bookType": "core",
    "category": "values",
    "question": "What beliefs or values have guided your life?",
    "hint": "Principles, influences, choices.",
    "proposedVariant": "What is a rule or piece of advice you actually use when making a difficult decision?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions belief",
        "question": "Who or what helped shape it?"
      },
      {
        "condition": "If the response mentions choice",
        "question": "When did it guide a specific decision?"
      }
    ]
  },
  {
    "id": "LL-V2-021",
    "source": "editorial",
    "bookType": "core",
    "category": "advice",
    "question": "Is there something you know how to do that you would like to teach someone?",
    "hint": "Craft, gardening, repairs, cooking.",
    "followUps": [
      {
        "condition": "If the response mentions skill",
        "question": "Who taught you?"
      },
      {
        "condition": "If the response mentions method",
        "question": "What is a small trick a beginner should know?"
      }
    ]
  },
  {
    "id": "LL-V2-022",
    "source": "editorial",
    "bookType": "core",
    "category": "values",
    "question": "What does a really good day look like for you now?",
    "hint": "People, routines, places.",
    "followUps": [
      {
        "condition": "If the response mentions good day",
        "question": "What part do you most look forward to?"
      },
      {
        "condition": "If the response mentions person",
        "question": "What do you enjoy doing together?"
      }
    ]
  },
  {
    "id": "LL-V2-023",
    "source": "editorial",
    "bookType": "core",
    "category": "values",
    "question": "What is something you would still love to experience?",
    "hint": "Travel, projects, learning.",
    "followUps": [
      {
        "condition": "If the response mentions future experience",
        "question": "What first made you interested in it?"
      },
      {
        "condition": "If the response mentions plan",
        "question": "What would you most like to try first?"
      }
    ]
  },
  {
    "id": "LL-V3-010",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "What does a younger person in your family do that reminds you of yourself at their age?",
    "hint": "A hobby, habit, expression.",
    "followUps": [
      {
        "condition": "If the response mentions resemblance",
        "question": "What did they do that reminded you of yourself?"
      },
      {
        "condition": "If the response mentions memory",
        "question": "What were you doing at their age?"
      }
    ]
  },
  {
    "id": "LL-V3-012",
    "source": "editorial",
    "bookType": "core",
    "category": "values",
    "question": "What is a new invention you remember using for the first time?",
    "hint": "Phone, television, appliance, computer.",
    "followUps": [
      {
        "condition": "If the response mentions invention",
        "question": "Where did you first use it?"
      },
      {
        "condition": "If the response mentions change",
        "question": "What did you do before it existed?"
      }
    ]
  },
  {
    "id": "LL-V2-024",
    "source": "editorial",
    "bookType": "core",
    "category": "values",
    "question": "What is a story your family might never have heard?",
    "hint": "Early jobs, adventures, friendships.",
    "proposedVariant": "What is something you did before your family knew you that might surprise them?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions untold story",
        "question": "Who was there?"
      },
      {
        "condition": "If the response mentions unexpected detail",
        "question": "What happened next?"
      }
    ]
  },
  {
    "id": "LL-FAMILY-001",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "What is a story that gets told over and over in your family?",
    "hint": "An adventure, a mishap, or an unexpected coincidence.",
    "followUps": [
      {
        "condition": "If the response mentions family legend",
        "question": "Who usually tells it?"
      },
      {
        "condition": "If the response mentions different accounts",
        "question": "Who else might remember it differently?"
      }
    ]
  },
  {
    "id": "LL-FAMILY-002",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "Is there a joke or expression that only your family would understand?",
    "hint": "Nicknames, funny phrases, or a joke that has lasted for years.",
    "followUps": [
      {
        "condition": "If the response mentions expression",
        "question": "When would someone say it?"
      },
      {
        "condition": "If the response mentions origin",
        "question": "Who first used it, as far as you know?"
      }
    ]
  },
  {
    "id": "LL-FAMILY-003",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "Who in your family is someone everyone seems to have a story about?",
    "hint": "A relative with a memorable habit, personality, or sense of humor.",
    "followUps": [
      {
        "condition": "If the response mentions family character",
        "question": "What did they do in a particular story?"
      },
      {
        "condition": "If the response mentions witness",
        "question": "Who else tells stories about them?"
      }
    ]
  },
  {
    "id": "LL-FAMILY-004",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "What is something that went wrong and later became a family story?",
    "hint": "A cooking mistake, a trip, or a celebration that did not go to plan.",
    "followUps": [
      {
        "condition": "If the response mentions mishap",
        "question": "What happened when everyone realized?"
      },
      {
        "condition": "If the response mentions retelling",
        "question": "How has the story been told since?"
      }
    ]
  },
  {
    "id": "LL-FAMILY-009",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "Is there an object in your family with a story behind it?",
    "hint": "Jewelry, letters, tools, furniture, or an ordinary treasured object.",
    "followUps": [
      {
        "condition": "If the response mentions object",
        "question": "How did it come into the family?"
      },
      {
        "condition": "If the response mentions owner",
        "question": "Who might know more about its history?"
      }
    ]
  },
  {
    "id": "LL-FAMILY-010",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "Is there a place that feels like part of your family story?",
    "hint": "A kitchen table, a neighborhood, a vacation spot, or a family home.",
    "followUps": [
      {
        "condition": "If the response mentions place",
        "question": "What would usually happen there?"
      },
      {
        "condition": "If the response mentions person",
        "question": "Who made it feel like a family place?"
      }
    ]
  },
  {
    "id": "LL-V2-050",
    "source": "editorial",
    "bookType": "core",
    "category": "values",
    "question": "What is a skill or craft that has been passed down in your family?",
    "hint": "Sewing, repairs, gardening, music.",
    "followUps": [
      {
        "condition": "If the response mentions craft",
        "question": "Who taught whom?"
      },
      {
        "condition": "If the response mentions technique",
        "question": "What is a detail that makes the family method different?"
      }
    ]
  },
  {
    "id": "LL-V3-011",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "What did your family make at home instead of buying?",
    "hint": "Clothes, food, furniture, repairs.",
    "followUps": [
      {
        "condition": "If the response mentions homemade item",
        "question": "What materials did they use?"
      },
      {
        "condition": "If the response mentions maker",
        "question": "What do you remember about watching them make it?"
      }
    ]
  },
  {
    "id": "LL-PHOTO-004",
    "source": "editorial",
    "bookType": "photo-stories",
    "category": "photos",
    "question": "What do you remember happening before or after this photo was taken?",
    "hint": "The journey there, preparations, or something that happened afterward.",
    "followUps": [
      {
        "condition": "If the response mentions photo event",
        "question": "What happened next?"
      },
      {
        "condition": "If the response mentions person",
        "question": "Who else was there?"
      }
    ]
  },
  {
    "id": "LL-PHOTO-005",
    "source": "editorial",
    "bookType": "photo-stories",
    "category": "photos",
    "question": "What was everyday life like around the time this picture was taken?",
    "hint": "Work, school, meals, routines, or the people you spent time with.",
    "followUps": [
      {
        "condition": "If the response mentions photo era",
        "question": "What was a typical morning like then?"
      },
      {
        "condition": "If the response mentions object",
        "question": "What was it used for?"
      }
    ]
  },
  {
    "id": "LL-PHOTO-007",
    "source": "editorial",
    "bookType": "photo-stories",
    "category": "photos",
    "question": "Is there a detail in this photo that brings back a memory?",
    "hint": "An outfit, a room, an object, or something in the background.",
    "followUps": [
      {
        "condition": "If the response mentions photo detail",
        "question": "What memory does it bring to mind?"
      },
      {
        "condition": "If the response mentions person",
        "question": "What were they like then?"
      }
    ]
  },
  {
    "id": "LL-PHOTO-008",
    "source": "editorial",
    "bookType": "photo-stories",
    "category": "photos",
    "question": "What makes this photo worth keeping for you?",
    "hint": "A person, a moment, a place, or a time you want to remember.",
    "followUps": [
      {
        "condition": "If the response mentions photo meaning",
        "question": "What does the image not show?"
      },
      {
        "condition": "If the response mentions person",
        "question": "Who else might know its story?"
      }
    ]
  },
  {
    "id": "LL-V2-031",
    "source": "editorial",
    "bookType": "parent-story",
    "category": "love",
    "question": "What is one of your earliest memories of [Name]?",
    "hint": "Where, when, what you did.",
    "proposedVariant": "What do you remember doing the first time you spent time with [Name]?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions earliest memory",
        "question": "Where were you together?"
      },
      {
        "condition": "If the response mentions person",
        "question": "What did they do or say?"
      }
    ]
  },
  {
    "id": "LL-V2-034",
    "source": "editorial",
    "bookType": "parent-story",
    "category": "love",
    "question": "What is something about [Name] that others might not know?",
    "hint": "Skill, interest, unexpected experience.",
    "proposedVariant": "What is something [Name] knows how to do that might surprise people?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions unknown detail",
        "question": "How did you find out about it?"
      },
      {
        "condition": "If the response mentions skill",
        "question": "When did you see them use it?"
      }
    ]
  },
  {
    "id": "LL-BABY-003",
    "source": "editorial",
    "bookType": "baby-book",
    "category": "childhood",
    "question": "What was the one thing that usually helped [Name] settle down?",
    "hint": "A song, walk, blanket, or routine.",
    "followUps": [
      {
        "condition": "If the response mentions soothing trick",
        "question": "How did you discover it worked?"
      },
      {
        "condition": "If the response mentions routine",
        "question": "Who else used it?"
      }
    ]
  },
  {
    "id": "LL-BABY-004",
    "source": "editorial",
    "bookType": "baby-book",
    "category": "childhood",
    "question": "What was [Name] fascinated by at this age?",
    "hint": "A ceiling fan, pet, toy, or familiar person.",
    "followUps": [
      {
        "condition": "If the response mentions fascination",
        "question": "What would they do when they saw it?"
      },
      {
        "condition": "If the response mentions recording",
        "question": "Do you have a photo or clip of that reaction?"
      }
    ]
  },
  {
    "id": "LL-BABY-005",
    "source": "editorial",
    "bookType": "baby-book",
    "category": "childhood",
    "question": "What do you remember about the first food [Name] really enjoyed or refused?",
    "hint": "A messy meal or a funny face.",
    "followUps": [
      {
        "condition": "If the response mentions food",
        "question": "What did their face look like when they tried it?"
      },
      {
        "condition": "If the response mentions meal",
        "question": "Who was there?"
      }
    ]
  },
  {
    "id": "LL-BABY-007",
    "source": "editorial",
    "bookType": "baby-book",
    "category": "childhood",
    "question": "What was a nickname you found yourself using for [Name]?",
    "hint": "A silly word, shortened name, or family expression.",
    "followUps": [
      {
        "condition": "If the response mentions nickname",
        "question": "What prompted you to start using it?"
      },
      {
        "condition": "If the response mentions family",
        "question": "Who else started saying it?"
      }
    ]
  },
  {
    "id": "LL-BABY-008",
    "source": "editorial",
    "bookType": "baby-book",
    "category": "childhood",
    "question": "What was an ordinary morning with [Name] like at this age?",
    "hint": "Waking up, feeding, playing, getting dressed.",
    "followUps": [
      {
        "condition": "If the response mentions morning",
        "question": "What did they do when they woke up?"
      },
      {
        "condition": "If the response mentions change",
        "question": "What is different now?"
      }
    ]
  },
  {
    "id": "LL-SCHOOL-001",
    "source": "editorial",
    "bookType": "school-year",
    "category": "school",
    "question": "What do you remember about the morning of the first day of this school year?",
    "hint": "Clothes, backpack, breakfast, ride to school.",
    "followUps": [
      {
        "condition": "If the response mentions first day",
        "question": "What was the first thing you did at school?"
      },
      {
        "condition": "If the response mentions person",
        "question": "Who helped you get settled?"
      }
    ]
  },
  {
    "id": "LL-SCHOOL-003",
    "source": "editorial",
    "bookType": "school-year",
    "category": "school",
    "question": "What was something you looked forward to during the school day?",
    "hint": "A class, recess, lunch, activity.",
    "followUps": [
      {
        "condition": "If the response mentions favorite activity",
        "question": "What did you usually do during it?"
      },
      {
        "condition": "If the response mentions friend",
        "question": "Who joined you?"
      }
    ]
  },
  {
    "id": "LL-SCHOOL-005",
    "source": "editorial",
    "bookType": "school-year",
    "category": "school",
    "question": "What was a project or piece of work you were excited to bring home?",
    "hint": "Art, science, writing, building something.",
    "followUps": [
      {
        "condition": "If the response mentions project",
        "question": "What part did you make yourself?"
      },
      {
        "condition": "If the response mentions reaction",
        "question": "What did you do when you showed it at home?"
      }
    ]
  },
  {
    "id": "LL-SCHOOL-007",
    "source": "editorial",
    "bookType": "school-year",
    "category": "school",
    "question": "What is something you can do now that was harder at the start of the year?",
    "hint": "Reading, sports, making friends, a new skill.",
    "followUps": [
      {
        "condition": "If the response mentions new skill",
        "question": "What was the first time you noticed it getting easier?"
      },
      {
        "condition": "If the response mentions helper",
        "question": "Who helped you practice?"
      }
    ]
  },
  {
    "id": "LL-SCHOOL-008",
    "source": "editorial",
    "bookType": "school-year",
    "category": "school",
    "question": "What was a school event you would like to remember?",
    "hint": "A concert, trip, game, play, or assembly.",
    "proposedVariant": "What school event turned out differently from what you expected?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions event",
        "question": "What happened that you would tell someone who missed it?"
      },
      {
        "condition": "If the response mentions photo",
        "question": "Is there a picture from that day?"
      }
    ]
  },
  {
    "id": "LL-SCHOOL-010",
    "source": "editorial",
    "bookType": "school-year",
    "category": "school",
    "question": "What will you miss most about this school year, if anything?",
    "hint": "People, routines, a favorite place.",
    "followUps": [
      {
        "condition": "If the response mentions missed routine",
        "question": "What did you usually do then?"
      },
      {
        "condition": "If the response mentions friend",
        "question": "What would you like to remember about them?"
      }
    ]
  },
  {
    "id": "LL-GRAD-002",
    "source": "editorial",
    "bookType": "graduation-book",
    "category": "school",
    "question": "What was a phase or trend you remember from your early school years?",
    "hint": "Music, clothes, games, slang.",
    "followUps": [
      {
        "condition": "If the response mentions trend",
        "question": "What did you or your friends do with it?"
      },
      {
        "condition": "If the response mentions object",
        "question": "Do you have a photo from that phase?"
      }
    ]
  },
  {
    "id": "LL-V2-040",
    "source": "editorial",
    "bookType": "graduation-book",
    "category": "school",
    "question": "What do you remember about [Name] starting school?",
    "hint": "First day, routines, interests.",
    "followUps": [
      {
        "condition": "If the response mentions starting school",
        "question": "What did they say or do on that first morning?"
      },
      {
        "condition": "If the response mentions routine",
        "question": "What changed in the first few weeks?"
      }
    ]
  },
  {
    "id": "LL-GRAD-004",
    "source": "editorial",
    "bookType": "graduation-book",
    "category": "school",
    "question": "What assignment, performance, or project made you realize you could do something difficult?",
    "hint": "A class, competition, show, or practical project.",
    "followUps": [
      {
        "condition": "If the response mentions challenge",
        "question": "What part took the most practice?"
      },
      {
        "condition": "If the response mentions success",
        "question": "What happened when you realized you had done it?"
      }
    ]
  },
  {
    "id": "LL-GRAD-006",
    "source": "editorial",
    "bookType": "graduation-book",
    "category": "school",
    "question": "What is a school tradition or inside joke your classmates would recognize?",
    "hint": "A chant, saying, annual event.",
    "followUps": [
      {
        "condition": "If the response mentions tradition",
        "question": "How did it start, as far as you know?"
      },
      {
        "condition": "If the response mentions classmate",
        "question": "Who would recognize it immediately?"
      }
    ]
  },
  {
    "id": "LL-GRAD-008",
    "source": "editorial",
    "bookType": "graduation-book",
    "category": "school",
    "question": "What is something about you now that would surprise your younger self?",
    "hint": "A skill, interest, confidence, or friendship.",
    "followUps": [
      {
        "condition": "If the response mentions change",
        "question": "What experience helped you develop that?"
      },
      {
        "condition": "If the response mentions younger self",
        "question": "What would have surprised them most?"
      }
    ]
  },
  {
    "id": "LL-V2-041",
    "source": "editorial",
    "bookType": "graduation-book",
    "category": "love",
    "question": "What is a moment when you noticed how much [Name] had grown?",
    "hint": "Projects, independence, achievements.",
    "followUps": [
      {
        "condition": "If the response mentions growth",
        "question": "What did you see them do independently?"
      },
      {
        "condition": "If the response mentions earlier contrast",
        "question": "What would they have done a year before?"
      }
    ]
  },
  {
    "id": "LL-GRAD-009",
    "source": "editorial",
    "bookType": "graduation-book",
    "category": "school",
    "question": "What do you remember about your last ordinary day at school?",
    "hint": "A classroom, locker, goodbye, or walk home.",
    "followUps": [
      {
        "condition": "If the response mentions last day",
        "question": "Where did you go when the bell rang?"
      },
      {
        "condition": "If the response mentions goodbye",
        "question": "What do you remember saying to someone?"
      }
    ]
  },
  {
    "id": "LL-GRAD-010",
    "source": "editorial",
    "bookType": "graduation-book",
    "category": "advice",
    "question": "What are you curious to try after graduation?",
    "hint": "Work, study, travel, hobbies, or simply taking time.",
    "recommendation": "Retain as optional reflection or closing",
    "followUps": [
      {
        "condition": "If the response mentions next step",
        "question": "What made you interested in it?"
      },
      {
        "condition": "If the response mentions wish complete",
        "question": "Save without another question."
      }
    ]
  },
  {
    "id": "LL-ANN-001",
    "source": "editorial",
    "bookType": "anniversary",
    "category": "love",
    "question": "What did you tell someone about your partner after you first met?",
    "hint": "A friend, sibling, or your own first impression.",
    "followUps": [
      {
        "condition": "If the response mentions first impression",
        "question": "What detail did you tell them about?"
      },
      {
        "condition": "If the response mentions friend",
        "question": "What did they say back?"
      }
    ]
  },
  {
    "id": "LL-ANN-002",
    "source": "editorial",
    "bookType": "anniversary",
    "category": "love",
    "question": "What was an early date or outing that did not go quite as planned?",
    "hint": "A wrong turn, weather, or funny surprise.",
    "followUps": [
      {
        "condition": "If the response mentions date mishap",
        "question": "How did you both react?"
      },
      {
        "condition": "If the response mentions partner",
        "question": "Would you like to hear their version?"
      }
    ]
  },
  {
    "id": "LL-ANN-003",
    "source": "editorial",
    "bookType": "anniversary",
    "category": "love",
    "question": "What is a small detail you remember about your first home together, if applicable?",
    "hint": "Furniture, meals, neighbors, or a favorite corner.",
    "followUps": [
      {
        "condition": "If the response mentions first home",
        "question": "How did you use that spot?"
      },
      {
        "condition": "If the response mentions object",
        "question": "What did you bring with you?"
      }
    ]
  },
  {
    "id": "LL-ANN-004",
    "source": "editorial",
    "bookType": "anniversary",
    "category": "love",
    "question": "What was something you saved up for or worked toward together?",
    "hint": "A trip, home, project, or shared goal.",
    "followUps": [
      {
        "condition": "If the response mentions shared goal",
        "question": "How did you work toward it?"
      },
      {
        "condition": "If the response mentions milestone",
        "question": "What happened when you finally achieved it?"
      }
    ]
  },
  {
    "id": "LL-ANN-005",
    "source": "editorial",
    "bookType": "anniversary",
    "category": "love",
    "question": "What is a meal, place, or song that instantly takes you back to your early years together?",
    "hint": "A restaurant, kitchen, car ride, playlist.",
    "followUps": [
      {
        "condition": "If the response mentions trigger",
        "question": "When did the two of you first encounter it?"
      },
      {
        "condition": "If the response mentions memory",
        "question": "What were you doing together then?"
      }
    ]
  },
  {
    "id": "LL-ANN-006",
    "source": "editorial",
    "bookType": "anniversary",
    "category": "love",
    "question": "What is a funny habit or expression that has become part of your relationship?",
    "hint": "A nickname, running joke, or routine.",
    "followUps": [
      {
        "condition": "If the response mentions habit",
        "question": "When did it first become a running joke?"
      },
      {
        "condition": "If the response mentions phrase",
        "question": "When do you use it now?"
      }
    ]
  },
  {
    "id": "LL-ANN-007",
    "source": "editorial",
    "bookType": "anniversary",
    "category": "love",
    "question": "What is a time you remember being a particularly good team?",
    "hint": "A move, challenge, project, or everyday task.",
    "followUps": [
      {
        "condition": "If the response mentions teamwork",
        "question": "What did each of you do?"
      },
      {
        "condition": "If the response mentions difficulty",
        "question": "What helped you get through it?"
      }
    ]
  },
  {
    "id": "LL-V2-044",
    "source": "editorial",
    "bookType": "anniversary",
    "category": "love",
    "question": "What is a tradition you have created together?",
    "hint": "Meals, outings, annual rituals.",
    "followUps": [
      {
        "condition": "If the response mentions tradition",
        "question": "What prompted you to start it?"
      },
      {
        "condition": "If the response mentions change",
        "question": "How has it evolved?"
      }
    ]
  },
  {
    "id": "LL-ANN-008",
    "source": "editorial",
    "bookType": "anniversary",
    "category": "love",
    "question": "What is an ordinary thing you enjoy doing together these days?",
    "hint": "Coffee, walks, cooking, watching a show.",
    "followUps": [
      {
        "condition": "If the response mentions routine",
        "question": "How did it become part of your day?"
      },
      {
        "condition": "If the response mentions detail",
        "question": "What is your favorite part of it?"
      }
    ]
  },
  {
    "id": "LL-ANN-009",
    "source": "editorial",
    "bookType": "anniversary",
    "category": "love",
    "question": "What is a memory you would love to hear your partner tell in their own words?",
    "hint": "A first meeting, trip, or turning point.",
    "followUps": [
      {
        "condition": "If the response mentions partner memory",
        "question": "What part would you most like to hear their version of?"
      },
      {
        "condition": "If the response mentions invitation",
        "question": "Offer to draft a request for that story."
      }
    ]
  },
  {
    "id": "LL-V2-028",
    "source": "editorial",
    "bookType": "birthday-book",
    "category": "love",
    "question": "What is something you would like to thank [Name] for?",
    "hint": "Help, kindness, time together.",
    "recommendation": "Retain as optional reflection or closing",
    "followUps": [
      {
        "condition": "If the response mentions thanks",
        "question": "What did they actually do that you remember?"
      },
      {
        "condition": "If the response mentions message complete",
        "question": "Save without another question."
      }
    ]
  },
  {
    "id": "LL-AGE-003",
    "source": "editorial",
    "bookType": "birthday-book",
    "category": "photos",
    "question": "What is a photograph of [Name] that captures their personality?",
    "hint": "A candid moment, favorite place, or familiar expression.",
    "followUps": [
      {
        "condition": "If the response mentions photo",
        "question": "What was happening when it was taken?"
      },
      {
        "condition": "If the response mentions personality",
        "question": "What does the photo capture about them?"
      }
    ]
  },
  {
    "id": "LL-AGE-004",
    "source": "editorial",
    "bookType": "birthday-book",
    "category": "advice",
    "question": "What is something [Name] taught you without making it feel like a lesson?",
    "hint": "A skill, habit, or way of treating people.",
    "followUps": [
      {
        "condition": "If the response mentions lesson",
        "question": "When did you watch them do it?"
      },
      {
        "condition": "If the response mentions application",
        "question": "When have you done the same thing yourself?"
      }
    ]
  },
  {
    "id": "LL-AGE-005",
    "source": "editorial",
    "bookType": "birthday-book",
    "category": "love",
    "question": "What is something [Name] has done for years that you hope never changes?",
    "hint": "A meal, call, hobby, or tradition.",
    "followUps": [
      {
        "condition": "If the response mentions long habit",
        "question": "When do they usually do it?"
      },
      {
        "condition": "If the response mentions tradition",
        "question": "Who else has picked it up?"
      }
    ]
  },
  {
    "id": "LL-AGE-006",
    "source": "editorial",
    "bookType": "birthday-book",
    "category": "school",
    "question": "What was [Name] like at your age, as far as you know?",
    "hint": "A story, photo, or something they told you.",
    "followUps": [
      {
        "condition": "If the response mentions account",
        "question": "Who told you about them at that age?"
      },
      {
        "condition": "If the response mentions photo",
        "question": "Is there a picture that helps tell that story?"
      }
    ]
  },
  {
    "id": "LL-AGE-007",
    "source": "editorial",
    "bookType": "birthday-book",
    "category": "love",
    "question": "What is a moment when [Name] surprised you?",
    "hint": "A joke, adventure, unexpected skill, or decision.",
    "followUps": [
      {
        "condition": "If the response mentions surprise",
        "question": "What did they do that you hadn't expected?"
      },
      {
        "condition": "If the response mentions reaction",
        "question": "How did everyone respond?"
      }
    ]
  },
  {
    "id": "LL-V3-001",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "What is the first thing you remember buying with your own money?",
    "hint": "Allowance, birthday money, chores, a paper route.",
    "followUps": [
      {
        "condition": "If the response mentions purchase",
        "question": "What made you want it?"
      },
      {
        "condition": "If the response mentions saving",
        "question": "What do you remember about finally having enough?"
      }
    ]
  },
  {
    "id": "LL-V3-002",
    "source": "editorial",
    "bookType": "core",
    "category": "work",
    "question": "What do you remember doing with your first paycheck?",
    "hint": "A purchase, savings, helping family, a gift.",
    "followUps": [
      {
        "condition": "If the response mentions paycheck",
        "question": "What did you decide to do with it?"
      },
      {
        "condition": "If the response mentions gift",
        "question": "What do you remember about giving it to them?"
      }
    ]
  },
  {
    "id": "LL-V3-003",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "If someone gave you a little spending money as a kid, what would you buy?",
    "hint": "Candy, comics, toys, a local shop.",
    "followUps": [
      {
        "condition": "If the response mentions spending money",
        "question": "Where did you go to spend it?"
      },
      {
        "condition": "If the response mentions treat",
        "question": "What did it cost, if you remember?"
      }
    ]
  },
  {
    "id": "LL-V2-020",
    "source": "editorial",
    "bookType": "core",
    "category": "values",
    "question": "What would your family say is very typical of you?",
    "hint": "Habits, expressions, routines.",
    "followUps": [
      {
        "condition": "If the response mentions typical behavior",
        "question": "When did you last do that?"
      },
      {
        "condition": "If the response mentions family",
        "question": "Who would tell the funniest example?"
      }
    ]
  },
  {
    "id": "LL-CEO-002",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "What was something a parent or caregiver said or did so often that you still remember it?",
    "hint": "A saying, a routine, a funny habit.",
    "followUps": [
      {
        "condition": "If the response mentions parent saying",
        "question": "When would they usually say it?"
      },
      {
        "condition": "If the response mentions habit",
        "question": "Is there a particular moment that captures it?"
      }
    ]
  },
  {
    "id": "LL-CEO-009",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "What is a story that captures what one of your siblings was like as a kid?",
    "hint": "A habit, funny incident, or shared adventure.",
    "followUps": [
      {
        "condition": "If the response mentions sibling story",
        "question": "What did they do that was so typical?"
      },
      {
        "condition": "If the response mentions witness",
        "question": "Who else remembers it?"
      }
    ]
  },
  {
    "id": "LL-CEO-011",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "What was a treat or outing you looked forward to as a kid?",
    "hint": "A snack, a visit, a trip, a special day.",
    "followUps": [
      {
        "condition": "If the response mentions treat",
        "question": "Where did you go to get it?"
      },
      {
        "condition": "If the response mentions person",
        "question": "Who usually took you?"
      }
    ]
  },
  {
    "id": "LL-V2-007",
    "source": "editorial",
    "bookType": "core",
    "category": "school",
    "question": "What music did you listen to when you were young?",
    "hint": "Radio, records, concerts.",
    "proposedVariant": "What song would immediately take you back to your teenage years?",
    "recommendation": "Strengthen / compare variant",
    "followUps": [
      {
        "condition": "If the response mentions music",
        "question": "Where did you usually listen to it?"
      },
      {
        "condition": "If the response mentions song",
        "question": "What memory comes back when you hear it?"
      }
    ]
  },
  {
    "id": "LL-V2-015",
    "source": "editorial",
    "bookType": "core",
    "category": "work",
    "question": "Was there a decision that changed your working life?",
    "hint": "New job, opportunity, change.",
    "followUps": [
      {
        "condition": "If the response mentions career decision",
        "question": "What led up to it?"
      },
      {
        "condition": "If the response mentions consequence",
        "question": "What was the first thing that changed?"
      }
    ]
  },
  {
    "id": "LL-V3-009",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "What is something a child in your life did that made you laugh when you least expected it?",
    "hint": "A remark, misunderstanding, mishap.",
    "followUps": [
      {
        "condition": "If the response mentions child's remark",
        "question": "What was happening when they said it?"
      },
      {
        "condition": "If the response mentions reaction",
        "question": "What did you do to keep from laughing?"
      }
    ]
  },
  {
    "id": "LL-CEO-020",
    "source": "editorial",
    "bookType": "core",
    "category": "values",
    "question": "What could you happily spend an entire afternoon doing?",
    "hint": "A hobby, project, sport, or favorite place.",
    "followUps": [
      {
        "condition": "If the response mentions afternoon activity",
        "question": "How did you first get into it?"
      },
      {
        "condition": "If the response mentions object",
        "question": "What do you use or make while doing it?"
      }
    ]
  },
  {
    "id": "LL-FAMILY-006",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "What was an ordinary family routine that you still remember?",
    "hint": "After-school snacks, Sunday mornings, or phone calls.",
    "followUps": [
      {
        "condition": "If the response mentions routine",
        "question": "Who usually started it?"
      },
      {
        "condition": "If the response mentions detail",
        "question": "What would someone joining you have noticed?"
      }
    ]
  },
  {
    "id": "LL-FAMILY-011",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "Is there a surprising story about how your family came to be where it is today?",
    "hint": "A move, a chance meeting, a new job, or a change of plans.",
    "followUps": [
      {
        "condition": "If the response mentions family move",
        "question": "Who told you about that decision?"
      },
      {
        "condition": "If the response mentions coincidence",
        "question": "What happened as a result?"
      }
    ]
  },
  {
    "id": "LL-V2-051",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "Where has a treasured family object traveled over the years?",
    "hint": "Owners, moves, homes.",
    "followUps": [
      {
        "condition": "If the response mentions object journey",
        "question": "Who had it before its current owner?"
      },
      {
        "condition": "If the response mentions gap",
        "question": "Who might know about that part of its history?"
      }
    ]
  },
  {
    "id": "LL-SCHOOL-009",
    "source": "editorial",
    "bookType": "school-year",
    "category": "school",
    "question": "What would a photo of your everyday school life this year show?",
    "hint": "Your desk, backpack, playground, or favorite spot.",
    "followUps": [
      {
        "condition": "If the response mentions school scene",
        "question": "Who would be in that picture?"
      },
      {
        "condition": "If the response mentions detail",
        "question": "What would it show you doing?"
      }
    ]
  },
  {
    "id": "LL-ANN-010",
    "source": "editorial",
    "bookType": "anniversary",
    "category": "love",
    "question": "What is something you are looking forward to doing together?",
    "hint": "A small ritual, trip, or new experience.",
    "recommendation": "Retain as optional reflection or closing",
    "followUps": [
      {
        "condition": "If the response mentions future activity",
        "question": "What are you most looking forward to about it?"
      },
      {
        "condition": "If the response mentions wish complete",
        "question": "Save without another question."
      }
    ]
  },
  {
    "id": "LL-CAND-003",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "What is a gift you still remember opening as a child?",
    "hint": "Birthday, holiday, handmade gift.",
    "followUps": [
      {
        "condition": "Names gift",
        "question": "Who gave it to you?"
      },
      {
        "condition": "Surprise",
        "question": "What did you do when you opened it?"
      }
    ]
  },
  {
    "id": "LL-CAND-006",
    "source": "editorial",
    "bookType": "baby-book",
    "category": "childhood",
    "question": "What was the most unexpected thing that made [Name] laugh?",
    "hint": "A noise, face, pet, or ordinary object.",
    "followUps": [
      {
        "condition": "Names trigger",
        "question": "How did you discover it?"
      },
      {
        "condition": "Repeated routine",
        "question": "Who else tried it?"
      }
    ]
  },
  {
    "id": "LL-CAND-007",
    "source": "editorial",
    "bookType": "school-year",
    "category": "school",
    "question": "What was a phrase your teacher said so often that the class knew it by heart?",
    "hint": "A greeting, reminder, or funny expression.",
    "followUps": [
      {
        "condition": "Quotes phrase",
        "question": "When would they say it?"
      },
      {
        "condition": "Class reaction",
        "question": "What did everyone do?"
      }
    ]
  },
  {
    "id": "LL-CAND-008",
    "source": "editorial",
    "bookType": "school-year",
    "category": "school",
    "question": "What song would instantly take you back to this school year?",
    "hint": "School events, bus rides, music with friends.",
    "followUps": [
      {
        "condition": "Names song",
        "question": "Where were you usually when you heard it?"
      },
      {
        "condition": "Friend",
        "question": "Who would recognize it too?"
      }
    ]
  },
  {
    "id": "LL-CAND-009",
    "source": "editorial",
    "bookType": "anniversary",
    "category": "love",
    "question": "What is the first meal you remember making or sharing together?",
    "hint": "Home cooking, takeaway, restaurant.",
    "followUps": [
      {
        "condition": "Names meal",
        "question": "What do you remember about that evening?"
      },
      {
        "condition": "Mishap",
        "question": "How did you both react?"
      }
    ]
  },
  {
    "id": "LL-CAND-010",
    "source": "editorial",
    "bookType": "birthday-book",
    "category": "values",
    "question": "What is something [Name] could make, repair or figure out that people came to them for?",
    "hint": "Cooking, tools, sewing, advice, puzzles.",
    "followUps": [
      {
        "condition": "Names skill",
        "question": "When did you see them use it?"
      },
      {
        "condition": "Others learned",
        "question": "Who might be able to demonstrate it?"
      }
    ]
  },
  {
    "id": "LL-CAND-011",
    "source": "editorial",
    "bookType": "core",
    "category": "love",
    "question": "What did you call your grandparents, and do you know how those names came about?",
    "hint": "Nicknames, languages, childhood pronunciation.",
    "followUps": [
      {
        "condition": "Name origin",
        "question": "Who started using it?"
      },
      {
        "condition": "Uncertain origin",
        "question": "Who might know the story?"
      }
    ]
  },
  {
    "id": "LL-CAND-012",
    "source": "editorial",
    "bookType": "core",
    "category": "childhood",
    "question": "What was something you believed as a child that you later found out wasn’t true?",
    "hint": "Family explanations, school, misunderstandings.",
    "followUps": [
      {
        "condition": "Belief",
        "question": "How did you find out the truth?"
      },
      {
        "condition": "Person",
        "question": "Who remembers your reaction?"
      }
    ]
  }
];
