// src/components/CustomerServiceChatbot.js
import React, { useState, useRef, useEffect } from 'react';
import '../App.css'; // App.css에서 챗봇 관련 스타일을 사용합니다.

const CustomerServiceChatbot = ({ backendUrl }) => {
    const [messages, setMessages] = useState([]); // { sender: 'user' | 'ai', text: '메시지 내용' }
    const [inputMessage, setInputMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false); // AI가 응답을 생성 중인지 여부
    const messagesEndRef = useRef(null); // 메시지 스크롤을 위한 참조

    // 컴포넌트 마운트 시 초기 환영 메시지 추가 (쿡이 이름으로 변경)
    useEffect(() => {
        setMessages([
            { sender: 'ai', text: '안녕하세요! 저는 나만의 냉장고 레시피 앱의 AI 챗봇 쿡이입니다. 무엇을 도와드릴까요? 레시피, 앱 사용법, 오류 등 궁금한 점을 물어보세요!' }
        ]);
    }, []);

    // 메시지가 추가될 때마다 자동으로 스크롤
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (inputMessage.trim() === '') return;

        const userMessage = inputMessage.trim();
        setMessages(prevMessages => [...prevMessages, { sender: 'user', text: userMessage }]);
        setInputMessage('');
        setIsTyping(true); // AI가 응답 중임을 표시

        try {
            const response = await fetch(`${backendUrl}/chatbot-chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: userMessage }),
            });

            const data = await response.json();

            if (response.ok && data.ai_response) {
                setMessages(prevMessages => [...prevMessages, { sender: 'ai', text: data.ai_response }]);
            } else {
                setMessages(prevMessages => [...prevMessages, { sender: 'ai', text: '죄송합니다. 현재 상담이 어렵습니다. 잠시 후 다시 시도해주세요.' }]);
                console.error("챗봇 응답 오류:", data.error || "알 수 없는 오류");
            }
        } catch (error) {
            setMessages(prevMessages => [...prevMessages, { sender: 'ai', text: '네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.' }]);
            console.error("챗봇 API 호출 중 오류 발생:", error);
        } finally {
            setIsTyping(false); // AI 응답 완료
        }
    };

    return (
        <section className="customer-service-chatbot-container">
            <h2>AI 챗봇 상담 (쿡이)</h2> {/* 챗봇 이름 UI에도 반영 */}
            <div className="chat-window">
                <div className="messages-display">
                    {messages.map((msg, index) => (
                        <div key={index} className={`chat-message ${msg.sender}`}>
                            <div className="message-bubble">{msg.text}</div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="chat-message ai typing">
                            <div className="message-bubble">쿡이가 응답을 작성 중입니다...</div> {/* 타이핑 메시지도 쿡이로 변경 */}
                        </div>
                    )}
                    <div ref={messagesEndRef} /> {/* 자동 스크롤을 위한 더미 요소 */}
                </div>
                <form onSubmit={handleSendMessage} className="message-input-form">
                    <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        placeholder="메시지를 입력하세요..."
                        disabled={isTyping}
                    />
                    <button type="submit" disabled={isTyping}>전송</button>
                </form>
            </div>
        </section>
    );
};

export default CustomerServiceChatbot;
