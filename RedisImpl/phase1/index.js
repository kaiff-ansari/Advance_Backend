import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import User from "./model/user.model.js";
import Redis from "ioredis";
import rateLimitter from "./middleware/ratelimit.js";

dotenv.config();


const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json())

export const redis = new Redis(process.env.REDIS_URL)

app.get("/", (req, res) =>{

   return res.send("Hello world")

})


app.post("/create", async (req, res) =>{

    await redis.del("user:all")
    const {name, email, password} = req.body;
    const user = await User.create({

        name, email, password
    })

    res.json(200).json({user})
})

app.get("/get", rateLimitter, async (req, res) =>{

    const user = await User.find({})

    res.json(user)
})




app.get("/get-with-redis", async (req, res) =>{

    const cachedData = await redis.get("user:all")

    if (cachedData){
        const user = JSON.parse(cachedData)
        return res.json(user);
    }
    const user = await User.find({})

    await redis.set("user:all", JSON.stringify(user))
    return res.json(user);
})

app.post("/send-otp", async (req, res) =>{

    const {email} = req.body;
    const otp = Math.floor(100000+Math.random()*900000).toString();

    await redis.set(`otp:${email}`, otp, "EX",30);
    res.json(otp);


})

app.post("/verify-otp", async (req, res) =>{

    const {email, otp} = req.body;
    const catchedOtp = await redis.get(`otp:${email}`)

    if (!catchedOtp){
        return res.json(404).json({message: "otp not found"})
    }
    
    if (catchedOtp != otp){
        return res.status(400).json({message: "Otp not found "});
    }
    await redis.del(`otp:${email}`)
    res.json({message: "otp verfied"});


})
app.listen(PORT, () => {
    connectDB()
    console.log("Server is running on port " + PORT);
});