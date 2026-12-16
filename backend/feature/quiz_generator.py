def generate_quiz(subject: str, topic: str = "", num_questions: int = 5, difficulty: str = "MEDIUM") -> dict:
    clean_subject = (subject or "General Studies").strip()
    clean_topic = (topic or f"{clean_subject} Fundamentals").strip()
    level = (difficulty or "MEDIUM").upper()
    if level not in ("EASY", "MEDIUM", "HARD"):
        level = "MEDIUM"

    try:
        count = int(num_questions)
    except (TypeError, ValueError):
        count = 5
    count = max(1, min(count, 10))

    templates = [
        {
            "q": f"In {clean_subject}, what is the primary focus of '{clean_topic}'?",
            "options": [
                f"Core principles and practical application of {clean_topic}",
                "Unrelated administrative record formatting",
                "Ignoring foundational definitions and examples",
                "Manual ledger archiving without validation",
            ],
            "answer": "A",
            "explanation": f"'{clean_topic}' in {clean_subject} centers on understanding core concepts and applying them accurately.",
        },
        {
            "q": f"Which approach best helps verify understanding of '{clean_topic}' in {clean_subject}?",
            "options": [
                "Memorizing only without solving examples",
                "Practicing problem sets and reviewing mistakes",
                "Skipping revision before assessments",
                "Guessing answers without checking logic",
            ],
            "answer": "B",
            "explanation": "Active practice and reviewing errors build reliable mastery over a topic.",
        },
        {
            "q": f"When applying '{clean_topic}' under {level} difficulty in {clean_subject}, what should you check first?",
            "options": [
                "Given conditions, constraints, and key definitions",
                "Color themes of the document",
                "File creation timestamps",
                "Random unrelated formulas",
            ],
            "answer": "A",
            "explanation": "Identifying given inputs and constraints prevents misapplying rules or formulas.",
        },
        {
            "q": f"What is a common mistake students make while studying '{clean_topic}' in {clean_subject}?",
            "options": [
                "Testing edge cases and exceptions",
                "Rushing through steps without verifying assumptions",
                "Summarizing key takeaways in own words",
                "Connecting concepts with clear examples",
            ],
            "answer": "B",
            "explanation": "Overlooking edge cases or assumptions often leads to avoidable errors.",
        },
        {
            "q": f"How can you best summarize '{clean_topic}' for quick exam revision in {clean_subject}?",
            "options": [
                "Keep a concise checklist of key rules and examples",
                "Leave notes unorganized with no headings",
                "Avoid reviewing weak areas",
                "Rely solely on last-minute cramming",
            ],
            "answer": "A",
            "explanation": "Concise summaries with key rules and examples make revision fast and effective.",
        },
    ]

    questions = []
    for idx in range(count):
        tpl = templates[idx % len(templates)]
        q_num = idx + 1
        suffix = "" if idx < len(templates) else f" (Set {q_num})"
        questions.append(
            {
                "id": q_num,
                "question": f"{tpl['q']}{suffix}",
                "options": {
                    "A": tpl["options"][0],
                    "B": tpl["options"][1],
                    "C": tpl["options"][2],
                    "D": tpl["options"][3],
                },
                "correct_option": tpl["answer"],
                "explanation": tpl["explanation"],
            }
        )

    return {
        "subject": clean_subject,
        "topic": clean_topic,
        "difficulty": level,
        "total_questions": len(questions),
        "questions": questions,
    }