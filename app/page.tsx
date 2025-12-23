// 'use client'; // Required for client-side interactivity

// import { useState } from 'react';
// import { postJSON } from './lib/api';


// export default function LikeButton() {
//   const [likes, setLikes] = useState(0);
//   // let likes = 0
//   const formData = "abcd";
//   async function handleClick() {
//     //setLikes(likes + 1); // Update local state
//     // likes += 1
//     await postJSON('/api/ai', formData);
    
//   }

  

  

//   return (
//     <button onClick={handleClick}> 
//       {/* Do not call the function here, just reference it */}
//       Like ({likes})
//     </button>
//   );
// }

import { TerminalGame } from "@/components/terminal-game"

export default function Page() {
  return (
    <div className="min-h-screen bg-black">
      <TerminalGame />
    </div>
  )
}
