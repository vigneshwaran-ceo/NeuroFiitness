const pool = require('../config/db');
const nodemailer = require('nodemailer');
const PDFDocument = require('pdfkit');

// Configure Email Transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

exports.getPackages = async (req, res) => {
    const { type } = req.query; // 'weight_loss' or 'weight_gain'

    try {
        let query = 'SELECT * FROM packages';
        const params = [];

        if (type) {
            query += ' WHERE type = ?';
            params.push(type);
        }

        const [rows] = await pool.query(query, params);
        res.json(rows);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.selectPackage = async (req, res) => {
    const { packageId, applicationId } = req.body;

    if (!applicationId) {
        return res.status(400).json({ message: 'Application ID is required.' });
    }

    try {
        // 1. Fetch Application Details
        const [appRows] = await pool.query('SELECT * FROM applications WHERE id = ?', [applicationId]);
        const application = appRows[0];

        if (!application) {
            return res.status(404).json({ message: 'Application not found. Please complete profile first.' });
        }

        // 2. Fetch Package Details
        const [pkgRows] = await pool.query('SELECT * FROM packages WHERE id = ?', [packageId]);
        const pkg = pkgRows[0];

        if (!pkg) {
            return res.status(404).json({ message: 'Package not found' });
        }

        // 3. Generate PDF
        const doc = new PDFDocument();
        const buffers = [];
        doc.on('data', buffers.push.bind(buffers));

        // PDF Content
        doc.fontSize(25).text('Neuro Fitness - New Client', { align: 'center' });
        doc.moveDown();

        doc.fontSize(16).text('Client Details:');
        doc.fontSize(12).text(`Name: ${application.name}`);
        doc.text(`Email: ${application.email}`);
        doc.text(`Phone: ${application.phone_number}`);
        doc.text(`Age: ${application.age}`);
        doc.text(`Height: ${application.height} cm`);
        doc.text(`Weight: ${application.weight} kg`);
        doc.text(`Goal: ${application.goal}`);
        doc.text(`Workout Preference: ${application.workout_place}`);
        doc.moveDown();

        doc.text('Experience/Injuries:');
        doc.text(application.exercise_experience || 'None');
        doc.moveDown();

        doc.fontSize(16).text('Selected Package:');
        doc.fontSize(12).text(`Package Name: ${pkg.name}`);
        doc.text(`Price: ₹${pkg.price}`);
        doc.text(`Duration: ${pkg.duration_months} Month(s)`);
        doc.text(`Type: ${pkg.type}`);
        doc.moveDown();

        doc.end();

        // Wait for PDF to finish
        const pdfData = await new Promise((resolve) => {
            doc.on('end', () => {
                const pdfData = Buffer.concat(buffers);
                resolve(pdfData);
            });
        });

        // 4. Send Email
        // CHECK: If using placeholder password, skip actual sending to avoid crash
        if (process.env.EMAIL_PASS === 'your_email_password') {
            console.log('===========================================================');
            console.log('[DEV MODE] Email sending SKIPPED (Default password detected)');
            console.log(`To: gkvigneshwaran2007@gmail.com, thesasidharan2526l@gmail.com`);
            console.log(`Subject: New Client Registration - ${application.name}`);
            console.log('[DEV MODE] To enable real emails, update EMAIL_PASS in .env');
            console.log('===========================================================');
        } else {
            const receivers = process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',') : ['gkvigneshwaran2007@gmail.com', 'thesasidharan2526l@gmail.com'];

            const mailOptions = {
                from: `"NeuroFitness - ${application.name}" <${process.env.EMAIL_USER}>`,
                to: receivers,
                subject: `New Client Registration - ${application.name}`,
                text: `A new client has selected a package. Please find the details attached.\n\nClient: ${application.name}\nPackage: ${pkg.name}`,
                attachments: [
                    {
                        filename: `${application.name.replace(/\s+/g, '_')}_details.pdf`,
                        content: pdfData
                    }
                ]
            };

            await transporter.sendMail(mailOptions);
            console.log(`[EMAIL SENT] Details for ${application.name} sent to trainers: ${receivers.join(', ')}`);
        }

        res.json({ success: true, message: 'Package details sent to trainers successfully.', applicationId });

    } catch (error) {
        console.error('Select Package Error:', error);
        res.status(500).json({ message: 'Failed to process package selection. ' + error.message });
    }
};
