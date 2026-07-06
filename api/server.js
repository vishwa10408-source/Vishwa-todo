const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

// ✅ Slack Webhook URL
const webhookURL =
  "YOUR_NEW_SLACK_WEBHOOK_URL";

// ✅ Store daily reminders
let reminders = [];

// ✅ Add Todo + Save Reminder
app.post("/send-slack", async (req, res) => {

  try {

    const { todo, time } = req.body;

    // ✅ save reminder
    reminders.push({
      todo,
      time,
      sentToday: false
    });

    // ✅ immediate slack message
    await axios.post(webhookURL, {
      text: `
 New Todo Added

📝 Task : ${todo}
⏰ Time : ${time}
      `
    });

    res.status(200).json({
      success: true
    });

  } catch (error) {

    res.status(500).json({
      error: error.message
    });
  }
});

// ✅ Check every minute
setInterval(async () => {

  const now = new Date();

  const currentHours =
    String(now.getHours()).padStart(2, "0");

  const currentMinutes =
    String(now.getMinutes()).padStart(2, "0");

  const currentTime =
    `${currentHours}:${currentMinutes}`;

  // ✅ reset daily
  if (
    currentTime === "00:00"
  ) {

    reminders = reminders.map((item) => ({
      ...item,
      sentToday: false
    }));
  }

  // ✅ send daily reminder
  for (const item of reminders) {

    if (
      item.time === currentTime &&
      !item.sentToday
    ) {

      try {

        await axios.post(webhookURL, {
          text: `
⏰ Daily Reminder

📝 Task : ${item.todo}
⏰ Time : ${item.time}
          `
        });

        console.log(
          `Reminder Sent : ${item.todo}`
        );

        item.sentToday = true;

      } catch (error) {

        console.log(error.message);
      }
    }
  }

}, 60000);

app.listen(5000, () => {
  console.log("Server Running 😎");
});