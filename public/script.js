
const feedbackForm = document.getElementById("feedbackForm");
const formStatus = document.getElementById("formStatus");

feedbackForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const feedback = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        topic: document.getElementById("topic").value,
        message: document.getElementById("message").value.trim()
    };

    try {
        const response = await fetch("/api/feedback", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(feedback)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Could not submit feedback.");
        }

        formStatus.textContent = "Thank you! Your feedback was submitted successfully.";
        formStatus.style.color = "green";
        feedbackForm.reset();

    } catch (error) {
        formStatus.textContent = "Unable to submit feedback. Please try again.";
        formStatus.style.color = "red";
        console.error(error);
    }
});

// ================= TOPIC SEARCH =================

const topicSearch = document.getElementById("topicSearch");
const topicCards = document.querySelectorAll(".topic-card");
const searchMessage = document.getElementById("searchMessage");

topicSearch.addEventListener("input", function () {

    const searchText = topicSearch.value.toLowerCase().trim();

    let visibleCount = 0;

    topicCards.forEach(function (card) {

        const cardText = card.textContent.toLowerCase();

        if (cardText.includes(searchText)) {

            card.style.display = "";
            visibleCount++;

        } else {

            card.style.display = "none";

        }

    });

    if (searchText === "") {

        searchMessage.textContent = "";

    } else if (visibleCount === 0) {

        searchMessage.textContent = "No matching topics found. Try another keyword.";

    } else {

        searchMessage.textContent =
            visibleCount + " topic(s) found.";

    }

});

// ================= AWARENESS QUIZ FUNCTIONALITY =================

const quizForm = document.getElementById("quizForm");
const quizResult = document.getElementById("quizResult");

quizForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const correctAnswers = {
        q1: "b",
        q2: "a",
        q3: "b",
        q4: "b",
        q5: "a"
    };

    let score = 0;
    let totalQuestions = 5;

    // Check whether all questions are answered
    for (let question in correctAnswers) {

        const selectedAnswer = document.querySelector(
            `input[name="${question}"]:checked`
        );

        if (!selectedAnswer) {
            quizResult.textContent =
                "Please answer all 5 questions before submitting.";

            quizResult.style.background = "#fff3cd";
            quizResult.style.color = "#856404";

            return;
        }

        if (selectedAnswer.value === correctAnswers[question]) {
            score++;
        }
    }

    const percentage = (score / totalQuestions) * 100;

    quizResult.style.background = "#e8f5ef";
    quizResult.style.color = "#174b38";

    quizResult.textContent =
        `Your Score: ${score}/${totalQuestions} (${percentage}%). ` +
        (score === 5
            ? "Excellent! You have outstanding community awareness!"
            : score >= 3
                ? "Good job! Keep learning and improving!"
                : "Keep practising! Every step towards awareness matters.");

});
