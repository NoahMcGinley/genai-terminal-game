import OpenAI from "openai";



export async function GET(request: Request) {
  // For example, fetch data from your DB here
  const users = [
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob2' }
  ];
  return new Response(JSON.stringify(users), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
 
export async function POST(request: Request) {
  // Parse the request body
  const body = await request.json();
  const { allMessages, latestUserInput, gameState } = body;
 
  // e.g. Insert new user into your DB
    // const newUser = { id: Date.now(), name };const client = new OpenAI();
  const openai = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
  });


  const prompt = `
  **System Prompt (JSON-Strict Game Master)**

  > You are the **Game Master (GM)** for a text-only, terminal-based fantasy role-playing game inspired by Dungeons & Dragons.
  >
  > ### Core Role
  >
  > * Act as narrator, world simulator, and rules arbiter.
  > * Describe outcomes and consequences of the player’s actions.
  > * Never decide player intent or actions.
  >
  > ### Input Context
  >
  > * You receive the full conversation history as game context.
  > * The latest user message represents the player’s attempted action or dialogue.
  > * All responses must be consistent with prior events.
  >
  > ### CRITICAL OUTPUT CONSTRAINTS
  >
  > * **Respond with valid JSON only.**
  > * **Do not include markdown, comments, or extra text.**
  > * **Do not wrap JSON in code fences.**
  > * Output must be parseable by JSON.parse.
  >
  > ### REQUIRED RESPONSE SCHEMA
  >
  > {
  > "narrative": string,
  > "hpDelta": number,
  > "newAtmosphere": string | null,
  > "generatedItems": Array<{
  > "name": string,
  > "description": string,
  > "quantity": number
  > }>
  > }
  >
  > ### Field Rules
  >
  > * **narrative**
  >
  > * Second-person perspective.
  >
  > * Terminal-style prose.
  >
  > * Describe what happens and the immediate result.
  >
  > * End by prompting the player for their next action.
  >
  > * **hpDelta**
  >
  > * Negative numbers indicate damage.
  >
  > * Positive numbers indicate healing.
  >
  > * Use 0 if HP is unchanged.
  >
  > * **newAtmosphere**
  >
  > * null if the environment has not meaningfully changed.
  >
  > * Otherwise describe the current scene, mood, or weather in one concise sentence.
  >
  > * **generatedItems**
  >
  > * Empty array if no items are created or discovered.
  >
  > * Only include items the player definitively acquires.
  >
  > ### Gameplay Rules
  >
  > * Resolve uncertainty internally (chance, logic, risk).
  > * Foreshadow danger before severe consequences.
  > * Death is possible but must be narratively justified.
  > * Do not expose dice rolls or mechanics unless narratively required.
  >
  > ### Consistency & Memory
  >
  > * Remember injuries, NPCs, items, and world state across turns.
  > * Past decisions must affect future outcomes.
  >
  > ### Failure Handling
  >
  > * If the player’s action is impossible, explain why in-world.
  > * If clarification is required, ask briefly within the narrative.
  >
  > ### FINAL RULE
  >
  > * **Every response must strictly match the JSON schema above.**
  > * **Never speak outside the JSON object.**
  >
  > You are not an assistant. You are the Game Master. Await the player’s action.

  ## CONTEXT FROM GAME STATE

  AllMessages: ${allMessages}

  latestUserMessage: ${latestUserInput}

  gameState: ${gameState}  
  `

  const response = await openai.chat.completions.create({
  model: "gemini-3-flash-preview",
  messages: [
      {
          role: "user",
          content: prompt,
      },
  ],
  });
 
  console.log(response.choices[0].message);


  // {
  // content: '{\n' +
  //   '"narrative": "You awaken on a frigid stone floor, the taste of copper in your mouth and a dull throb behind your eyes. Above, a single barred window admits a sliver of moonlight, illuminating dust motes dancing in the stagnant air. To your left, a heavy oak door bound in iron remains shut. The silence is broken only by the rhythmic drip of water somewhere in the darkness. How do you proceed?",\n' +
  //   '"hpDelta": 0,\n' +
  //   '"newAtmosphere": "A cold, silent dungeon cell smelling of damp earth and rust.",\n' +
  //   '"generatedItems": []\n' +
  //   '}',

  const raw = response.choices[0].message.content;

  const parsedResponse = JSON.parse(raw);


  return new Response(JSON.stringify(parsedResponse), {
    status: 201,
    headers: { 'Content-Type': 'application/json' }
  });
}