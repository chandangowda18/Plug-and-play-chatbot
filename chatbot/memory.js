import 'dotenv/config'
import { Memory } from 'mem0ai/oss';
import { OpenAI } from 'openai';
import dotenv from 'dotenv'
dotenv.config()
const client= new OpenAI()

const memory = new Memory({
    version:'v1.1',
    embedder:{
        provider:'openai',
        config:{
            model:'text-embedding-3-small'
        }
    },
    vectorStore:{
        provider:'qdrant',
        config:{
            collectionName:"memories",
            embeddingModelDims:1536,
            host: 'localhost',
            port: 6333,
        }
    },
    llm:{
        provider:"openai",
        config:{
            model:"gpt-4.1-mini"
        }
    }
})

async function chat(query=''){

    const memories= await memory.search(query,{userId:"salman"})
    const memoryContext= memories.results.map((e)=>e.memory).join('\n');

    const SYSTEM_PROMPT=`
    You are an ai assistant chat bot who uses context about user to reply properly

    Context About User:
    ${memoryContext}
    `

    const response= await client.chat.completions.create({
        model:"gpt-4.1-mini",
        messages:[
            {role:"assistant",content:SYSTEM_PROMPT},
            {role:"user", content:query}
        ]
    });
    console.log(`\n\n\nBot:`, response.choices[0].message.content);
    console.log('Adding to memory...');

    await memory.add(
        [
            {role:"user",content:query},
            {role:"assistant", content:response.choices[0].message.content}
        ],
        {userId:"salman"}
    )
}

chat('what is my name');