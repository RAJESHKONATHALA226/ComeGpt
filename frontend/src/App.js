import React, { useState, useEffect, useRef } from "react";
import axios from "axios";

function App() {

const [message,setMessage] = useState("");
const [chat,setChat] = useState([]);
const [dark,setDark] = useState(true);
const [loading,setLoading] = useState(false);

const chatEndRef = useRef(null);

useEffect(()=>{
 loadHistory();
},[]);

useEffect(()=>{
 chatEndRef.current?.scrollIntoView({behavior:"smooth"});
},[chat]);

const loadHistory = async ()=>{
 const res = await axios.get("http://localhost:5000/api/history");
 setChat(res.data);
};

const sendMessage = async ()=>{

 if(!message) return;

 const userMsg = {
 role:"user",
 text:message
 };

 setChat(prev=>[...prev,userMsg]);

 setMessage("");
 setLoading(true);

 try{

 const res = await axios.post(
 "http://localhost:5000/api/chat",
 {message:userMsg.text}
 );

 const botMsg = {
 role:"assistant",
 text:res.data.reply
 };

 setChat(prev=>[...prev,botMsg]);

 }catch(err){
 console.log(err);
 }

 setLoading(false);
};

const uploadPDF = async (e)=>{

 const formData = new FormData();
 formData.append("file",e.target.files[0]);

 await axios.post(
 "http://localhost:5000/api/upload",
 formData
 );

 alert("PDF Uploaded");
};

return(

<div className={dark ? "dark" : ""}>

<div className="flex h-screen bg-gray-100 dark:bg-gray-900">

{/* Sidebar */}

<div className="w-64 bg-gray-800 text-white flex flex-col">

<div className="p-4 text-xl font-bold border-b border-gray-700">
ComeGPT
</div>

<button
  onClick={() => window.location.reload()}
  className="m-4 bg-gray-700 hover:bg-gray-600 p-2 rounded"
>
  + New Chat
</button>
<div className="flex-1 overflow-y-auto px-3">

{chat.map((c,i)=>(
<div key={i} className="text-sm p-2 hover:bg-gray-700 rounded truncate">
{c.text?.slice(0,30)}
</div>
))}

</div>

<div className="p-4 border-t border-gray-700 flex justify-between">

<label className="cursor-pointer">
upload PDF
<input
type="file"
hidden
onChange={uploadPDF}
/>
</label>

<button
onClick={()=>setDark(!dark)}
>
{dark ? "☀️" : "🌙"}
</button>

</div>

</div>

{/* Main Chat */}

<div className="flex flex-col flex-1">

{/* Chat messages */}

<div className="flex-1 overflow-y-auto p-6 space-y-4">

{chat.map((c,i)=>(
<div
key={i}
className={`max-w-xl p-3 rounded-lg ${
c.role==="user"
? "ml-auto bg-blue-500 text-white"
: "bg-gray-200 dark:bg-gray-700 dark:text-white"
}`}
>
{c.text}
</div>
))}

{loading && (
<div className="bg-gray-200 dark:bg-gray-700 p-3 rounded-lg w-fit">
AI is typing...
</div>
)}

<div ref={chatEndRef}></div>

</div>

{/* Input */}

<div className="border-t border-gray-300 dark:border-gray-700 p-4">

<div className="flex gap-2">

<input
className="flex-1 p-3 rounded-lg border dark:bg-gray-800 dark:text-white"
value={message}
onChange={(e)=>setMessage(e.target.value)}
placeholder="Send a message..."
onKeyDown={(e)=>{
 if(e.key==="Enter") sendMessage();
}}
/>

<button
onClick={sendMessage}
className="bg-green-500 hover:bg-green-600 text-white px-5 rounded-lg"
>
Send
</button>

</div>

</div>

</div>

</div>

</div>

);

}

export default App;