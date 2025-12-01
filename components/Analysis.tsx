import React, { useState, useMemo } from 'react';
import { AppData, Subject, SUBJECT_LABELS } from '../types';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';
import { User, Sparkles, Printer, Search, ChevronRight } from 'lucide-react';
import { getGeminiAnalysis } from '../services/gemini';
import { marked } from 'marked';

interface AnalysisProps {
  data: AppData;
}

export const Analysis: React.FC<AnalysisProps> = ({ data }) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [searchStudent, setSearchStudent] = useState('');
  const [trendSubject, setTrendSubject] = useState<Subject | 'total'>('total');
  const [aiReport, setAiReport] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  // Filter students for sidebar
  const filteredStudents = data.students.filter(s => 
    s.name.includes(searchStudent) || s.id.includes(searchStudent)
  );

  const student = data.students.find(s => s.id === selectedStudentId);

  const historyData = useMemo(() => {
    if (!student) return [];
    // Sort exams by date
    const sortedExams = [...data.exams].sort((a, b) => a.timestamp - b.timestamp);
    
    return sortedExams.map(exam => {
        const key = `${exam.id}_${student.id}`;
        const grade = data.grades[key];
        
        // Calculate total
        const total = grade ? ((Number(grade.chinese)||0) + (Number(grade.math)||0) + (Number(grade.english)||0)) : 0;

        return {
            examName: exam.name,
            examId: exam.id,
            date: exam.date,
            chinese: Number(grade?.chinese) || 0,
            math: Number(grade?.math) || 0,
            english: Number(grade?.english) || 0,
            total: total
        };
    }).filter(h => h.total > 0 || h.chinese > 0); // Only show exams where they have grades
  }, [student, data]);

  const generateReport = async () => {
    if (!student || historyData.length === 0) return;
    setLoadingAi(true);
    setAiReport('');

    const lastExam = historyData[historyData.length - 1];
    const prompt = `
      请为小学学生"${student.name}"生成一份成绩分析报告。
      
      历史考试数据: ${JSON.stringify(historyData.map(h => ({ name: h.examName, scores: { chinese: h.chinese, math: h.math, english: h.english, total: h.total } })))}
      
      最近一次考试: ${lastExam.examName}, 语文:${lastExam.chinese}, 数学:${lastExam.math}, 英语:${lastExam.english}.
      
      要求:
      1. 分析该生的学科优劣势。
      2. 分析最近的成绩波动趋势（是进步了还是退步了）。
      3. 给出3条具体的学习建议。
      4. 语气亲切、鼓励性强，适合老师直接发给家长。
      5. 使用Markdown格式。
    `;

    try {
      const text = await getGeminiAnalysis(prompt, "你是一位经验丰富、富有爱心的小学班主任。");
      setAiReport(text);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-140px)] gap-6 fade-in">
        {/* Left Sidebar: Student List */}
        <div className="w-80 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden no-print shrink-0">
            <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="font-bold text-gray-700 mb-2">学生名单</h3>
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                    <input 
                        type="text" 
                        placeholder="搜索姓名或学号..." 
                        className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                        value={searchStudent}
                        onChange={(e) => setSearchStudent(e.target.value)}
                    />
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                {filteredStudents.map(s => (
                    <button
                        key={s.id}
                        onClick={() => {
                            setSelectedStudentId(s.id);
                            setAiReport(''); // Clear report on switch
                        }}
                        className={`w-full text-left px-4 py-3 rounded-lg flex justify-between items-center transition-all ${
                            selectedStudentId === s.id 
                            ? 'bg-indigo-50 border border-indigo-200 text-indigo-700' 
                            : 'hover:bg-gray-50 text-gray-700 border border-transparent'
                        }`}
                    >
                        <div>
                            <p className="font-bold text-sm">{s.name}</p>
                            <p className="text-xs opacity-70">{s.id}</p>
                        </div>
                        {selectedStudentId === s.id && <ChevronRight size={16} />}
                    </button>
                ))}
                {filteredStudents.length === 0 && (
                    <div className="text-center py-8 text-gray-400 text-xs">无匹配学生</div>
                )}
            </div>
        </div>

        {/* Right Area: Report & Charts */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
            {student ? (
                <div className="space-y-6">
                    {/* Header */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start">
                        <div className="flex items-center gap-5">
                             <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-md">
                                {student.name.charAt(0)}
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">{student.name}</h2>
                                <div className="flex gap-3 mt-1 text-sm text-gray-500">
                                    <span className="bg-gray-100 px-2 py-0.5 rounded">学号: {student.id}</span>
                                    <span>|</span>
                                    <span>性别: {student.gender}</span>
                                    <span>|</span>
                                    <span>联系: {student.contact}</span>
                                </div>
                            </div>
                        </div>
                        <button onClick={() => window.print()} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 border border-gray-200 px-3 py-1.5 rounded-lg text-sm transition">
                             <Printer size={16} /> 打印
                        </button>
                    </div>

                    {/* Charts Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Trend */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-gray-700 flex items-center gap-2">
                                    <div className="w-1 h-5 bg-indigo-500 rounded-full"></div> 成绩趋势
                                </h3>
                                <select 
                                    className="text-xs border-gray-200 rounded bg-gray-50 p-1"
                                    value={trendSubject}
                                    onChange={(e) => setTrendSubject(e.target.value as any)}
                                >
                                    <option value="total">总分</option>
                                    <option value="chinese">语文</option>
                                    <option value="math">数学</option>
                                    <option value="english">英语</option>
                                </select>
                            </div>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={historyData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                        <XAxis dataKey="examName" fontSize={10} tickMargin={10} stroke="#9ca3af" />
                                        <YAxis fontSize={10} stroke="#9ca3af" domain={trendSubject === 'total' ? ['auto', 'auto'] : [0, 100]} />
                                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                                        <Line 
                                            type="monotone" 
                                            dataKey={trendSubject} 
                                            stroke="#6366f1" 
                                            strokeWidth={3} 
                                            dot={{ r: 4, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Radar */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                                <div className="w-1 h-5 bg-pink-500 rounded-full"></div> 最近考试学科均衡度
                            </h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart outerRadius={80} data={[
                                        { subject: '语文', A: historyData[historyData.length-1]?.chinese || 0, fullMark: 100 },
                                        { subject: '数学', A: historyData[historyData.length-1]?.math || 0, fullMark: 100 },
                                        { subject: '英语', A: historyData[historyData.length-1]?.english || 0, fullMark: 100 },
                                    ]}>
                                        <PolarGrid stroke="#e5e7eb" />
                                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#4b5563', fontSize: 12, fontWeight: 600 }} />
                                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                        <Radar name={student.name} dataKey="A" stroke="#ec4899" fill="#ec4899" fillOpacity={0.4} />
                                        <Tooltip />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* AI Section */}
                    <div className="bg-white rounded-xl shadow-sm border border-indigo-100 overflow-hidden">
                        <div className="bg-indigo-50/50 px-6 py-4 border-b border-indigo-100 flex justify-between items-center">
                            <h3 className="font-bold text-indigo-900 flex items-center gap-2">
                                <Sparkles className="text-indigo-600" size={18} />
                                AI 智能诊断
                            </h3>
                            <button 
                                onClick={generateReport} 
                                disabled={loadingAi}
                                className="text-xs bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 shadow-sm font-medium"
                            >
                                {loadingAi ? 'AI 思考中...' : '生成/刷新报告'}
                            </button>
                        </div>
                        <div className="p-8 min-h-[200px] bg-white">
                            {aiReport ? (
                                <div className="prose prose-indigo max-w-none prose-sm leading-relaxed text-gray-600" dangerouslySetInnerHTML={{ __html: marked.parse(aiReport) }}></div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-gray-300 py-10">
                                    <Sparkles size={48} className="mb-4 opacity-20" />
                                    <p className="text-sm">点击右上角按钮，AI 将根据历史数据为您生成专业建议</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-300">
                    <User size={64} className="mb-4 opacity-20" />
                    <p className="text-lg font-medium text-gray-400">请在左侧选择一名学生</p>
                    <p className="text-sm">查看详细档案与 AI 报告</p>
                </div>
            )}
        </div>
    </div>
  );
};
