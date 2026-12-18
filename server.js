//1. initialise the express
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 5000;

//2. all our app is going to use json
app.use(express.json());

// 3. Enable CORS
const corsOption = {
    origin: ["http://localhost:3000"],
    credentials: true,
    methods: ["GET", "POST", "FETCH", "DELETE"]
};

app.use(cors(corsOption));


 // 4. Connect to MongoDB
mongoose.connect("mongodb://localhost:27017/smart-study-planner")
.then(() => {
    console.log("MongoDB connected successfully!");

    // Start server after MongoDB connection
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
})
.catch(err => console.log(err));

//users
//5. Create database Schema
const userSchema = new mongoose.Schema({
    userId:Number,
    name: String,
    email: String,
    password: String
});

//6. Create User Model
const User = mongoose.model("User", userSchema);

// 7. Health Check
app.get("/", (req, res) => {
    res.send("Smart Study Planner is running successfully!");
});

// 8. Add User
app.post("/users", async (req, res) => {
    const user = new User(req.body);
    const result = await user.save();
    console.log(result);
    res.send("User saved successfully");
});

// 9. Fetch All Users
app.get("/users", async (req, res) => {
    const output = await User.find().select("-password");
    res.send(output);
});

// 10. Fetch User by ID
app.get("/users/:id", async (req, res) => {
    const user = await User.findOne({
        userId: Number(req.params.id)
    }).select("-password");

    if (!user) {
        return res.status(404).json({
            error: "User not found"
        });
    }

    res.send(user);
});

// 11. Delete User by ID
app.delete("/users/:id", async (req, res) => {
    const user = await User.findOneAndDelete({
        userId: Number(req.params.id)
    });

    if (!user) {
        return res.status(404).json({
            error: "User not found"
        });
    }

    res.json({
        message: "User deleted successfully"
    });
});


//session
// 5. Create Session Schema
const sessionSchema = new mongoose.Schema({
  sessionId: {
    type: Number,
    unique: true
,
userId: {
    type: Number,
    required: true
}
    },
    subject: String,
    topic: String,
    date: Date,
    duration: Number,
    reminder: String,
    status: {
        type: String,
        default: "Pending"
    }
});

// 6. Create Session Model
const Session = mongoose.model("Session", sessionSchema);

// 7. Add Study Session
app.post("/sessions", async (req, res) => {
    try {
        const session = new Session(req.body);

        const result = await session.save();

        res.status(201).json({
            message: "Session added successfully",
            session: result
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 8. Fetch All Sessions
app.get("/sessions", async (req, res) => {
    const output = await Session.find();
    res.send(output);
});

// 9. Fetch Sessions by User ID
app.get("/sessions/user/:userId", async (req, res) => {
    const output = await Session.find({
        userId: Number (req.params.userId)
    });

    res.send(output);
});

// 10. Fetch Session by ID
app.get("/sessions/:id", async (req, res) => {
    const session = await Session.findById(req.params.id);
    sessionId: Number(req.params.id)

    if (!session) {
        return res.status(404).json({
            error: "Session not found"
        });
    }

    res.send(session);
});

// 11. Update Study Session
app.put("/sessions/:id", async (req, res) => {
    try {
        const result = await Session.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!result) {
            return res.status(404).json({
                error: "Session not found"
            });
        }

        res.json({
            message: "Session updated successfully",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

//12.delete study session
app.delete("/sessions/:id", async (req, res) => {
    try {
        const result = await Session.findOneAndDelete({
            sessionId: Number(req.params.id)
        });

        if (!result) {
            return res.status(404).json({
                error: "Session not found"
            });
        }

        res.json({
            message: "Session deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// 13. Mark Session as Completed
app.patch("/sessions/:id", async (req, res) => {
    try {
        const result = await Session.findByIdAndUpdate(
            req.params.id,
            { status: "Completed" },
            { new: true }
        );

        if (!result) {
            return res.status(404).json({
                error: "Session not found"
            });
        }

        res.json({
            message: "Session completed successfully",
            session: result
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
