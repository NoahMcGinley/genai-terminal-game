"use client"

import type React from "react"
import { postJSON } from '../app/lib/api';
import { useState, useEffect, useRef } from "react"

type Message = {
  type: "narration" | "player" | "system" | "danger" | "prompt"
  text: string
}

type GameState = {
  playerHP: number
  maxHP: number
  location: string
  inventory: string[]
  environment: string
  enemyHP?: number
  enemyName?: string
}

export function TerminalGame() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [gameState, setGameState] = useState<GameState>({
    playerHP: 20,
    maxHP: 20,
    location: "Entrance",
    inventory: ["rusty sword", "torch"],
    environment: "Forest"
  })
  const [isProcessing, setIsProcessing] = useState(false)
  const outputRef = useRef<HTMLDivElement>(null)

  console.log("SDFJKSDFJSDKF")

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [messages])


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isProcessing) return

    setIsProcessing(true)

    // Add player input to messages
    setMessages((prev) => [...prev, { type: "player", text: `> ${input}` }])

    const formData = {
        allMessages: messages, 
        latestUserInput:input, 
        gameState
    }
    const response = await postJSON('/api/ai', formData);

    // const aiResponseData = {
    //     latestNarratorMessage: 
    // }

    setMessages((prev) => [...prev, { type: "narration", text: `> ${response.narrative}` }])
    setGameState((prev) => ({ ...prev, environment: response.newAtmosphere }))
    setInput("")
    setIsProcessing(false)
  }

  const getMessageColor = (type: Message["type"]) => {
    switch (type) {
      case "narration":
        return "text-gray-300"
      case "player":
        return "text-green-400"
      case "system":
        return "text-cyan-400"
      case "danger":
        return "text-red-400"
      case "prompt":
        return "text-yellow-300"
      default:
        return "text-gray-300"
    }
  }

  return (
    <div className="flex h-screen flex-col p-4 font-mono text-sm">
      {/* Status line */}
      <div className="mb-2 border-b border-gray-700 pb-2 text-cyan-400">
        HP: {gameState.playerHP}/{gameState.maxHP} | Location: {gameState.location} | Environment: {gameState.environment}
        {gameState.enemyHP && gameState.enemyHP > 0 && (
          <span className="text-red-400">
            {" "}
            | Enemy: {gameState.enemyName} ({gameState.enemyHP} HP)
          </span>
        )}
      </div>

      {/* Output area */}
      <div ref={outputRef} className="mb-4 flex-1 overflow-y-auto">
        {messages.map((msg, idx) => (
          <div key={idx} className={`${getMessageColor(msg.type)} whitespace-pre-wrap`}>
            {msg.text}
          </div>
        ))}
      </div>

      {/* Input prompt */}
      {gameState.playerHP > 0 && (
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <span className="text-green-400">&gt;</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isProcessing}
            className="flex-1 bg-transparent font-mono text-green-400 outline-none placeholder:text-green-700"
            placeholder="Enter command..."
            autoFocus
          />
        </form>
      )}
    </div>
  )
}
