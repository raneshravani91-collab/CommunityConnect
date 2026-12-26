
// ================= ADMIN DASHBOARD =================

const feedbackList = document.getElementById("feedbackList");
const totalFeedback = document.getElementById("totalFeedback");
const adminMessage = document.getElementById("adminMessage");
const refreshButton = document.getElementById("refreshFeedback");
const downloadCSV = document.getElementById("downloadCSV");

// Keep password in memory only
let adminPassword = "";

// ================= LOAD FEEDBACK =================

async function loadFeedback() {

    if (!adminPassword) {
        adminPassword = prompt("Enter Admin Password:");

        if (!adminPassword) {
            adminMessage.textContent = "Admin login cancelled.";
            return;
        }
    }

    adminMessage.textContent = "Loading feedback...";

    try {

        const response = await fetch("/api/admin/feedback", {
            method: "GET",
            headers: {
                "x-admin-password": adminPassword
            }
        });

        const result = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                adminPassword = "";
            }

            throw new Error(result.message || "Unable to load feedback.");
        }

        totalFeedback.textContent = result.total;
        feedbackList.replaceChildren();

        if (result.feedback.length === 0) {
            adminMessage.textContent = "No feedback submissions yet.";
            return;
        }

        adminMessage.textContent = "Feedback loaded successfully!";

        result.feedback.forEach(function (item) {

            const card = document.createElement("div");
            card.className = "feedback-card";

            const heading = document.createElement("h3");
            heading.textContent = item.topic;

            const name = document.createElement("p");
            name.textContent = "Name: " + item.name;

            const email = document.createElement("p");
            email.textContent = "Email: " + (item.email || "Not provided");

            const message = document.createElement("p");
            message.textContent = "Message: " + item.message;

            const date = document.createElement("p");
            date.textContent = "Date: " + new Date(item.date).toLocaleString();

            card.append(heading, name, email, message, date);

            feedbackList.appendChild(card);

        });

    } catch (error) {

        totalFeedback.textContent = "0";
        feedbackList.replaceChildren();
        adminMessage.textContent = error.message;

    }
}

// ================= REFRESH FEEDBACK =================

refreshButton.addEventListener("click", function () {
    loadFeedback();
});

// ================= DOWNLOAD FEEDBACK CSV =================

downloadCSV.addEventListener("click", async function () {

    if (!adminPassword) {
        adminPassword = prompt("Enter Admin Password to download feedback:");

        if (!adminPassword) {
            return;
        }
    }

    try {

        const response = await fetch("/api/admin/feedback", {
            method: "GET",
            headers: {
                "x-admin-password": adminPassword
            }
        });

        const result = await response.json();

        if (!response.ok) {

            if (response.status === 401) {
                adminPassword = "";
            }

            throw new Error(result.message || "Unable to download feedback.");
        }

        const headers = [
            "Name",
            "Email",
            "Topic",
            "Message",
            "Date"
        ];

        const rows = result.feedback.map(function (item) {

            return [
                item.name,
                item.email,
                item.topic,
                item.message,
                new Date(item.date).toLocaleString()
            ];

        });

        function escapeCSV(value) {

            return '"' + String(value ?? "").replace(/"/g, '""') + '"';

        }

        const csvContent = [
            headers,
            ...rows
        ].map(function (row) {

            return row.map(escapeCSV).join(",");

        }).join("\r\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "CommunityConnect_Feedback.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        adminMessage.textContent = "Feedback CSV downloaded successfully!";

    } catch (error) {

        alert("Download failed: " + error.message);

    }

});

// ================= INITIAL LOAD =================

loadFeedback();
