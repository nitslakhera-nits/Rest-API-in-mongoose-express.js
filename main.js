require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 3000;

//-------------Database Connection-------------
mongoose.connect(process.env.DB_URI);

const db = mongoose.connection;//mongoose.connection gives you the active connection object.
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => {
    console.log('Connected to Database');
});

//-------------Middleware-------------
app.use(express.urlencoded({ extended: false })); // to parse form data/ for getting data from forms
app.use(express.json()); // to parse json data

//-------------Express Session Middleware-------------
app.use(session({
    secret: 'mysecretkey',
    resave: false,
    saveUninitialized: true,
}));

//-------------Global Variables-------------

app.use((req, res, next) => { 
    res.locals.message = req.session.message;
    delete req.session.message;
    next();
});
//-------------Static Folder for Uploads-------------
app.use('/uploads', express.static('uploads'));

// Static folder
app.use(express.static("public")); // For serving static files like CSS, JS, images from 'public' folder

//-------------set template engine-------------
app.set('view engine', 'ejs');// Set EJS as templating engine


//-------------Route prefixes-------------
app.use('/', require('./routes/routes')); //importing route file


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

