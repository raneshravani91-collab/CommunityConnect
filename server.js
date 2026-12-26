
const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

// ================= DATA STORAGE =================

const dataFolder = path.join(__dirname, "data");
const feedbackFile = path.join(dataFolder, "feedback.json");

if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder, { recursive: true });
}

if (!fs.existsSync(feedbackFile)) {
    fs.writeFileSync(feedbackFile, "[]");
}

// ================= MIDDLEWARE =================

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ================= BACKEND HEALTH CHECK =================

app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "Backend is working!"
    });
});

// ================= API TEST =================

app.get("/api/test", (req, res) => {
    res.send("API ROUTES ARE WORKING!");
});

// ================= SUBMIT FEEDBACK =================

app.post("/api/feedback", (req, res) => {

    const { name, email, topic, message } = req.body;

    if (!topic || !message) {
        return res.status(400).json({
            message: "Topic and message are required."
        });
    }

    try {

        const existingFeedback = JSON.parse(
            fs.readFileSync(feedbackFile, "utf8")
        );

        const feedback = {
            id: Date.now(),
            name: name || "Anonymous",
            email: email || "",
            topic,
            message,
            date: new Date().toISOString()
        };

        existingFeedback.push(feedback);

        fs.writeFileSync(
            feedbackFile,
            JSON.stringify(existingFeedback, null, 2)
        );

        res.status(201).json({
            message: "Feedback saved successfully!"
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to save feedback."
        });

    }

});

// ================= ADMIN FEEDBACK API =================

app.get("/api/admin/feedback", (req, res) => {

    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
        return res.status(503).json({
            message: "Admin password is not configured."
        });
    }

    const enteredPassword = req.headers["x-admin-password"];

    if (enteredPassword !== adminPassword) {
        return res.status(401).json({
            message: "Incorrect admin password."
        });
    }

    try {

        const feedback = JSON.parse(
            fs.readFileSync(feedbackFile, "utf8")
        );

        res.json({
            total: feedback.length,
            feedback: feedback
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to load feedback."
        });

    }

});

// ================= START SERVER =================

app.listen(PORT, () => {
    console.log(`Website running at http://localhost:${PORT}`);
});
