const db = require('./config/db');
const bcrypt = require('bcryptjs');

const seedAdmins = async () => {
    const admins = [
        {
            username: 'SASIDHARAN.1',
            email: 'thesasidharan2526l@gmail.com',
            password: 'Sasi@120kg'
        },
        {
            username: 'VIGNESHWARAN.2',
            email: 'gkvigneshwaran2007@gmail.com',
            password: 'Vignesh@Vicky100'
        }
    ];

    try {
        console.log('Seeding admins...');
        // Wait a small moment for db init if needed (though require should trigger it)
        await new Promise(r => setTimeout(r, 1000));

        for (const admin of admins) {
            // Check if admin exists
            const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [admin.email]);

            if (rows.length === 0) {
                const hashedPassword = await bcrypt.hash(admin.password, 10);
                await db.execute(
                    'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
                    [admin.username, admin.email, hashedPassword, 'admin']
                );
                console.log(`Admin ${admin.username} created.`);
            } else {
                console.log(`Admin ${admin.username} already exists.`);
            }
        }
        console.log('Seeding completed.');
    } catch (error) {
        console.error('Seeding error:', error);
    }
};

seedAdmins();
