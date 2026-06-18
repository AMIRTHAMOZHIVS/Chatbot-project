const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();


const calculator = require("./tools/calculator");


const app = express();


app.use(cors());
app.use(express.json());




// Gemma API call

async function askGemma(messages){


    const response = await axios.post(

        process.env.GEMMA_API,


        {

            messages: messages,

            temperature:0.1

        },


        {

            headers:{

                Authorization:
                `Bearer ${process.env.GEMMA_KEY}`,

                "Content-Type":
                "application/json"

            }

        }

    );


    return response.data
    .choices[0]
    .message
    .content;


}







app.post("/chat", async(req,res)=>{


try{


    const userMessage = req.body.message;



    let response = await askGemma([


        {

            role:"system",

            content:

`
You are a tool calling AI assistant.

You have one tool:

calculator(expression)



RULES:


If the user asks any mathematical calculation:


Return ONLY:

TOOL: calculator(expression)



Example:


User:
25 * 20


Assistant:
TOOL: calculator(25*20)



Do not explain.

Do not add extra text.

For normal questions answer normally.

`

        },


        {

            role:"user",

            content:userMessage

        }



    ]);








    console.log("\nRAW GEMMA RESPONSE:");

    console.log(response);








    // Remove thinking output

    response = response

    .replace(/<think>[\s\S]*?<\/think>/g,"")

    .replace(/think>[\s\S]*?<\/think>/g,"")

    .replace(/<think>/g,"")

    .replace(/<\/think>/g,"")

    .trim();







    console.log("\nCLEAN RESPONSE:");

    console.log(response);








    // ======================
    // CALCULATOR TOOL
    // ======================



    if(response.includes("TOOL: calculator")){


        console.log(
            "Calculator tool called"
        );



        const match = response.match(

            /TOOL:\s*calculator\((.*?)\)/

        );



        if(match){


            const expression = match[1];



            console.log(
                "Expression:",
                expression
            );



            const result =
            calculator(expression);




            console.log(
                "Calculator Result:",
                result
            );







            // Send result back to Gemma


            response = await askGemma([



                {

                    role:"system",

                    content:

                    `
You are an AI assistant.

Answer the user using the calculator result.

`

                },


                {

                    role:"user",

                    content:userMessage

                },


                {

                    role:"tool",

                    content:

                    `Calculator result: ${result}`

                }



            ]);



        }



    }








    res.json({

        reply:response

    });





}

catch(error){


    console.log(
        "ERROR:",
        error.message
    );



    res.status(500).json({

        error:"Gemma request failed"

    });


}



});









app.listen(5000,()=>{


console.log(
"Backend running on port 5000"
);


});