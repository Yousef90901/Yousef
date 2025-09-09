
import React from 'react';
import { Message, Role } from '../types';
import { UserIcon, BotIcon } from './icons';

interface ChatMessageProps {
  message: Message;
  isLoading?: boolean;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, isLoading = false }) => {
  const isUserModel = message.role === Role.MODEL;

  const wrapperClasses = `flex items-start gap-4 max-w-3xl ${isUserModel ? '' : 'flex-row-reverse'}`;
  const bubbleClasses = `rounded-2xl p-4 text-gray-800 shadow-sm ${isUserModel ? 'bg-white rounded-tr-none' : 'bg-green-100 rounded-tl-none'}`;
  const icon = isUserModel ? <BotIcon className="w-8 h-8 text-green-700 flex-shrink-0" /> : <UserIcon className="w-8 h-8 text-gray-500 flex-shrink-0" />;

  return (
    <div className={wrapperClasses}>
      {icon}
      <div className="flex-1">
        <div className={bubbleClasses}>
          {message.image && (
            <img
              src={message.image}
              alt="تحليل المستخدم"
              className="rounded-lg mb-3 max-w-xs h-auto shadow-md"
            />
          )}
          {isLoading && message.text === "..." ? (
            <div className="flex items-center justify-center space-x-2 animate-pulse">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div className="w-2 h-2 bg-green-500 rounded-full" style={{animationDelay: '0.2s'}}></div>
                <div className="w-2 h-2 bg-green-500 rounded-full" style={{animationDelay: '0.4s'}}></div>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: message.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br />') }}></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
