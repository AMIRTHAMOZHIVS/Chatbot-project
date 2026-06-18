import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import "./App.css";


function App() {


  const [darkMode,setDarkMode] = useState(true);

  const [message,setMessage] = useState("");

  const [typing,setTyping] = useState(false);



  const [chats,setChats] = useState([

    {
      id:1,

      title:"New Chat",

      messages:[

        {
          role:"assistant",
          content:"Hi 👋 I am Gemma AI. Ask me anything!"
        }

      ]

    }

  ]);



  const [activeChat,setActiveChat] = useState(1);



  const currentChat =
  chats.find(chat=>chat.id===activeChat);





  // update messages

  const updateChat=(msg)=>{


    setChats(prev=>

      prev.map(chat=>

        chat.id===activeChat

        ?

        {

          ...chat,

          messages:[

            ...chat.messages,

            msg

          ]

        }


        :

        chat


      )

    );


  };







  // SEND MESSAGE TO GEMMA

  const sendMessage = async()=>{


    if(!message.trim()) return;



    const userText = message;



    updateChat({

      role:"user",

      content:userText

    });



    setMessage("");



    setTyping(true);



    try{


      const response = await fetch(

        "http://localhost:5000/chat",

        {

          method:"POST",


          headers:{

            "Content-Type":"application/json"

          },


          body:JSON.stringify({

            message:userText

          })


        }

      );




      const data = await response.json();




      updateChat({

        role:"assistant",

        content:data.reply

      });



    }


    catch(error){


      updateChat({

        role:"assistant",

        content:
        "❌ Unable to connect to Gemma model."

      });


      console.log(error);


    }



    setTyping(false);


  };








  // NEW CHAT


  const newChat=()=>{


    const id=Date.now();



    setChats([

      ...chats,


      {

        id,

        title:"New Chat",


        messages:[

          {

          role:"assistant",

          content:"New conversation started 🚀"

          }

        ]


      }


    ]);



    setActiveChat(id);


  };








return (



<div className={darkMode ? "app dark":"app light"}>



{/* SIDEBAR */}


<div className="sidebar">


<h2>
🤖 Gemma AI
</h2>



<button onClick={newChat}>

+ New Chat

</button>




<div className="history">


<h4>
History
</h4>



{

chats.map(chat=>(


<div

key={chat.id}


className={

chat.id===activeChat

?

"active chatItem"

:

"chatItem"

}



onClick={()=>setActiveChat(chat.id)}


>


{chat.title}


</div>


))


}



</div>



</div>







{/* CHAT AREA */}



<div className="chat">



<div className="topbar">


<h3>
Gemma Chatbot
</h3>



<button

className="themeBtn"

onClick={()=>setDarkMode(!darkMode)}

>


{

darkMode

?

"☀️"

:

"🌙"


}


</button>



</div>









<div className="messages">



{


currentChat.messages.map((msg,index)=>(


<div

key={index}

className={

msg.role==="user"

?

"message user"

:

"message bot"


}


>



<div className="avatar">


{

msg.role==="user"

?

"👤"

:

"🤖"


}


</div>






<div className="text">



<ReactMarkdown



components={{


code({inline,children,...props}){


return !inline ?



<SyntaxHighlighter

language="javascript"

{...props}

>


{children}


</SyntaxHighlighter>



:



<code>


{children}


</code>


}


}}



>



{msg.content}



</ReactMarkdown>




</div>



</div>



))


}







{

typing &&


<div className="typing">


🤖 Gemma is typing

<span>.</span>
<span>.</span>
<span>.</span>


</div>


}





</div>









<div className="inputBox">


<input


value={message}


placeholder="Message Gemma..."


onChange={(e)=>setMessage(e.target.value)}



onKeyDown={(e)=>{


if(e.key==="Enter")

sendMessage();


}}



 />




<button onClick={sendMessage}>

➤

</button>



</div>





</div>





</div>



);


}


export default App;