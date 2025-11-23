import React, { useState } from 'react';
import { useGlobal } from '../context/GlobalContext';
import { Button, Card, Modal } from '../components/ui';
import { GoalUnit, GoalPeriod } from '../types';
import { Trash2, Plus, Target } from 'lucide-react';

const GoalManager: React.FC = () => {
    const { goals, addGoal, deleteGoal } = useGlobal();
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Form State
    const [title, setTitle] = useState('');
    const [unit, setUnit] = useState<GoalUnit>(GoalUnit.TIME);
    const [period, setPeriod] = useState<GoalPeriod>(GoalPeriod.DAILY);
    const [targetValue, setTargetValue] = useState('');
    const [color, setColor] = useState('bg-emerald-500');

    const handleAdd = () => {
        if (!title || !targetValue) return;
        addGoal({
            title,
            unit,
            period,
            targetValue: parseInt(targetValue),
            color,
            icon: 'circle' // Placeholder
        });
        setIsModalOpen(false);
        resetForm();
    };

    const resetForm = () => {
        setTitle('');
        setTargetValue('');
        setUnit(GoalUnit.TIME);
        setPeriod(GoalPeriod.DAILY);
    };

    const colors = [
        'bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 
        'bg-rose-500', 'bg-orange-500', 'bg-cyan-500'
    ];

    return (
        <div className="space-y-6 pb-24">
            <header className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-white">目标管理</h1>
                <Button onClick={() => setIsModalOpen(true)} className="rounded-full w-10 h-10 !p-0">
                    <Plus />
                </Button>
            </header>

            <div className="space-y-3">
                {goals.map(goal => (
                    <Card key={goal.id} className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className={`w-3 h-12 rounded-full ${goal.color}`}></div>
                            <div>
                                <h3 className="font-bold">{goal.title}</h3>
                                <p className="text-xs text-slate-400">
                                    {goal.period === GoalPeriod.DAILY ? '每日' : '每周'} • 目标: {goal.targetValue} {goal.unit === GoalUnit.TIME ? '分' : '次'}
                                </p>
                            </div>
                        </div>
                        <button onClick={() => deleteGoal(goal.id)} className="text-slate-600 hover:text-red-500 transition p-2">
                            <Trash2 size={18} />
                        </button>
                    </Card>
                ))}
                {goals.length === 0 && (
                    <div className="text-center text-slate-500 py-12">
                        <Target size={48} className="mx-auto mb-4 opacity-50" />
                        <p>还没有设定目标</p>
                        <p className="text-sm mt-2">点击右上角 + 开始</p>
                    </div>
                )}
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="新建目标">
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs mb-1">目标名称</label>
                        <input className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white outline-none focus:border-emerald-500"
                            value={title} onChange={e => setTitle(e.target.value)} placeholder="例如：学英语" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-xs mb-1">单位</label>
                            <div className="flex bg-slate-950 rounded p-1 border border-slate-700">
                                <button className={`flex-1 text-xs py-1 rounded ${unit === GoalUnit.TIME ? 'bg-slate-700 text-white' : 'text-slate-400'}`} onClick={() => setUnit(GoalUnit.TIME)}>时间 (分)</button>
                                <button className={`flex-1 text-xs py-1 rounded ${unit === GoalUnit.COUNT ? 'bg-slate-700 text-white' : 'text-slate-400'}`} onClick={() => setUnit(GoalUnit.COUNT)}>次数</button>
                            </div>
                        </div>
                         <div>
                            <label className="block text-xs mb-1">周期</label>
                            <div className="flex bg-slate-950 rounded p-1 border border-slate-700">
                                <button className={`flex-1 text-xs py-1 rounded ${period === GoalPeriod.DAILY ? 'bg-slate-700 text-white' : 'text-slate-400'}`} onClick={() => setPeriod(GoalPeriod.DAILY)}>每日</button>
                                <button className={`flex-1 text-xs py-1 rounded ${period === GoalPeriod.WEEKLY ? 'bg-slate-700 text-white' : 'text-slate-400'}`} onClick={() => setPeriod(GoalPeriod.WEEKLY)}>每周</button>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs mb-1">目标数值</label>
                        <input type="number" className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white outline-none focus:border-emerald-500"
                            value={targetValue} onChange={e => setTargetValue(e.target.value)} placeholder="例如: 60" />
                    </div>

                    <div>
                        <label className="block text-xs mb-1">主题色</label>
                        <div className="flex gap-2">
                            {colors.map(c => (
                                <button 
                                    key={c} 
                                    onClick={() => setColor(c)}
                                    className={`w-6 h-6 rounded-full ${c} ${color === c ? 'ring-2 ring-white' : ''}`}
                                />
                            ))}
                        </div>
                    </div>

                    <Button onClick={handleAdd} className="w-full justify-center mt-4">创建目标</Button>
                </div>
            </Modal>
        </div>
    );
};

export default GoalManager;
