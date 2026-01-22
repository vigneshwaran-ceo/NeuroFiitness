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
    // Guest Mode: No userId dependency
    const { name, email, phone, age, height, weight, goal, workout_place, experience } = req.body;

    // Basic Validation
    if (!email || !name || !phone) {
        return res.status(400).json({ message: 'Name, Email and Phone are required.' });
    }

    try {
        // Save to Database (Guest Application)
        const result = await pool.execute(
            `INSERT INTO applications (email, name, age, height, weight, goal, daily_activity, workout_place, exercise_experience, diet_type, phone_number, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [email, name, age, height, weight, goal, req.body.daily_activity, workout_place, experience, req.body.diet_type, phone, 'pending']
        );

        // SQLite returns insertId as result[0].insertId in the wrapper, or we access it differently depending on DB.
        // The wrapper I saw in db.js returns [{ insertId: this.lastID, affectedRows: this.changes }]
        const applicationId = result[0].insertId;

        // Prepare Email
        const adminEmails = process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',') : ['gkvigneshwaran2007@gmail.com', 'thesasidharan2526l@gmail.com'];
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: adminEmails.join(','), // Send to both admins
            subject: `New Application from ${name}`,
            text: `
                New Application Received!
                
                Name: ${name}
                Email: ${email}
                Phone: ${phone}
                Age: ${age}
                Height: ${height}
                Weight: ${weight}
                Goal: ${goal}
                Daily Activity: ${req.body.daily_activity}
                Workout Place: ${workout_place}
                Diet Type: ${req.body.diet_type}
                Experience: ${experience}
                
                Please login to the admin dashboard to review.
            `
        };

        // Send Email (Optional/Conditional per previous setup)
        /* 
        try {
            await transporter.sendMail(mailOptions);
            console.log('[EMAIL SUCCESS] Notification sent.');
        } catch (emailError) {
            console.error('[EMAIL ERROR] Failed to send email:', emailError.message);
        } 
        */

        res.status(201).json({
            message: 'Application submitted successfully',
            applicationId: applicationId
        });

    } catch (error) {
        console.error('Application submission error:', error);
        res.status(500).json({ message: 'Failed to submit application: ' + error.message });
    }
};
