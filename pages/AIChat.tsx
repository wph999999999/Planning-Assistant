import React, { useState, useRef, useEffect } from 'react';
import { useGlobal } from '../context/GlobalContext';
import { analyzeUserQuery } from '../services/geminiService';
import { Button, Modal } from '../components/ui';
import { Send, Sparkles, Plus } from 'lucide-react';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    text: string;
}

const AIChat: React.FC = () => {
    const { goals, logs, addLog } = useGlobal();
    const [messages, setMessages] = useState<Message[]>([
        { id: 'init', role: 'assistant', text: '你好！我是 MyLife AI。你可以直接告诉我刚才做了什么，或者询问这周的表现。' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [showManualModal, setShowManualModal] = useState(false);
    
    // Manual Log State
    const [selectedGoalId, setSelectedGoalId] = useState(goals[0]?.id || '');
    const [manualValue, setManualValue] = useState('');
    const [manualNote, setManualNote] = useState('');

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;
        
        const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const response = await analyzeUserQuery(input, goals, logs);
            
            if (response.type === 'LOG_INTENT' && response.logData) {
                // Auto-log logic
                const { goalId, value, note, dateOffset } = response.logData;
                const goal = goals.find(g => g.id === goalId);
                
                if (goal) {
                    const timestamp = Date.now() + (dateOffset * 24 * 60 * 60 * 1000);
                    addLog({
                        goalId,
                        value,
                        timestamp,
                        note: note || input
                    });
                    
                    setMessages(prev => [...prev, {
                        id: Date.now().toString() + 'ai',
                        role: 'assistant',
                        text: `已为你记录: ${goal.title} ${value} ${goal.unit === 'TIME' ? '分钟' : '次'}。`
                    }]);
                } else {
                     setMessages(prev => [...prev, {
                        id: Date.now().toString() + 'ai',
                        role: 'assistant',
                        text: response.text || "识别到了记录意图，但找不到对应的目标。"
                    }]);
                }
            } else {
                // Regular chat
                setMessages(prev => [...prev, {
                    id: Date.now().toString() + 'ai',
                    role: 'assistant',
                    text: response.text
                }]);
            }

        } catch (error) {
            setMessages(prev => [...prev, {
                id: Date.now().toString() + 'err',
                role: 'assistant',
                text: "抱歉，处理你的请求时遇到了问题。"
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleManualSubmit = () => {
        if(!selectedGoalId || !manualValue) return;
        addLog({
            goalId: selectedGoalId,
            value: parseFloat(manualValue),
            note: manualNote
        });
        setShowManualModal(false);
        setManualValue('');
        setManualNote('');
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', text: '手动记录添加成功。' }]);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-6rem)]">
            <header className="flex justify-between items-center mb-4">
                 <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Sparkles className="text-emerald-400" />
                    AI 助手
                 </h1>
                 <button onClick={() => setShowManualModal(true)} className="bg-slate-800 p-2 rounded-full hover:bg-slate-700 transition">
                    <Plus className="text-white" />
                 </button>
            </header>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-2xl ${
                            msg.role === 'user' 
                                ? 'bg-emerald-600 text-white rounded-tr-sm' 
                                : 'bg-slate-800 text-slate-200 rounded-tl-sm'
                        }`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-slate-800 p-3 rounded-2xl rounded-tl-sm text-slate-400 text-sm animate-pulse">
                            思考中...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="flex gap-2 items-end">
                <textarea
                    className="flex-1 bg-slate-800 border-slate-700 border rounded-xl p-3 text-white outline-none focus:border-emerald-500 resize-none h-12 max-h-32"
                    placeholder="输入指令，例如：刚才健身了40分钟..."
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                        }
                    }}
                />
                <Button onClick={handleSend} className="h-12 w-12 !p-0 rounded-xl" disabled={loading}>
                    <Send size={20} />
                </Button>
            </div>

            {/* Manual Entry Modal */}
            <Modal isOpen={showManualModal} onClose={() => setShowManualModal(false)} title="快速记录">
                 <div className="space-y-4">
                    <div>
                        <label className="block text-xs mb-1">选择目标</label>
                        <select 
                            className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white outline-none"
                            value={selectedGoalId}
                            onChange={e => setSelectedGoalId(e.target.value)}
                        >
                            {goals.map(g => (
                                <option key={g.id} value={g.id}>{g.title}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs mb-1">数值</label>
                        <input 
                            type="number" 
                            className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white outline-none"
                            value={manualValue}
                            onChange={e => setManualValue(e.target.value)}
                            placeholder="分钟 或 次数"
                        />
                    </div>
                    <div>
                        <label className="block text-xs mb-1">备注</label>
                        <input 
                            type="text" 
                            className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white outline-none"
                            value={manualNote}
                            onChange={e => setManualNote(e.target.value)}
                            placeholder="选填"
                        />
                    </div>
                    <Button onClick={handleManualSubmit} className="w-full justify-center">添加</Button>
                 </div>
            </Modal>
        </div>
    );
};

export default AIChat;
