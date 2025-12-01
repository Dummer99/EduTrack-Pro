import React, { useState } from 'react';
import { AppData, Exam, GradeMap, Student } from '../types';
import { Calendar, ChevronRight, FileDown, FileUp, Save, Search, Trash2, Plus, ArrowLeft, Download } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ExamManagerProps {
  data: AppData;
  onUpdate: (newData: AppData) => void;
}

export const ExamManager: React.FC<ExamManagerProps> = ({ data, onUpdate }) => {
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Level 1: Exam List
  if (!activeExamId) {
    const sortedExams = [...data.exams].sort((a, b) => b.timestamp - a.timestamp);
    const filteredExams = sortedExams.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleAddExam = (e: React.FormEvent) => {
      e.preventDefault();
      const form = e.target as HTMLFormElement;
      const formData = new FormData(form);
      const newExam: Exam = {
          id: `exam_${Date.now()}`,
          name: formData.get('name') as string,
          date: formData.get('date') as string,
          type: formData.get('type') as any,
          timestamp: new Date(formData.get('date') as string).getTime()
      };
      onUpdate({ ...data, exams: [...data.exams, newExam] });
      form.reset();
    };

    const handleDeleteExam = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if(confirm('删除考试将清除该考试的所有成绩记录，确定继续吗？')) {
            const newExams = data.exams.filter(ex => ex.id !== id);
            // Clean up grades
            const newGrades = { ...data.grades };
            Object.keys(newGrades).forEach(k => {
                if(k.startsWith(id)) delete newGrades[k];
            });
            onUpdate({ ...data, exams: newExams, grades: newGrades });
        }
    };

    return (
      <div className="space-y-6 fade-in">
        {/* Create Exam Bar */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Plus className="bg-indigo-600 text-white rounded-full p-1" size={24} /> 
                创建新考试
             </h3>
             <form onSubmit={handleAddExam} className="flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[200px]">
                    <label className="text-xs text-gray-500 mb-1 block">考试名称</label>
                    <input name="name" required placeholder="例如：2024秋季期中考试" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"/>
                </div>
                <div className="w-40">
                    <label className="text-xs text-gray-500 mb-1 block">考试日期</label>
                    <input name="date" type="date" required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"/>
                </div>
                <div className="w-32">
                    <label className="text-xs text-gray-500 mb-1 block">类型</label>
                    <select name="type" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none">
                        <option value="单元测试">单元测试</option>
                        <option value="期中考试">期中考试</option>
                        <option value="期末考试">期末考试</option>
                        <option value="模拟考">模拟考</option>
                    </select>
                </div>
                <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-indigo-700 shadow-md transition-colors font-medium">创建</button>
             </form>
        </div>

        {/* Search & List */}
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-700">考试列表 ({filteredExams.length})</h3>
                <div className="relative">
                    <Search className="absolute left-3 top-2 text-gray-400" size={16} />
                    <input 
                        type="text" 
                        placeholder="搜索考试..." 
                        className="pl-9 pr-4 py-1.5 border border-gray-200 rounded-full text-sm focus:border-indigo-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredExams.map(exam => (
                    <div 
                        key={exam.id} 
                        onClick={() => setActiveExamId(exam.id)}
                        className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:border-indigo-200 transition-all cursor-pointer group relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button onClick={(e) => handleDeleteExam(exam.id, e)} className="text-gray-300 hover:text-red-500 p-1"><Trash2 size={18}/></button>
                        </div>
                        <div className="mb-4">
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide
                                ${exam.type === '期中考试' || exam.type === '期末考试' ? 'bg-purple-100 text-purple-600' : 'bg-blue-50 text-blue-600'}
                            `}>
                                {exam.type}
                            </span>
                        </div>
                        <h4 className="font-bold text-gray-800 text-lg mb-2 group-hover:text-indigo-600 transition-colors">{exam.name}</h4>
                        <div className="flex items-center text-gray-500 text-sm gap-2">
                            <Calendar size={14}/>
                            {exam.date}
                        </div>
                        <div className="mt-6 pt-4 border-t border-gray-50 flex items-center text-indigo-500 text-sm font-medium opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all">
                            进入录入 <ChevronRight size={16} />
                        </div>
                    </div>
                ))}
            </div>
            {filteredExams.length === 0 && <div className="text-center text-gray-400 py-12">暂无考试记录</div>}
        </div>
      </div>
    );
  }

  // Level 2: Grade Entry Table
  const activeExam = data.exams.find(e => e.id === activeExamId);
  if (!activeExam) return null;

  return (
    <GradeEditor 
        exam={activeExam} 
        data={data} 
        onUpdate={onUpdate} 
        onBack={() => setActiveExamId(null)} 
    />
  );
};

// Sub-component for the actual table to keep things clean
const GradeEditor: React.FC<{ exam: Exam, data: AppData, onUpdate: (d: AppData) => void, onBack: () => void }> = ({ exam, data, onUpdate, onBack }) => {
    
    const updateGrade = (stuId: string, subject: 'chinese'|'math'|'english', val: string) => {
        const key = `${exam.id}_${stuId}`;
        const numVal = val === '' ? '' : parseFloat(val);
        const newGrades = { ...data.grades };
        
        if (!newGrades[key]) newGrades[key] = { chinese: '', math: '', english: '' };
        newGrades[key] = { ...newGrades[key], [subject]: numVal };
        
        onUpdate({ ...data, grades: newGrades });
    };

    const handleDownloadTemplate = () => {
        const rows = data.students.map(s => ({
            '学号': s.id,
            '姓名': s.name,
            '语文': '',
            '数学': '',
            '英语': ''
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "成绩模板");
        XLSX.writeFile(wb, `${exam.name}_录入模板.xlsx`);
    };

    const handleExportData = () => {
        const rows = data.students.map(s => {
            const key = `${exam.id}_${s.id}`;
            const g = data.grades[key] || {};
            return {
                '学号': s.id,
                '姓名': s.name,
                '语文': g.chinese,
                '数学': g.math,
                '英语': g.english,
                '总分': (Number(g.chinese)||0) + (Number(g.math)||0) + (Number(g.english)||0)
            };
        });
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "成绩表");
        XLSX.writeFile(wb, `${exam.name}_成绩表.xlsx`);
    };

    const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if(!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const bstr = evt.target?.result;
            const wb = XLSX.read(bstr, {type: 'binary'});
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const jsonData = XLSX.utils.sheet_to_json(ws) as any[];

            const newGrades = { ...data.grades };
            let count = 0;

            jsonData.forEach(row => {
                const sid = String(row['学号'] || row['ID'] || '');
                if (sid && data.students.find(s => s.id === sid)) {
                    const key = `${exam.id}_${sid}`;
                    newGrades[key] = {
                        chinese: row['语文'] !== undefined ? Number(row['语文']) : (newGrades[key]?.chinese || ''),
                        math: row['数学'] !== undefined ? Number(row['数学']) : (newGrades[key]?.math || ''),
                        english: row['英语'] !== undefined ? Number(row['英语']) : (newGrades[key]?.english || '')
                    };
                    count++;
                }
            });

            onUpdate({ ...data, grades: newGrades });
            alert(`成功导入 ${count} 条成绩数据！`);
        };
        reader.readAsBinaryString(file);
    };

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col fade-in">
            {/* Header Toolbar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">{exam.name}</h2>
                        <span className="text-xs text-gray-400">成绩录入模式 · 自动保存</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={handleDownloadTemplate} className="flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-sm border border-gray-200 transition">
                        <FileDown size={16} /> 下载模板
                    </button>
                    <label className="flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-sm border border-gray-200 transition cursor-pointer">
                        <FileUp size={16} /> 导入Excel
                        <input type="file" className="hidden" accept=".xlsx,.xls" onChange={handleImportData} />
                    </label>
                    <button onClick={handleExportData} className="flex items-center gap-2 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-sm border border-indigo-200 transition font-medium">
                        <Download size={16} /> 导出成绩
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                <div className="overflow-auto flex-1 relative">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 sticky top-0 z-10 shadow-sm text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-3 border-b border-gray-200 w-24">学号</th>
                                <th className="px-6 py-3 border-b border-gray-200">姓名</th>
                                <th className="px-4 py-3 border-b border-gray-200 text-center w-32 bg-red-50/30">语文</th>
                                <th className="px-4 py-3 border-b border-gray-200 text-center w-32 bg-blue-50/30">数学</th>
                                <th className="px-4 py-3 border-b border-gray-200 text-center w-32 bg-green-50/30">英语</th>
                                <th className="px-6 py-3 border-b border-gray-200 text-center w-32 font-bold bg-gray-100">总分</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                            {data.students.map(stu => {
                                const key = `${exam.id}_${stu.id}`;
                                const g = data.grades[key] || { chinese: '', math: '', english: '' };
                                const total = (Number(g.chinese)||0) + (Number(g.math)||0) + (Number(g.english)||0);
                                
                                return (
                                    <tr key={stu.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-3 font-mono text-gray-400 text-sm">{stu.id}</td>
                                        <td className="px-6 py-3 font-medium text-gray-700">{stu.name}</td>
                                        <td className="px-4 py-2 text-center bg-red-50/5">
                                            <input 
                                                type="number" min="0" max="100"
                                                className={`w-full text-center border-b-2 border-transparent hover:border-gray-300 focus:border-indigo-500 focus:bg-indigo-50 outline-none py-1 transition-all ${getScoreColor(g.chinese)}`}
                                                placeholder="-"
                                                value={g.chinese}
                                                onChange={(e) => updateGrade(stu.id, 'chinese', e.target.value)}
                                            />
                                        </td>
                                        <td className="px-4 py-2 text-center bg-blue-50/5">
                                            <input 
                                                type="number" min="0" max="100"
                                                className={`w-full text-center border-b-2 border-transparent hover:border-gray-300 focus:border-indigo-500 focus:bg-indigo-50 outline-none py-1 transition-all ${getScoreColor(g.math)}`}
                                                placeholder="-"
                                                value={g.math}
                                                onChange={(e) => updateGrade(stu.id, 'math', e.target.value)}
                                            />
                                        </td>
                                        <td className="px-4 py-2 text-center bg-green-50/5">
                                            <input 
                                                type="number" min="0" max="100"
                                                className={`w-full text-center border-b-2 border-transparent hover:border-gray-300 focus:border-indigo-500 focus:bg-indigo-50 outline-none py-1 transition-all ${getScoreColor(g.english)}`}
                                                placeholder="-"
                                                value={g.english}
                                                onChange={(e) => updateGrade(stu.id, 'english', e.target.value)}
                                            />
                                        </td>
                                        <td className="px-6 py-3 text-center font-bold text-gray-800 bg-gray-50/50">
                                            {(g.chinese===''&&g.math===''&&g.english==='') ? '-' : total}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const getScoreColor = (val: number | '') => {
    if (val === '') return 'text-gray-800';
    if (val < 60) return 'text-red-600 font-bold';
    if (val >= 90) return 'text-green-600 font-bold';
    return 'text-gray-800';
};
