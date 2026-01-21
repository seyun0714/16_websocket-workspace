'use client';

import { useSocket } from '@/context/SocketContext';
import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export default function ChatPage() {
  const scrollRef = useRef<HTMLDivElement>(null);
  // 클라이언트가 입력하는 메세지 상태 관리
  const [message, setMessage] = useState('');
  // 메세지 목록 상태 관리
  const [messageList, setMessageList] = useState<string[]>([]);
  const { socket, isConnected } = useSocket();
  // ----- 클라이언트 측 소켓 처리 코드 작성 (실습) ----

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messageList]);

  useEffect(() => {
    if (isConnected) {
      socket!.on('receive_message', (data) => {
        setMessageList((prev) => [...prev, data]);
      });
    }
    return () => {
      if (isConnected) {
        socket!.off('receive_message');
      }
    };
  }, [isConnected]);

  return (
    <div className="p-10">
      <h1>실시간 오픈 채팅방</h1>
      <div className="chat-window border p-4 h-64 overflow-y-scroll mb-4">
        {messageList.map((msg, idx) => (
          <div key={idx} className="message p-2 border-b">
            {msg}
          </div>
        ))}
        <div ref={scrollRef} />
      </div>
      <div className="input-area flex gap-2">
        <input
          type="text"
          className="border p-2 flex-1"
          placeholder="메시지를 입력하세요..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (message.trim().length === 0) return;
              if (isConnected) {
                socket!.emit('send_message', message);
                setMessage('');
              }
            }
          }}
        />
        <button
          onClick={() => {
            if (message.trim().length === 0) return;
            if (isConnected) {
              socket!.emit('send_message', message);
              setMessage('');
            }
          }}
          className="bg-blue-500 text-white p-2 rounded cursor-pointer"
        >
          전송
        </button>
      </div>
    </div>
  );
}
