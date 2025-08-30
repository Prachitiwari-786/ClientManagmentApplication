//dependencies

const express = require('express'); // load the express js framework
const bodyParser = require('body-parser');//middle ware request body -json
const cors = require('cors');//middle ware to allow the cross origin access(front end 4200<->back end 3000)
const mysql = require('mysql2');// node package to connect the mysql db
const bcrypt = require('bcrypt');

const app = express();
const port = 3000;
app.use(cors());//defining the cors for the application
app.use(bodyParser.json());// pareses the json in HTTP request body

//establish connnection with the db
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'client_management'
});

//verify the connectivity
db.connect(err => {
    if (err) {
        console.error('connection failed check the db details ', err)
    }
    else {
        console.log('connection is done with the mysql database')
    }
});

//response statement to check the express hitting the db or not
app.listen(port, () => { console.log('server port is up on 3000') })

//Registering Client
app.post('/addClient', async (req, res) => {
    const { name,
        email,
        address,
        password } = req.body

    bcrypt.hash(password, 10, (err, hash) => {
        if (err) {
            console.error('Hashing error:', err);
            return res.status(500).json({ error: 'Hashing failed' });
        }
        const sql = 'INSERT INTO user_mast (name, email, address, password_hash) VALUES (?, ?, ?, ?)';
        db.query(sql, [name,
            email,
            address,
            hash], (err, result) => {
                if (err) {
                    console.error('Error in adding the client', err);
                    res.status(500).json({ error: 'An error occured' })
                }
                else {
                    console.log("Client successfully registered")
                    res.status(200).json({ message: 'Client added successfully' });
                }
            })
    })
});


// user login logic
app.post('/checkcredentials', (req, res) => {
    const { email, password, ipAddress } = req.body;
    const sql = 'SELECT user_id, password_hash FROM user_mast WHERE email = ?';
    db.query(sql, [email], (err, results) => {
        if (err) {
            console.error('DB error:', err);
            return res.status(500).json({ success: false, message: 'Server error' });
        }

        if (results.length === 0) {
            logLoginAttempt(null, 'FAILURE', ipAddress);
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        const user = results[0];
        bcrypt.compare(password, user.password_hash, (err, isMatch) => {
            if (err) {
                console.error('Bcrypt error:', err);
                return res.status(500).json({ success: false, message: 'Server error' });
            }
            const status = isMatch ? 'SUCCESS' : 'FAILURE';
            logLoginAttempt(user.user_id, status, (req.headers['x-forwarded-for'] || req.socket.remoteAddress));

            if (isMatch) {
                console.log("User loggedIn successfully");
                return res.json({ success: true, userId: user.user_id });
            } else {
                return res.status(401).json({ success: false, message: 'Invalid credentials' });
            }
        });
    });
});

function logLoginAttempt(userId, status, ipAddress) {
    const sql = 'INSERT INTO user_login (user_id, login_status, ip_address) VALUES (?, ?, ?)';
    db.query(sql, [userId, status, ipAddress], (err) => {
        if (err) console.error('Login log error:', err);
    });
}


// user meeting scheduler
app.post('/addMeeting', (req, res) => {
    const { email, topic_name, number_of_attendees, start_time, end_time } = req.body
    console.log("server.js request body :- " + JSON.stringify(req.body));
    const sql = `INSERT INTO user_meeting (user_id, topic_name, number_of_attendees, start_time, end_time)
                 VALUES ((SELECT user_id FROM user_mast WHERE email = ?), ?, ?, ?, ?)`;
    db.query(sql, [email, topic_name, number_of_attendees, start_time, end_time], (err, result) => {
        if (err) {
            console.error('Error in adding the meeting', err);
            res.status(500).json({ error: 'An error occured' })
        }
        else {
            console.log("Meeting successfully scheduled")
            res.status(200).json({ message: 'Meeting added successfully' });
        }
    });
});


//check email already exists
app.post('/checkEmail', (req, res) => {
    const { email } = req.body;
    const sql = 'SELECT EXISTS(SELECT 1 FROM user_mast WHERE email = ?) AS emailExists';
    db.query(sql, [email], (err, results) => {
        if (err) {
            console.error('DB error:', err);
            return res.status(500).json({ success: false, message: 'Server error' });
        }
        // results[0].emailExists will be 1 if exists, 0 if not
        res.json({ emailExists: !!results[0].emailExists });
    });
});