import "dotenv/config";

import OpenAI from "openai";



const client = new OpenAI({

    apiKey: process.env.GOOGLE_API_KEY,

    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"

});



export async function chat(userQuery, userId = "salman", onToken = () => {}) {



  const SYSTEM_PROMPT=`you are an ai assistant made to chat`

  const stream = await client.chat.completions.create({

    model: "gemini-2.0-flash",

    stream: true,

    messages: [

      { role: "system", content: SYSTEM_PROMPT },

      { role: "user", content: userQuery },

    ],

  });



  let fullResponse = "";



  for await (const chunk of stream) {

    const token = chunk.choices[0]?.delta?.content || "";

    if (token) {

      fullResponse += token;

      onToken(token); 

    }

  }



  return fullResponse;

}

