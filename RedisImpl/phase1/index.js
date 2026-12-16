import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import User from "./model/user.model.js";
dotenv.config();


const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json())

app.get("/", (req, res) =>{

   return res.send("Hello world")

})


app.post("/create", async (req, res) =>{

    const {name, email, password} = req.body;
    const user = await User.create({

        name, email, password
    })

    res.json(200).json({user})
})

app.post("/get", async (req, res) =>{

    const user = await User.find({})

    res.json(user)
})



app.listen(PORT, () => {
    connectDB()
    console.log("Server is running on port " + PORT);
});