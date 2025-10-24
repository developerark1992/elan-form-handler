import express from "express";
import multer from "multer";
import nodemailer from "nodemailer";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config(); // ✅ Load variables from .env

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ POST endpoint for the proxy
app.post("/send-consultation", upload.single("prescription"), async (req, res) => {
  const data = req.body;
  const file = req.file;

  try {
    // 📨 Gmail Transporter (secure using App Password)
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });

    // 🧾 Email Content
    const mailOptions = {
      from: `"Elan Pharmacy" <${process.env.GMAIL_USER}>`,
      to: process.env.GMAIL_USER,
      subject: `New Consultation Request from ${data.full_name || "Unknown Patient"}`,
      text: `
Full name: ${data.full_name}
Date of Birth / Age: ${data.dob}
Gender: ${data.gender}
Email: ${data.email}
Phone: ${data.phone}
Address: ${data.address}

Health Concern / Symptoms:
${data.concern}

Preferred Consultation Date: ${data.consultation_date}
Preferred Consultation Time: ${data.consultation_time}
Preferred Contact Time: ${data.preferred_contact}

GP / Doctor Details: ${data.doctor}
      `,
      attachments: file
        ? [
            {
              filename: file.originalname,
              content: file.buffer,
            },
          ]
        : [],
    };

    // 🚀 Send Email
    await transporter.sendMail(mailOptions);

    console.log("✅ Email sent successfully!");
    res.status(200).json({
      success: true,
      message: "Consultation form received and email sent!",
    });
  } catch (err) {
    console.error("❌ Email send error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to send email.",
      error: err.message,
    });
  }
});

// ✅ Test route
app.get("/", (req, res) => res.send("Elan Form Handler backend is live 🚀"));

// ✅ Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));