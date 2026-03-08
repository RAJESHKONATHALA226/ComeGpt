const express = require("express");
const cors = require("cors");
const axios = require("axios");
const mongoose = require("mongoose");
const multer = require("multer");
const pdf = require("pdf-parse");
const fs = require("fs");

const Chat = require("./models/Chat");

const app = express();

app.use(cors());
app.use(express.json());

/* MongoDB Connection */

mongoose.connect(
"mongodb://127.0.0.1:27017/ollama_chat",
{
useNewUrlParser:true,
useUnifiedTopology:true
}
).then(()=>{
console.log("MongoDB Connected");
});

/* File Upload Setup */

const upload = multer({
dest:"uploads/"
});

let pdfText = "";

/* Upload PDF */

app.post("/api/upload",
upload.single("file"),
async(req,res)=>{

try{

const buffer = fs.readFileSync(req.file.path);

const data = await pdf(buffer);

pdfText = data.text;

res.json({
message:"PDF uploaded successfully"
});

}catch(err){

console.log(err);

res.status(500).json({
error:"PDF processing failed"
});

}

});

/* Chat API */

app.post("/api/chat", async(req,res)=>{

const message = req.body.message;

try{

const prompt = `
Use the following document if relevant:

${pdfText}

User Question:
${message}
`;

const response = await axios.post(
"http://localhost:11434/api/generate",
{
model: "tinyllama"
prompt:prompt,
stream:false
}
);

const reply = response.data.response;

/* Save user message */

await Chat.create({
role:"user",
text:message
});

/* Save AI response */

await Chat.create({
role:"assistant",
text:reply
});

res.json({
reply
});

}catch(err){

console.log(err);

res.status(500).json({
error:"LLM error"
});

}

});

/* Chat History */

app.get("/api/history", async(req,res)=>{

const chats = await Chat
.find()
.sort({createdAt:1});

res.json(chats);

});

/* Server */

app.listen(5000,()=>{
console.log("Server running on port 5000");
});