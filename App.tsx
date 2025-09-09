
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Message, Role } from './types';
import { initializeChat } from './services/geminiService';
import { Chat } from '@google/genai';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import { LeafIcon } from './components/icons';

const App: React.FC = () => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: Role.MODEL,
      text: 'أهلاً بك! أنا خبير الزراعة الذكي. كيف يمكنني مساعدتك اليوم؟ يمكنك طرح سؤال نصي أو إرسال صورة لنبات لتحليلها.',
    },
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initChat = async () => {
      try {
        const chatInstance = await initializeChat();
        setChat(chatInstance);
      } catch (error) {
        console.error("Failed to initialize chat:", error);
        setMessages(prev => [...prev, { role: Role.MODEL, text: "عذراً، حدث خطأ أثناء تهيئة مساعد الذكاء الاصطناعي. يرجى تحديث الصفحة."}]);
      }
    };
    initChat();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = useCallback(async (text: string, image: { file: File, base64: string } | null) => {
    if (!text.trim() && !image) return;
    if (!chat) {
        setMessages(prev => [...prev, { role: Role.MODEL, text: "الخدمة غير متاحة حالياً. يرجى المحاولة لاحقاً."}]);
        return;
    }
    
    setIsLoading(true);

    const userMessage: Message = {
      role: Role.USER,
      text: text,
      image: image ? image.base64 : undefined,
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      let responseStream;
      if (image) {
        const imagePart = {
          inlineData: {
            mimeType: image.file.type,
            data: image.base64.split(',')[1],
          },
        };
        responseStream = await chat.sendMessageStream({ message: [text, imagePart] });
      } else {
        responseStream = await chat.sendMessageStream({ message: text });
      }
      
      let fullResponse = "";
      setMessages(prev => [...prev, { role: Role.MODEL, text: "" }]);

      for await (const chunk of responseStream) {
        fullResponse += chunk.text;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].text = fullResponse;
          return newMessages;
        });
      }

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        role: Role.MODEL,
        text: 'عذراً، لقد واجهت خطأ أثناء معالجة طلبك. يرجى المحاولة مرة أخرى.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [chat]);

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col h-screen" dir="rtl">
       <header className="bg-white shadow-md w-full p-4 flex items-center justify-center border-b-2 border-green-600">
        <LeafIcon className="w-8 h-8 text-green-600 ml-3" />
        <h1 className="text-2xl font-bold text-gray-800">خبير الزراعة الذكي</h1>
      </header>
      
      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}
        {isLoading && <ChatMessage message={{ role: Role.MODEL, text: "..." }} isLoading={true} />}
        <div ref={messagesEndRef} />
      </main>

      <footer className="bg-white p-4 border-t">
        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </footer>
    </div>
  );
};

export default App;
