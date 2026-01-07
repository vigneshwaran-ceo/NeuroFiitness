const pool = require('../config/db');
const nodemailer = require('nodemailer');

// Reuse existing transporter configuration or create new one
// Ideally this should be a shared utility
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

exports.submitApplication = async (req, res) => {
    const userId = req.user.id; // From auth middleware
    const { name, phone, age, height, weight, goal, workout_place, experience } = req.body;

    // Validate Status Logic if needed, for now default is 'pending'

    try {
        // Save to Database
        const result = await pool.execute(
            `INSERT INTO applications (user_id, name, age, height, weight, goal, workout_place, exercise_experience, phone_number, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, name, age, height, weight, goal, workout_place, experience, phone, 'pending']
        );

        // Get User Details for Email (username, email)
        // We already have userId, but let's query to be sure of current email state if needed, 
        // or just use what we have if auth middleware provides it. 
        // req.user usually from authMiddleware contains minimal info.

        const [userRows] = await pool.query('SELECT username, email FROM users WHERE id = ?', [userId]);
        const user = userRows[0];

        // Prepare Email
        const adminEmails = ['gkvigneshwaran2007@gmail.com', 'thesasidharan2526l@gmail.com'];
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: adminEmails.join(','), // Send to both admins
            subject: `New Application from ${name || user.username}`,
            text: `
                New Application Received!
                
                Name: ${name}
                User Account: ${user.username} (${user.email})
                Phone: ${phone}
                Age: ${age}
                Height: ${height}
                Weight: ${weight}
                Goal: ${goal}
                Workout Place: ${workout_place}
                Experience: ${experience}
                
                Please login to the admin dashboard to review.
            `
        };

        // Send Email
        /* 
           DISABLED AS PER USER REQUEST (Only Package Selection Email is needed)
        try {
            // await transporter.sendMail(mailOptions);
            // Logging for verification as per user request to "check"
            console.log(`[EMAIL ATTEMPT] Sending to: ${adminEmails.join(', ')}`);
            console.log(`[EMAIL CONTENT] Subject: ${mailOptions.subject}`);
            console.log(`[EMAIL CONTENT] Body: ${mailOptions.text}`);

            // Actually try to send if env vars are present, but catch error so app doesn't crash
            await transporter.sendMail(mailOptions);
            console.log('[EMAIL SUCCESS] Email sent successfully.');

        } catch (emailError) {
            console.error('[EMAIL ERROR] Failed to send email:', emailError.message);
            // We still consider the application saved successfully even if email fails
        } 
        */

        res.status(201).json({ message: 'Application submitted successfully' });

    } catch (error) {
        console.error('Application submission error:', error);
        res.status(500).json({ message: 'Failed to submit application: ' + error.message });
    }
};
