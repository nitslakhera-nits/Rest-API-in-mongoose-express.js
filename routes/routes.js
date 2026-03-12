const express = require('express');
const router = express.Router();
const User = require('../models/users');
const multer = require('multer');
const fs = require('fs');
const path = require('path');


// Set up multer for file uploads
const storage = multer.diskStorage({ //deskstorage is a method of multer to store files on disk
    destination: function (req, file, cb) { // destination is a function that tells where to store the file
        cb(null, './uploads'); // cdb is a callback function. here we are telling to store files in uploads folder
    },
    filename: function (req, file, cb) { // filename is a function that tells how to name the file
        cb(null, file.originalname + '- ' + Date.now() + '-' + file.fieldname);
    }
});
var upload = multer({ storage: storage }).single('image'); //single is a method of multer to upload single file. 'image' is the name of the input field


//-------------Get all users-------------

router.get('/', async (req, res) => {
    try {
        const users = await User.find(); 
        res.render('index', {
            title: 'Home Page',
            users //passing user data to index.ejs
        });
    } catch (err) {
        res.json({ message: err.message });
    }
});


//-------------Insert an user into database-------------
router.post('/add', upload, async (req, res) => {
    try {
        const user = new User({ //here User is a model
            name: req.body.name,
            email: req.body.email,
            phone: req.body.phone,
            image: req.file.filename,
        });

        await user.save();   // ✅ NO callback

        req.session.message = {
            type: 'success',
            message: 'User added successfully!'
        };

        res.redirect('/');
    } catch (err) {
        res.json({
            message: err.message,
            type: 'danger'
        });
    }
});




//------------- user Add page-------------
router.get('/add-user', (req, res) => {
    res.render('add_user', { title: 'Add User' });
});
//------------- About page-------------
router.get("/about", (req, res) => {
    res.render("about", { title: "About Us" });
});

//------------- user Edit page-------------

router.get('/edit/:id', async (req, res) => { // :id is a route parameter
    try {
        const user = await User.findById(req.params.id);
        res.render('edit_user', {
            title: 'Edit User',
            user: user //passing user data to edit_user.ejs
        });
    } catch (err) {
        res.json({ message: err.message });
    }
});



//-------------Update an user-------------
router.post('/update/:id', upload, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.name = req.body.name;
        user.email = req.body.email;
        user.phone = req.body.phone;

        //  If new image uploaded
        if (req.file) {

            // Delete old image (if exists)
            if (user.image) {
                const oldImagePath = path.join(__dirname, '../uploads', user.image);

                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath); // delete old image
                }
            }

            //  Save new image
            user.image = req.file.filename;
        }

        await user.save();

        req.session.message = {
            type: 'success',
            message: 'User updated successfully!'
        };

        res.redirect('/');
    } catch (err) {
        res.status(500).json({
            message: err.message,
            type: 'danger'
        });
    }
});


//-------------Delete an user-------------
router.get('/delete/:id', async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        //  Delete image from uploads folder
        if (user.image) {
            const imagePath = path.join(__dirname, '../uploads', user.image);

            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath); // delete image
            }
        }

        req.session.message = {
            type: 'success',
            message: 'User deleted successfully!'
        };

        res.redirect('/');
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});




module.exports = router;