import React, { useState, useMemo } from 'react';
import { AppData, Subject } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { Calculator, TrendingUp, Users, Award, TrendingDown, Sigma, AlertCircle, CheckCircle } from 'lucide-react';

interface DashboardProps {
  data: AppData;
  onExport: (filename: string, data: any[]) => void;
}

const COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#10b981'];

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  // Default to the most recent exam
  const sortedExams = [...data.exams].sort((a, b) => b.timestamp - a.timestamp);
  const [selectedExamId, setSelectedExamId] = useState<string>(sortedExams[0]?.id || '');
  const [selectedSubject, setSelectedSubject] = useState<'total' | Subject>('total');

  const stats = useMemo(() => {
    if (!selectedExamId) return null;
    
    // 1. Calculate raw scores
    const studentScores = data.students.map(stu => {
      const key = `${selectedExamId}_${stu.id}`;
      const grade = data.grades[key];
      
      const chinese = Number(grade?.chinese) || 0;
      const math = Number(grade?.math) || 0;
      const english = Number(grade?.english) || 0;
      
      let val = 0;
      if (selectedSubject === 'total') {
        val = chinese + math + english;
      } else {
        val = Number(grade?.[selectedSubject]) || 0;
      }

      return { 
        name: stu.name, 
        id: stu.id, 
        val, 
        chinese, math, english, 
        total: chinese + math + english
      };
    }).filter(s => s.total > 0); // Ignore empty records

    if (studentScores.length === 0) return null;

    studentScores.sort((a, b) => a.val - b.val);
    const scoresArr = studentScores.map(s => s.val);

    // 2. Math Stats
    const sum = scoresArr.reduce((a, b) => a + b, 0);
    const avg = sum / scoresArr.length;
    const min = scoresArr[0];
    const max = scoresArr[scoresArr.length - 1];
    const mid = Math.floor(scoresArr.length / 2);
    const median = scoresArr.length % 2 !== 0 ? scoresArr[mid] : (scoresArr[mid - 1] + scoresArr[mid]) / 2;
    const variance = scoresArr.reduce((acc, val) => acc + Math.pow(val - avg, 2), 0) / scoresArr.length;
    const stdDev = Math.sqrt(variance);

    // 3. Comparisons & Lists
    const topPerformers = [...studentScores].sort((a, b) => b.total - a.total).slice(0, 5);
    
    // "Needs Attention": Students failing (<60) in the SELECTED subject (or any subject if total is selected)
    let struggling: any[] = [];
    if (selectedSubject === 'total') {
       struggling = studentScores.filter(s => s.chinese < 60 || s.math < 60 || s.english < 60);
    } else {
       struggling = studentScores.filter(s => s.val < 60);
    }

    // 4. Pass Rates
    const passRate = {
        chinese: (studentScores.filter(s => s.chinese >= 60).length / studentScores.length) * 100,
        math: (studentScores.filter(s => s.math >= 60).length / studentScores.length) * 100,
        english: (studentScores.filter(s => s.english >= 60).length / studentScores.length) * 100,
    };

    // 5. Distribution Buckets
    const isTotal = selectedSubject === 'total';
    const distData = isTotal ? [
        { name: '待努力', count: 0, min: 0, max: 179 },
        { name: '及格', count: 0, min: 180, max: 209 },
        { name: '中等', count: 0, min: 210, max: 239 },
        { name: '良好', count: 0, min: 240, max: 269 },
        { name: '优秀', count: 0, min: 270, max: 300 },
    ] : [
        { name: '<60', count: 0, min: 0, max: 59 },
        { name: '60-69', count: 0, min: 60, max: 69 },
        { name: '70-79', count: 0, min: 70, max: 79 },
        { name: '80-89', count: 0, min: 80, max: 89 },
        { name: '90+', count: 0, min: 90, max: 150 },
    ];

    scoresArr.forEach(s => {
      const bucket = distData.find(d => s >= d.min && s <= d.max);
      if (bucket) bucket.count++;
    });

    return { avg, min, max, median, stdDev, count: scoresArr.length, distData, topPerformers, struggling, passRate };
  }, [selectedExamId, selectedSubject, data]);

  if (data.exams.length === 0) {
    return <div className="p-10 text-center text-gray-500">请先在“考试录入”中添加第一次考试。</div>;
  }

  return (
    <div className="space-y-6 fade-in pb-10">
      {/* Controls */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-wrap gap-6 items-center justify-between">
        <div className="flex flex-col gap-1">
             <label className="text-xs font-bold text-gray-500 uppercase">当前分析考试</label>
             <div className="relative">
                <select 
                    className="appearance-none bg-gray-50 border border-gray-200 text-gray-800 font-bold rounded-lg py-2 pl-4 pr-10 text-sm focus:ring-indigo-500 focus:border-indigo-500 block w-64 shadow-sm"
                    value={selectedExamId}
                    onChange={(e) => setSelectedExamId(e.target.value)}
                >
                    {data.exams.sort((a,b) => b.timestamp - a.timestamp).map(e => (
                        <option key={e.id} value={e.id}>{e.name}</option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
             </div>
        </div>

        <div className="flex bg-gray-100 rounded-lg p-1.5 shadow-inner">
            {['total', 'chinese', 'math', 'english'].map((sub) => (
                    <button
                    key={sub}
                    onClick={() => setSelectedSubject(sub as any)}
                    className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${selectedSubject === sub ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                    {sub === 'total' ? '总分' : sub === 'chinese' ? '语文' : sub === 'math' ? '数学' : '英语'}
                    </button>
            ))}
        </div>
      </div>

      {stats ? (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <StatCard icon={<Calculator />} label="平均分" value={stats.avg.toFixed(1)} color="bg-blue-500" />
                <StatCard icon={<Award />} label="中位数" value={stats.median} color="bg-amber-500" />
                <StatCard icon={<TrendingUp />} label="最高分" value={stats.max} color="bg-emerald-500" />
                <StatCard icon={<TrendingDown />} label="最低分" value={stats.min} color="bg-rose-500" />
                <StatCard icon={<Sigma />} label="标准差" value={stats.stdDev.toFixed(1)} color="bg-indigo-500" sub="分数波动情况" />
            </div>

            {/* Subject Pass Rates (Mini Cards) */}
            {selectedSubject === 'total' && (
                <div className="grid grid-cols-3 gap-4">
                    <PassRateCard subject="语文" rate={stats.passRate.chinese} />
                    <PassRateCard subject="数学" rate={stats.passRate.math} />
                    <PassRateCard subject="英语" rate={stats.passRate.english} />
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 {/* Charts Section */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><Users className="text-indigo-500" size={20}/> 分数段分布</h3>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.distData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                                    <RechartsTooltip 
                                        cursor={{fill: '#f9fafb'}}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    />
                                    <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={50}>
                                        {stats.distData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                         <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><CheckCircle className="text-emerald-500" size={20}/> 班级光荣榜 (Top 5)</h3>
                         <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3">排名</th>
                                        <th className="px-4 py-3">姓名</th>
                                        <th className="px-4 py-3 text-center">语文</th>
                                        <th className="px-4 py-3 text-center">数学</th>
                                        <th className="px-4 py-3 text-center">英语</th>
                                        <th className="px-4 py-3 text-center font-bold">总分</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stats.topPerformers.map((stu, idx) => (
                                        <tr key={stu.id} className="border-b border-gray-50 hover:bg-gray-50">
                                            <td className="px-4 py-3 font-bold text-indigo-600">#{idx + 1}</td>
                                            <td className="px-4 py-3 font-medium">{stu.name}</td>
                                            <td className="px-4 py-3 text-center text-gray-600">{stu.chinese}</td>
                                            <td className="px-4 py-3 text-center text-gray-600">{stu.math}</td>
                                            <td className="px-4 py-3 text-center text-gray-600">{stu.english}</td>
                                            <td className="px-4 py-3 text-center font-bold text-gray-800">{stu.total}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                         </div>
                    </div>
                </div>

                {/* Side Lists */}
                <div className="space-y-6">
                    {/* Comparison Chart or Donut */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
                        <h3 className="text-lg font-bold text-gray-800 mb-2 w-full text-left">优良率统计</h3>
                        <div className="h-48 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={stats.distData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={40}
                                        outerRadius={70}
                                        paddingAngle={2}
                                        dataKey="count"
                                    >
                                        {stats.distData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="w-full space-y-2 mt-2">
                             {stats.distData.map((d, i) => (
                                <div key={i} className="flex justify-between text-xs text-gray-600">
                                    <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}}></span> {d.name}</span>
                                    <span className="font-bold">{d.count}人</span>
                                </div>
                             ))}
                        </div>
                    </div>

                    {/* Struggling Students List */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-red-100">
                        <h3 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
                            <AlertCircle className="text-red-500" size={20} /> 
                            {selectedSubject === 'total' ? '重点关注 (任一科<60)' : '不及格名单 (<60)'}
                        </h3>
                        <p className="text-xs text-gray-400 mb-4">建议及时安排课后辅导</p>
                        
                        <div className="max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                            {stats.struggling.length > 0 ? (
                                <ul className="space-y-2">
                                    {stats.struggling.map((stu: any) => (
                                        <li key={stu.id} className="flex justify-between items-center p-2 bg-red-50 rounded-lg text-sm">
                                            <span className="font-medium text-gray-700">{stu.name}</span>
                                            <span className="font-bold text-red-600">
                                                {selectedSubject === 'total' 
                                                    ? `语${stu.chinese < 60 ? stu.chinese : '-'} 数${stu.math < 60 ? stu.math : '-'} 英${stu.english < 60 ? stu.english : '-'}`
                                                    : stu.val
                                                }
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="text-center py-8 text-gray-400 text-sm bg-gray-50 rounded-lg border-dashed border border-gray-200">
                                    🎉 全员及格，太棒了！
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
          </>
      ) : (
        <div className="text-center py-20 text-gray-400">暂无该科目的成绩数据</div>
      )}
    </div>
  );
};

const StatCard = ({ icon, label, value, color, sub }: any) => (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:-translate-y-1 transition-transform duration-300">
        <div className={`${color} text-white p-3 rounded-lg shadow-md`}>
            {React.cloneElement(icon, { size: 22 })}
        </div>
        <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{label}</p>
            <p className="text-2xl font-bold text-gray-800 leading-tight">{value}</p>
            {sub && <p className="text-[10px] text-gray-400">{sub}</p>}
        </div>
    </div>
);

const PassRateCard = ({ subject, rate }: { subject: string, rate: number }) => (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex justify-between items-center">
        <span className="font-bold text-gray-600 text-sm">{subject}及格率</span>
        <span className={`font-bold text-lg ${rate >= 90 ? 'text-green-500' : rate >= 80 ? 'text-blue-500' : 'text-amber-500'}`}>
            {rate.toFixed(1)}%
        </span>
    </div>
);
