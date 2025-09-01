import express from "express";
import getSubmision from "./routes/submissionRoute.js";
import 'dotenv/config';
//create app
const app = express();
app.use(express.json());


const PORT = process.env.PORT;

app.get("/", (req, res) => {
    res.send("Hello");
});

app.use('/api', getSubmision);

app.listen(PORT, () =>{
    console.log(`Listening to port ${PORT}....`);
    
})