import { useEffect, useState } from "react";
import { useConversation } from "@elevenlabs/react";
import { GoogleGenAI } from "@google/genai";

function App() {
  const [hasPermition, setHasPermition] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isConvesationActive, setIsConversationActive] = useState(false);
  const [messages, setMessages] = useState({ role: "", text: "" });
  const [messagesGemini, setMessagesGemini] = useState<string | undefined>("");
  const [userText, setUserText] = useState("");
  const [textOnly, setTextOnly] = useState(false);

  const conversation = useConversation({
    overrides: {
      agent: {
        prompt: {
          prompt: `First message you need to provide with stories (3 stories) for a user.
                  We are playing rolyplay game. You need to write a story and
                  provide at least 3 option to user to chooes and then continue
                  the story depands on users actinos`,
        },
        firstMessage: `Hi, traveler! Are you tired? Sit here; you need to rest.
                      Meanwhile, I can share stories that happened recently, or you
                      You can share your own stories as you like!`,
        language: "en",
      },
      conversation: {
        textOnly: textOnly,
      },
    },
    onMessage: (message) => {
      setMessages({ role: message.role, text: message.message });
    },
    onError: (error) => {
      console.error("Conversation error: ", error);
    },
  });

  const { sendUserMessage, sendUserActivity } = conversation;

  //const { status, isSpeaking } = conversation;

  useEffect(() => {
    const allowToUseMicrophone = async () => {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setHasPermition(true);
      } catch (err) {
        console.log("Microphone access error: ", err);
        setErrorMessage((err as Error).message);
      }
    };

    allowToUseMicrophone();
  }, []);

  const handlerStartConversation = async () => {
    setIsConversationActive(true);
    const conversationId = await conversation.startSession({
      agentId: `${import.meta.env.VITE_ELEVELLAB_AGENT_ID}`,
      connectionType: "webrtc",
      textOnly: textOnly,
    });
  };

  const handlerEndConversation = async () => {
    setIsConversationActive(false);
    await conversation.endSession();
  };

  return (
    <div className="flex">
      <strong>
        {messages.role} : {messages.text}
      </strong>
      <br />
      <br />
      <br />
      <strong>{messagesGemini}</strong>
      <br />
      <br />
      <br />
      {isConvesationActive ? (
        <button onClick={handlerEndConversation}>End Conversation</button>
      ) : (
        <button onClick={handlerStartConversation}>Start Conversation</button>
      )}
      <input
        type="text"
        value={userText}
        placeholder="Type your message here..."
        onChange={(text) => {
          setUserText(text.target.value);
          sendUserActivity();
        }}
      />
      <button
        onClick={() => {
          sendUserMessage(userText);
          setUserText("");

          const generateSomthing = async (messageToSend: string) => {
            const ai = new GoogleGenAI({
              apiKey: import.meta.env.VITE_GOOGLEAI_API_KEY,
            });

            const result = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: messageToSend,
            });

            setMessagesGemini(result.text);
          };

          generateSomthing(userText);
        }}
      >
        Submit text
      </button>
      <input
        type="checkbox"
        checked={textOnly}
        onChange={() => setTextOnly(!textOnly)}
      ></input>
    </div>
  );
}

export default App;
