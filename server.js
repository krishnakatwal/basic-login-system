import "dotenv/config";

import express from "express";

import jwt from "jsonwebtoken";

// run the db file to establish a connection to MongoDB
import "./db.js";

import User from "./models/User.js";

import { authMiddleware } from "./authMiddleware.js";

const app = express();

const port = process.env.PORT || 3000;

//A variable for the secret
const secret = process.env.JWT_SECRET;

// how long the token will be valid for (60 seconds)
const expiration = 60;

app.use(express.json());

app.post("/register", async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json(user);
  } catch (e) {
    console.error(e);
    res.status(400).json({ message: "Something went wrong" });
  }
});

app.post("/login", async (req, res) => {
  try {
    // find the user based off the email provided
    const user = await User.findOne({ email: req.body.email });

    // check if we were NOT able to find the document based off the email
    if (!user) {
      return res.status(400).json({ message: "Incorrect email or password" });
    }

    // check the password that was entered
    const correct = await user.isCorrectPassword(req.body.password);

    // check if the password is NOT correct (when hashed, it did not match the saved hashed password)
    if (!correct) {
      return res.status(400).json({ message: "Incorrect email or password" });
    }
    //Creating the playload for the token (that will be send to the client)
    const payload = {
      id: user._id,
      email: user.email,
      username: user.username,
    };
    //Generate the token
    const token = jwt.sign({ data: payload }, secret, {
      expiresIn: expiration,
    });

    // console.log(token);

    res.status(200).json({ token });
  } catch (e) {
    console.error(e);
    res.status(400).json({ message: "Something went wrong" });
  }
});

app.use(authMiddleware);

app.get("/", (req, res) => {
  res.send("Hello World");
});

app.listen(port, () =>
  console.log(`Listening on port: http://localhost:${port}`),
);
