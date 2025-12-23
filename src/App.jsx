import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, Activity, Cpu, MessageSquare, Save, X, Minus, Maximize2, Minimize2,
  Disc, Folder, FileText, Code, Globe, Wifi, Command, Hash, Play, RotateCcw, List, Power, Monitor, Layout, BarChart2, HardDrive
} from 'lucide-react';

// --- 全局样式常量 (Cyberpunk Theme) ---
const THEME = {
  bg: "bg-slate-900",
  window: "bg-slate-800/90 backdrop-blur-md border border-slate-600 shadow-2xl rounded-lg overflow-hidden",
  header: "bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-600 p-2 flex justify-between items-center cursor-move select-none",
  content: "p-4 text-slate-200 h-full overflow-auto",
  dock: "fixed bottom-4 left-1/2 -translate-x-1/2 bg-slate-800/80 backdrop-blur-xl border border-slate-500/50 rounded-2xl p-2 flex gap-4 shadow-2xl z-50",
  neonText: "text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 font-bold",
  btn: "px-3 py-1 bg-cyan-600/20 text-cyan-400 border border-cyan-500/50 rounded hover:bg-cyan-600/40 transition-all active:scale-95 text-xs font-mono",
  btnActive: "px-3 py-1 bg-cyan-500 text-slate-900 border border-cyan-400 rounded shadow-[0_0_10px_rgba(34,211,238,0.5)] font-bold text-xs font-mono"
};

// --- Hook: 简单的窗口拖拽逻辑 ---
const useDraggable = (initialPos) => {
  const [pos, setPos] = useState(initialPos);
  const [isDragging, setIsDragging] = useState(false);
  const offset = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    setIsDragging(true);
    offset.current = {
      x: e.clientX - pos.x,
      y: e.clientY - pos.y
    };
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      setPos({
        x: e.clientX - offset.current.x,
        y: e.clientY - offset.current.y
      });
    };
    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return { pos, handleMouseDown, style: { left: pos.x, top: pos.y } };
};

// --- 组件: 桌面窗口外壳 (已升级最大化功能) ---
const OSWindow = ({ title, icon: Icon, children, onClose, onMaximize, isMaximized, initialPos, zIndex, onFocus }) => {
  const { handleMouseDown, style } = useDraggable(initialPos);
  
  // 计算样式：如果最大化，则强制铺满（保留顶部状态栏高度 32px）
  const windowStyle = isMaximized 
    ? { position: 'fixed', top: '32px', left: 0, right: 0, bottom: '80px', zIndex, borderRadius: 0, border: 'none' } 
    : { ...style, zIndex, width: '600px', height: '400px' };

  return (
    <div 
      className={`fixed ${THEME.window} flex flex-col transition-all duration-300 ease-in-out`}
      style={windowStyle}
      onMouseDown={onFocus}
    >
      {/* 标题栏 - 最大化时禁用拖拽 */}
      <div 
        className={`${THEME.header} ${isMaximized ? 'cursor-default' : 'cursor-move'}`} 
        onMouseDown={!isMaximized ? handleMouseDown : undefined}
      >
        <div className="flex items-center gap-2 text-xs text-slate-300 font-mono">
          <Icon size={14} className="text-cyan-400" />
          {title}
        </div>
        <div className="flex gap-2">
          <button className="p-1 hover:bg-white/10 rounded text-yellow-400 opacity-50 cursor-not-allowed">
            <Minus size={12} />
          </button>
          {/* 最大化按钮：现在是可点击的 */}
          <button 
            className="p-1 hover:bg-white/10 rounded text-green-400 hover:text-green-300 transition-colors" 
            onClick={onMaximize}
            title={isMaximized ? "还原" : "最大化"}
          >
            {isMaximized ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
          </button>
          <button onClick={onClose} className="p-1 hover:bg-red-500 rounded text-red-400 hover:text-white transition-colors">
            <X size={12} />
          </button>
        </div>
      </div>
      {/* 内容区 */}
      <div className={`${THEME.content} custom-scrollbar relative flex flex-col`}>
        {children}
      </div>
    </div>
  );
};

// ==================== 创新模块 7: 资源监控仪表盘 (Dashboard) ====================
// 创新点：多维度的系统资源实时监控
const Dashboard = () => {
  const [history, setHistory] = useState({ cpu: [], mem: [], net: [] });
  const [stats, setStats] = useState({ cpu: 0, mem: 0, net: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => {
        const newCpu = Math.floor(Math.random() * 60) + 20; // 模拟波动
        const newMem = Math.floor(Math.random() * 30) + 40;
        const newNet = Math.floor(Math.random() * 100);
        
        setHistory(h => ({
          cpu: [...h.cpu, newCpu].slice(-30),
          mem: [...h.mem, newMem].slice(-30),
          net: [...h.net, newNet].slice(-30)
        }));
        
        return { cpu: newCpu, mem: newMem, net: newNet };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const Chart = ({ data, color, label, value, unit }) => (
    <div className="bg-slate-900/50 border border-slate-700 rounded p-3 flex flex-col h-32 relative overflow-hidden">
      <div className="flex justify-between items-end mb-2 z-10">
        <span className="text-xs text-slate-400 font-bold">{label}</span>
        <span className={`text-xl font-mono ${color}`}>{value}{unit}</span>
      </div>
      <div className="flex items-end gap-1 flex-1 h-full opacity-80">
        {data.map((h, i) => (
          <div 
            key={i} 
            className={`flex-1 ${color.replace('text', 'bg')} transition-all duration-300`} 
            style={{ height: `${h}%`, opacity: 0.5 + (i/30)*0.5 }} 
          />
        ))}
      </div>
      {/* 网格线背景 */}
      <div className="absolute inset-0 grid grid-cols-6 grid-rows-4 pointer-events-none opacity-10">
         {Array.from({length: 24}).map((_, i) => <div key={i} className="border border-slate-500"></div>)}
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="text-xs text-slate-500 font-mono mb-2">SYSTEM PERFORMANCE MONITOR</div>
      <div className="grid grid-cols-2 gap-4">
        <Chart data={history.cpu} color="text-cyan-400" label="CPU 核心负载" value={stats.cpu} unit="%" />
        <Chart data={history.mem} color="text-purple-400" label="内存使用率" value={stats.mem} unit="%" />
        <Chart data={history.net} color="text-green-400" label="网络 I/O (Tx/Rx)" value={stats.net} unit=" KB/s" />
        <div className="bg-slate-900/50 border border-slate-700 rounded p-3 flex flex-col justify-center items-center">
           <HardDrive size={32} className="text-slate-600 mb-2" />
           <div className="text-xs text-slate-400">DISK STATUS</div>
           <div className="text-sm font-bold text-green-500">HEALTHY</div>
           <div className="w-full bg-slate-700 h-1 mt-2 rounded overflow-hidden">
              <div className="bg-blue-500 h-full w-[65%]"></div>
           </div>
           <div className="text-[10px] text-slate-500 mt-1">65% USED (120GB FREE)</div>
        </div>
      </div>
    </div>
  );
};

// ==================== 核心模块 1: 任务管理器 (进程管理) ====================
const TaskManager = () => {
  const [tasks, setTasks] = useState([
    { id: 101, name: 'System', state: 'Running', cpu: 12, mem: 45 },
    { id: 102, name: 'Renderer', state: 'Ready', cpu: 0, mem: 120 },
    { id: 104, name: 'Network', state: 'Blocked', cpu: 0, mem: 34 },
  ]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const killTask = (id) => setTasks(prev => prev.filter(t => t.id !== id));
  const createTask = () => {
    const id = 100 + Math.floor(Math.random() * 900);
    setTasks([...tasks, { id, name: `UserProc_${id}`, state: 'New', cpu: 0, mem: 64 }]);
  };

  return (
    <div className="h-full flex flex-col gap-2 font-mono text-xs">
      <div className="flex justify-between items-center mb-2">
        <div className="text-cyan-400 font-bold text-sm">进程列表 (PROCESS LIST)</div>
        <button onClick={createTask} className={THEME.btn}>+ 新建任务</button>
      </div>
      
      <div className="h-16 border border-slate-600 bg-slate-900/50 rounded p-1 flex items-end gap-1 overflow-hidden relative">
        <div className="absolute top-1 left-1 text-[10px] text-slate-500">CPU 负载历史</div>
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="flex-1 bg-cyan-500/50" style={{ height: `${20 + Math.random() * 60}%`, opacity: (i + tick) % 2 ? 0.8 : 0.4 }} />
        ))}
      </div>

      <div className="flex-1 overflow-auto border border-slate-600 rounded bg-slate-900/30">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-700/50 text-slate-400 sticky top-0">
            <tr>
              <th className="p-2">PID</th>
              <th>名称</th>
              <th>状态</th>
              <th>CPU%</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {tasks.map(task => (
              <tr key={task.id} className="hover:bg-white/5 transition-colors">
                <td className="p-2 text-slate-500">{task.id}</td>
                <td className="text-white font-bold">{task.name}</td>
                <td>
                  <span className={`px-1 rounded text-[10px] ${
                    task.state === 'Running' ? 'bg-green-900 text-green-400' :
                    task.state === 'Blocked' ? 'bg-red-900 text-red-400' : 
                    'bg-yellow-900 text-yellow-400'
                  }`}>{task.state.toUpperCase()}</span>
                </td>
                <td>{task.state === 'Running' ? (Math.random() * 30).toFixed(1) : '0.0'}%</td>
                <td>
                  <button onClick={() => killTask(task.id)} className="text-red-400 hover:text-red-300">结束</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ==================== 核心模块 2: 哲学家就餐 (同步互斥) ====================
const Philosophers = () => {
  const [philosophers, setPhilo] = useState([0, 0, 0, 0, 0]);
  const [forks, setForks] = useState([true, true, true, true, true]); 

  const tryEat = (index) => {
    const leftFork = index;
    const rightFork = (index + 1) % 5;

    setPhilo(prev => {
      const newState = [...prev];
      if (newState[index] === 0) {
        newState[index] = 1; 
        return newState;
      }
      return newState;
    });

    setTimeout(() => {
      setForks(prevForks => {
        if (prevForks[leftFork] && prevForks[rightFork]) {
          const newForks = [...prevForks];
          newForks[leftFork] = false;
          newForks[rightFork] = false;
          
          setPhilo(prevP => {
            const newP = [...prevP];
            newP[index] = 2; 
            return newP;
          });
          
          setTimeout(() => putDown(index, leftFork, rightFork), 3000);
          return newForks;
        }
        return prevForks;
      });
    }, 500);
  };

  const putDown = (index, left, right) => {
    setForks(prev => {
      const newForks = [...prev];
      newForks[left] = true;
      newForks[right] = true;
      return newForks;
    });
    setPhilo(prev => {
      const newP = [...prev];
      newP[index] = 0; 
      return newP;
    });
  };

  return (
    <div className="h-full flex flex-col items-center justify-center relative">
      <div className="absolute top-2 left-2 text-xs text-slate-500 font-mono">
        模式: 哲学家就餐 (同步互斥)
      </div>
      
      <div className="w-48 h-48 rounded-full border-4 border-slate-600 flex items-center justify-center relative bg-slate-800">
        <div className="text-slate-600 font-bold">餐桌</div>
        
        {philosophers.map((state, i) => {
          const angle = (i * 72) - 90;
          const radius = 100;
          const x = radius * Math.cos(angle * Math.PI / 180);
          const y = radius * Math.sin(angle * Math.PI / 180);
          
          const statusColor = state === 2 ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.6)]' : 
                              state === 1 ? 'bg-yellow-500 animate-pulse' : 'bg-slate-500';

          return (
            <div 
              key={i}
              className={`absolute w-12 h-12 rounded-full flex items-center justify-center border-2 border-slate-900 text-white font-bold cursor-pointer transition-all ${statusColor}`}
              style={{ transform: `translate(${x}px, ${y}px)` }}
              onClick={() => tryEat(i)}
            >
              P{i}
              {state === 2 && <span className="absolute -bottom-4 text-[10px] text-green-400">吃</span>}
              {state === 1 && <span className="absolute -bottom-4 text-[10px] text-yellow-400">饿</span>}
            </div>
          );
        })}

        {forks.map((available, i) => {
           const angle = (i * 72) - 54;
           const radius = 60;
           const x = radius * Math.cos(angle * Math.PI / 180);
           const y = radius * Math.sin(angle * Math.PI / 180);
           return (
             <div 
                key={i} 
                className={`absolute w-1 h-8 bg-slate-400 origin-bottom transition-opacity ${available ? 'opacity-100' : 'opacity-20'}`}
                style={{ transform: `translate(${x}px, ${y}px) rotate(${angle + 90}deg)` }}
             />
           )
        })}
      </div>
      <div className="mt-12 text-center text-xs text-slate-400">
        点击哲学家 (P0-P4) 尝试进食。<br/>进食需要同时获取左右两边的叉子。
      </div>
    </div>
  );
};

// ==================== 核心模块 3: 多功能调度器 (FCFS, SJF, RR, MLFQ) ====================
// 更新：增加了算法切换逻辑，满足 FCFS, SJF, RR 比较的需求
const Scheduler = () => {
  const [algo, setAlgo] = useState('MLFQ'); // 'FCFS', 'SJF', 'RR', 'MLFQ'
  const [queues, setQueues] = useState({
    Q0: [{id: 'P1', burst: 4}, {id: 'P5', burst: 2}],
    Q1: [{id: 'P2', burst: 8}],
    Q2: [{id: 'P3', burst: 12}, {id: 'P4', burst: 6}]
  });
  const [running, setRunning] = useState(null);
  const [log, setLog] = useState("调度器就绪。");

  // 初始化不同算法的数据
  const resetAlgo = (newAlgo) => {
    setAlgo(newAlgo);
    setRunning(null);
    setLog(`已切换至 ${newAlgo} 算法。`);
    
    const defaultProcs = [
      {id: 'P1', burst: 4, color: 'text-cyan-400'}, 
      {id: 'P2', burst: 8, color: 'text-purple-400'},
      {id: 'P3', burst: 12, color: 'text-orange-400'}, 
      {id: 'P4', burst: 6, color: 'text-green-400'}, 
      {id: 'P5', burst: 2, color: 'text-pink-400'}
    ];

    if (newAlgo === 'MLFQ') {
      setQueues({
        Q0: [defaultProcs[0], defaultProcs[4]],
        Q1: [defaultProcs[1]],
        Q2: [defaultProcs[2], defaultProcs[3]]
      });
    } else if (newAlgo === 'SJF') {
      // SJF 需要预排序
      const sorted = [...defaultProcs].sort((a, b) => a.burst - b.burst);
      setQueues({ Q0: sorted, Q1: [], Q2: [] });
    } else {
      // FCFS, RR
      setQueues({ Q0: defaultProcs, Q1: [], Q2: [] });
    }
  };

  const runStep = () => {
    if (running) return;

    if (algo === 'FCFS' || algo === 'SJF') {
      if (queues.Q0.length === 0) { setLog("就绪队列为空。"); return; }
      const proc = queues.Q0[0];
      setRunning({...proc, q: 'Q0'});
      setLog(`[${algo}] 正在执行 ${proc.id} (Burst: ${proc.burst}s)...`);
      
      setTimeout(() => {
        setQueues(prev => ({ ...prev, Q0: prev.Q0.slice(1) }));
        setRunning(null);
        setLog(`[${algo}] ${proc.id} 执行完毕。`);
      }, 1000);
    } 
    else if (algo === 'RR') {
      if (queues.Q0.length === 0) { setLog("就绪队列为空。"); return; }
      const proc = queues.Q0[0];
      const quantum = 4; // 时间片
      setRunning({...proc, q: 'Q0'});
      setLog(`[RR] 执行 ${proc.id} (时间片: ${quantum}s)...`);

      setTimeout(() => {
        setQueues(prev => {
          const remaining = proc.burst - quantum;
          const nextQ0 = prev.Q0.slice(1);
          if (remaining > 0) {
            setLog(`[RR] ${proc.id} 时间片用完，剩余 ${remaining}s，放回队尾。`);
            return { ...prev, Q0: [...nextQ0, { ...proc, burst: remaining }] };
          } else {
            setLog(`[RR] ${proc.id} 执行完毕。`);
            return { ...prev, Q0: nextQ0 };
          }
        });
        setRunning(null);
      }, 1000);
    }
    else if (algo === 'MLFQ') {
      // MLFQ 逻辑
      let selectedQ = null;
      let proc = null;
      let quantum = 0;

      if (queues.Q0.length > 0) { selectedQ = 'Q0'; proc = queues.Q0[0]; quantum = 2; }
      else if (queues.Q1.length > 0) { selectedQ = 'Q1'; proc = queues.Q1[0]; quantum = 4; }
      else if (queues.Q2.length > 0) { selectedQ = 'Q2'; proc = queues.Q2[0]; quantum = 999; }

      if (!proc) { setLog("无活动进程。"); return; }

      setRunning({ ...proc, q: selectedQ });
      setLog(`[MLFQ] 调度 ${proc.id} 来自 ${selectedQ}...`);

      setTimeout(() => {
        setQueues(prev => {
          const newQueues = { ...prev };
          const executedTime = Math.min(quantum, proc.burst);
          const remaining = proc.burst - executedTime;
          newQueues[selectedQ] = newQueues[selectedQ].slice(1);

          if (remaining > 0) {
            const nextQ = selectedQ === 'Q0' ? 'Q1' : 'Q2';
            setLog(`${proc.id} 降级至 ${nextQ}。`);
            newQueues[nextQ] = [...newQueues[nextQ], { ...proc, burst: remaining }];
          } else {
            setLog(`${proc.id} 完成。`);
          }
          return newQueues;
        });
        setRunning(null);
      }, 1000);
    }
  };

  const QueueRow = ({ name, data, color }) => (
    <div className="flex items-center gap-2 mb-3">
      <div className={`w-16 text-xs font-bold ${color}`}>{name}</div>
      <div className="flex-1 h-12 border border-slate-600 bg-slate-900/50 rounded flex items-center px-2 gap-2 relative overflow-hidden overflow-x-auto custom-scrollbar">
        {data.map((p, i) => (
          <div key={i} className={`h-8 min-w-[50px] px-2 ${color} bg-opacity-20 border border-current rounded flex flex-col items-center justify-center text-[10px] animate-in zoom-in`}>
            <span className="font-bold">{p.id}</span>
            <span className="opacity-70">{p.burst}s</span>
          </div>
        ))}
        {data.length === 0 && <span className="text-[10px] text-slate-600 italic">空闲</span>}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* 算法切换栏 */}
      <div className="flex justify-between items-center mb-4 bg-slate-900/50 p-2 rounded border border-slate-700">
        <div className="flex gap-2">
          {['FCFS', 'SJF', 'RR', 'MLFQ'].map(a => (
            <button 
              key={a}
              onClick={() => resetAlgo(a)}
              className={algo === a ? THEME.btnActive : THEME.btn}
            >
              {a}
            </button>
          ))}
        </div>
        <button onClick={runStep} disabled={running} className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-500 disabled:opacity-50 text-xs">
          <Play size={12} /> 执行一步
        </button>
      </div>

      <div className="space-y-2 flex-1 overflow-auto">
        {algo === 'MLFQ' ? (
          <>
            <QueueRow name="Q0 (高)" data={queues.Q0} color="text-pink-400" />
            <QueueRow name="Q1 (中)" data={queues.Q1} color="text-purple-400" />
            <QueueRow name="Q2 (低)" data={queues.Q2} color="text-blue-400" />
          </>
        ) : (
          <QueueRow name="就绪队列" data={queues.Q0} color="text-cyan-400" />
        )}
      </div>

      {/* CPU 核心展示 */}
      <div className="mt-4 border-t border-slate-600 pt-4">
        <div className="flex items-center gap-4">
          <div className={`w-20 h-20 border-2 rounded-lg flex flex-col items-center justify-center transition-all ${running ? 'border-green-400 bg-green-900/20 shadow-[0_0_20px_rgba(74,222,128,0.2)]' : 'border-slate-600 bg-slate-800'}`}>
            <Cpu size={24} className={running ? 'text-green-400 animate-pulse' : 'text-slate-600'} />
            <span className="text-xs font-bold mt-1 text-slate-300">CORE 0</span>
          </div>
          <div className="flex-1 font-mono text-xs text-green-400 bg-black/50 p-2 rounded h-20 overflow-y-auto">
             <div className="text-slate-500 border-b border-slate-700 mb-1 pb-1">KERNEL LOG:</div>
             {">"} {log}<span className="animate-pulse">_</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== 核心模块 4: 消息队列 (IPC) ====================
const IPCMessage = () => {
  const [messages, setMessages] = useState([]);
  const [procA, setProcA] = useState("");
  const [procB, setProcB] = useState("");

  const sendMsg = () => {
    const msg = { id: Date.now(), text: `DATA_${Math.floor(Math.random()*100)}`, from: 'A' };
    setProcA("发送中...");
    setTimeout(() => {
      setMessages(prev => [...prev, msg]);
      setProcA("已发送。");
      setTimeout(() => setProcA(""), 1000);
    }, 500);
  };

  const readMsg = () => {
    if (messages.length === 0) {
      setProcB("队列为空!");
      setTimeout(() => setProcB(""), 1000);
      return;
    }
    setProcB("读取中...");
    setTimeout(() => {
      const msg = messages[0];
      setMessages(prev => prev.slice(1));
      setProcB(`收到: ${msg.text}`);
      setTimeout(() => setProcB(""), 1500);
    }, 500);
  };

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex items-center gap-4 p-2 border border-slate-600 rounded bg-slate-800/50">
        <div className="w-10 h-10 bg-orange-500/20 text-orange-400 rounded flex items-center justify-center font-bold border border-orange-500">PA</div>
        <div className="flex-1">
          <div className="text-[10px] text-slate-400">发送方 (SENDER)</div>
          <div className="text-xs text-orange-300 h-4">{procA}</div>
        </div>
        <button onClick={sendMsg} className={THEME.btn}>发送消息</button>
      </div>

      <div className="flex-1 border-2 border-dashed border-slate-600 rounded bg-slate-900/80 p-2 relative overflow-hidden flex flex-col items-center justify-center gap-2">
         <div className="absolute top-1 left-2 text-[10px] text-slate-500 font-mono">内核消息队列 (IPC Message Queue)</div>
         {messages.length === 0 && <div className="text-slate-600 text-xs">队列空闲 (EMPTY)</div>}
         <div className="w-full flex flex-col gap-2 overflow-y-auto max-h-[120px] custom-scrollbar p-1">
           {messages.map(m => (
             <div key={m.id} className="bg-cyan-900/40 border border-cyan-500/30 p-2 rounded text-xs text-cyan-300 animate-in slide-in-from-left">
               📧 {m.text}
             </div>
           ))}
         </div>
      </div>

      <div className="flex items-center gap-4 p-2 border border-slate-600 rounded bg-slate-800/50">
        <div className="w-10 h-10 bg-green-500/20 text-green-400 rounded flex items-center justify-center font-bold border border-green-500">PB</div>
        <div className="flex-1">
          <div className="text-[10px] text-slate-400">接收方 (RECEIVER)</div>
          <div className="text-xs text-green-300 h-4">{procB}</div>
        </div>
        <button onClick={readMsg} className={THEME.btn}>接收消息</button>
      </div>
    </div>
  );
};

// ==================== 创新模块 5: 虚拟文件系统 (扩展) ====================
const FileSystem = () => {
  const [tree, setTree] = useState({
    name: 'root',
    type: 'dir',
    children: [
      { name: 'bin', type: 'dir', children: [{ name: 'bash', type: 'file' }] },
      { name: 'home', type: 'dir', children: [
        { name: 'user', type: 'dir', children: [
            { name: 'docs', type: 'file' },
            { name: 'photo.jpg', type: 'file' }
        ]}
      ]},
      { name: 'var', type: 'dir', children: [] }
    ]
  });

  const TreeNode = ({ node, level = 0 }) => {
    const [expanded, setExpanded] = useState(true);
    const padding = level * 12;

    return (
      <div>
        <div 
          className="flex items-center gap-2 hover:bg-white/5 cursor-pointer py-1 text-xs font-mono"
          style={{ paddingLeft: `${padding}px` }}
          onClick={() => node.type === 'dir' && setExpanded(!expanded)}
        >
          {node.type === 'dir' ? (
             <Folder size={14} className={expanded ? 'text-yellow-400' : 'text-yellow-600'} />
          ) : (
             <FileText size={14} className="text-blue-400" />
          )}
          <span className={node.type === 'dir' ? 'text-slate-200 font-bold' : 'text-slate-400'}>{node.name}</span>
        </div>
        {node.type === 'dir' && expanded && node.children && (
          <div>
            {node.children.map((child, i) => <TreeNode key={i} node={child} level={level + 1} />)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
       <div className="text-xs text-slate-500 mb-2 border-b border-slate-700 pb-1">文件系统浏览器 (VFS EXPLORER)</div>
       <div className="flex-1 overflow-auto">
         <TreeNode node={tree} />
       </div>
       <div className="h-8 bg-black mt-2 rounded border border-slate-700 flex items-center px-2 text-xs font-mono text-green-400">
          $ ls -R /home/user
       </div>
    </div>
  );
};

// ==================== 创新模块 6: 终端模拟器 (Terminal) ====================
const TerminalApp = () => {
  const [history, setHistory] = useState([
    "CyberOS Kernel v2.0.4 loaded.",
    "Type 'help' for available commands."
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  const handleCommand = (e) => {
    if (e.key === 'Enter') {
      const cmd = input.trim();
      let response = "";
      
      switch(cmd) {
        case 'help': response = "Available commands: help, clear, date, whoami, reboot"; break;
        case 'clear': setHistory([]); setInput(""); return;
        case 'date': response = new Date().toString(); break;
        case 'whoami': response = "root (admin)"; break;
        case 'reboot': window.location.reload(); return;
        case '': response = ""; break;
        default: response = `bash: command not found: ${cmd}`;
      }
      
      setHistory(prev => [...prev, `$ ${input}`, response].filter(line => line !== ""));
      setInput("");
    }
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  return (
    <div className="h-full flex flex-col bg-black/90 p-2 font-mono text-xs text-green-400 rounded">
      <div className="flex-1 overflow-auto space-y-1">
        {history.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="flex items-center gap-2 mt-2 border-t border-green-900 pt-2">
        <span>$</span>
        <input 
          type="text" 
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleCommand}
          className="bg-transparent border-none outline-none flex-1 text-green-400 placeholder-green-800"
          autoFocus
          placeholder="输入指令..."
        />
      </div>
    </div>
  );
};


// --- 主程序入口 (CyberOS Desktop) ---
export default function CyberOS() {
  const [windows, setWindows] = useState({
    dashboard: { title: '监控仪表盘', icon: BarChart2, isOpen: false, isMaximized: false, x: 80, y: 60, z: 9, content: <Dashboard /> },
    taskMgr: { title: '任务管理器', icon: Activity, isOpen: true, isMaximized: false, x: 50, y: 40, z: 10, content: <TaskManager /> },
    scheduler: { title: '多功能调度器', icon: Cpu, isOpen: false, isMaximized: false, x: 200, y: 100, z: 11, content: <Scheduler /> },
    ipc: { title: '通信信使', icon: MessageSquare, isOpen: false, isMaximized: false, x: 400, y: 80, z: 12, content: <IPCMessage /> },
    sync: { title: '哲学就餐', icon: Disc, isOpen: false, isMaximized: false, x: 150, y: 200, z: 13, content: <Philosophers /> },
    files: { title: '文件系统', icon: Folder, isOpen: false, isMaximized: false, x: 550, y: 150, z: 14, content: <FileSystem /> },
    term: { title: '终端 (Terminal)', icon: Terminal, isOpen: false, isMaximized: false, x: 100, y: 300, z: 15, content: <TerminalApp /> },
  });

  const [topZ, setTopZ] = useState(20);
  const [activeMenu, setActiveMenu] = useState(null); // 顶部菜单状态
  const [systemStatus, setSystemStatus] = useState('boot'); // 'boot', 'running', 'shutdown'

  // 开机动画定时器
  useEffect(() => {
    if (systemStatus === 'boot') {
      const timer = setTimeout(() => {
        setSystemStatus('running');
      }, 3000); // 3秒开机时间
      return () => clearTimeout(timer);
    }
  }, [systemStatus]);

  const menuItems = {
    '文件': ['新建窗口', '重启系统', '关机'],
    '视图': ['全屏模式', '重置布局']
  };

  const toggleWindow = (key) => {
    setWindows(prev => {
      const isOpen = !prev[key].isOpen;
      return {
        ...prev,
        [key]: { ...prev[key], isOpen, z: topZ + 1 }
      };
    });
    setTopZ(z => z + 1);
  };

  const focusWindow = (key) => {
    setWindows(prev => ({
      ...prev,
      [key]: { ...prev[key], z: topZ + 1 }
    }));
    setTopZ(z => z + 1);
  };

  // 最大化/还原窗口逻辑
  const toggleMaximize = (key) => {
    setWindows(prev => ({
      ...prev,
      [key]: { ...prev[key], isMaximized: !prev[key].isMaximized, z: topZ + 1 }
    }));
    setTopZ(z => z + 1);
  };

  // 菜单点击处理
  const handleMenuAction = (action) => {
    setActiveMenu(null);
    if (action === '重启系统') {
        setSystemStatus('boot'); // 重新进入开机动画
    }
    else if (action === '关机') {
        setSystemStatus('shutdown'); // 触发黑屏
    }
    else if (action === '全屏模式') {
      try {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(err => {
            console.warn("Fullscreen request denied:", err);
            alert("全屏模式需要用户手动触发或浏览器不支持。");
          });
        } else {
          document.exitFullscreen();
        }
      } catch (e) {
        console.error("Fullscreen error:", e);
      }
    }
    else if (action === '重置布局') {
        window.location.reload(); 
    }
    else {
      alert(`[系统消息] 功能 "${action}" 尚未实装。`);
    }
  };

  // --- 开机动画组件 ---
  if (systemStatus === 'boot') {
    return (
      <div className="w-full h-screen bg-black flex flex-col items-start justify-start p-10 font-mono text-green-500 z-[9999] text-sm">
        <div className="mb-4">CyberBIOS v2.04 (c) 2077 CyberCorp, Inc.</div>
        <div className="animate-pulse">Checking Memory... 16384MB OK</div>
        <div className="animate-[fade-in_0.5s_ease-out_0.5s_forwards] opacity-0">Initializing CPU cores... 8 Cores Detected</div>
        <div className="animate-[fade-in_0.5s_ease-out_1.0s_forwards] opacity-0">Loading Kernel...</div>
        <div className="animate-[fade-in_0.5s_ease-out_1.5s_forwards] opacity-0">Mounting VFS... OK</div>
        <div className="animate-[fade-in_0.5s_ease-out_2.0s_forwards] opacity-0 text-cyan-400 mt-4">Booting CyberOS...</div>
      </div>
    );
  }

  // --- 关机动画组件 ---
  if (systemStatus === 'shutdown') {
      return (
          <div className="w-full h-screen bg-black flex flex-col items-center justify-center font-mono text-green-500 z-[9999]">
              <div className="text-xl mb-4 animate-pulse">SYSTEM HALTING...</div>
              <div className="text-xs text-green-800">
                  <div>Stopping all processes... [OK]</div>
                  <div>Unmounting filesystems... [OK]</div>
                  <div>Power down.</div>
              </div>
              <button 
                onClick={() => setSystemStatus('boot')}
                className="mt-8 border border-green-700 text-green-700 px-4 py-2 hover:bg-green-900/20 hover:text-green-500 transition-colors rounded"
              >
                按下电源键重启
              </button>
          </div>
      )
  }

  return (
    <div className={`w-full h-screen ${THEME.bg} relative overflow-hidden font-sans select-none text-slate-200`} onClick={() => setActiveMenu(null)}>
      {/* 动态背景装饰 */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-black pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(rgba(18, 18, 18, 0) 50%, rgba(0, 255, 255, 0.05) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', backgroundSize: '100% 2px, 3px 100%' }} />

      {/* 顶部状态栏 */}
      <div className="absolute top-0 w-full h-8 bg-black/40 backdrop-blur flex justify-between items-center px-4 text-xs font-mono border-b border-white/5 z-40" onClick={e => e.stopPropagation()}>
        <div className="flex gap-4 items-center">
          <span className="font-bold text-cyan-400 flex items-center gap-1 mr-2"><Command size={14}/> CyberOS v2.0</span>
          
          {Object.entries(menuItems).map(([menu, items]) => (
            <div key={menu} className="relative">
              <button 
                className={`hover:bg-white/10 px-3 py-1 rounded cursor-pointer transition-colors ${activeMenu === menu ? 'bg-white/20 text-white' : 'text-slate-300'}`}
                onClick={() => setActiveMenu(activeMenu === menu ? null : menu)}
              >
                {menu}
              </button>
              {activeMenu === menu && (
                <div className="absolute top-full left-0 mt-1 w-32 bg-slate-800/90 backdrop-blur-md border border-slate-600 rounded shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                  {items.map(item => (
                    <button 
                      key={item} 
                      className="w-full text-left px-4 py-2 hover:bg-cyan-500/20 hover:text-cyan-400 transition-colors text-slate-300"
                      onClick={() => handleMenuAction(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="flex gap-4 items-center">
          <Wifi size={14} className="text-green-400" />
          <span>内存: 4.2GB / 16GB</span>
          <span>{new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      {/* 桌面区域 */}
      {Object.entries(windows).map(([key, win]) => (
        win.isOpen && (
          <OSWindow 
            key={key} 
            title={win.title} 
            icon={win.icon} 
            initialPos={{x: win.x, y: win.y}}
            zIndex={win.z}
            isMaximized={win.isMaximized}
            onMaximize={() => toggleMaximize(key)}
            onClose={() => toggleWindow(key)}
            onFocus={() => focusWindow(key)}
          >
            {win.content}
          </OSWindow>
        )
      ))}

      {/* 底部 Dock 栏 */}
      <div className={THEME.dock}>
        <DockIcon icon={BarChart2} label="资源监控" active={windows.dashboard.isOpen} onClick={() => toggleWindow('dashboard')} color="text-cyan-400" />
        <DockIcon icon={Activity} label="进程管理" active={windows.taskMgr.isOpen} onClick={() => toggleWindow('taskMgr')} color="text-green-400" />
        <DockIcon icon={Cpu} label="CPU调度" active={windows.scheduler.isOpen} onClick={() => toggleWindow('scheduler')} color="text-pink-400" />
        <DockIcon icon={MessageSquare} label="IPC通信" active={windows.ipc.isOpen} onClick={() => toggleWindow('ipc')} color="text-yellow-400" />
        <DockIcon icon={Disc} label="同步互斥" active={windows.sync.isOpen} onClick={() => toggleWindow('sync')} color="text-orange-400" />
        <div className="w-px bg-slate-600 mx-1" />
        <DockIcon icon={Folder} label="文件系统" active={windows.files.isOpen} onClick={() => toggleWindow('files')} color="text-blue-400" />
        <DockIcon icon={Terminal} label="终端" active={windows.term.isOpen} onClick={() => toggleWindow('term')} color="text-slate-400" />
      </div>
    </div>
  );
}

const DockIcon = ({ icon: Icon, label, active, onClick, color }) => (
  <button 
    onClick={onClick}
    className="group relative flex flex-col items-center gap-1 transition-all hover:-translate-y-2"
  >
    <div className={`w-12 h-12 rounded-xl bg-slate-700/50 flex items-center justify-center border border-slate-600 shadow-lg group-hover:bg-slate-600 transition-all ${active ? 'ring-2 ring-cyan-500/50 bg-slate-600' : ''}`}>
      <Icon size={24} className={color} />
    </div>
    {active && <div className="w-1 h-1 bg-cyan-400 rounded-full absolute -bottom-2" />}
    <span className="absolute -top-8 bg-black/80 px-2 py-1 rounded text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-slate-700">
      {label}
    </span>
  </button>
);