# PROJECT DEFINITION — SLANGDAILY

(Owner's product specification, as provided on 2026-12-13.)

## 1. Project Overview
SlangDaily is a mobile-oriented English learning and practice platform designed to help intermediate and upper-intermediate English learners understand and naturally use modern English slang, Gen Z expressions, internet language, and informal conversational structures.

The platform focuses on practical, real-world English rather than traditional vocabulary memorization or academic language learning.

Its primary objective is to bridge the gap between knowing English grammatically and understanding how people actually communicate in everyday conversations, social interactions, and digital environments.

The application should function as a lightweight, accessible, and practical learning companion.

## 2. Target Audience
The primary target audience consists of:
- B2-level and above English learners.
- People who understand conventional English but struggle with informal and natural conversations.
- Learners interested in Gen Z vocabulary, internet culture, and social media expressions.
- People who want to sound more natural and confident when communicating in English.
- Users who want to understand informal expressions used by native and fluent English speakers.

The platform is not intended to teach basic English grammar or beginner vocabulary. Its focus is helping users improve their conversational fluency, contextual understanding, and practical vocabulary.

## 3. Core Learning Philosophy
The learning experience must follow a simple principle: **Discover → Understand → Observe → Practice → Remember**

Every expression should be presented in a meaningful context rather than as an isolated vocabulary item. The user should be able to:
1. Discover a new expression.
2. Understand its Turkish meaning and English explanation.
3. Understand when, why, and how it is used.
4. Observe realistic conversational examples.
5. Practice using the expression independently.
6. Track their learning progress and revisit previously studied expressions.

The application should prioritize contextual learning, practical usage, and retention.

## 4. Main Application Components
The application is logically organized into five primary sections.

### 4.1 Daily Learn
The primary learning section. Every day, users receive approximately 4–5 new learning items.

Content categories include:
- Slang Expressions
- Gen Z Expressions
- Social Media & Internet Expressions
- Natural Conversational Sentence Structures

Each learning item should contain:
- Unique expression ID.
- English expression.
- Turkish meaning.
- English definition or explanation.
- Category.
- Difficulty level where appropriate.
- Usage context.
- Communication tone (casual, sarcastic, ironic, humorous, etc.).
- Real-life conversational examples.
- Similar or related expressions where relevant.

**Real-Life Usage.** Each expression should include a realistic conversation between two people. The conversations should reflect natural communication rather than artificial textbook examples.

Example:
- Expression: "Lowkey"
- Meaning: Biraz, gizliden gizliye, aslında çok belli etmeden.
- Context: Informal conversations between friends.
- Example conversation:
  - Person A: I lowkey wanna go home.
  - Person B: Same, this party is getting boring.

The conversation should demonstrate the expression's actual meaning and contextual usage.

Users must be able to mark each expression as **Learned** or **Not Learned**. Learning status must be saved and maintained between sessions.

### 4.2 Explore
A searchable and categorized expression library. The initial content database should contain at least 300 researched and validated expressions.

Suggested categories:
- Everyday Slang
- Gen Z Expressions
- Social Media & Internet Slang
- Dating & Relationships
- Friends & Social Life
- Reactions & Emotions
- Gaming & Online Culture
- Natural Sentence Structures

Users should be able to:
- Browse all available expressions.
- Search by expression or keyword.
- Filter by category.
- Filter by learning status.
- Access expression details.
- Navigate between related expressions.

The library must distinguish between frequently used everyday slang, platform-specific internet slang, and expressions that are becoming outdated. Avoid presenting outdated, fabricated, or contextually incorrect expressions as current language.

### 4.3 My Vocabulary
A personalized vocabulary management section. Its purpose is to allow users to manage and revisit their learning content.

The section should contain two primary lists:
- **Learned:** expressions marked as learned; previously studied expressions; saved learning progress.
- **Not Learned:** expressions not yet marked as learned; expressions the user wants to revisit.

Additional functionality:
- Add or remove favorites.
- Change learning status.
- Review previously learned expressions.
- Access detailed explanations and examples.

Learning status and favorites are separate concepts and must be managed independently.

### 4.4 Practice — AI Conversational Learning
The interactive practice section. This component is designed for users who:
- Do not fully understand an expression.
- Understand an expression but cannot use it naturally.
- Want to practice conversational English.
- Want to improve their confidence in informal communication.

The AI assistant should behave like a friendly conversational practice partner, not a strict language examiner.

**Interaction Philosophy.** The chatbot should:
- Use natural, friendly, and supportive language.
- Avoid intimidating or overly academic explanations.
- Adapt its responses to the user's language level.
- Explain unfamiliar expressions when necessary.
- Provide corrections without making the user uncomfortable.
- Encourage users to construct their own sentences.
- Prefer concise explanations over unnecessarily long responses.

Turkish explanations should be available when users need additional clarification.

**Practice Modes**
- **A. Free Chat:** Users can have informal English conversations with the AI assistant. The AI should naturally introduce relevant vocabulary and conversational expressions when appropriate.
- **B. Expression Practice:** Users select a specific expression and practice using it in a contextual conversation. The AI should encourage the user to use the selected expression naturally.
- **C. Quick Challenge:** The AI presents a short real-life scenario and asks the user to respond using an appropriate expression.

**Feedback Logic.** After a user responds, the assistant should evaluate:
- Whether the expression was used correctly.
- Whether the expression fits the conversational context.
- Whether the sentence sounds natural.
- Whether there is a more natural alternative.

Feedback should be constructive, concise, and practical. The assistant must not falsely praise incorrect usage. It should explain mistakes in a supportive manner.

### 4.5 Progress
A lightweight learning progress section. Its purpose is to help users understand their learning activity and maintain motivation.

Suggested metrics:
- Total learned expressions.
- Total unlearned expressions.
- Daily learning activity.
- Weekly learning progress.
- Learning streak.
- Practice activity.

Statistics must be calculated from actual user activity rather than simulated or hardcoded values.

## 5. Core Application Logic
The application should operate around three independent but connected data domains.

**A. Expression Content.** Contains the central expression database. Each expression should have a stable unique ID and structured content. The expression database is shared across users and should not be duplicated for individual learning progress.

**B. User Learning Data.** Contains user-specific information: expression learning status; favorite expressions; daily learning activity; learning history; practice history where applicable. User-specific information must be associated with the corresponding expression ID.

**C. AI Practice Data.** Contains the information required for conversational practice: current conversation context; selected expression when using Expression Practice; practice mode; user responses; relevant feedback. AI conversation history should be logically separated from the static expression database.

## 6. Daily Learning Logic
The daily learning system should:
1. Identify the expressions assigned to the current learning day.
2. Present approximately 4–5 expressions.
3. Avoid unnecessarily repeating previously presented content.
4. Track which expressions the user has marked as learned.
5. Maintain learning progress across sessions.
6. Provide access to previous daily learning content.

Daily content selection should prioritize variety across expression categories. A user should not lose previously learned content when a new day begins.

The daily learning system must distinguish between: expressions assigned for a specific day; expressions marked as learned; expressions available in the complete library. These are separate states.

## 7. Content Quality and Research Requirements
The initial content target is a minimum of 300 expressions. Content must be researched and validated before being included in the learning database.

Each expression should be evaluated for: authenticity; actual usage in everyday communication; relevance to contemporary English; correct Turkish meaning; contextual accuracy; appropriate conversational examples; usage frequency or popularity where verifiable.

Expressions should not be artificially labeled B2 simply because the application targets B2 learners. The platform should distinguish between language proficiency level, expression complexity, and slang usage.

Where appropriate, expressions should include usage warnings, such as: Informal; Potentially offensive; Region-specific; Outdated or declining; Context-dependent.

The goal is to teach users not only what an expression means but also when it is appropriate to use it.

## 8. User Experience and Component Responsibilities
The application should follow a simple and predictable interaction model. Each component should have a clearly defined responsibility.

Logical component groups:
- **Learning Components:** Daily Expression Item; Expression Details; Translation and Explanation; Conversation Example; Learning Status Control.
- **Discovery Components:** Expression Library; Category Filtering; Search; Related Expressions.
- **Personal Learning Components:** Learned Expressions; Not Learned Expressions; Favorites; Learning History.
- **Practice Components:** Chat Conversation; Message Input; AI Response; Practice Mode Selection; Contextual Feedback; Expression Selection.
- **Progress Components:** Learning Statistics; Daily Activity; Weekly Summary; Learning Streak.

Components should reuse the same underlying expression data instead of maintaining separate copies of the same information. For example, marking an expression as learned in Daily Learn must also update its status in My Vocabulary and relevant Progress calculations.

## 9. Product Scope and Development Philosophy
The initial release should prioritize a functional and coherent MVP. The objective is not to build a complex language-learning ecosystem.

The first version should focus on:
1. A structured database containing at least 300 expressions.
2. Daily learning with 4–5 expressions.
3. Turkish meanings and contextual explanations.
4. Realistic two-person conversations.
5. Learned / Not Learned functionality.
6. Searchable expression library.
7. Personalized vocabulary management.
8. AI-powered conversational practice.
9. Basic learning progress tracking.

Avoid unnecessary features, complicated gamification systems, social networking functionality, and excessive configuration options. Every feature must contribute directly to the primary learning objective.

## 10. General Product Principles
All future development decisions should follow these principles:
- Simplicity over unnecessary complexity.
- Practical learning over passive memorization.
- Contextual understanding over isolated translations.
- Natural conversational English over textbook examples.
- Consistent data management.
- Clear separation of content and user-specific information.
- Friendly and accessible learning interactions.
- Efficient AI usage and controlled token consumption.
- Maintainable and extensible application logic.

The application should remain modular enough to support future features without making the initial MVP unnecessarily complicated.

## 11. Expected Product Outcome
The final product should enable a user to enter the application, discover a small number of relevant expressions every day, understand their meanings and real-world usage, practice them through natural conversations, and track their progress over time.

**Core Product Promise:** "Understand the English people actually use. Learn the expressions, get the context, and start using them naturally."
