import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Users, FileEdit, LineChart as ChartIcon, Settings, LogOut, Save, GraduationCap
} from 'lucide-react';
import { AppData, ViewState, Student } from './types';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { Analysis } from './components/Analysis';
import { ExamManager } from './components/ExamManager';
import { setApiKey } from './services/gemini';

// Initial Demo Data
const DEMO_DATA: AppData = {
  students: [
    { id: '2024001', name: '张伟', gender: '男', contact: '13812345678' },
    { id: '2024002', name: '王芳', gender: '女', contact: '13987654321' },
    { id: '2024003', name: '李强', gender: '男', contact: '13700000000' },
    { id: '2024004', name: '赵敏', gender: '女', contact: '13611112222' },
    { id: '2024005', name: '刘洋', gender: '男', contact: '13533334444' },
    { id: '2024006', name: '陈杰', gender: '男', contact: '13555556666' },
    { id: '2024007', name: '杨婷', gender: '女', contact: '13577778888' },
    { id: '2024008', name: '黄磊', gender: '男', contact: '13599990000' },
  ],
  exams: [
    { id: 'ex_1', name: '2024春季开学考', date: '2024-03-01', type: '单元测试', timestamp: 1709251200000 },
    { id: 'ex_2', name: '2024春季期中考', date: '2024-04-20', type: '期中考试', timestamp: 1713571200000 },
  ],
  grades: {
    'ex_1_2024001': { chinese: 85, math: 90, english: 88 },
    'ex_1_2024002': { chinese: 92, math: 95, english: 94 },
    'ex_1_2024003': { chinese: 76, math: 60, english: 70 },
    'ex_1_2024004': { chinese: 88, math: 82, english: 90 },
    'ex_1_2024005': { chinese: 65, math: 55, english: 60 },
    'ex_1_2024006': { chinese: 70, math: 75, english: 72 },
    'ex_1_2024007': { chinese: 95, math: 98, english: 96 },
    'ex_1_2024008': { chinese: 58, math: 62, english: 55 },

    'ex_2_2024001': { chinese: 88, math: 92, english: 90 },
    'ex_2_2024002': { chinese: 94, math: 96, english: 95 },
    'ex_2_2024003': { chinese: 78, math: 65, english: 72 },
    'ex_2_2024004': { chinese: 90, math: 85, english: 92 },
    'ex_2_2024005': { chinese: 60, math: 58, english: 55 },
    'ex_2_2024006': { chinese: 75, math: 78, english: 76 },
    'ex_2_2024007': { chinese: 96, math: 99, english: 98 },
    'ex_2_2024008': { chinese: 62, math: 65, english: 60 },
  }
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [view, setView] = useState<ViewState>('dashboard');
  const [appData, setAppData] = useState<AppData>(DEMO_DATA);
  const [apiKeyInput, setApiKeyInput] = useState('');
  
  // Data persistence
  useEffect(() => {
    const saved = localStorage.getItem('eduTrackData');
    if (saved) {
      setAppData(JSON.parse(saved));
    }
    const savedKey = localStorage.getItem('geminiKey');
    if (savedKey) {
        setApiKeyInput(savedKey);
        setApiKey(savedKey);
    }
  }, []);

  const saveToLocal = (newData: AppData) => {
    setAppData(newData);
    localStorage.setItem('eduTrackData', JSON.stringify(newData));
  };

  const saveApiKey = () => {
      localStorage.setItem('geminiKey', apiKeyInput);
      setApiKey(apiKeyInput);
      alert('API Key 已保存');
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const newStudent: Student = {
        id: formData.get('id') as string,
        name: formData.get('name') as string,
        gender: formData.get('gender') as '男'|'女',
        contact: formData.get('contact') as string
    };
    if(appData.students.find(s => s.id === newStudent.id)) { alert('学号已存在'); return; }
    saveToLocal({ ...appData, students: [...appData.students, newStudent] });
    form.reset();
  };

  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 text-gray-800 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-20 transition-all no-print">
        <div className="p-6 border-b border-slate-700 flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <GraduationCap size={24} className="text-white"/>
            </div>
            <div>
                <h1 className="font-bold text-lg tracking-wide">EduTrack Pro</h1>
                <p className="text-xs text-slate-400">智慧班级管理</p>
            </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
            <NavBtn active={view === 'dashboard'} onClick={() => setView('dashboard')} icon={<LayoutDashboard size={20}/>} label="概览统计" />
            <NavBtn active={view === 'exams'} onClick={() => setView('exams')} icon={<FileEdit size={20}/>} label="考试与录入" />
            <NavBtn active={view === 'students'} onClick={() => setView('students')} icon={<Users size={20}/>} label="学生管理" />
            <NavBtn active={view === 'analysis'} onClick={() => setView('analysis')} icon={<ChartIcon size={20}/>} label="AI 分析报告" />
        </nav>

        <div className="p-4 border-t border-slate-800">
             <button onClick={() => setView('settings')} className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-colors ${view === 'settings' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
                <Settings size={20} /> <span className="text-sm font-medium">系统设置</span>
            </button>
            <button onClick={() => setIsLoggedIn(false)} className="flex items-center gap-3 w-full px-4 py-3 mt-1 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors">
                <LogOut size={20} /> <span className="text-sm font-medium">退出登录</span>
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative">
        <header className="bg-white h-16 shadow-sm border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10 no-print">
             <h2 className="text-xl font-bold text-gray-800">
                {view === 'dashboard' && '班级考情仪表盘'}
                {view === 'students' && '学生名册管理'}
                {view === 'exams' && '考试与成绩管理'}
                {view === 'analysis' && '学生个人全景分析'}
                {view === 'settings' && '系统与数据设置'}
             </h2>
             <div className="flex items-center gap-4">
                 <div className="text-sm text-gray-500 font-medium bg-gray-100 px-3 py-1 rounded-full">当前学期: 2024年春季</div>
                 <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold border border-indigo-200 shadow-sm">
                    T
                 </div>
             </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
            {/* View: Dashboard */}
            {view === 'dashboard' && <Dashboard data={appData} onExport={() => {}} />}

            {/* View: Students */}
            {view === 'students' && (
                <div className="fade-in">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
                         <h3 className="font-bold text-lg mb-4 text-gray-800">添加新学生</h3>
                         <form onSubmit={handleAddStudent} className="flex gap-4 items-end flex-wrap">
                             <div>
                                 <label className="text-xs text-gray-500 block mb-1 font-medium">学号</label>
                                 <input name="id" required className="border border-gray-300 p-2 rounded-lg w-32 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="2024001"/>
                             </div>
                             <div>
                                 <label className="text-xs text-gray-500 block mb-1 font-medium">姓名</label>
                                 <input name="name" required className="border border-gray-300 p-2 rounded-lg w-32 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="张三"/>
                             </div>
                             <div>
                                 <label className="text-xs text-gray-500 block mb-1 font-medium">性别</label>
                                 <select name="gender" className="border border-gray-300 p-2 rounded-lg w-24 text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none">
                                     <option value="男">男</option>
                                     <option value="女">女</option>
                                 </select>
                             </div>
                             <div>
                                 <label className="text-xs text-gray-500 block mb-1 font-medium">联系电话</label>
                                 <input name="contact" className="border border-gray-300 p-2 rounded-lg w-40 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="138..."/>
                             </div>
                             <button className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-indigo-700 transition font-medium shadow-md">添加</button>
                         </form>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase font-semibold">
                                <tr>
                                    <th className="px-6 py-4">学号</th>
                                    <th className="px-6 py-4">姓名</th>
                                    <th className="px-6 py-4">性别</th>
                                    <th className="px-6 py-4">联系方式</th>
                                    <th className="px-6 py-4 text-right">操作</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {appData.students.map(s => (
                                    <tr key={s.id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 font-mono text-gray-500">{s.id}</td>
                                        <td className="px-6 py-4 font-bold text-gray-700">{s.name}</td>
                                        <td className="px-6 py-4">{s.gender}</td>
                                        <td className="px-6 py-4 text-gray-500">{s.contact || '-'}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => {
                                                    if(confirm('确认删除?')) {
                                                        const newStudents = appData.students.filter(x => x.id !== s.id);
                                                        saveToLocal({ ...appData, students: newStudents });
                                                    }
                                                }}
                                                className="text-gray-400 hover:text-red-600 font-medium transition-colors"
                                            >删除</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {appData.students.length === 0 && <div className="p-8 text-center text-gray-400">暂无数据</div>}
                    </div>
                </div>
            )}

            {/* View: Exams (Now managed by dedicated component) */}
            {view === 'exams' && (
                <ExamManager data={appData} onUpdate={saveToLocal} />
            )}

            {/* View: Analysis */}
            {view === 'analysis' && <Analysis data={appData} />}

            {/* View: Settings */}
            {view === 'settings' && (
                <div className="max-w-2xl bg-white p-8 rounded-xl shadow-sm border border-gray-100 fade-in">
                    <h3 className="text-xl font-bold mb-6 text-gray-800">系统设置</h3>
                    
                    <div className="mb-8">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Gemini API Key (用于 AI 分析)</label>
                        <div className="flex gap-2">
                            <input 
                                type="password" 
                                className="flex-1 border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-indigo-500" 
                                placeholder="sk-..." 
                                value={apiKeyInput}
                                onChange={(e) => setApiKeyInput(e.target.value)}
                            />
                            <button onClick={saveApiKey} className="bg-indigo-600 text-white px-4 rounded-lg flex items-center gap-2 hover:bg-indigo-700 shadow-md">
                                <Save size={18} /> 保存
                            </button>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">Key 仅保存在本地浏览器中，请放心使用。</p>
                    </div>

                    <div className="border-t border-gray-100 pt-6">
                        <h4 className="font-bold text-gray-700 mb-4">数据管理</h4>
                        <div className="flex gap-4">
                            <button 
                                onClick={() => {
                                    const blob = new Blob([JSON.stringify(appData)], {type: 'application/json'});
                                    const url = URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = `backup_${new Date().toISOString().slice(0,10)}.json`;
                                    a.click();
                                }}
                                className="border border-gray-300 px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50 font-medium"
                            >
                                导出备份 (JSON)
                            </button>
                            <button 
                                onClick={() => {
                                    if(confirm('清空操作不可逆，确定吗？')) {
                                        localStorage.clear();
                                        window.location.reload();
                                    }
                                }}
                                className="bg-red-50 text-red-600 border border-red-100 px-4 py-2 rounded-lg text-sm hover:bg-red-100 font-medium"
                            >
                                重置所有数据
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </main>
    </div>
  );
}

const NavBtn = ({ active, onClick, icon, label }: any) => (
    <button 
        onClick={onClick}
        className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-all duration-200 ${
            active 
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' 
            : 'text-slate-400 hover:text-white hover:bg-slate-800'
        }`}
    >
        {icon}
        <span className="text-sm font-medium">{label}</span>
    </button>
);
